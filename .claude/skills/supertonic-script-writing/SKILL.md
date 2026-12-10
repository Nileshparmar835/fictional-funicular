---
name: supertonic-script-writing
description: Write Hindi (or other non-English) narration scripts and expression for Supertonic 3 so the voice sounds like a real person. Use before filling film.json beats for a Supertonic narrator.
---
# Writing Hindi scripts and expression for Supertonic 3

Run shorts-trend-researcher, factual-researcher and hook-generator first for topic/hook/structure, then use this skill to write the actual lines. Voice setup and settings: supertonic-voice skill.

## How the model reads text (verified in the official code and by measurement)
- It reads raw Unicode characters wrapped as `<hi>...</hi>`. No phonemizer, no dictionary: **what you spell is what it says.** Spell like you speak.
- No number normalizer for Hindi: digits (`500`) are a gamble. **Always write numbers as Hindi words** (पाँच सौ, दो हज़ार छब्बीस).
- English words: write them in **Devanagari** (ऑफिस, कॉल, प्रमोशन, पौधा), not Latin, so they get Hindi sounds. Keep Hinglish natural: Hindi grammar, English nouns in Devanagari.
- Only `. ! ?` (and `...`) end a sentence. **The danda `।` is not one**: it blocks sentence chunking and the engine appends a stray ".". Write "." (the engine and `tools/supertonic_lint.py --fix` convert it).
- Dashes, quotes, brackets and slashes are stripped to spaces/commas, emojis are deleted.
- Text over 300 characters is chunked at sentence ends with a 0.28 s gap, so keep each beat to one thought under ~120 characters.
- Measured effects (F2, same sentence): "..." adds about 0.3 s of hesitation vs ".", a comma shortens the gap, `<breath>` adds about 0.45 s, `<sigh>` about 0.35 s, `<laugh>` about 0.4 s. `total_steps` changes quality, not timing; speed changes timing (0.9 → +11%, 1.25 → -20%).

## Everyday words, not textbook words
A narrator speaks the Hindi people use, not the dictionary's: **भाप, not जलवाष्प; शुरू, not प्रारंभ; पर/लेकिन, not परंतु; इंतज़ार, not प्रतीक्षा; मदद, not सहायता; पानी, not जल.** Stiff Sanskrit-derived words (tatsam) sound like a news bulletin or a textbook, and the model reads them with less natural rhythm. Test: would you say it to a friend over chai? If not, swap it.
- Full swap list: `tools/hindi_everyday.json` (about 70 pairs). `tools/supertonic_lint.py` warns on each one it finds. Add pairs as you meet them.
- Prefer the word that is also in everyday Urdu/Persian/English use (इंतज़ार, ज़रूर, दिक्कत, ऑफिस, प्रमोशन); keep formal words only for a character who would really speak that way (a pompous boss) and as a joke.
- Research note: the public TTS guides I found (Sarvam, ElevenLabs, Netflix Hindi style guide) cover punctuation, numbers and sentence length but give no word lists, and Sarvam's advice (Latin script for English words) is for its own model, not Supertonic. The swap list comes from general Hindi usage and is not tested by ear on this model; keep a native listener in the loop.

## Expression toolbox (use punctuation first, tags second, speed last)
| Want | Write |
|---|---|
| Natural breath between ideas | comma; one idea per beat |
| Hesitation, doubt | "..." before the doubtful word: `मुझे लगा... कि वो बंद था.` |
| Surprise / lift | one "?" or "!" (never "?!" or several) |
| Weight before a reveal | short beat + larger `pause` 0.45-0.55 in film.json, not slow speed |
| Exhausted / sad turn | `<sigh>` at the start of that beat, `delivery: confess` |
| Nervous / confession | `<breath>` at the start, `delivery: confess` or `whisper` |
| Joke landing / relief | `<laugh>` after the punchline (end of beat) |
| Urgency | short clauses, `delivery: rush`, speed 1.10-1.15 |
Rules: max **one tag per beat**, roughly one tag per 5-8 beats, none on the hook or the clue beat. Only `<laugh> <breath> <sigh>` are documented; the model has 10 tags, the rest are unlisted, so audition others before use.

## Writing like a person speaking Hindi
1. Write for the ear: contractions of speech (कर रहा था, देख लिया) beat literary forms (अवलोकन किया). Avoid Sanskritised words unless a character would say them.
2. 6-14 words per line, vary length: long, short, very short. Never three equal lines in a row.
3. Use the narrator's feelings openly once, at the emotional turn: "मुझे डर नहीं लगा. मुझे शर्म आई."
4. Use particles people really use: तो, ना, ही, भी, बस, अरे, सुनो, पता है. Sparingly, so it feels like talking not performing.
5. Gender and respect forms must match the narrator and listener throughout (था/थी, तुम/आप).
6. Read it aloud before voicing. If you run out of breath, split the line.

## Beat template (film.json)
```json
{"id": "h1", "delivery": "hook", "spoken": "सुनो. मेरे ऑफिस का पौधा... आज मेरा बॉस बन गया."},
{"id": "c1", "delivery": "confess", "spoken": "<breath> मैंने उसे रोज़ पानी दिया था.", "pause": 0.5},
{"id": "t1", "delivery": "twist", "spoken": "पर प्रमोशन की मेल में नाम उसका था."},
{"id": "f1", "delivery": "final", "spoken": "<sigh> और सबसे बुरा? मैं खुश था.", "pause": 2.1}
```
Add `"caption"` when the on-screen text should differ from the spoken text (captions are estimated, tags are removed automatically).

## Workflow
1. Draft script in Devanagari. 2. `python tools/supertonic_lint.py film.json --fix` and clear every ERROR. 3. Audition the 3 key lines with `python tools/supertonic_lab.py "<line>" --voices F1,F2,M1 --speeds 0.95,1.05`, pick one voice for the whole film. 4. `python studio/make_video.py film.json`, read VoiceReport.txt, listen. 5. Fix by beat id: wording first, then punctuation, then pause, then tag, never speed below 0.9.
Not verified by ear in this repo's build environment: tag naturalness and Hindi English-loanword pronunciation. Listen to the audition before committing to a style.
