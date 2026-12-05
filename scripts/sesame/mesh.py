"""Pack the posed, coloured draw lists from capture.mjs. Requires NumPy, SciPy and fast-simplification.
Each wire stays on its seated electronics; only the removable covers lift away.
"""
import hashlib, json, gzip, struct, sys
from collections import defaultdict
from pathlib import Path
import numpy as np
from fast_simplification import simplify
from scipy.spatial import cKDTree, ConvexHull

src = Path(sys.argv[1]); out = Path('public/images/sim2real-education'); bank = {}
for stage in range(3):
    data = (src/f'{stage}.bin').read_bytes(); parts = json.loads((src/f'{stage}.json').read_text())
    for p in parts:
        n=p['n']; pose=p['pose']; get=lambda key,dtype,count: np.frombuffer(data,dtype,count,p[key])
        v=get('pos','<f4',3*n).reshape(-1,3); normal=get('normal','<f4',3*n).reshape(-1,3); rgb=get('rgb','u1',3*n).reshape(-1,3)
        ix=get('index','<u4',p['k']).reshape(-1,3); b=pose['bend']; t=pose['tint']; w=get('weight','u1',n)[:,None]/255
        # Settled designs have no residual scaling, hinge rotation or stretch.
        assert pose['scale']==1 and not (pose.get('rotation') or pose.get('rotationZ'))
        if b[3]<=-1e6: assert abs(b[1])<.00001
        world=v+pose['offset']; other=p['other']
        if other:
            assert not (other.get('rotation') or other.get('rotationZ')) and other['scale']==1
            world=world*(1-w)+(v-b[:3]+other['offset'])*w
        if t[3]: rgb=np.rint(rgb*(1-t[3])+np.array(t[:3])*255*t[3]).astype('u1')
        kind=p['kind']; group=next((i for i,s in enumerate(['head-lid','head-cover','bottom-cover'],1) if kind.endswith(s)),0)
        # Keep the eye pixels and connector colours; coarsen large CAD tessellations only.
        cell=.48 if n>25000 else .30 if n>5000 else .14
        ribbon=kind in ('frame-harness','variant-ribbon','legs-ribbon','legs-new-ribbon')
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
        elif len(ix)>250 and not (group or 'frame' in kind or kind in ('mounted-upper','mounted-lower','legs-leg')) and np.all(rgb==rgb[0]):
            # Weld coincident CAD corners before reducing coplanar/curved faces.
            unique,remap=np.unique(np.round(world,4),axis=0,return_inverse=True); f=remap.ravel()[ix]
            nv,nf=simplify(unique,f.astype(np.int32),target_count=max(120,int(len(f)*.22)))
            if len(nf):
                # Recompute normals across smooth faces but keep true CAD creases sharp.
                tris=nv[nf];fn=np.cross(tris[:,1]-tris[:,0],tris[:,2]-tris[:,0]);fn/=np.maximum(1e-12,np.linalg.norm(fn,axis=1)[:,None]);world=tris.reshape(-1,3); flat=np.repeat(fn,3,axis=0)
                old=cKDTree(v+pose['offset']).query(world)[1];nn=normal[old];normal=np.where((np.sum(nn*flat,axis=1)>.86)[:,None],nn,flat);rgb=np.broadcast_to(rgb[0],world.shape);ix=np.arange(len(world)).reshape(-1,3)
        keys=np.column_stack((np.rint(world/cell),rgb,np.rint(normal*2))).astype('<i2'); _,first,inv=np.unique(keys,axis=0,return_index=True,return_inverse=True)
        f=inv.ravel()[ix];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];
        if not len(f):continue
        used,f=np.unique(f,return_inverse=True);sel=first[used]; f=f.reshape(-1,3).astype('<u4');q=np.rint(world[sel]*48).astype('<i2');norm=np.rint(np.clip(normal[sel],-1,1)*127).astype('i1');col=rgb[sel]
        key=hashlib.sha256(q.tobytes()+norm.tobytes()+col.tobytes()+f.tobytes()+bytes([group])).digest()
        if key not in bank:bank[key]=[0,group,q,norm,col,f]
        bank[key][0]|=1<<stage

for stage in range(3):
    buckets=defaultdict(list)
    for mask,group,*geo in bank.values():
        if (mask & -mask)==1<<stage:buckets[mask,group].append(geo)
    header=[]; blob=bytearray()
    for (mask,group),geos in sorted(buckets.items()):
        count=0;faces=[]
        for q,_,_,f in geos:faces.append(f+count);count+=len(q)
        indices=np.concatenate(faces).ravel().astype('<u4');cloud=np.concatenate([g[0] for g in geos]);hull=cloud[ConvexHull(cloud).vertices] if np.linalg.matrix_rank(cloud-cloud[0])==3 else cloud
        header.append([mask,group,count,len(indices),hull.tolist()])
        for k in range(3):blob.extend(np.concatenate([g[k] for g in geos]).tobytes())
        blob.extend(indices.tobytes())
    h=json.dumps(header,separators=(',',':')).encode();h+=b' '*(-len(h)%4); path=out/f'sesame-{stage}.mesh.gz';path.write_bytes(gzip.compress(struct.pack('<I',len(h))+h+blob,6,mtime=0));print(path.name,path.stat().st_size, 'bytes',sum(x[3]//3 for x in header),'new triangles')
