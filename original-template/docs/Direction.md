# From the nine films to a new story

## How the clips were reviewed

The nine files contain 15,623 frames at 30 fps, totaling 8 minutes 40.77 seconds. Each frame was decoded, numbered from zero, saved as a full-size JPEG and compared with its predecessor. The review combined those measurements, 60 sampled frames per clip, and local English speech recognition across the full audio. This was a computational pass over every frame and a visual review of selected frames. JPEGs are compressed. The original MP4s preserve the source encodes.

The CSV luma_delta column uses the mean absolute brightness change on a 32 × 56 thumbnail. A difference above 18 separated by at least six frames becomes a jump target. A moving train, sudden white flash or camera whip can trigger one. These are navigation aids. Measurements.md records a separate coarser sampling pass. refs/speech holds approximate word times, with recognition errors including “Cloud” for Claude. Never use those transcripts as a new script.

## What to borrow from each clip

| Suffix | Frames | Observation | Direction for a new film |
|---|---:|---|---|
|172236753|2135|Snow makes the dark character outline easy to follow across scale changes.|Keep a clear value difference behind the head. Save the smallest detail for an insert.|
|172255033|1773|The railway grade explains the unusual station layout in profile.|Use a side view when the audience needs to understand a physical path.|
|172307610|1792|Sun and horizon orient the pilot across aerial angles.|Carry a fixed light landmark through reverse angles. Here the kitchen window and closet seam serve this role.|
|172314791|1794|Changes between a human response and screen information make an abstract premise visible.|Use a physical picture and a face in alternation. Let the audience examine the picture first.|
|172320693|1803|The medals remain recognizable through changes of scale and location.|Keep the lens, red dot and camera silhouette consistent in every insert.|
|172332106|1916|The moving train, front attachment and snow operate at distinct depths.|Move foreground objects faster. Show the action and the resulting change on different beats.|
|172350469|960|The production guide builds a scene in layers and invites directed revisions.|Follow the six passes and use a numbered shot strip for repairs.|
|172413474|1599|The sports yard and the space below it show two meanings of one action.|Show Dex hiding from the second photographer’s viewpoint to change what the viewer knows.|
|172431500|1851|Warm autumn shapes and the long rail perspective frame a small repeating prop.|Use a warm road and distant landmark. Return to the small object at the climax.|

## What the guide actually demonstrates

From 0 to 5.8 seconds the guide introduces an image built with code. At about 6.2, 7.0, 7.7, 8.9, 9.7 and 10.5 seconds it names the world, paint, characters, light, camera and colors. At 13.4–17.1 seconds the director reviews cuts, circles problems and requests fixes. The ending is promotional. The guide does not supply source code, model weights, exact lens numbers or the creator's private Claude instructions. This project independently implements that process.

1. Build a floor, planes and depth with world.py. Confirm vanishing lines before details.
2. Paint surfaces and assign UV repeats. Reduce detail behind the eyes.
3. Stage silhouettes and hand-to-prop contact using actors.py and props.py.
4. Light side planes and add contact shadows and local bloom. Preserve readability when the closet is dark.
5. In film.py change the viewer's access to information. Move from the whole room to a prop, then to a reaction. Keep the photograph still enough to inspect.
6. Grade the frame, then add readable caption groups. Compare a strip across the cut.

Use output/Storyboard.jpg as a numbered 8-column review board. Example note for shot 35, row 5 column 3 — “Keep the bed rail visible and move the caption beneath the lens.” Run python inspect_shot.py 35. Check contact, crop, gaze and motion at four positions before and after the change.

## Decisions in this cut

The price and impossible five-minute rule lead. Pepper defeats the first attempt to change a prediction. The street supplies independent proof. A faceless figure changes the stakes. The final picture is impossible from Dex's own viewpoint. The second camera explains the viewpoint. The printed images reuse scene drawing functions. The actor is a hand-coded 2D rig, while the projection, textured walls and floor are real 3D geometry. Shots use both world-space projections and deliberately composed screen-space close-ups.

The eight story references run 53.3 to 71.17 seconds. This film uses 18 speech beats and 40 shots, averaging 1.40 seconds per shot. The narrator is intentionally less rapid than the fastest source clips, allowing the viewer to notice which camera took the last picture. One narrator performs the story. The facial acting illustrates the narration. There is no cloned speech or dialogue lip sync.
