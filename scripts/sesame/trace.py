"""Trace the source sheets listed in a local index.json. No bitmap is embedded."""
import sys,json,cv2,numpy as np
from pathlib import Path
from PIL import Image,ImageOps
root,out=map(Path,sys.argv[1:3]);cv2.setNumThreads(1)
light=['#303237','#767778','#ae4038','#cd7730','#427559','#396d90','#a54980','#b39129'];dark=['#eeeae2','#9b9e9d','#fc9583','#ffba77','#88c9a2','#90c7e8','#ee9ccc','#e7cd74']
for i,(src,_) in enumerate(json.loads((root/'index.json').read_text())):
 im=ImageOps.exif_transpose(Image.open(root/src)).convert('RGB');im.thumbnail((1050,1050));rgb=np.array(im);gray=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY);hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV);h,s,v=hsv.transpose(2,0,1);H,W=gray.shape
 paper=cv2.morphologyEx(gray,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(39,39)));delta=paper.astype(float)-gray
 mask=(delta>11) if i<8 else ((gray<205)|(s>50)); colored=(s>(32 if i<8 else 55))&(v>75); mask|=colored & ((delta>5) if i<8 else True)
 if i==11:
  # The mounting layout was drawn on a yellow rectangular backing. Remove it as well as the white outer paper.
  yellow=((h>16)&(h<39)&(s>65)&(v>140)).astype("uint8"); mask[yellow>0]=False
  cc,_=cv2.findContours(yellow,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
  if cc:
   rim=np.zeros_like(yellow);cv2.drawContours(rim,[max(cc,key=cv2.contourArea)],-1,1,3);mask[rim>0]=False
 edge=max(4,int(min(H,W)*.021)) if i<8 else 2;mask[:edge]=mask[-edge:]=False;mask[:,:edge]=mask[:,-edge:]=False
 cls=np.where(gray<128 if i>=8 else delta>33,0,1);cls[colored]=np.select([(h<9)|(h>172),h<21,h<40,h<87,h<134],[2,3,7,4,5],6)[colored];layers=[]
 for k in range(8):
  m=((cls==k)&mask).astype('uint8');cs,_=cv2.findContours(m,cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE);lines=[]
  for c in cs:
   if cv2.contourArea(c)<2:continue
   a=cv2.approxPolyDP(c,.65,True).reshape(-1,2)
   if len(a)>=3:lines.append('M'+' '.join('%d,%d'%tuple(pt) for pt in a)+'Z')
  if lines:layers.append('<path class="p%d" fill-rule="evenodd" d="%s"/>'%(k,''.join(lines)))
 css=lambda colors:''.join(('.p%d{fill:%s;stroke:%s;stroke-width:.85;stroke-linejoin:round}'%(k,c,c) if i<8 else '.p%d{fill:%s}'%(k,c)) for k,c in enumerate(colors));(out/f'{i}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><style>'+css(light)+('path{stroke:context-fill;stroke-width:1}' if i<8 else '')+'@media(prefers-color-scheme:dark){'+css(dark)+'}</style>'+''.join(layers)+'</svg>')
