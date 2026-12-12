<?php

declare(strict_types=1);

namespace App\Services;

use InvalidArgumentException;

/**
 * Pure-PHP ISO/IEC 18004 QR Code (Byte Mode, ECC Level M, Versions 1-6) and PNG renderer.
 * Uses only PHP zlib/hash extensions (no GD extension required) so DomPDF and Gmail CID embeds work anywhere.
 */
class QrCodeService
{
    /**
     * ECC Level M table for Versions 1..6: [size, dataCodewords, ecPerBlock, numBlocks, alignmentCenters]
     *
     * @var array<int, array{size: int, totalData: int, ecPerBlock: int, blocks: int, align: array<int, int>}>
     */
    private const VERSION_TABLE = [
        1 => ['size' => 21, 'totalData' => 16,  'ecPerBlock' => 10, 'blocks' => 1, 'align' => []],
        2 => ['size' => 25, 'totalData' => 28,  'ecPerBlock' => 16, 'blocks' => 1, 'align' => [6, 18]],
        3 => ['size' => 29, 'totalData' => 44,  'ecPerBlock' => 26, 'blocks' => 1, 'align' => [6, 22]],
        4 => ['size' => 33, 'totalData' => 64,  'ecPerBlock' => 18, 'blocks' => 2, 'align' => [6, 26]],
        5 => ['size' => 37, 'totalData' => 86,  'ecPerBlock' => 24, 'blocks' => 2, 'align' => [6, 30]],
        6 => ['size' => 41, 'totalData' => 108, 'ecPerBlock' => 16, 'blocks' => 4, 'align' => [6, 34]],
    ];

    /** @var array<int, int> */
    private array $gfExp = [];

    /** @var array<int, int> */
    private array $gfLog = [];

    public function __construct()
    {
        $val = 1;
        for ($i = 0; $i < 256; $i++) {
            $this->gfExp[$i] = $val;
            if ($i < 255) {
                $this->gfLog[$val] = $i;
            }
            $val <<= 1;
            if ($val >= 256) {
                $val ^= 0x11D;
            }
        }
        $this->gfLog[0] = 0;
    }

    /**
     * Generate binary PNG image data for the given payload text.
     */
    public function toPngBinary(string $text, int $scale = 7, int $margin = 4): string
    {
        $matrix = $this->encodeMatrix($text);
        $size = count($matrix);
        $imgDim = ($size + 2 * $margin) * $scale;

        // Build raw PNG scanlines (8-bit grayscale, colorType=0, non-interlaced for universal DomPDF & Gmail support)
        $whiteRow = "\x00" . str_repeat("\xFF", $imgDim);
        $rawData = str_repeat($whiteRow, $margin * $scale);

        $whiteMargin = str_repeat("\xFF", $margin * $scale);
        $blackModule = str_repeat("\x00", $scale);
        $whiteModule = str_repeat("\xFF", $scale);

        for ($r = 0; $r < $size; $r++) {
            $rowPixels = $whiteMargin;
            for ($c = 0; $c < $size; $c++) {
                $rowPixels .= $matrix[$r][$c] === 1 ? $blackModule : $whiteModule;
            }
            $rowPixels .= $whiteMargin;
            $scanline = "\x00" . $rowPixels;
            $rawData .= str_repeat($scanline, $scale);
        }

        $rawData .= str_repeat($whiteRow, $margin * $scale);

        $ihdr = pack('NNCCCCC', $imgDim, $imgDim, 8, 0, 0, 0, 0);
        $idat = gzcompress($rawData, 6);

        return "\x89PNG\r\n\x1a\n"
            . $this->pngChunk('IHDR', $ihdr)
            . $this->pngChunk('IDAT', $idat)
            . $this->pngChunk('IEND', '');
    }

