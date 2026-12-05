"""Bake only display geometry; run with sim2real checkout as argv[1]. Units mm.
Sesame by Dorian Todd and contributors, Apache-2.0. Variant CAD: Henkaku Center.
"""
from pathlib import Path
import json,numpy as np,trimesh,sys,xml.etree.ElementTree as ET
root=Path(sys.argv[1]);out=Path('public/images/sim2real-education'); meshes={};states=[]
def add(key,path,transform):
 if key in meshes:return
 m=trimesh.load(path,force='mesh',process=False);v=transform(np.asarray(m.vertices));clusters,inv=np.unique(np.round(v/1.65).astype(int),axis=0,return_inverse=True);inv=inv.ravel();avg=np.stack([np.bincount(inv,weights=c)/np.bincount(inv) for c in v.T],axis=1);f=inv[m.faces];f=f[(f[:,0]!=f[:,1])&(f[:,0]!=f[:,2])&(f[:,1]!=f[:,2])];_,idx=np.unique(np.sort(f,axis=1),axis=0,return_index=True);f=f[idx];ids,ix=np.unique(f,return_inverse=True);meshes[key]=[np.round(avg[ids]*10).astype(int).ravel().tolist(),ix.ravel().tolist()]
for stage,suffix in enumerate(['','-two-eyes','-two-eyes-six-legs']):
 folder=root/'assets/printing'/('internal-frame-s3'+suffix);data=json.loads((folder/'assembly.json').read_text());state=[]
 for j,n in enumerate(['internal-frame','bottom-cover','head-cover','head-lid']):
  key=str(stage)+n;add(key,folder/(n+'.stl'),lambda v:v);state.append([key,[0,0,0],[0,0,[0,-32,30,50][j]],j])
 for window in data['head_fit'].get('display_windows',[data['head_fit']['display_window']]):
  centre=np.array(window['centre_mm']);normal=np.array(window['normal']);up=np.cross(normal,[0,1,0]);right=np.array([0,1,0]);
  for kind,(tag,hw,hh,offset) in enumerate([('screen',11.0,6.0,.3),('pupil',2.1,3.4,.65)],start=6):
   verts=[centre+normal*offset+right*hw*a+up*hh*b for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]];key=str(stage)+tag+str(round(centre[1]));meshes[key]=[np.round(np.array(verts)*10).astype(int).ravel().tolist(),[0,1,2,0,2,3]];state.append([key,[0,0,0],[0,0,30],kind])
 tree=ET.parse(root/'models/internal-frame-s3.xml');lookup={m.get('name'):m.get('file') for m in tree.findall('.//asset/mesh')}
 for id,(x,y) in data['hip_shaft_xy_mm'].items():
  side=1 if y>0 else -1;pair=('front' if id[1]!='2' else 'back')+('_left' if side==1 else '_right');
  for lower in [False,True]:
   name=pair+('_lower' if lower else '_upper');geom=tree.find(f'.//geom[@name="{name}_visual"]');pos=np.fromstring(geom.get('pos'),sep=' ')*1000;axes=np.fromstring(geom.get('xyaxes'),sep=' ').reshape(2,3);rot=np.vstack([axes,np.cross(*axes)]);ang=-side*.95 if lower else 0;c,s=np.cos(ang),np.sin(ang);tilt=np.array([[1,0,0],[0,c,s],[0,-s,c]]);add(name,root/'assets'/lookup[name],lambda v:(v@rot+pos)@tilt);state.append([name,[x,y+(side*36.86 if lower else 0),-2],[.25*x,side*(35 if lower else 18),-9 if lower else 0],5 if lower else 4])
 states.append(state)
(out/'assembly-lite.json').write_text(json.dumps({'meshes':meshes,'states':states},separators=(',',':')));print('packed triangles',sum(len(x[1])//3 for x in meshes.values()))
