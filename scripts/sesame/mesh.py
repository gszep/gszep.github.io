"""Pack the posed, coloured draw lists from capture.mjs. Requires NumPy, SciPy and fast-simplification.
Store shared anatomy once per motion group, retaining the guide’s per-vertex wire weights.
"""
import hashlib, json, gzip, struct, sys
from collections import defaultdict
from pathlib import Path
import numpy as np
from fast_simplification import simplify
from scipy.spatial import cKDTree, ConvexHull

src=Path(sys.argv[1]);out=Path('public/images/sim2real-education'); buckets=defaultdict(list)
data=(src/'scene.bin').read_bytes()
for p in json.loads((src/'scene.json').read_text()):
        n=p['n']; get=lambda key,dtype,count: np.frombuffer(data,dtype,count,p[key]); v=get('pos','<f4',3*n).reshape(-1,3);world=v
        normal=get('normal','<f4',3*n).reshape(-1,3);rgb=get('rgb','u1',3*n).reshape(-1,3);weight=get('weight','u1',n)
        ix=get('index','<u4',p['k']).reshape(-1,3);kind=p['kind'];group=p['group'];shell=kind=='sim-casing' or kind.endswith(('head-cover','bottom-cover','head-lid'))
        # Keep the eye pixels and connector colours; coarsen large CAD tessellations only.
        cell=.48 if n>25000 else .30 if n>5000 else .14
        ribbon=kind in ('frame-harness','variant-ribbon','legs-ribbon','legs-new-ribbon')
        if kind=='sim-wire' and ix[0,2]==16 and n%56==0 and len(ix)==(n//56-1)*112: ribbon=True
        sweep=ribbon or (kind in ('head-wire','variant-oled1-wire','frame-battery-wire','variant-battery-wire','legs-battery-wire') and ix[0,2]==16 and n%16==0)
        if sweep:
            # Sample the authored cross-sections, including both endpoints and the plug fan-out.
            rows=n//(56 if ribbon else 16); assert rows*(56 if ribbon else 16)==n
            rings=np.unique([*range(0,rows,4),rows-1]); faces=[]
            for strand in range(3 if ribbon else 1):
                ring=strand*rows*16+rings[:,None]*16+np.arange(0,16,2)
                a=ring[:-1];c=ring[1:];b1=np.roll(a,-1,1);d=np.roll(c,-1,1)
                faces.extend([np.stack([a,b1,c],2).reshape(-1,3),np.stack([b1,d,c],2).reshape(-1,3)])
            ix=np.concatenate(faces)
        elif len(ix)>250 and not (shell or 'frame' in kind or kind in ('mounted-upper','mounted-lower','legs-leg')) and np.all(rgb==rgb[0]):
            # Weld coincident CAD corners before reducing coplanar/curved faces.
            unique,remap=np.unique(np.round(world,4),axis=0,return_inverse=True); f=remap.ravel()[ix]
            nv,nf=simplify(unique,f.astype(np.int32),target_count=max(120,int(len(f)*.22)))
            if len(nf):
                # Recompute normals across smooth faces but keep true CAD creases sharp.
                tris=nv[nf];fn=np.cross(tris[:,1]-tris[:,0],tris[:,2]-tris[:,0]);fn/=np.maximum(1e-12,np.linalg.norm(fn,axis=1)[:,None]);world=tris.reshape(-1,3); flat=np.repeat(fn,3,axis=0)
                old=cKDTree(v).query(world)[1];weight=weight[old];nn=normal[old];normal=np.where((np.sum(nn*flat,axis=1)>.86)[:,None],nn,flat);rgb=np.broadcast_to(rgb[0],world.shape);ix=np.arange(len(world)).reshape(-1,3)
        keys=np.column_stack((np.rint(world/cell),rgb,np.rint(normal*2))).astype('<i2'); _,first,inv=np.unique(keys,axis=0,return_index=True,return_inverse=True)
        f=inv.ravel()[ix];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];
        if not len(f):continue
        used,f=np.unique(f,return_inverse=True);sel=first[used]; f=f.reshape(-1,3).astype('<u4');q=np.rint(world[sel]*48).astype('<i2');norm=np.rint(np.clip(normal[sel],-1,1)*127).astype('i1');col=rgb[sel]
        buckets[p['packet'],group].append((q,norm,col,weight[sel],f))

motion=json.loads((src/'motion.json').read_text());(out/'sesame-motion-v1.json.gz').write_bytes(gzip.compress(json.dumps(motion,separators=(',',':')).encode(),9,mtime=0))
for packet in range(4):
    header=[];blob=bytearray()
    for (stage,group),geos in sorted(buckets.items()):
        if stage!=packet:continue
        count=0;faces=[]
        for q,_,_,_,f in geos:faces.append(f+count);count+=len(q)
        indices=np.concatenate(faces).ravel().astype('<u4');cloud=np.concatenate([g[0] for g in geos]);hull=cloud[ConvexHull(cloud).vertices] if np.linalg.matrix_rank(cloud-cloud[0])==3 else cloud
        header.append([group,count,len(indices),hull.min(axis=0).tolist(),hull.max(axis=0).tolist()]);
        for k in range(4):blob.extend(np.concatenate([g[k] for g in geos]).tobytes())
        blob.extend(indices.tobytes())
    h=json.dumps(header,separators=(',',':')).encode();h+=b' '*(-len(h)%4);path=out/f'sesame-move-{packet}.mesh.gz';path.write_bytes(gzip.compress(struct.pack('<I',len(h))+h+blob,6,mtime=0));print(path.name,path.stat().st_size)