    /**
     * Generate base64 PNG data URI suitable for HTML img tags and DomPDF.
     */
    public function toDataUri(string $text, int $scale = 6, int $margin = 3): string
    {
        return 'data:image/png;base64,' . base64_encode($this->toPngBinary($text, $scale, $margin));
    }

    /**
     * Encode text into a square binary QR matrix (0 = light, 1 = dark).
     *
     * @return array<int, array<int, int>>
     */
    public function encodeMatrix(string $text): array
    {
        $bytes = array_values(unpack('C*', $text) ?: []);
        $byteLen = count($bytes);
        if ($byteLen === 0 || $byteLen > 106) {
            throw new InvalidArgumentException("QR check-in payload length ({$byteLen}) must be between 1 and 106 bytes.");
        }

        $version = $this->selectVersion($byteLen);
        $spec = self::VERSION_TABLE[$version];
        $size = $spec['size'];

        $dataCodewords = $this->buildDataCodewords($bytes, $spec['totalData']);
        $finalStream = $this->buildErrorCorrectedStream($dataCodewords, $spec['blocks'], $spec['ecPerBlock']);

        $modules = array_fill(0, $size, array_fill(0, $size, -1));
        $isFunction = array_fill(0, $size, array_fill(0, $size, false));

        $this->placeFunctionPatterns($modules, $isFunction, $size, $spec['align']);
        $this->placeCodewordBits($modules, $isFunction, $size, $finalStream);

        $bestMask = 0;
        $bestPenalty = PHP_INT_MAX;
        $bestMatrix = $modules;

        for ($mask = 0; $mask < 8; $mask++) {
            $candidate = $this->applyMaskAndFormat($modules, $isFunction, $size, $mask);
            $penalty = $this->scorePenalty($candidate, $size);
            if ($penalty < $bestPenalty) {
                $bestPenalty = $penalty;
                $bestMask = $mask;
                $bestMatrix = $candidate;
            }
        }

        unset($bestMask);

        return $bestMatrix;
    }

    private function selectVersion(int $byteLen): int
    {
        $neededBits = 4 + 8 + ($byteLen * 8);
        foreach (self::VERSION_TABLE as $ver => $spec) {
            if ($spec['totalData'] * 8 >= $neededBits) {
                return $ver;
            }
        }

        return 6;
    }

    /**
     * @param array<int, int> $bytes
     * @return array<int, int>
     */
    private function buildDataCodewords(array $bytes, int $totalDataBytes): array
    {
        $bits = [];
        $pushBits = static function (int $val, int $len) use (&$bits): void {
            for ($i = $len - 1; $i >= 0; $i--) {
                $bits[] = ($val >> $i) & 1;
            }
        };

        // Byte mode indicator (0100) + 8-bit length (versions 1..9)
        $pushBits(0b0100, 4);
        $pushBits(count($bytes), 8);
        foreach ($bytes as $b) {
            $pushBits($b, 8);
        }

        $capacityBits = $totalDataBytes * 8;
        $terminatorLen = min(4, $capacityBits - count($bits));
        $pushBits(0, $terminatorLen);

        while (count($bits) % 8 !== 0) {
            $bits[] = 0;
        }

        $codewords = [];
        for ($i = 0; $i < count($bits); $i += 8) {
            $byte = 0;
            for ($j = 0; $j < 8; $j++) {
                $byte = ($byte << 1) | $bits[$i + $j];
            }
            $codewords[] = $byte;
        }

        $padBytes = [0xEC, 0x11];
        $padIdx = 0;
        while (count($codewords) < $totalDataBytes) {
            $codewords[] = $padBytes[$padIdx % 2];
            $padIdx++;
        }

        return $codewords;
    }

