"""Automatic part of the Hindi script checklist (docs/HindiStyleGuide.md section 6): items 3, 5, 6, 9, 10, 11, plus hook form.

  python tools/hindi_script_check.py film.json|script.txt [--json report.json]
Input: a film.json (beats[].spoken) or a text file with one beat per line. Exit code 1 if any hard failure.
Hard failures: digits, Latin letters, stiff words (from tools/hindi_everyday.json), a sentence over 16 words, danda, stacked punctuation.
Warnings: repeated sentence openers, repeated connectors in consecutive lines, no question/paradox in the first line, ellipsis overuse.
"""
import argparse, json, re, sys
from collections import Counter
from pathlib import Path
VOC = json.loads((Path(__file__).with_name('hindi_everyday.json')).read_text(encoding='utf-8'))
AVOID = VOC['avoid_map']
DEV = r'ऀ-ॿ'
CONNECT = ['लेकिन', 'और फिर', 'तभी', 'इसलिए', 'क्योंकि', 'असल में', 'दरअसल', 'अचानक', 'फिर']
def lines_of(path):
    if path.suffix == '.json': return [b['spoken'] for b in json.loads(path.read_text(encoding='utf-8'))['beats']]
    return [l.strip() for l in path.read_text(encoding='utf-8').splitlines() if l.strip()]
def check(lines):
    fails, warns = [], []
    for i, raw in enumerate(lines, 1):
        t = re.sub(r'<[a-z_]+>', '', raw).strip(); w = f'line {i}'
        if re.search(r'\d', t): fails.append(f'{w}: digits (write numbers as words)')
        if re.search(r'[A-Za-z]', t): fails.append(f'{w}: Latin letters (write loanwords in Devanagari)')
        if re.search(r'[।॥]', t): fails.append(f'{w}: danda; use "."')
        if re.search(r'[!?]{2,}|\.{4,}|,{2,}', t): fails.append(f'{w}: stacked punctuation')
        for stiff, fix in AVOID.items():
            if re.search(rf'(?<![{DEV}]){re.escape(stiff)}(?![{DEV}])', t): fails.append(f'{w}: stiff word "{stiff}" -> {fix}')
        for s in re.split(r'(?<=[.!?])\s+', t):
            n = len(s.split())
            if n > 16: fails.append(f'{w}: sentence of {n} words: "{s[:40]}..."')
        if t.count('...') > 1: warns.append(f'{w}: several ellipses')
    openers = Counter(l.split()[0] for l in lines if l.split())
    for o, c in openers.items():
        if c >= 3: warns.append(f'opener "{o}" used {c} times')
    for k in range(1, len(lines)):
        for c in CONNECT:
            if lines[k].startswith(c) and lines[k - 1].startswith(c): warns.append(f'line {k + 1}: same connector "{c}" as the previous line')
    if lines and not re.search(r'[?]|नहीं|कभी|सिर्फ़|बस|ही', lines[0]): warns.append('line 1: no question or contrast marker; check the hook is a paradox')
    return fails, warns
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src', type=Path); ap.add_argument('--json', type=Path); a = ap.parse_args()
    lines = lines_of(a.src); fails, warns = check(lines)
    for f in fails: print('FAIL   ', f)
    for w in warns: print('WARNING', w)
    avg = sum(len(l.split()) for l in lines) / max(1, len(lines))
    print(f'{len(lines)} lines, avg {avg:.1f} words, {len(fails)} failure(s), {len(warns)} warning(s)')
    if a.json: a.json.write_text(json.dumps(dict(lines=len(lines), avg_words=round(avg, 1), failures=fails, warnings=warns), ensure_ascii=False, indent=1), encoding='utf-8')
    sys.exit(1 if fails else 0)
if __name__ == '__main__': main()
