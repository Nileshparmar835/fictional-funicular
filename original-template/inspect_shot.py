from film import *
import sys
i=int(sys.argv[1])-1
assert 0<=i<len(cuts)-1
sheet=Image.new('RGB',(1440,640))
for j,u in enumerate([.01,.33,.67,.99]):
 t=clock(cuts[i]+(cuts[i+1]-cuts[i])*u)
 sheet.paste(frame(t).resize((360,640)),(j*360,0))
sheet.save('output/Shot-%02d.jpg'%(i+1),quality=94)
