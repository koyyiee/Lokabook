import os

os.makedirs("resources/branding/v3", exist_ok=True)

# ==============================================================================
# CONCEPT A: "The Horizon L" (Letterform)
# Pure geometric L: an upright pillar + a forward runway wing with 45-deg notch
# ==============================================================================
concept_a_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-a">
  <title id="title-a">LokaBook Concept A - The Horizon L</title>
  <!-- Architectural L: Upright travel beacon and forward horizon runner -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 84 32
    A 36 36 0 0 1 120 68
    L 120 136
    L 176 136
    A 36 36 0 0 1 212 172
    A 36 36 0 0 1 176 208
    L 84 208
    A 36 36 0 0 1 48 172
    L 48 68
    A 36 36 0 0 1 84 32
    Z
    M 120 120
    L 172 172
    L 120 172
    Z
  "/>
</svg>'''

# Let's also build an ultra-clean modular Concept A variant (solid two-piece L with diagonal cut):
concept_a_solid_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-a">
  <title id="title-a">LokaBook Concept A - The Horizon L</title>
  <!-- Upright stem -->
  <path fill="#000000" d="
    M 78 32
    C 58 32 44 46 44 66
    L 44 190
    C 44 200 52 208 62 208
    L 112 208
    C 112 208 112 152 112 144
    C 112 136 106 130 98 130
    L 76 130
    L 76 66
    C 76 56 84 48 94 48
    L 106 48
    C 112 48 116 44 116 38
    L 116 38
    C 116 34 112 32 106 32
    Z
  "/>
</svg>'''

# Actually, let's create a pure, flawless geometric 'L' that feels like Swiss modernist graphic design:
# A vertical bar of width 56 with a semi-circular top (r=28), and a horizontal bar of width 56 with a semi-circular end (r=28),
# but at the intersection, an aerodynamic 45-degree wing fold!
concept_a_swiss_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-a">
  <title id="title-a">LokaBook Concept A - The Horizon L</title>
  <!-- Vertical pillar with rounded top -->
  <path fill="#000000" d="
    M 52 64
    A 32 32 0 0 1 116 64
    L 116 156
    L 52 156
    Z
  "/>
  <!-- Corner junction & forward wing runner with rounded nose -->
  <path fill="#000000" d="
    M 52 172
    L 176 172
    A 28 28 0 0 1 204 200
    A 28 28 0 0 1 176 228
    L 52 228
    A 28 28 0 0 1 24 200
    A 28 28 0 0 1 52 172
    Z
  "/>
  <!-- Forward navigation triangle (the take-off vector) -->
  <polygon points="132,64 196,128 132,128" fill="#000000"/>
</svg>'''

# Let's create an even more unified Concept A:
# A single-path Monogram 'L' where the top is a navigation beacon and the foot is a runway:
concept_a_runway_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-a">
  <title id="title-a">LokaBook Concept A - The Horizon L</title>
  <!-- Unified L with 45-degree aerodynamic takeoff notch -->
  <path fill="#000000" d="
    M 80 32
    C 60 32 44 48 44 68
    L 44 188
    C 44 208 60 224 80 224
    L 196 224
    C 212 224 224 212 224 196
    C 224 180 212 168 196 168
    L 124 168
    L 124 136
    L 172 136
    C 186 136 196 126 196 112
    C 196 98 186 88 172 88
    L 124 88
    L 124 68
    C 124 48 108 32 88 32
    Z
  "/>
</svg>'''

# Wait! Look at a fold:
# Imagine a ribbon: vertical band 56px wide, drops down, folds 45 degrees, runs horizontal 56px wide!
# Left edge: x=48, right edge: x=104. Top: y=36, Bottom: y=212.
# Horizontal: y=156 to y=212. Extends right to x=220.
# The fold: A diagonal line from (104, 156) down-left to (48, 212).
# In 2D, the two halves can have a subtle 6px gap along this 45-degree diagonal!
concept_a_origami_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-a">
  <title id="title-a">LokaBook Concept A - The Horizon L</title>
  <!-- Top Vertical Travel Pillar (rounded top, 45-deg angled bottom fold) -->
  <path fill="#000000" d="
    M 80 32
    A 32 32 0 0 1 112 64
    L 112 152
    L 48 216
    L 48 64
    A 32 32 0 0 1 80 32
    Z
  "/>
  <!-- Horizontal Horizon Runner (45-deg angled start, rounded forward nose) -->
  <path fill="#000000" d="
    M 124 164
    L 184 164
    A 26 26 0 0 1 210 190
    A 26 26 0 0 1 184 216
    L 72 216
    Z
  "/>
