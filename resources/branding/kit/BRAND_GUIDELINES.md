# LokaBook - Logo & Identity Guidelines (Compact)

Panduan praktis identitas visual resmi LokaBook untuk desainer, developer, dan mitra eksternal.

---

## 1. The Logo
- **Konsep & Filosofi:** **The Horizon Fold** — Monogram huruf **L** arsitektural yang menyatukan tiang keberangkatan (*departure pillar*) dan sayap penjelajahan (*forward horizon wing*) dengan lipatan isometrik 45 derajat (mencerminkan tiket / e-voucher yang terlipat rapi serta sudut lepas landas perjalanan).
- **Format Resmi:**
  - **Primary Horizontal Lockup:** Simbol + Wordmark (proporsi 4.3 : 1) untuk header website, tiket PDF, dan kop surat.
  - **Standalone Symbol:** Simbol tunggal (256x256) untuk avatar profil, favicon tab, dan app icon.
  - **Stacked Lockup:** Simbol di atas teks untuk merchandise, tote bag, dan signage toko.
- **Master Files:** Tersedia dalam format vektor presisi (`SVG`) dan raster beresolusi tinggi (`PNG`) di `resources/branding/kit/dist/`.

---

## 2. Clear Space (Area Aman)
Jaga jarak minimum sebesar **1X** di sekeliling logo pada seluruh sisinya, di mana **X** = lebar tiang vertikal simbol (atau setengah tinggi huruf kapital L pada wordmark). Area ini tidak boleh dimasuki oleh teks, foto ramai, atau elemen grafis lain.

---

## 3. Minimum Reproduction Size
| Versi | Digital / Screen | Cetak / Print | Catatan |
|---|---|---|---|
| **Horizontal Lockup** | 120 px lebar | 30 mm lebar | Untuk header dan kop surat |
| **Standalone Symbol** | 24 px tinggi | 8 mm tinggi | Gunakan `lokabook-symbol.svg` |
| **Micro / Favicon** | 16 px × 16 px | - | Gunakan `lokabook-symbol-small.svg` / `favicon.ico` |

---

## 4. Official Color Palette
| Peran Warna | Nama | HEX | RGB | CMYK | Penggunaan |
|---|---|---|---|---|---|
| **Primary Brand** | Traveloka Blue | `#0194F3` | `1, 148, 243` | `75, 34, 0, 0` | Tiang vertikal simbol, teks 'Book', navigasi aktif |
| **Accent Action** | Action Orange | `#FF5E1F` | `255, 94, 31` | `0, 75, 90, 0` | Sayap horizontal simbol, tombol aksi konversi (CTA) |
| **Primary Text** | Midnight Navy | `#0F172A` | `15, 23, 42` | `85, 75, 50, 65` | Teks 'Loka' pada latar terang, headline dokumen |
| **Light Surface** | Soft Sky Blue | `#E8F6FF` | `232, 246, 255` | `8, 2, 0, 0` | Container badge, latar belakang aksen |
| **Dark Surface** | Deep Charcoal | `#020617` | `2, 6, 23` | `90, 80, 60, 85` | Latar gelap resmi (gunakan varian white-reversed) |

### Pasangan Latar Belakang yang Diizinkan:
1. **Full Colour pada Latar Putih / Abu Terang:** Pilihan utama untuk antarmuka digital dan dokumen cetak.
2. **Reversed (White & Sky Blue) pada Latar Biru / Gelap:** Gunakan `lokabook-lockup-horizontal-white.svg`.
3. **Monochrome (Black / One-Color):** Untuk stempel, faktur hitam-putih, atau media single-color.

---

## 5. Typography
- **Primary Typeface:** **Plus Jakarta Sans** (Weights: Regular 400, Medium 500, SemiBold 600, Bold 700, ExtraBold 800).
- **Fallback Web Font Stack:** `Plus Jakarta Sans, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif`.
- **Wordmark Note:** Wordmark "LokaBook" telah di-outline ke dalam path vektor geometris. Jangan mengetik ulang logo menggunakan teks mentah.

---

## 6. Brand Don'ts (Larangan Penggunaan)
- ❌ **Jangan meregangkan atau mendistorsi** proporsi aspek rasio logo (selalu tekan `Shift` saat mengubah ukuran).
- ❌ **Jangan memutar** simbol atau lockup ke sudut acak.
- ❌ **Jangan menambahkan efek visual murahan** seperti drop shadow berlebihan, bevel emboss 3D, atau outline gradien neon.
- ❌ **Jangan mengubah posisi relatif** antara simbol dan wordmark di luar varian horizontal dan stacked yang telah ditentukan.
- ❌ **Jangan mengubah kombinasi warna** di luar panduan resmi (misal: membalik oranye menjadi tiang dan biru menjadi sayap).
- ❌ **Jangan meletakkan logo penuh warna di atas foto yang ramai** tanpa lapisan kartu pelindung (*scrim* / *tile*).

---

## 7. Lokasi File Master
- Simbol Master: `resources/branding/kit/lokabook-symbol.svg`
- Horizontal Lockup: `resources/branding/kit/lokabook-lockup-horizontal.svg`
- Web Icons Kit (Favicon, Apple Touch, PWA): `resources/branding/kit/dist/symbol/`
- Presentation Board & Slides: `resources/branding/kit/presentation.html` & `resources/branding/kit/slides/`
