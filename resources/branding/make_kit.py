import os
import math

os.makedirs("resources/branding/kit", exist_ok=True)

# ------------------------------------------------------------------------------
# 1. Master Symbols
# ------------------------------------------------------------------------------

# Master Full Colour: Blue #0194F3 (departure) + Orange #FF5E1F (forward takeoff)
symbol_color = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-sym">
  <title id="title-sym">LokaBook Symbol</title>
  <!-- Departure Pillar in Traveloka Blue -->
  <path fill="#0194F3" d="
    M 76 36
    A 28 28 0 0 1 104 64
    L 104 150
    L 48 206
    L 48 64
    A 28 28 0 0 1 76 36
    Z
  "/>
  <!-- Forward Takeoff Wing in Action Orange -->
  <path fill="#FF5E1F" d="
    M 118 162
    L 186 162
    A 28 28 0 0 1 214 190
    A 28 28 0 0 1 186 218
    L 62 218
    Z
  "/>
</svg>'''

# Master Monochrome Blue
symbol_mono = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-sym-m">
  <title id="title-sym-m">LokaBook Symbol (Monochrome)</title>
  <path fill="#0194F3" d="
    M 76 36
    A 28 28 0 0 1 104 64
    L 104 150
    L 48 206
    L 48 64
    A 28 28 0 0 1 76 36
    Z
  "/>
  <path fill="#0194F3" d="
    M 118 162
    L 186 162
    A 28 28 0 0 1 214 190
    A 28 28 0 0 1 186 218
    L 62 218
    Z
  "/>
</svg>'''

# Master Black
symbol_black = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-sym-b">
  <title id="title-sym-b">LokaBook Symbol (Black)</title>
  <path fill="#000000" d="
    M 76 36
    A 28 28 0 0 1 104 64
    L 104 150
    L 48 206
    L 48 64
    A 28 28 0 0 1 76 36
    Z
  "/>
  <path fill="#000000" d="
    M 118 162
    L 186 162
    A 28 28 0 0 1 214 190
    A 28 28 0 0 1 186 218
    L 62 218
    Z
  "/>
</svg>'''

# Master White (Reversed)
symbol_white = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-sym-w">
  <title id="title-sym-w">LokaBook Symbol (White)</title>
  <path fill="#FFFFFF" d="
    M 76 36
    A 28 28 0 0 1 104 64
    L 104 150
    L 48 206
    L 48 64
    A 28 28 0 0 1 76 36
    Z
  "/>
  <path fill="#FFFFFF" d="
    M 118 162
    L 186 162
    A 28 28 0 0 1 214 190
    A 28 28 0 0 1 186 218
    L 62 218
    Z
  "/>
</svg>'''

# Small-Size Cut (Optimized for 16px/24px/32px with wider diagonal gap and optical stroke weight)
symbol_small = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-sym-s">
  <title id="title-sym-s">LokaBook Symbol (Small Size Cut)</title>
  <path fill="#0194F3" d="
    M 76 32
    A 30 30 0 0 1 106 62
    L 106 142
    L 46 202
    L 46 62
    A 30 30 0 0 1 76 32
    Z
  "/>
  <path fill="#FF5E1F" d="
    M 126 164
    L 186 164
    A 30 30 0 0 1 216 194
    A 30 30 0 0 1 186 224
    L 66 224
    Z
  "/>
