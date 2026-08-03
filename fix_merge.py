import re

with open("src/renderer.js", "r") as f:
    content = f.read()

# Replace all conflict markers with our version
content = re.sub(r'<<<<<<< HEAD\n(.*?)\n=======\n.*?\n>>>>>>> origin/main', r'\1', content, flags=re.DOTALL)

with open("src/renderer.js", "w") as f:
    f.write(content)

with open(".jules/palette.md", "r") as f:
    content = f.read()

content = re.sub(r'<<<<<<< HEAD\n(.*?)\n=======\n.*?\n>>>>>>> origin/main', r'\1', content, flags=re.DOTALL)

with open(".jules/palette.md", "w") as f:
    f.write(content)
