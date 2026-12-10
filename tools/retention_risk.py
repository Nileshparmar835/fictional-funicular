"""Predicted retention risk map (retention-analyst, before publishing). Needs the voice step output (beats.json) beside film.json.
  python tools/retention_risk.py episodes/<Title> [audio_dir]   -> writes retention.md (predictions only; actuals stay 'pending')"""
import json, re, sys
from pathlib import Path
def main(ep, ad=None):
    ep = Path(ep); ad = Path(ad) if ad else (ep / 'audio' if (ep / 'audio').exists() else ep / 'output')
    film = json.loads((ep / 'film.json').read_text(encoding='utf-8')); beats = json.loads((ad / 'beats.json').read_text(encoding='utf-8')); risks = []
    first = film['beats'][0]['spoken']
    if beats[0]['speech_end'] > 6: risks.append(f"first line lasts {beats[0]['speech_end']:.1f} s (hook should land within 3-5 s)")
    if not re.search(r'[?]|\.\.\.|[0-9]|सौ|हज़ार|साल', first): risks.append('line 1 has no question, number or pause marker')
    for i, b in enumerate(beats):
        d = b['speech_end'] - b['start']
        if d > 7: risks.append(f"beat {i+1} ({b['id']}) speaks {d:.1f} s without a break; split it or add an insert")
    open_loops = [i for i, b in enumerate(film['beats']) if re.search(r'[?]|\.\.\.|नहीं\.|फिर|पर', b['spoken'])]
    last = -1
    for i in open_loops + [len(beats)]:
        gap = (beats[min(i, len(beats) - 1)]['start'] - (beats[last]['start'] if last >= 0 else 0))
        if gap > 10: risks.append(f'{gap:.0f} s without an open-loop marker before ' + ('the end' if i >= len(beats) else f'beat {i+1}'))
        last = i
    total = beats[-1]['speech_end']
    L = ['# Retention risk map (PREDICTION, not data)', f'Total narration {total:.1f} s, {len(beats)} beats.', '', '## Risks'] + [f'- {r}' for r in risks or ['none found by the rules above']] + ['', '## Actuals (fill from the real analytics export)', 'Viewed vs swiped: pending', 'Average view duration: pending', 'Retention graph notes: pending']
    (ep / 'retention.md').write_text('\n'.join(L) + '\n', encoding='utf-8'); print(f'{len(risks)} risk(s)'); return risks
if __name__ == '__main__': main(*sys.argv[1:])
