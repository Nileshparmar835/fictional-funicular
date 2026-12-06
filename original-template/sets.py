from world import Set,Image
import json
for j in [0,4,5,6,7]:
 s=Set(j)
 for i,t in enumerate(s.T):Image.fromarray(t).save(f'viewer/{j}-{i}.png')
 with open(f'viewer/{j}.json','w') as f:json.dump(dict(textures=len(s.T),faces=s.q.tolist()),f,separators=(',',':'))
