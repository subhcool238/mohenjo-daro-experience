"""Bake static morning visibility with Blender's CPU BVH.

R is direct sunlight, G is local hemispherical accessibility. Store the
coordinates explicitly in TEXCOORD_1. Tiny faces use an indexed swatch.
"""
from math import floor, ceil, cos, sin, tau, sqrt
from pathlib import Path
import time

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np

SIZE = 2048
SUN = Vector((1, -.32, .46)).normalized()   # Blender east, north, up
ROOT = Path(__file__).resolve().parents[1]


def geometry(objects):
    points, faces = [], []
    for obj in objects:
        if 'water' in obj:
            continue
        mesh, transform = obj.data, obj.matrix_world
        start = len(points)
        points.extend(transform @ v.co for v in mesh.vertices)
        faces.extend([start+i for i in f.vertices] for f in mesh.polygons)
    return BVHTree.FromPolygons(points,faces)


def density(obj, p, n):
    x,z,y = p.x,-p.y,p.z
    if obj.name.startswith('Surroundings') or (y<.001 and n.z<.5):
        return 0
    if obj.name=='Lane Earth':
        if (69<x<143 and abs(z)<5) or (60<x<70 and -12<z<42) or (14<x<61 and 32<z<42):
            return 38
        # Broad ground receivers seen from above need their own shadows.
        return 1.25
    if obj.name=='Citadel Ochre':
        if n.z>.99:
            return 14
        return 7 if y>0 else 0
    if n.z<-.99:
        return 3
    if obj.name.startswith('Lane'):
        if abs(z)>6 or (n.z>.99 and y>2):
            return 3
        return 26
    if obj.name.startswith('Courtyard'):
        return 28
    if obj.name.startswith('Main street'):
        if n.z>.99 and y>2:
            return 3
        return 14
    if obj.name.startswith('Great Bath'):
        return 24
    if obj.name.startswith('Covered drain'):
        return 24
    return 9


def directions(n):
    a=n.orthogonal().normalized()
    b=n.cross(a)
    for i in range(10):
        r=sqrt((i+.5)/10)
        angle=i*tau*.618034
        yield sqrt(1-r*r)*n+r*(a*cos(angle)+b*sin(angle))


def sample_sky(tree, start, rays):
    # Blend local contact shadows and longer-range enclosure.
    shade=0
    for ray in rays:
        hit=tree.ray_cast(start,ray,5)[3]
        if hit is not None:
            shade+=.35*(1-hit/5)+.65/(1+2*hit)
    return 1-shade/len(rays)


def write_file(pixels, tag):
    folder=ROOT/'public'/'sun'
    folder.mkdir(exist_ok=True)
    image=bpy.data.images.new(tag, SIZE, SIZE, alpha=False, is_data=True)
    image.pixels.foreach_set(pixels.ravel())
    image.file_format='PNG'
    image.filepath_raw=str(folder/(tag+'.png'))
    image.save()
    bpy.data.images.remove(image)


def pack(faces):
    # Deterministic shelf packing, longest side horizontal, one guard texel.
    scale=1.
    while True:
        tiles=[]
        for f in faces:
            _,_,u,v,density,_=f
            w,h=[max(2,ceil(edge.length*density*scale)) for edge in (u,v)]
            tiles.append((w,h,f))
        tiles.sort(key=lambda t:(-t[1],-t[0]))
        x,y,shelf=0,6,0
        placed=[]
        for w,h,f in tiles:
            if x+w+2>SIZE:
                x,y,shelf=0,y+shelf,0
            if y+h+2>SIZE or w+2>SIZE:
                break
            placed.append((x+1,y+1,w,h,f))
            x+=w+2
            shelf=max(shelf,h+2)
        if len(placed)==len(tiles):
            print('Lightmap scale',round(scale,3),'tiles',len(tiles),flush=True)
            return placed
        scale*=.94


