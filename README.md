# Flash Studio - videos like "The Number Above My Brother"

- **CLAUDE.md** - standing director's instructions for every future video (read automatically by Claude Code here).
- **studio/** - the data-driven engine (character kit, 14 room/outdoor kinds, ~55 props, auto-director, sound kit, expressive Kokoro voice). **docs/FilmSpec.md** documents film.json.
- **episodes/The-Porch-Light/** - a film made from JSON only, as proof.
- **docs/Playbook.md** - the full style bible: story shape, expressive voice recipe with real speed/pause numbers, sound, QA.
- **.claude/skills/** - 20 functional pipeline skills (start with `/production-orchestrator "Title"`) plus the Supertonic voice and script-writing skills.
- **new_video.py** - `python new_video.py "Title"` creates `episodes/<Title>/film.json`; `studio/make_video.py` turns it into the film. **setup.sh** installs everything.
- **tools/voice_lab.py** - audition a narration line at several speeds.
- **project/** - master example: the finished film, source, models, reference videos, full build.
- **original-template/**, **earlier-episode-elevator/**, **build-history/**, **frames/** - supporting material.

Start a new video in Claude Code: open this repo and say  `/production-orchestrator <your title or topic>`.
Read `START HERE.md` and `HOW IT WAS MADE.md` for how the master film was produced.
