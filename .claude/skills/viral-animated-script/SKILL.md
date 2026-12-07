---
name: viral-animated-script
description: Before writing an animated entertainment short, research what is trending, then write a retention-first English script for af_nicole narration.
---

# Viral animated script (animated entertainment channel, English, Nicole narration)

Use this FIRST for every new film (it is step 1 of the pipeline in CLAUDE.md). The user gives a topic, asks for a topic, or asks for a new video: run this before film.json is written.
It decides what to make and how to write it so viewers stay to the last frame. Nobody can guarantee a video goes viral; the goal is to remove the known reasons people swipe away.

## 0. Scope and rules
- Research is allowed only for choosing topic, format and hook style. Never copy another creator's script, title, characters, jokes, voice or visuals. Every film still gets its own cast, places, props and story (CLAUDE.md rule 7).
- This is the one exception to the repo's "no web research" rule, because the user asked for it. Rendering stays local (Kokoro, Three.js, FFmpeg).
- No on-screen "fiction" label unless asked. English only. Narrator voice `af_nicole` unless the user says otherwise.
- If web search is unavailable, say so, use section 2 from memory, and write "not verified this session" at the top of research.md.

## 1. Trend research (before any writing)
Run several WebSearch queries in the same turn, using the current year, for example:
- "viral animated storytime shorts YouTube <this year>"
- "trending animated mystery horror twist shorts TikTok Reels <this year>"
- "YouTube Shorts retention hook first 3 seconds <this year>"
- "most viewed animated story shorts this month", "stickman story", "animated horror story", "animated mystery".
Cover YouTube (Shorts and long form), TikTok, Instagram Reels and Facebook Reels. Prefer fresh pages, creator-analytics write-ups and platform blogs. Treat vendor and AI-tool blogs as unverified; look for a second source before relying on a number. Fetch the two or three most useful pages instead of relying on titles.
Fill `episodes/<Title>/research.md` (new_video.py creates the stub) with:
1. Formats that are working now (name, typical length, why it works). Three to six items.
2. Saturated formats to avoid or twist.
3. Hook patterns seen in titles and first lines (paraphrase, never copy).
4. The one or two formats you will use and why they suit the topic.
5. Source list as markdown links with the date retrieved.

What the research found when this skill was written (Dec 2026, mostly vendor blogs, so verify again):
- Shorts are judged first on viewed-versus-swiped-away: a Short goes to a small seed audience and only expands if they stay. Hook inside 1-3 seconds. A replay or loop counts as another view.
- Reported best Short lengths: about 13 s or about 60 s; narrative formats (horror, mystery, true-crime style, mini-documentary) are repeatedly named strongest for faceless and animated channels; 60-90 s is cited for TikTok. Series ("Part 2", fixed weekly slots) are said to convert followers better.
- Formats that recur: Story hook then reveal (open on the most dramatic moment, withhold the answer, pay off in the last 10 s), Myth versus truth, Countdown tension, Before/after reveal, POV or Reddit-style narration, rapid-fire facts. A visual change every 2-3 s is the usual advice.
- Polish no longer differentiates animated channels; a distinctive idea, character and emotional payoff does.

## 2. Pick the story engine (one per film)
Choose from: Mystery with a rule ("every night at 9:41..."), Twist where the scary thing is kind or the kind thing is scary, Impossible object (elevator, door, phone, clock), Secret rule of a place or job, Countdown to a consequence, Myth versus truth, Warm reveal that makes the viewer feel something. Prefer the master style: first-person narrator, an escalating rule, one false answer, one true answer, an emotional turn, and a final visual consequence.
Pick a topic people want to share or argue about: loneliness, family, small kindnesses, lies, a thing that should not exist, a number that means something. Avoid generic jump-scare horror, copied creepypasta and anything gory or aimed at real people.

## 3. Hook workshop
Write `hooks.md` with 10 first lines for the topic, then choose one by scoring (0-2 each): makes a picture in the head, raises a question the viewer must answer, contains a number or rule, says something slightly wrong, can be shown in frame 1.
Hook law: line 1 is short (about 10-14 words), concrete, visual, and never starts with "Hi", "Today" or "Have you ever". Frame 1 must already show the question (the clock, the light, the number).

## 4. Script blueprint (time targets for a 45-85 s film)
- 0-3 s: hook line plus a visual question.
- 3-10 s: state the rule or the strange fact; no backstory.
- Every 8-10 s: a new question, a reveal or a turn so there is always an open loop. Never explain what the viewer already understands.
- About 35-45 %: the false answer (a theory the viewer will also guess) so they feel clever, then get proven wrong.
- About 55-65 %: the clue line (`"clue": true`, music silent).
- About 75-85 %: the emotional turn, spoken by the narrator in a quiet, short line.
- Final 5-8 s: a visual consequence that answers the hook image, ideally echoing line 1 so the video loops and invites a replay.
- Do not end on a moral, a question to the audience or "like and subscribe". End on the image. Put calls to action in the pinned comment, not the video.
- One idea per line. Spoken line 4-12 words. Cut any line that does not add a question, an answer or a feeling.

## 5. Writing for af_nicole
- Set `"narrator": {"voice": "af_nicole", "name": "..."}` (the studio template already does). The engine applies her profile (speed multiplier 1.28, gap 0.17) so deliveries keep the standard rhythm.
- Give every beat a `delivery`: hook, rush, story, setup, reveal, confess, hit, hold, whisper, twist, build, final. Mix at least five different ones. Use `hit` for 1-3 word lines, `confess` and `whisper` for the emotional turn, `twist` for the reveal sentence, `build` for the run-up, `final` with a 2 s hold at the end.
- Vary pauses 0.14-0.55 s. Spell numbers and names as they should sound ("nine forty-one"). Avoid tongue-twisters, long clauses and abbreviations.
- Audition risky lines with `python tools/voice_lab.py "line" --voice af_nicole --delivery reveal`. The agent cannot hear the result; read output/VoiceReport.txt, fix monotone warnings, and tell the user which lines to listen to first.

## 6. Packaging
With the film, give the user a title (4-9 words, curiosity not spoilers), a first-frame thumbnail idea and a one-line description. For a series, end Part 1 with a new rule or object and name Part 2.

## 7. Pre-build self-review (score 0-2 each, rewrite anything below 12/16)
1. Hook visual in frame 1. 2. Open loop within 3 s. 3. A new turn every 8-10 s. 4. A false answer then a true one. 5. Emotional turn on the narrator. 6. Clue line marked. 7. Final image echoes the first line (loop). 8. Original cast, place and idea, not a copy of a seen video.
Save the scores at the bottom of research.md. Then continue with the normal studio flow: fill film.json, `python studio/make_video.py <film.json>`, review Storyboard.jpg, VoiceReport.txt and Cast.jpg, repair, `--full`. Show the script and numbered storyboard to the user before delivering.

## 8. Report back
Give the user: the chosen format and why, three research findings with source links, the winning hook, the script, and the honest note that retention is a prediction until the video is published and the Viewed-versus-Swiped numbers come back. After publishing, ask them to share those numbers so the next hook can be tuned.
