"""Shared low-poly forms. Coordinates are (east, up, south) in metres."""
from collections import defaultdict
from math import sin, cos, tau
from random import Random

import bpy
from mathutils import Vector

rng = Random(2500)
palette = dict(
    Honey='e9ae46', Agate='895832', Jade='64867d', Pin='c59154', Rust='aa5132', Slip='ca7143', OchreSlip='e49e63', Painted='512f29',
    Buff='d9ad79', Carnelian='af381d', Faience='5a978e', Bone='eac99a',
    Chert='6c6152', ChertLight='93826a', Steatite='cfc3a4', Cut='655844',
    BronzeClay='ad6b46', Reed='c2975e', Lash='987141', Bark='644330',
    Board='8a5836', Pebble='ab8361', Dust='c89f72', Patch='bc9276',
    RedUnit='be9573', PaleUnit='dec397', BurntUnit='976548', Joint='855437',
    Silt='745038', Shadow='392723', Limestone='ceae89', Quern='776350',
)
batches = defaultdict(lambda: ([], []))
linked = {}


def add(part, mat, vertices, facets):
    vs, fs = batches[part, mat]
    start = len(vs)
    vs.extend(vertices)
    fs.extend([tuple(start+i for i in f) for f in facets])


def bridge(part, mat, rings, cap=False):
    # Corresponding cross sections run counterclockwise seen from the end.
    n = len(rings[0])
    end = (len(rings)-1)*n
    faces = [(j+i, j+(i+1)%n, j+n+(i+1)%n, j+n+i)
             for j in range(0, end, n) for i in range(n)]
    if cap:
        faces += [tuple(reversed(range(n))), tuple(range(end, end+n))]
    add(part, mat, [v for ring in rings for v in ring], faces)


def slab(part, mat, x, y, z, w, h, d, bevel=.008, angle=0, lean=0):
    """Hand-finished rectangular form, positioned at its base centre."""
    b = min(w*.15, h*.35, d*.15, bevel)
    rings = []
    for rise, inset in [(0,b*.6),(b,0),(h-b,0),(h,b*.8)]:
        a, c = w/2-inset, d/2-inset
        pts = [(-a+b,-c),(-a,-c+b),(-a,c-b),(-a+b,c),
               (a-b,c),(a,c-b),(a,-c+b),(a-b,-c)]
        rings.append([(x+u*cos(angle)-v*sin(angle),y+rise+v*lean,
                       z+v*cos(angle)+u*sin(angle)) for u,v in pts])
    bridge(part, mat, rings, True)


def tube(part, mat, points, r, n=8, end=None):
    points = list(map(Vector, points))
    rings, normal = [], None
    for i,p in enumerate(points):
        axis = (points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
        normal = axis.orthogonal().normalized() if normal is None else (normal-axis*normal.dot(axis)).normalized()
        other = axis.cross(normal)
        size = r if end is None else r+(end-r)*i/(len(points)-1)
        rings.append([p+size*(cos(tau*k/n)*normal+sin(tau*k/n)*other) for k in range(n)])
    bridge(part, mat, rings, True)


def turn(part, mat, x, y, z, profile, n=32, wobble=.012, cap=False):
    """Lathe an open or closed vessel. Profile pairs are radius, elevation."""
    radii = [1+rng.uniform(-wobble,wobble) for _ in range(n)]
    rings = []
    for rad,height in profile:
        rings.append([(x+rad*radii[k]*cos(tau*k/n), y+height,
                       z-rad*radii[k]*sin(tau*k/n)) for k in range(n)])
    bridge(part, mat, rings, cap)


def unit(form, mat, x, y, z, w, h, d, yaw=0):
    """Reuse the same handful of chipped brick meshes as linked Blender data."""
    key = (form, mat)
    if key not in linked:
        name = 'Masonry_'+mat+'_'+str(form)
        shape = Random(form)
        notch = shape.uniform(.04,.22)
        vs = []
        # Clipped opposite corners and an eroded crown. Twenty triangles
        # per instance leave room for actual broken courses at street level.
        for t in (0,1):
            a,b=.5-.027*t,.5-.018*t
            c=notch if t else .045
            for u,v in [(-a+c,-b),(-a,-b+c),(-a,b),(a-c*.6,b),(a,b-c*.65),(a,-b)]:
                vs.append((u+shape.uniform(-.023,.023),-v+shape.uniform(-.025,.025),
                           t+shape.uniform(-.083,.067)))
        faces=[tuple(reversed(range(6))),tuple(range(6,12))]
        faces += [(i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6)]
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(vs,[],faces)
        mesh.materials.append(bpy.data.materials[mat])
        linked[key] = mesh
    mesh = linked[key]
    obj = bpy.data.objects.new(mesh.name,mesh)
    obj.location = x,-z,y
    obj.rotation_euler = rng.uniform(-.041,.041),rng.uniform(-.033,.033),-yaw
    obj.scale = w,d,h
    bpy.context.collection.objects.link(obj)


def emit(metadata):
    for (part,material),(vs,fs) in batches.items():
        mesh = bpy.data.meshes.new(part+'_'+material)
        mesh.from_pydata([(x,-z,y) for x,y,z in vs],[],fs)
        mesh.materials.append(bpy.data.materials[material])
        obj = bpy.data.objects.new(mesh.name,mesh)
        metadata(obj,part)
        bpy.context.collection.objects.link(obj)
