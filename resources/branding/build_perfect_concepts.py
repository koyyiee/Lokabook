import os
import math

os.makedirs("resources/branding/final", exist_ok=True)

# ------------------------------------------------------------------------------
# CONCEPT A: "The Horizon Fold"
# Mark type: Letterform / Monogram
# Idea: Origami travel fold forming an L from an upright departure pillar
#       and a forward horizon wing, separated by an exact 45° diagonal slit.
# ------------------------------------------------------------------------------
concept_a_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-a">
  <title id="title-a">LokaBook Concept A - The Horizon Fold</title>
  <!-- Departure Pillar (upright stem with smooth semicircular cap and 45-deg angled base) -->
  <path fill="#000000" d="
    M 76 36
    A 28 28 0 0 1 104 64
    L 104 150
    L 48 206
    L 48 64
    A 28 28 0 0 1 76 36
    Z
  "/>
  <!-- Horizon Runner (forward travel wing with 45-deg angled takeoff seam and semicircular nose) -->
  <path fill="#000000" d="
    M 118 162
    L 186 162
    A 28 28 0 0 1 214 190
    A 28 28 0 0 1 186 218
    L 62 218
    Z
  "/>
</svg>'''

# ------------------------------------------------------------------------------
# CONCEPT B: "The Waypoint Swift"
# Mark type: Abstract / Symbol
# Idea: Synthesis of destination map pin and soaring avian wings (Traveloka heritage)
#       with a central navigation portal.
# ------------------------------------------------------------------------------
concept_b_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-b">
  <title id="title-b">LokaBook Concept B - The Waypoint Swift</title>
  <!-- Outer aerodynamic pin/swift silhouette with central circular aperture -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 128 36
    C 176 36 214 74 214 122
    C 214 164 174 200 128 226
    C 82 200 42 164 42 122
    C 42 74 80 36 128 36
    Z
    M 128 72
    C 100 72 78 94 78 122
    C 78 150 100 172 128 172
    C 156 172 178 150 178 122
    C 178 94 156 72 128 72
    Z
    M 128 92
    L 148 144
    L 128 134
    L 108 144
    Z
  "/>
</svg>'''

# Let's also create an alternative Concept B with dual sweeping wings:
concept_b_wings_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-b">
  <title id="title-b">LokaBook Concept B - The Waypoint Swift</title>
  <!-- Left Wing (curves from destination pin tip to left wingtip) -->
  <path fill="#000000" d="
    M 128 224
    C 120 186 92 144 64 116
    C 42 94 36 72 36 56
    C 36 46 44 40 52 40
    C 74 40 104 66 122 96
    L 122 224
    Z
  "/>
  <!-- Right Wing (mirrored) -->
  <path fill="#000000" d="
    M 128 224
    C 136 186 164 144 192 116
    C 214 94 220 72 220 56
    C 220 46 212 40 204 40
    C 182 40 152 66 134 96
    L 134 224
    Z
  "/>
  <!-- Central Destination Sun / Waypoint -->
  <circle cx="128" cy="54" r="16" fill="#000000"/>
</svg>'''

# ------------------------------------------------------------------------------
# CONCEPT C: "The Compass Horizon"
# Mark type: Geometric Emblem / Navigation Vector
# Idea: Precision horizon portal with a 45° forward travel needle that cuts
#       through the perimeter, symbolizing seamless, boundless booking.
# ------------------------------------------------------------------------------
concept_c_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-c">
  <title id="title-c">LokaBook Concept C - The Compass Horizon</title>
  <!-- Precision circular horizon ring with 45-degree diagonal flight vector -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 128 32
    A 96 96 0 1 1 127.9 32
    Z
    M 128 58
    A 70 70 0 1 0 128.1 58
    Z
    M 128 78
    L 174 124
    L 142 124
    L 142 178
    L 114 178
    L 114 124
    L 82 124
    Z
  "/>
</svg>'''

# Let's create an even sleeker Concept C:
# An aerodynamic 45° compass chevron / aircraft vector inside a minimalist ring:
concept_c_compass_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-c">
  <title id="title-c">LokaBook Concept C - The Compass Horizon</title>
  <!-- Horizon Ring (26px uniform band) -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 128 36
    A 92 92 0 1 1 127.9 36
    Z
    M 128 64
    A 64 64 0 1 0 128.1 64
    Z
  "/>
  <!-- Dynamic 45-degree Compass Jet Vector pointing to northeast (arrival/future) -->
  <path fill="#000000" d="
    M 168 88
    L 168 152
    L 144 136
    L 104 168
    L 88 152
    L 120 112
    L 104 88
    Z
  "/>
</svg>'''

with open("resources/branding/final/concept-a.svg", "w") as f:
    f.write(concept_a_svg)

with open("resources/branding/final/concept-b.svg", "w") as f:
    f.write(concept_b_svg)

with open("resources/branding/final/concept-c.svg", "w") as f:
    f.write(concept_c_compass_svg)

print("Saved final concepts A, B, C")
