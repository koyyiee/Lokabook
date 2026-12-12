import os
import math

# Directory for testing concepts
os.makedirs("resources/branding", exist_ok=True)

# -------------------------------------------------------------
# CONCEPT A: The Horizon L (Origami Fold / Travel Portal)
# Monogram 'L' constructed as a dynamic folded plane
# -------------------------------------------------------------
concept_a_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-a">
  <title id="title-a">LokaBook Concept A - Horizon L</title>
  <!-- Main dynamic L formed by an upright anchor and a forward-surging flight plane -->
  <path fill-rule="evenodd" fill="#000000" d="
    M 64 56
    A 20 20 0 0 1 104 56
    L 104 140
    L 168 140
    A 16 16 0 0 1 184 156
    L 184 180
    A 20 20 0 0 1 164 200
    L 64 200
    A 20 20 0 0 1 44 180
    L 44 76
    A 20 20 0 0 1 64 56
    Z
    M 124 72
    L 196 112
    A 16 16 0 0 1 204 126
    L 204 144
    A 12 12 0 0 1 192 156
    L 124 156
    A 12 12 0 0 1 112 144
    L 112 84
    A 12 12 0 0 1 124 72
    Z
  "/>
</svg>'''

with open("resources/branding/concept-a-v1.svg", "w") as f:
    f.write(concept_a_svg)

print("Saved concept A v1")
