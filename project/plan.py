"""Write timeline.json (cuts authored against the recorded take) and the data the stage reads."""
import json,wave,sys
from pathlib import Path
CUTS=[0, 1.38, 2.52, 3.46, 4.68, 5.61, 6.98, 8.29, 9.34, 10.18, 11.45, 12.78, 14.3, 15.58, 17.0, 17.8, 19.05, 21.1, 22.62, 23.86, 25.66, 26.6, 27.55, 29.14, 31.5, 32.78, 34.2, 35.42, 37.07, 38.42, 39.92, 40.55, 41.62, 42.85, 44.55, 45.3, 46.38, 46.98, 47.7, 48.95, 49.55, 51.0, 52.58, 54.45, 55.75, 57.37, 58.45, 59.82, 61.6, 63.34, 64.7, 66.2, 67.45, 69.3]
NAMES=['midnight', 'every window', 'over their heads', 'my little brother', 'got a one', 'your own number', 'not even a mirror', 'late news', 'days left', 'until midnight', 'save him', 'toaster', 'scissors', 'every pillow', 'we owned', 'did not care', 'above my head', "what's mine", 'a big one', 'terrible at lying', 'midnight again', 'Pip was fine', 'the one stays', 'lost in the storm', 'her number was six', 'exactly six', 'went looking', 'never days', 'how many people', 'looking for you', "Pip's one", 'was me', 'ran upstairs', 'really', 'did not say it', 'he drew it', 'zero, drawn', 'zero', 'pointed', 'the sign', 'on Tuesday', 'never come looking', 'does what I say', 'tore it down', 'sorry', 'thought about it', 'very long time', 'flashlight', 'go hide', 'in the dark', 'so long', 'the doors open', 'zero becomes one', 'found']
def build():
    beats=json.load(open('output/beats.json'));words=json.load(open('output/words.json'))
    with wave.open('output/narration.wav') as w:T=w.getnframes()/w.getframerate()
    path=Path('timeline.json');t=json.loads(path.read_text()) if path.exists() else {}
    if len(t.get('shots',[]))!=len(NAMES) or len(t.get('anchors',[]))!=len(beats)+1:
        t=dict(title='The Number Above My Brother',anchors=[b['start'] for b in beats]+[round(T,5)],cuts=CUTS+[round(T,5)],shots=NAMES)
        path.write_text(json.dumps(t,indent=1))
    assert len(t['shots'])==len(t['cuts'])-1 and all(a<b for a,b in zip(t['cuts'],t['cuts'][1:]))
    live=[b['start'] for b in beats]+[T]
    assert len(live)==len(t['anchors']),'beat count changed: update the timeline'
    groups=[]
    for b in beats:
        q=[dict(a) for a in words if b['start']-.001<=a['start']<=b['speech_end']]
        while q:
            g=[q.pop(0)]
            while q and len(g)<3 and not g[-1]['text'].endswith(('.',',','?','!')) and len(' '.join(a['text'] for a in g+[q[0]]))<=13 and (len(g)==1 or len(g[-1]['text'])<4):g.append(q.pop(0))
            groups.append([g[0]['start'],g[-1]['end'],' '.join(x['text'] for x in g)])
    data=dict(live=live,anchors=t['anchors'],cuts=t['cuts'],groups=groups,accent=['one','six','never','Zero','days','found','one.'])
    Path('output/stage.json').write_text(json.dumps(data))
    return t,beats,groups,T
if __name__=='__main__':
    t,b,g,T=build();print(len(t['shots']),'shots',len(g),'caption groups',T)
