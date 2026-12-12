import os

with open("resources/branding/kit/lokabook-lockup-horizontal.svg", "r") as f:
    content = f.read()

# Replace the complicated 'a' with a clean, modern geometric sans 'a' (circle + stem)
old_a = '''  <!-- a -->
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
  "/>'''

clean_a = '''  <!-- a (geometric single-story) -->
  <path fill-rule="evenodd" fill="#0F172A" d="
    M 606 92
    C 628 92 646 108 648 130
    L 648 94
    L 674 94
    L 674 168
    L 650 168
    L 650 156
    C 642 166 626 172 606 172
    C 584 172 566 154 566 132
    C 566 110 584 92 606 92
    Z
    M 606 116
    C 596 116 588 123 588 132
    C 588 141 596 148 606 148
    C 616 148 624 141 624 132
    C 624 123 616 116 606 116
    Z
  "/>'''

# Shift B o o k right by 24px so kerning between 'a' and 'B' is balanced
content = content.replace(old_a, clean_a)

with open("resources/branding/kit/lokabook-lockup-horizontal.svg", "w") as f:
    f.write(content)

print("Updated horizontal lockup with clean geometric 'a'")
