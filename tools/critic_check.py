"""Mechanical part of shorts-quality-critic: aggregates the automatic gates for an episode folder and writes critic_report.md.
  python tools/critic_check.py episodes/<Title>      -> verdict PASS / REPAIR / BLOCK (exit 0 / 1 / 2)
BLOCK = a hard gate failed (fact gate for factual films, missing files). REPAIR = checks fail but fixable. PASS still needs a human listen."""
import json, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
def run(*a): r = subprocess.run([sys.executable, *map(str, a)], capture_output=True, text=True, cwd=R); return r.returncode, (r.stdout.strip().splitlines() or [''])[-1]
def main(ep):
    ep = Path(ep); film = ep / 'film.json'; block, repair, notes = [], [], []
    if not film.exists(): print('BLOCK no film.json'); return 2
    f = json.loads(film.read_text(encoding='utf-8'))
    if f.get('factual'):
        rj = ep / 'research.json'
        if not rj.exists(): block.append('factual film without research.json')
        else:
            c, l = run('tools/factsheet.py', 'check', rj)
            (notes if c == 0 else block).append(f'fact gate: {l}')
    for name, cmd in [('hindi script check', ('tools/hindi_script_check.py', film)), ('supertonic lint', ('tools/supertonic_lint.py', film))]:
        if f.get('narrator', {}).get('engine') != 'supertonic' and 'hindi' in name: continue
        c, l = run(*cmd); (notes if c == 0 else repair).append(f'{name}: {l}')
    vr = ep / 'audio' / 'VoiceReport.txt' if (ep / 'audio').exists() else ep / 'output' / 'VoiceReport.txt'
    if vr.exists() and 'WARNING' in vr.read_text(encoding='utf-8'): repair.append('voice report has WARNING lines')
    notes.append('naturalness / expressiveness / pronunciation: NOT ASSESSED (needs a human listener)')
    v = 'BLOCK' if block else 'REPAIR' if repair else 'PASS'
    L = [f'# Critic report: {ep.name}', f'Verdict: **{v}**', '', '## Blockers'] + [f'- {x}' for x in block or ['none']] + ['', '## Repairs'] + [f'- {x}' for x in repair or ['none']] + ['', '## Checks and limits'] + [f'- {x}' for x in notes]
    (ep / 'critic_report.md').write_text('\n'.join(L) + '\n', encoding='utf-8'); print(v); return {'PASS': 0, 'REPAIR': 1, 'BLOCK': 2}[v]
if __name__ == '__main__': sys.exit(main(sys.argv[1]))
