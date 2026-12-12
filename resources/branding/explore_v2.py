import os

os.makedirs("resources/branding/v2", exist_ok=True)

# ------------------------------------------------------------------------------
# CONCEPT 1 v2: "The Aerofoil L"
# Dynamic monogram L with an upward aerodynamic 30-deg takeoff winglet
# ------------------------------------------------------------------------------
concept_1_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-1">
  <title id="title-1">LokaBook Concept 1 - Aerofoil L</title>
  <!-- Monogram L with forward aerodynamic flight contour -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 80 40
    C 62 40 48 54 48 72
    L 48 184
    C 48 202 62 216 80 216
    L 196 216
    C 210 216 220 204 218 190
    L 208 124
    C 206 112 194 104 182 106
    L 144 112
    C 134 114 126 122 124 132
    L 116 168
    L 96 168
    L 96 72
    C 96 54 82 40 80 40
    Z
  "/>
</svg>'''

# Let's also create an even cleaner geometric Origami Ticket / Folding Plane 'L':
# Two interlocking folded bands with exact 45-degree isometric geometry:
concept_1_folded_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-1">
  <title id="title-1">LokaBook Concept 1 - The Horizon Fold</title>
  <!-- Vertical travel pillar -->
  <path fill="#000000" d="
    M 80 36
    A 28 28 0 0 1 108 64
    L 108 196
    A 20 20 0 0 1 88 216
    L 80 216
    A 28 28 0 0 1 52 188
    L 52 64
    A 28 28 0 0 1 80 36
    Z
  "/>
  <!-- Forward horizon wing launching from the L junction -->
  <path fill="#000000" d="
    M 92 148
    L 188 148
    A 34 34 0 0 1 222 182
    A 34 34 0 0 1 188 216
    L 112 216
    A 20 20 0 0 1 92 196
    Z
  "/>
  <!-- Dynamic negative-space travel arrow floating in upper quadrant -->
  <path fill="#000000" d="
    M 148 60
    L 204 60
    A 12 12 0 0 1 216 72
    L 216 128
    L 192 104
    L 148 104
    Z
  "/>
</svg>'''

# ------------------------------------------------------------------------------
# CONCEPT 2 v2: "The Loka Wings / Open Passport Crest"
# Symmetrical synthesis of open pages + map pin needle + soaring bird wings
# ------------------------------------------------------------------------------
concept_2_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-2">
  <title id="title-2">LokaBook Concept 2 - The Loka Crest</title>
  <!-- Left Wing / Page -->
  <path fill="#000000" d="
    M 128 220
    C 124 190 100 148 76 124
    C 56 104 44 80 44 56
    C 44 48 50 42 58 42
    C 76 42 104 68 120 96
    L 124 104
    L 124 216
    Z
  "/>
  <!-- Right Wing / Page (Symmetrical) -->
  <path fill="#000000" d="
    M 128 220
    C 132 190 156 148 180 124
    C 200 104 212 80 212 56
    C 212 48 206 42 198 42
    C 180 42 152 68 136 96
    L 132 104
    L 132 216
    Z
  "/>
  <!-- Central Destination Pearl / Waypoint -->
  <circle cx="128" cy="56" r="18" fill="#000000"/>
</svg>'''

# ------------------------------------------------------------------------------
# CONCEPT 3 v2: "The Navigator Portal"
# A sleek geometric compass / waypoint ring with a 45-degree forward vector
# ------------------------------------------------------------------------------
concept_3_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-3">
  <title id="title-3">LokaBook Concept 3 - The Navigator</title>
  <!-- Outer precision horizon ring with 45-degree gateway gap -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 128 36
    C 178.8 36 220 77.2 220 128
    C 220 178.8 178.8 220 128 220
    C 77.2 220 36 178.8 36 128
    C 36 77.2 77.2 36 128 36
    Z
    M 128 66
    C 93.8 66 66 93.8 66 128
    C 66 162.2 93.8 190 128 190
    C 162.2 190 190 162.2 190 128
    C 190 93.8 162.2 66 128 66
    Z
  "/>
  <!-- Internal dynamic 45-degree compass arrow pointing to destination -->
  <polygon points="128,74 154,128 128,118 102,128" fill="#000000"/>
  <polygon points="128,182 102,128 128,138 154,128" fill="#000000" opacity="0.3"/>
</svg>'''

with open("resources/branding/v2/concept-1.svg", "w") as f:
    f.write(concept_1_folded_svg)

with open("resources/branding/v2/concept-2.svg", "w") as f:
    f.write(concept_2_svg)

with open("resources/branding/v2/concept-3.svg", "w") as f:
    f.write(concept_3_svg)

print("Saved v2 concepts")
