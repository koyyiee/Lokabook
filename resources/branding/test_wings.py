import os

wings_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title-b">
  <title id="title-b">LokaBook Concept B - The Waypoint Swift</title>
  <!-- Left Wing -->
  <path fill="#000000" d="
    M 128 220
    C 120 180 88 136 60 108
    C 40 88 32 68 32 52
    C 32 44 38 38 46 38
    C 66 38 98 64 116 92
    L 122 102
    L 122 216
    Z
  "/>
  <!-- Right Wing -->
  <path fill="#000000" d="
    M 128 220
    C 136 180 168 136 196 108
    C 216 88 224 68 224 52
    C 224 44 218 38 210 38
    C 190 38 158 64 140 92
    L 134 102
    L 134 216
    Z
  "/>
  <!-- Central Destination Sun / Waypoint -->
  <circle cx="128" cy="52" r="16" fill="#000000"/>
</svg>'''

with open("resources/branding/final/concept-b-wings.svg", "w") as f:
    f.write(wings_svg)

print("Saved wings")
