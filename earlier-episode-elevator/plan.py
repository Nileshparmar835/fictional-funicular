"""Write timeline.json (cuts authored against the recorded take) and the data the stage reads."""
import json,wave,sys
from pathlib import Path
CUTS=[0,1.56,2.55,3.27,4.12,4.84,5.63,7.17,8.02,8.56,9.38,10.72,12.02,12.78,13.88,15.42,16.42,17.62,19.52,20.60,21.42,22.68,23.53,25.37,26.36,27.32,28.24,29.44,30.57,31.96,33.86,35.06,36.95,38.43,40.12,41.12,42.60,44.36,45.54,46.80,47.46,48.06,49.30,50.48,52.50,54.28,55.45,56.44,58.06,59.18,60.40,61.62]
NAMES=['midnight board','Nina steps in','button and mirror','ride up','the skipped floor','Wednesday doors','phone','milk','the smell','the lobby','Otto agrees','lovely yesterday','puzzled','the soup','never cooked','deadpan','next week','test nerves','midnight again','test day skipped','the licence','cheer','skip spree','dentist','rent day','the cousin','hour three','plants grow','friends call','best life','one night','the visitor book','signatures','Nina reads','every N','backwards','run','face the mirror','already smiling','the grin','not smiling','never skipped','her Tuesdays','given away','reaching out','every single day','the swap','inside the mirror','ever since','Otto delighted','lovelier','doors close']
def build():
    beats=json.load(open('output/beats.json'));words=json.load(open('output/words.json'))
    with wave.open('output/narration.wav') as w:T=w.getnframes()/w.getframerate()
    path=Path('timeline.json');t=json.loads(path.read_text())
    if len(t.get('shots',[]))!=len(NAMES) or len(t.get('anchors',[]))!=len(beats)+1:
        t=dict(title='The Elevator That Skipped Tomorrow',anchors=[b['start'] for b in beats]+[round(T,5)],cuts=CUTS+[round(T,5)],shots=NAMES)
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
    data=dict(live=live,anchors=t['anchors'],cuts=t['cuts'],groups=groups,accent=['Wednesday','backwards','N','skipped'])
    Path('output/stage.json').write_text(json.dumps(data))
    return t,beats,groups,T
if __name__=='__main__':
    t,b,g,T=build();print(len(t['shots']),'shots',len(g),'caption groups',T)
