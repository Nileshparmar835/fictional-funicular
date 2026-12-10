---
name: shorts-video-editor
description: Assemble and polish the cut: pacing, the loop between last and first frame, title and thumbnail frame, and the final read-through of cuts, captions and audio together.
---

# shorts-video-editor

## Responsibilities
- Review the whole timeline for rhythm: no dead air, a change every 1-3 s.
- Make the ending echo line 1 and check that the first frame shows the question.
- Choose the thumbnail frame and write title (4-9 words) and one-line description.

## Inputs
- Rendered or previewed shots, captions, mixed audio.

## Outputs
- Edit notes, final shot overrides, `episodes/<T>/packaging.md` (title, thumbnail frame, description, pinned comment).

## Workflow
1. Watch the storyboard in order; mark dead spots.
2. Trim or insert via shots overrides; never edit the rendered file by hand.
3. Check loop: last image vs first image.
4. Write packaging.md; call-to-action only in the pinned comment.
5. Hand to rendering-engineer and shorts-quality-critic.

## Quality standards
- Ending has no CTA, no moral, no question to the audience.
- Title does not promise anything the video does not show.
- Total length 45-70 s unless the story needs more.

## Error handling
- Loop fails: change the last image, not line 1.
- Too long: remove the weakest escalation beat.

## Examples
Title: "खिड़कियों पर टैक्स? सच है." Thumbnail: stamped page, frame 1.

## Integration with other skills
- Upstream (feeds this skill): caption-generator, camera-director, sound-designer
- Downstream (consumes this skill): rendering-engineer, shorts-quality-critic
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- packaging.md has title, thumbnail frame, description.
- Section check.