</svg>'''

# ==============================================================================
# CONCEPT B: "The Waypoint Swift" (Abstract Symbol)
# Map Pin + Soaring Swift / Wing + Central Aperture
# ==============================================================================
concept_b_swift_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-b">
  <title id="title-b">LokaBook Concept B - The Waypoint Swift</title>
  <!-- Symmetrical wings converging into a waypoint pin with central portal -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 128 40
    C 174 40 212 78 212 124
    C 212 166 172 202 128 228
    C 84 202 44 166 44 124
    C 44 78 82 40 128 40
    Z
    M 128 76
    A 48 48 0 1 1 127.9 76
    Z
    M 128 96
    L 152 144
    L 128 134
    L 104 144
    Z
  "/>
</svg>'''

# How about an open wing / origami bird pin:
concept_b_bird_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-b">
  <title id="title-b">LokaBook Concept B - The Waypoint Swift</title>
  <!-- Left Wing -->
  <path fill="#000000" d="
    M 128 224
    C 120 180 88 136 60 108
    C 40 88 32 68 32 52
    C 32 44 38 38 46 38
    C 66 38 98 64 116 92
    L 122 102
    L 122 220
    Z
  "/>
  <!-- Right Wing -->
  <path fill="#000000" d="
    M 128 224
    C 136 180 168 136 196 108
    C 216 88 224 68 224 52
    C 224 44 218 38 210 38
    C 190 38 158 64 140 92
    L 134 102
    L 134 220
    Z
  "/>
  <!-- Central Destination Waypoint Dot -->
  <circle cx="128" cy="52" r="16" fill="#000000"/>
</svg>'''

# Let's create an even sharper geometric Waypoint Bird:
# An aerodynamic shield/arrow where the top is shaped like a soaring falcon and bottom is a location needle:
concept_b_crest_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-b">
  <title id="title-b">LokaBook Concept B - The Waypoint Swift</title>
  <!-- Aerodynamic travel crest: Soaring wing arch + destination pin needle -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 128 44
    C 168 44 204 74 212 114
    C 216 136 208 162 188 184
    L 128 224
    L 68 184
    C 48 162 40 136 44 114
    C 52 74 88 44 128 44
    Z
    M 128 80
    C 152 80 172 100 172 124
    C 172 148 152 168 128 168
    C 104 168 84 148 84 124
    C 84 100 104 80 128 80
    Z
    M 128 100
    L 142 136
    L 128 128
    L 114 136
    Z
  "/>
</svg>'''

# ==============================================================================
# CONCEPT C: "The Booking Loop" (Monoline L + B)
# An unbroken continuous path forming an L that loops upward into a ticket booking B
# ==============================================================================
concept_c_loop_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-c">
  <title id="title-c">LokaBook Concept C - The Booking Loop</title>
  <!-- Continuous ribbon of travel connecting L to B in one fluid geometric line -->
  <path fill="none" stroke="#000000" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" d="
    M 76 44
    L 76 168
    A 36 36 0 0 0 112 204
    L 156 204
    A 32 32 0 0 0 188 172
    A 32 32 0 0 0 156 140
    L 112 140
    L 152 140
    A 28 28 0 0 0 180 112
    A 28 28 0 0 0 152 84
    L 112 84
  "/>
</svg>'''

with open("resources/branding/v3/concept-a.svg", "w") as f:
    f.write(concept_a_origami_svg)

with open("resources/branding/v3/concept-b.svg", "w") as f:
    f.write(concept_b_crest_svg)

with open("resources/branding/v3/concept-c.svg", "w") as f:
    f.write(concept_c_loop_svg)

print("Saved v3 concepts")