    /**
     * @param array<int, int> $dataCodewords
     * @return array<int, int>
     */
    private function buildErrorCorrectedStream(array $dataCodewords, int $blocks, int $ecPerBlock): array
    {
        $blockDataSize = intdiv(count($dataCodewords), $blocks);
        $genPoly = $this->rsGeneratorPoly($ecPerBlock);

        $dataBlocks = [];
        $ecBlocks = [];

        for ($b = 0; $b < $blocks; $b++) {
            $slice = array_slice($dataCodewords, $b * $blockDataSize, $blockDataSize);
            $dataBlocks[] = $slice;
            $ecBlocks[] = $this->rsComputeEcc($slice, $genPoly, $ecPerBlock);
        }

        $result = [];
        for ($i = 0; $i < $blockDataSize; $i++) {
            for ($b = 0; $b < $blocks; $b++) {
                $result[] = $dataBlocks[$b][$i];
            }
        }
        for ($i = 0; $i < $ecPerBlock; $i++) {
            for ($b = 0; $b < $blocks; $b++) {
                $result[] = $ecBlocks[$b][$i];
            }
        }

        return $result;
    }

    private function gfMul(int $a, int $b): int
    {
        if ($a === 0 || $b === 0) {
            return 0;
        }

        return $this->gfExp[($this->gfLog[$a] + $this->gfLog[$b]) % 255];
    }

    /**
     * @return array<int, int>
     */
    private function rsGeneratorPoly(int $degree): array
    {
        $poly = [1];
        for ($i = 0; $i < $degree; $i++) {
            $next = array_fill(0, count($poly) + 1, 0);
            $root = $this->gfExp[$i];
            for ($j = 0; $j < count($poly); $j++) {
                $next[$j] ^= $poly[$j];
                $next[$j + 1] ^= $this->gfMul($poly[$j], $root);
            }
            $poly = $next;
        }

        return $poly;
    }

    /**
     * @param array<int, int> $data
     * @param array<int, int> $genPoly
     * @return array<int, int>
     */
    private function rsComputeEcc(array $data, array $genPoly, int $ecCount): array
    {
        $rem = array_fill(0, $ecCount, 0);
        foreach ($data as $byte) {
            $factor = $byte ^ $rem[0];
            array_shift($rem);
            $rem[] = 0;
            if ($factor !== 0) {
                for ($j = 0; $j < $ecCount; $j++) {
                    $rem[$j] ^= $this->gfMul($genPoly[$j + 1], $factor);
                }
            }
        }

        return $rem;
    }

    /**
     * @param array<int, array<int, int>> $modules
     * @param array<int, array<int, bool>> $isFunction
     * @param array<int, int> $alignCenters
     */
    private function placeFunctionPatterns(array &$modules, array &$isFunction, int $size, array $alignCenters): void
    {
        // Finder patterns + 1px separators
        $this->drawFinder($modules, $isFunction, $size, 0, 0);
        $this->drawFinder($modules, $isFunction, $size, 0, $size - 7);
        $this->drawFinder($modules, $isFunction, $size, $size - 7, 0);

        // Timing patterns along row 6 and column 6
        for ($i = 8; $i < $size - 8; $i++) {
            $bit = ($i % 2 === 0) ? 1 : 0;
            $modules[6][$i] = $bit;
            $isFunction[6][$i] = true;
            $modules[$i][6] = $bit;
            $isFunction[$i][6] = true;
        }

        // Alignment patterns (skip corners occupied by finders)
        foreach ($alignCenters as $r) {
            foreach ($alignCenters as $c) {
                if (($r === 6 && $c === 6) || ($r === 6 && $c >= $size - 8) || ($r >= $size - 8 && $c === 6)) {
                    continue;
                }
                $this->drawAlignment($modules, $isFunction, $r, $c);
            }
        }

        // Fixed dark module
        $modules[$size - 8][8] = 1;
        $isFunction[$size - 8][8] = true;

        // Reserve format information cells (populated per candidate mask later)
        for ($i = 0; $i < 9; $i++) {
            if ($i !== 6) {
                $modules[8][$i] = 0;
                $isFunction[8][$i] = true;
                $modules[$i][8] = 0;
                $isFunction[$i][8] = true;
            }
        }
        for ($i = 0; $i < 8; $i++) {
            $modules[8][$size - 1 - $i] = 0;
            $isFunction[8][$size - 1 - $i] = true;
            if ($i < 7) {
                $modules[$size - 1 - $i][8] = 0;
                $isFunction[$size - 1 - $i][8] = true;
            }
        }
    }