</svg>'''

with open("resources/branding/kit/lokabook-symbol.svg", "w") as f:
    f.write(symbol_color)
with open("resources/branding/kit/lokabook-symbol-mono.svg", "w") as f:
    f.write(symbol_mono)
with open("resources/branding/kit/lokabook-symbol-black.svg", "w") as f:
    f.write(symbol_black)
with open("resources/branding/kit/lokabook-symbol-white.svg", "w") as f:
    f.write(symbol_white)
with open("resources/branding/kit/lokabook-symbol-small.svg", "w") as f:
    f.write(symbol_small)

# ------------------------------------------------------------------------------
# 2. Custom Geometric Wordmark & Lockups
# ------------------------------------------------------------------------------

wordmark_color_paths = '''
  <!-- L -->
  <path fill="#0F172A" d="M 280 64 L 310 64 L 310 142 L 354 142 L 354 168 L 280 168 Z"/>
  <!-- o -->
  <path fill-rule="evenodd" fill="#0F172A" d="
    M 406 92
    C 428 92 446 110 446 132
    C 446 154 428 172 406 172
    C 384 172 366 154 366 132
    C 366 110 384 92 406 92
    Z
    M 406 116
    C 396 116 388 123 388 132
    C 388 141 396 148 406 148
    C 416 148 424 141 424 132
    C 424 123 416 116 406 116
    Z
  "/>
  <!-- k -->
  <path fill="#0F172A" d="
    M 466 64 L 492 64 L 492 122 L 526 94 L 560 94 L 518 128 L 564 168 L 530 168 L 492 134 L 492 168 L 466 168 Z
  "/>
  <!-- a -->
  <path fill-rule="evenodd" fill="#0F172A" d="
    M 614 92
    C 634 92 648 104 648 122
    L 648 168
    L 624 168
    L 624 156
    C 616 166 604 172 590 172
    C 572 172 558 160 558 144
    C 558 126 574 116 600 114
    L 624 112
    L 624 110
    C 624 102 616 97 604 97
    C 592 97 584 102 580 108
    L 564 96
    C 574 84 592 78 614 78
    Z
    M 624 130
    L 602 132
    C 588 134 582 138 582 144
    C 582 150 588 154 598 154
    C 612 154 624 144 624 132
    Z
  "/>
  <!-- B -->
  <path fill-rule="evenodd" fill="#0194F3" d="
    M 676 64
    L 724 64
    C 742 64 756 74 756 90
    C 756 102 748 110 736 114
    C 752 118 762 128 762 142
    C 762 158 748 168 726 168
    L 676 168
    Z
    M 704 86
    L 704 104
    L 720 104
    C 728 104 734 100 734 95
    C 734 90 728 86 720 86
    Z
    M 704 124
    L 704 146
    L 722 146
    C 730 146 738 142 738 135
    C 738 128 730 124 722 124
    Z
  "/>
  <!-- o -->
  <path fill-rule="evenodd" fill="#0194F3" d="
    M 806 92
    C 828 92 846 110 846 132
    C 846 154 828 172 806 172
    C 784 172 766 154 766 132
    C 766 110 784 92 806 92
    Z
    M 806 116
    C 796 116 788 123 788 132
    C 788 141 796 148 806 148
    C 816 148 824 141 824 132
    C 824 123 816 116 806 116
    Z
  "/>
  <!-- o -->
  <path fill-rule="evenodd" fill="#0194F3" d="
    M 896 92
    C 918 92 936 110 936 132
    C 936 154 918 172 896 172
    C 874 172 856 154 856 132
    C 856 110 874 92 896 92
    Z
    M 896 116
    C 886 116 878 123 878 132
    C 878 141 886 148 896 148
    C 906 148 914 141 914 132
    C 914 123 906 116 896 116
    Z
  "/>
  <!-- k -->
  <path fill="#0194F3" d="
    M 954 64 L 980 64 L 980 122 L 1014 94 L 1048 94 L 1006 128 L 1052 168 L 1018 168 L 980 134 L 980 168 L 954 168 Z
  "/>
