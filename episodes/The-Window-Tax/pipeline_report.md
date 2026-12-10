# Pipeline report, no-video integrated test (The Window Tax)

Run by `python -m pytest tests/test_pipeline_novideo.py`. No video was rendered.

| Stage | Result | Note |
|---|---|---|
| 01 stage files | PASS | 8 files present |
| 02 topic selection | PASS | unverifiable topic rejected, winner has source URL |
| 03 fact gate | PASS | VERIFIED |
| 04 uncertain details cut | PASS | reason-for-tax and exact-years absent from script |
| 05 hooks | PASS | 10 hooks, winner marked |
| 06 Hindi script + vocabulary check | PASS | 10 lines, avg 10.1 words, 0 failure(s), 0 warning(s) |
| 06b supertonic lint | PASS | 0 error(s), 0 warning(s) |
| 07 voiceover prep | PASS | 10 beats clean (no digits/Latin/danda, <300 chars) |
| 08 Supertonic synthesis | PASS | 37.95 s, 99 timed words |
| 09 audio objective metrics | PASS | sr 44100, 37.95 s, peak -1.3 dB, F0 spread 4.63 st, loudness var 8.5 dB, longest pause 0.72 s, flags none |
| 10 human listening | NOT ASSESSED | NOT ASSESSED by this test: naturalness, expressiveness, pronunciation need a human listener (listening_sheet.csv) |

Limits: sources are institutional web pages read once (no primary Act text); script is 37 s, under the 55 s target; cast/places are not defined (film.json is a draft and not renderable); Supertonic naturalness is not judged here.
