import re

with open("resources/branding/kit/lokabook-lockup-horizontal.svg", "r") as f:
    text = f.read()

# Split into Loka and Book parts
parts = text.split("<!-- B -->")
loka_part = parts[0]
book_part = "<!-- B -->" + parts[1]

# We want to shift all X coordinates in book_part by +26px
# To do this cleanly, let's parse numbers following commands or coordinates
def shift_x(match):
    prefix = match.group(1)
    val = int(match.group(2))
    suffix = match.group(3)
    if val >= 670:  # Only shift coordinates in Book
        return f"{prefix}{val + 26}{suffix}"
    return match.group(0)

# Replace any number in the range 670-1060 by adding 26
book_part_shifted = re.sub(r'(\b[A-Za-z]?\s*)([6-9]\d\d|10\d\d)(\b)', lambda m: f"{m.group(1)}{int(m.group(2)) + 26}{m.group(3)}", book_part)

new_content = loka_part + book_part_shifted
with open("resources/branding/kit/lokabook-lockup-horizontal.svg", "w") as f:
    f.write(new_content)

# Update white version as well
white_content = new_content.replace('#0F172A', '#FFFFFF').replace('#0194F3', '#38BDF8')
# Fix symbol in white version: keep #0194F3 on symbol departure pillar or #38BDF8
with open("resources/branding/kit/lokabook-lockup-horizontal-white.svg", "w") as f:
    f.write(white_content)

print("Shifted Book by +26px for perfect optical kerning")