    /**
     * @param array<int, array<int, int>> $modules
     * @param array<int, array<int, bool>> $isFunction
     */
    private function drawFinder(array &$modules, array &$isFunction, int $size, int $top, int $left): void
    {
        for ($dr = -1; $dr <= 7; $dr++) {
            for ($dc = -1; $dc <= 7; $dc++) {
                $r = $top + $dr;
                $c = $left + $dc;
                if ($r < 0 || $r >= $size || $c < 0 || $c >= $size) {
                    continue;
                }
                $inBorder = ($dr === -1 || $dr === 7 || $dc === -1 || $dc === 7);
                $inOuter = ($dr === 0 || $dr === 6 || $dc === 0 || $dc === 6);
                $inCore = ($dr >= 2 && $dr <= 4 && $dc >= 2 && $dc <= 4);

                $modules[$r][$c] = (!$inBorder && ($inOuter || $inCore)) ? 1 : 0;
                $isFunction[$r][$c] = true;
            }
        }
    }

    /**
     * @param array<int, array<int, int>> $modules
     * @param array<int, array<int, bool>> $isFunction
     */
    private function drawAlignment(array &$modules, array &$isFunction, int $centerR, int $centerC): void
    {
        for ($dr = -2; $dr <= 2; $dr++) {
            for ($dc = -2; $dc <= 2; $dc++) {
                $dist = max(abs($dr), abs($dc));
                $modules[$centerR + $dr][$centerC + $dc] = ($dist === 2 || $dist === 0) ? 1 : 0;
                $isFunction[$centerR + $dr][$centerC + $dc] = true;
            }
        }
    }

    /**
     * @param array<int, array<int, int>> $modules
     * @param array<int, array<int, bool>> $isFunction
     * @param array<int, int> $stream
     */
    private function placeCodewordBits(array &$modules, array $isFunction, int $size, array $stream): void
    {
        $bitIdx = 0;
        $totalBits = count($stream) * 8;
        $upward = true;

        for ($right = $size - 1; $right >= 1; $right -= 2) {
            if ($right === 6) {
                $right = 5;
            }
            for ($step = 0; $step < $size; $step++) {
                $r = $upward ? ($size - 1 - $step) : $step;
                for ($offset = 0; $offset < 2; $offset++) {
                    $c = $right - $offset;
                    if ($isFunction[$r][$c]) {
                        continue;
                    }
                    $bit = 0;
                    if ($bitIdx < $totalBits) {
                        $byte = $stream[$bitIdx >> 3];
                        $bit = ($byte >> (7 - ($bitIdx & 7))) & 1;
                    }
                    $modules[$r][$c] = $bit;
                    $bitIdx++;
                }
            }
            $upward = !$upward;
        }
    }