def atlas(tree, faces, tag):
    pixels=np.ones((SIZE,SIZE,4),np.float32)
    # A visibility palette for small facets. Constant UV avoids filtering
    # across islands. Two rows per sun state with 256 sky levels.
    for i in range(2):
        pixels[i*2:i*2+2,:256,0]=i
        pixels[i*2:i*2+2,:256,1]=np.linspace(0,1,256)
    for x,y,w,h,(uv,origin,u,v,d,normal) in pack(faces):
        block=pixels[y:y+h,x:x+w]
        origin=origin+normal*.002
        if normal.dot(SUN)>.001:
            du,dv=u/w,v/h
            for j in range(h):
                base=origin+dv*(j+.5)
                block[j,:,0]=[tree.ray_cast(base+du*(i+.5),SUN,50)[0] is None for i in range(w)]
            # Slight penumbra to avoid stair-stepping along diagonals.
            red=np.pad(block[:,:,0],1,mode='edge')
            block[:,:,0]=(.56*red[1:-1,1:-1]+.11*(red[1:-1,:-2]+red[1:-1,2:]
                         +red[:-2,1:-1]+red[2:,1:-1]))
        else:
            block[:,:,0]=0
        rays=list(directions(normal))
        sky_density=.32 if d<2 else 4
        sw,sh=min(w,ceil(u.length*sky_density)+1),min(h,ceil(v.length*sky_density)+1)
        sky=np.array([[sample_sky(tree,origin+u*((i+.5)/sw)+v*((j+.5)/sh),rays)
                       for i in range(sw)] for j in range(sh)])
        # Separable bilinear interpolation of the slower diffuse term.
        xx,yy=np.indices((w,))[0],np.indices((h,))[0]
        rows=np.array([np.interp((xx+.5)*sw/w-.5,np.arange(sw),row) for row in sky])
        t=np.clip((yy+.5)*sh/h-.5,0,sh-1)
        frac=(t%1)[:,None]
        block[:,:,1]=rows[t.astype(int)]*(1-frac)+rows[np.ceil(t).astype(int)]*frac
        pixels[y-1:y+h+1,x-1:x+w+1]=np.pad(block,((1,1),(1,1),(0,0)),mode='edge')
        for corner,(a,b) in zip(uv,[(0,0),(1,0),(1,1),(0,1)]):
            corner.uv=((x+w*a)/SIZE,(y+h*b)/SIZE)
    write_file(pixels,tag)


def bake():
    start=time.monotonic()
    bpy.context.view_layer.update()
    objects=[o for o in bpy.context.scene.objects if o.type=='MESH']
    tree=geometry(objects)
    print('CPU shadow rays ready',flush=True)
    regions={'lower':[], 'upper':[]}
    # Shared mesh UVs cannot store different illumination for each placement.
    # Attach visibility to the instance holder, indexed in millimetres so
    # glTF node reordering cannot silently move light between bricks.
    for obj in objects:
        if obj.parent and obj.data.name.startswith('Masonry_'):
            holder=obj.parent
            if 'visibility' not in holder:
                holder['visibility']={}
            m=obj.matrix_world
            key=','.join(str(floor(v*1000+.5)) for v in
                         (obj.location.x,obj.location.z,-obj.location.y))
            # Probe just beyond the top at the sun-facing edge of the unit.
            local=m.to_3x3().inverted() @ SUN
            scale=max(abs(local.x),abs(local.y))
            pos=m @ Vector((.47*local.x/scale,.47*local.y/scale,1.07))
            holder['visibility'][key]=int(tree.ray_cast(pos,SUN,50)[0] is None)
    for obj in objects:
        mesh=obj.data
        if 'water' in obj or mesh.uv_layers.get('Morning'):
            continue
        mesh.uv_layers.new(name='Surface')
        layer=mesh.uv_layers.new(name='Morning')
        section=obj.name.split(' ')[0]
        tag='upper' if section in ('Citadel','Great','Bath') else 'lower'
        matrix=obj.matrix_world
        instance=mesh.name.startswith('Masonry_')
        for f in mesh.polygons:
            uv=[layer.data[i] for i in f.loop_indices]
            n=(matrix.to_3x3() @ f.normal).normalized()
            p=matrix @ f.center
            d=density(obj,p,n) if ' ' in obj.name else 0
            if d and len(uv)==4 and f.area>.025 and max(map(abs,n))>.99999:
                a,b,c,e=[matrix @ mesh.vertices[k].co for k in f.vertices]
                u,v=b-a,e-a
                if v.length>u.length:
                    u,v=v,u
                    uv=[uv[0],uv[3],uv[2],uv[1]]
                regions[tag].append((uv,a,u,v,d,n))
                continue
            sky,direct=.83,1
            if not instance and not obj.name.startswith('Surroundings'):
                point=p+n*.001
                direct=int(tree.ray_cast(point,SUN,50)[0] is None)
                sky=sample_sky(tree,point,list(directions(n))[:5])
            for corner in uv:
                corner.uv=((round(sky*255)+.5)/SIZE,(direct*2+1)/SIZE)
    for tag,faces in regions.items():
        atlas(tree,faces,tag)
    print('CPU light bake seconds',round(time.monotonic()-start,2),flush=True)
