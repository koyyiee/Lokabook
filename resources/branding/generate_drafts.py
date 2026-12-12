import os
import math

os.makedirs("resources/branding", exist_ok=True)

# ==============================================================================
# CONCEPT A: "The Horizon L"
# Mark type: Letterform / Monogram
# Idea: Dynamic folded L formed by a vertical travel anchor and a forward flight wing.
# Geometry: Pure solids with 45-degree angled fold and 24px corner fillets.
# ==============================================================================
concept_a_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-a">
  <title id="title-a">LokaBook Concept A - Horizon L</title>
  <!-- Vertical travel pillar with smooth top terminal -->
  <path fill="#000000" d="
    M 56 64
    A 28 28 0 0 1 112 64
    L 112 188
    A 16 16 0 0 1 96 204
    L 72 204
    A 16 16 0 0 1 56 188
    Z
  "/>
  <!-- Forward flight wing / horizon runner at 45 degree takeoff angle -->
  <path fill="#000000" d="
    M 100 148
    L 184 148
    A 28 28 0 0 1 212 176
    A 28 28 0 0 1 184 204
    L 100 204
    A 16 16 0 0 1 84 188
    L 84 164
    A 16 16 0 0 1 100 148
    Z
  "/>
  <!-- Complementary forward arrow facet / travel compass needle in upper right -->
  <path fill="#000000" d="
    M 148 64
    L 204 64
    A 12 12 0 0 1 216 76
    L 216 132
    L 188 104
    L 148 104
    Z
  "/>
</svg>'''

# ==============================================================================
# CONCEPT A v2 (Cleaner single unified silhouette with internal negative space):
# An iconic bold 'L' with a 45-degree supersonic aerodynamic cut
# ==============================================================================
concept_a_v2_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-a">
  <title id="title-a">LokaBook Concept A - Horizon L</title>
  <!-- Monogram L with forward-angled aerodynamic fold (negative space 45-deg notch) -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 84 36
    A 28 28 0 0 1 112 64
    L 112 144
    L 184 144
    A 28 28 0 0 1 212 172
    L 212 176
    A 28 28 0 0 1 184 204
    L 84 204
    A 28 28 0 0 1 56 176
    L 56 64
    A 28 28 0 0 1 84 36
    Z
    M 112 88
    L 168 144
    L 112 144
    Z
  "/>
</svg>'''

# ==============================================================================
# CONCEPT B: "The Waypoint Crest"
# Mark type: Abstract / Symbol
# Idea: Synthesis of Map Pin (Loka) + Open Pages (Book) + Flight Wing
# Geometry: Strict bilateral symmetry, smooth arcs, central waypoint ring
# ==============================================================================
concept_b_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-b">
  <title id="title-b">LokaBook Concept B - Waypoint Crest</title>
  <!-- Symmetrical travel crest combining location pin silhouette with open passport pages and central portal -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 128 32
    C 176 32 216 72 216 120
    C 216 156 188 192 128 224
    C 68 192 40 156 40 120
    C 40 72 80 32 128 32
    Z
    M 128 72
    C 102 72 80 94 80 120
    C 80 146 102 168 128 168
    C 154 168 176 146 176 120
    C 176 94 154 72 128 72
    Z
    M 128 136
    L 112 188
    L 128 176
    L 144 188
    Z
  "/>
</svg>'''

# Let's refine Concept B to be even more poetic and sleek:
# Symmetrical twin wings curling into a pin with negative space compass diamond:
concept_b_v2_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-b">
  <title id="title-b">LokaBook Concept B - Waypoint Crest</title>
  <path fill-rule="evenodd" fill="#000000" d="
    M 128 32
    C 180 32 216 74 216 124
    C 216 168 176 206 128 228
    C 80 206 40 168 40 124
    C 40 74 76 32 128 32
    Z
    M 128 76
    C 104 76 84 96 84 120
    C 84 144 104 164 128 164
    C 152 164 172 144 172 120
    C 172 96 152 76 128 76
    Z
  "/>
</svg>'''

# ==============================================================================
# CONCEPT C: "The Journey Loop"
# Mark type: Monoline / Connected Journey
# Idea: Continuous ribbon connecting origin to destination, forming L + compass loop
# Geometry: Uniform 28px stroke with rounded caps and 90/180-deg circular arcs
# ==============================================================================
concept_c_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-c">
  <title id="title-c">LokaBook Concept C - Journey Loop</title>
  <!-- Continuous ribbon of travel: vertical stem into horizon loop with waypoint eye -->
  <path fill="none" stroke="#000000" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" d="
    M 68 44
    L 68 160
    A 36 36 0 0 0 104 196
    L 164 196
    A 36 36 0 0 0 200 160
    A 36 36 0 0 0 164 124
    L 120 124
  "/>
  <!-- Central waypoint coordinate dot -->
  <circle cx="164" cy="160" r="14" fill="#000000"/>
</svg>'''

# Write test files
with open("resources/branding/concept-a.svg", "w") as f:
    f.write(concept_a_v2_svg)

with open("resources/branding/concept-b.svg", "w") as f:
    f.write(concept_b_v2_svg)

with open("resources/branding/concept-c.svg", "w") as f:
    f.write(concept_c_svg)

print("Saved raw concepts A, B, C")