    /**
     * @param array<int, array<int, int>> $modules
     * @param array<int, array<int, bool>> $isFunction
     * @return array<int, array<int, int>>
     */
    private function applyMaskAndFormat(array $modules, array $isFunction, int $size, int $mask): array
    {
        for ($r = 0; $r < $size; $r++) {
            for ($c = 0; $c < $size; $c++) {
                if (!$isFunction[$r][$c] && $this->shouldFlip($mask, $r, $c)) {
                    $modules[$r][$c] ^= 1;
                }
            }
        }

        // ECC Level M = 00 (2 bits), followed by 3-bit mask ID
        $data5 = (0b00 << 3) | $mask;
        $rem = $data5 << 10;
        for ($i = 14; $i >= 10; $i--) {
            if (($rem & (1 << $i)) !== 0) {
                $rem ^= (0x537 << ($i - 10));
            }
        }
        $formatBits = (($data5 << 10) | $rem) ^ 0x5412;

        // First copy around top-left finder
        for ($i = 0; $i <= 5; $i++) {
            $modules[8][$i] = ($formatBits >> (14 - $i)) & 1;
        }
        $modules[8][7] = ($formatBits >> 8) & 1;
        $modules[8][8] = ($formatBits >> 7) & 1;
        $modules[7][8] = ($formatBits >> 6) & 1;
        for ($i = 9; $i < 15; $i++) {
            $modules[14 - $i][8] = ($formatBits >> (14 - $i)) & 1;
        }

        // Second copy along bottom-left and top-right
        for ($i = 0; $i < 7; $i++) {
            $modules[$size - 1 - $i][8] = ($formatBits >> (14 - $i)) & 1;
        }
        for ($i = 7; $i < 15; $i++) {
            $modules[8][$size - 15 + $i] = ($formatBits >> (14 - $i)) & 1;
        }

        return $modules;
    }

    private function shouldFlip(int $mask, int $r, int $c): bool
    {
        return match ($mask) {
            0 => (($r + $c) % 2) === 0,
            1 => ($r % 2) === 0,
            2 => ($c % 3) === 0,
            3 => (($r + $c) % 3) === 0,
            4 => (((intdiv($r, 2) + intdiv($c, 3)) % 2) === 0),
            5 => ((($r * $c) % 2) + (($r * $c) % 3)) === 0,
            6 => (((($r * $c) % 2) + (($r * $c) % 3)) % 2) === 0,
            7 => ((((($r + $c) % 2) + (($r * $c) % 3)) % 2) === 0),
            default => false,
        };
    }

    /**
     * Evaluate ISO/IEC 18004 mask penalty across the four rules.
     *
     * @param array<int, array<int, int>> $matrix
     */
    private function scorePenalty(array $matrix, int $size): int
    {
        $penalty = 0;

        // N1: 5+ consecutive same-color modules in rows and columns
        for ($r = 0; $r < $size; $r++) {
            $rowRun = 1;
            $colRun = 1;
            for ($c = 1; $c < $size; $c++) {
                if ($matrix[$r][$c] === $matrix[$r][$c - 1]) {
                    $rowRun++;
                    if ($rowRun === 5) {
                        $penalty += 3;
                    } elseif ($rowRun > 5) {
                        $penalty += 1;
                    }
                } else {
                    $rowRun = 1;
                }

                if ($matrix[$c][$r] === $matrix[$c - 1][$r]) {
                    $colRun++;
                    if ($colRun === 5) {
                        $penalty += 3;
                    } elseif ($colRun > 5) {
                        $penalty += 1;
                    }
                } else {
                    $colRun = 1;
                }
            }
        }

        // N2: 2x2 uniform blocks
        for ($r = 0; $r < $size - 1; $r++) {
            for ($c = 0; $c < $size - 1; $c++) {
                $v = $matrix[$r][$c];
                if ($v === $matrix[$r][$c + 1] && $v === $matrix[$r + 1][$c] && $v === $matrix[$r + 1][$c + 1]) {
                    $penalty += 3;
                }
            }
        }

        // N4: dark ratio deviation from 50%
        $dark = 0;
        for ($r = 0; $r < $size; $r++) {
            for ($c = 0; $c < $size; $c++) {
                if ($matrix[$r][$c] === 1) {
                    $dark++;
                }
            }
        }
        $total = $size * $size;
        $pct = ($dark * 100) / $total;
        $penalty += intdiv((int) abs($pct - 50), 5) * 10;

        return $penalty;
    }

    private function pngChunk(string $type, string $data): string
    {
        return pack('N', strlen($data)) . $type . $data . pack('N', crc32($type . $data));
    }
}
