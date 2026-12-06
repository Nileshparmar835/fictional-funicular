---
name: review-cut
description: Generate previews and translate director notes into shot repairs.
---

# Review Cut

Run python build.py --preview --sets. Show output/Script.md, Cast.jpg and Storyboard.jpg. The sheet reads left to right in rows of eight. For a circled issue find the one-based number, subtract one for the code branch and use clock(cuts[i]) to seek. Run python inspect_shot.py NUMBER. Identify the layer responsible and change the smallest relevant unit. Re-render the strip and adjacent shots. Track old issue, fix and validation in Review.md. Check every shot even without feedback.
