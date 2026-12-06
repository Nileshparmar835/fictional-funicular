import json,sys
from kokoro_onnx import Kokoro
k=Kokoro('models/kokoro-v1.0.int8.onnx','models/voices-v1.0.bin')
for r in json.load(open('story.json')):
    g=k.tokenizer.phonemize(r['spoken'],'en-us').split()
    w=r.get('labels',r['spoken'].split())
    if len(g)!=len(w):print(r['id'],len(w),len(g),g)