'''

# Master Horizontal Lockup (ViewBox 0 0 1100 256)
horizontal_lockup_color = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 256" width="1100" height="256" role="img" aria-labelledby="title-lockup">
  <title id="title-lockup">LokaBook Primary Horizontal Logo</title>
  <!-- Symbol component -->
  <g transform="translate(20, 0)">
    <!-- Departure Pillar -->
    <path fill="#0194F3" d="
      M 76 36
      A 28 28 0 0 1 104 64
      L 104 150
      L 48 206
      L 48 64
      A 28 28 0 0 1 76 36
      Z
    "/>
    <!-- Forward Wing -->
    <path fill="#FF5E1F" d="
      M 118 162
      L 186 162
      A 28 28 0 0 1 214 190
      A 28 28 0 0 1 186 218
      L 62 218
      Z
    "/>
  </g>
  <!-- Wordmark component -->
  {wordmark_color_paths}
</svg>'''

# Reversed White Horizontal Lockup (for dark backgrounds)
wordmark_white_paths = wordmark_color_paths.replace('#0F172A', '#FFFFFF').replace('#0194F3', '#38BDF8')
horizontal_lockup_white = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 256" width="1100" height="256" role="img" aria-labelledby="title-lockup-w">
  <title id="title-lockup-w">LokaBook Horizontal Logo (White Reversed)</title>
  <g transform="translate(20, 0)">
    <path fill="#38BDF8" d="
      M 76 36
      A 28 28 0 0 1 104 64
      L 104 150
      L 48 206
      L 48 64
      A 28 28 0 0 1 76 36
      Z
    "/>
    <path fill="#FF5E1F" d="
      M 118 162
      L 186 162
      A 28 28 0 0 1 214 190
      A 28 28 0 0 1 186 218
      L 62 218
      Z
    "/>
  </g>
  {wordmark_white_paths}
</svg>'''

# Stacked Square Lockup (ViewBox 0 0 512 512)
# Symbol is centered at top (200x200), wordmark scaled and centered below
# Wordmark spans x=280..1052 (width 772). Scaled by 0.55 gives width 424.6.
# Centered in 512: (512 - 424.6) / 2 = 43.7 -> offset_x = 43.7 - 280*0.55 = 43.7 - 154 = -110.3
# Symbol spans x=48..214 (width 166). Scaled by 0.95 gives width 157.7.
# Centered in 512: (512 - 157.7) / 2 = 177.15 -> offset_x = 177.15 - 48*0.95 = 177.15 - 45.6 = 131.55
stacked_lockup_color = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-labelledby="title-stacked">
  <title id="title-stacked">LokaBook Stacked Square Logo</title>
  <!-- Symbol centered at top -->
  <g transform="translate(132, 28) scale(0.95)">
    <path fill="#0194F3" d="
      M 76 36
      A 28 28 0 0 1 104 64
      L 104 150
      L 48 206
      L 48 64
      A 28 28 0 0 1 76 36
      Z
    "/>
    <path fill="#FF5E1F" d="
      M 118 162
      L 186 162
      A 28 28 0 0 1 214 190
      A 28 28 0 0 1 186 218
      L 62 218
      Z
    "/>
  </g>
  <!-- Wordmark scaled and centered below -->
  <g transform="translate(-110, 276) scale(0.55)">
    {wordmark_color_paths}
  </g>
</svg>'''

# Wordmark only SVG (ViewBox 0 0 820 180)
# Wordmark spans x=280..1052. Shift left by 260 -> 20..792 in 820 canvas
wordmark_standalone = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 180" width="820" height="180" role="img" aria-labelledby="title-wm">
  <title id="title-wm">LokaBook Wordmark</title>
  <g transform="translate(-260, -10)">
    {wordmark_color_paths}
  </g>
</svg>'''

with open("resources/branding/kit/lokabook-lockup-horizontal.svg", "w") as f:
    f.write(horizontal_lockup_color)
with open("resources/branding/kit/lokabook-lockup-horizontal-white.svg", "w") as f:
    f.write(horizontal_lockup_white)
with open("resources/branding/kit/lokabook-lockup-stacked.svg", "w") as f:
    f.write(stacked_lockup_color)
with open("resources/branding/kit/lokabook-wordmark.svg", "w") as f:
    f.write(wordmark_standalone)

print("Saved all master SVGs to resources/branding/kit")
