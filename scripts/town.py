"""Mohenjo-daro architectural model. Author in metres, X east, Z south, Y up (web axes)."""
import json
import math
from pathlib import Path
import random
from collections import defaultdict
import bpy
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
import craft, house, masonry, catalogue, daylight, quarters

root = Path(__file__).resolve().parents[1]
rng = random.Random(138)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system = 'METRIC'
bpy.context.preferences.filepaths.save_version = 0
# Shared matte materials. The viewer adds the procedural surface maps.
colors = dict(Brick='cfaa87', Ochre='d5b792', Clay='c18f74', Light='dfc69f',
              Coping='e0bc97', Base='ae8466', Earth='dec29c', Paving='cda883',
              Beam='70442e', Door='905a39', Deep='55382b', Channel='835039',
              Distant='bc9679', Ridge='b19b86')
colors.update(craft.palette)
mats = {}
for name, code in colors.items():
    m = bpy.data.materials.new(name)
    m.diffuse_color = [pow(n/255, 2.2) for n in bytes.fromhex(code)] + [1]
    m.roughness = .92
    mats[name] = m

groups = defaultdict(list)
solids = []
outer = []
plan = []
zone = 'Lane'
# Winding in right-handed web space. Convert to Blender Z-up on mesh creation.
faces = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]


def box(x,z,X,Z,b,t,mat='Brick',solid=True,draw=True):
    assert X > x and Z > z and t > b, (x,z,X,Z,b,t)
    if not solid and (zone=="Surroundings" and mat!="Ridge" or zone=="Citadel" and mat in ("Ochre","Light","Clay","Brick","Coping")):
        outer.append([round(i,4) for i in (x,z,X,Z,b,t)])
    if solid:
        solids.append([round(i,4) for i in (x,z,X,Z,b,t)])
    if draw and solid and t-b > .35 and b < 8 and mat not in ('Deep','Channel'):
        plan.append([x,z,X-x,Z-z,zone])
    groups[zone,mat].append([(a,y,c) for y in (b,t) for a,c in ((x,z),(x,Z),(X,Z),(X,z))])


def wall(x,z,X,Z,h,b=0,mat='Brick'):
    box(x,z,X,Z,b,b+h,mat)
    if zone!='Lane' or b>0:
        box(x-.025,z-.025,X+.025,Z+.025,b+h,b+h+.12,'Coping',False)
    if h>2 and zone not in ('Lane','Main street'):
        box(x-.02,z-.02,X+.02,Z+.02,b,b+.28,'Base',False)


def block(x,z,X,Z,h=None,far=False):
    h = h or rng.choice([3.2,3.7,4.1,4.6,5.4])
    if far:
        quarters.compound(box,x,z,X,Z,h)
        return
    wall(x,z,X,Z,h,mat=rng.choice(['Ochre','Clay','Brick','Light']))
    if zone=='Main street' and x==69.75:
        masonry.parapet(x+.05,z,x+.17,Z,h+.12,True)
        for i in range(math.ceil(z)+1,int(Z)):
            length = .24+.14*math.sin(i*4.1)
            box(x-length,i-.08,x+.1,i+.08,h-.46,h-.29,'Beam',False)
    if min(X-x,Z-z)>4:
        if zone=='Lane':
            # The visible edge already has hand-laid courses in masonry.lane.
            if x==142:
                masonry.crown(x+.15,z,Z-z,h,True)
        elif zone=='Main street':
            if X==60.25:
                masonry.crown(X-.13,z,Z-z,h+.12,True)
            elif z==41.75 or Z==32.25:
                masonry.crown(x,z+.13 if z==41.75 else Z-.13,X-x,h+.12)
            elif Z==-11:
                masonry.crown(x,Z-.14,X-x,h+.12)
    if rng.random()<.64 and min(X-x,Z-z)>4:
        wall(x+1.1,z+1,X-1,Z-1.8,rng.uniform(1,2.35),h+.12,'Ochre')


def portal(x,z,side=1,base=0,closed=True):
    # Parallel to the X axis, facing +Z or -Z. The lintel stays above head height.
    if closed:
        box(x-.81,z-.1,x+.81,z+.1,base,base+2.28,'Deep')
        box(x-.7,z-.12,x+.7,z+.12,base,base+2.11,'Door',False)
    for dx in [-.85,.85]:
        box(x+dx-.12,z-.20,x+dx+.12,z+.20,base,base+2.29,'Beam')
    box(x-1.21,z-.26,x+1.21,z+.26,base+2.24,base+2.5,'Beam')
    box(x-1.02,z-.48,x+1.02,z+.48,base,base+.14,'Paving')
    if closed:
        for i in [-1,1]:
            box(x-.65,z-.14,x+.65,z+.14,base+1.1+i*.62,base+1.22+i*.62,'Beam',False)


def stairs(high_x,z,length,width,base,height,n):
    for i in range(n):
        box(high_x+i*length/n,z,high_x+(i+1)*length/n,z+width,
            base,base+height*(1-i/n),'Paving',True,False)


# East settlement edge, a small public well court, then a narrower covered drain.
# Break up only the visual earth receiver so the walking streets get more
# lightmap texels per metre. Collision remains a continuous ground plane.
solids.append([-300,-260,330,260,-.35,0])
for left,right,cuts in [(-300,14,[]),(14,60.25,[32.25,41.75]),
                         (60.25,69.75,[-11,41.75]),(69.75,142,[-4.5,3]),(142,330,[])]:
    for top,bottom in zip([-260]+cuts,cuts+[260]):
        box(left,top,right,bottom,-.35,0,'Earth',False)
block(142,-12,153,12)
for side in (-1,1):
    for a,b,w,h in [(65+4.75,70,1.55,3.6),(70,94,1.55,3.7),
                    (94,103,1.45,4.2),(103,113,1.65,3.1),(113,123,1.5,3.8),
                    (123,134,4.5 if side<0 else 2.7,3.3),(134,142,2.9,3.8)]:
        if side<0 and b<=94:
            continue
        z,Z = (w,14) if side>0 else (-16,-w)
        if b-a<2:
            wall(a,z,b,Z,h)
        else:
            block(a,z,b,Z,h)
        if b-a>6:
            portal(masonry.doorway(a,b,side),side*w,-side)
            # Repeated projecting roof timbers and high ventilation recesses.
            for i in range(math.ceil(a)+1,int(b)):
                if (i+side)%11:
                    reach=.29+.102*math.sin(i*3.71+side)
                    offset=.068*math.cos(i*5.12)
                    box(i+offset-.08,side*w-reach,i+offset+.08,side*w+reach,h-.52,h-.36,'Beam',False)
            if b-a>8:
                for i in [a+1.4,b-1.6]:
                    box(i,side*w-.04,i+.53,side*w+.04,h-1.21,h-.79,'Deep',False)
# Border at end of the house.
wall(69.75,-18,70,-1.55,3.5)
zone='Covered drain'
for start,end,d in [(70,123,.88),(123,142,1.9)]:
    masonry.channel(start,d,end-start)
    solids.append([start,d,end,d+.6,0,.125])
box(122.95,1.48,123.55,1.9,0,.09,'Paving')

zone='Street well'
wx,wz=130,-1.65
def ring(r,R,y,Y,count,mat):
    for i in range(count):
        a,b = math.tau*i/count,math.tau*(i+1)/count
        groups[zone,mat].append([(wx+rad*math.cos(angle),h,wz+rad*math.sin(angle))
            for h in (y,Y) for angle,rad in [(a,r),(b,r),(b,R),(a,R)]])

ring(.01,1.55,0,.10,24,'Paving')
ring(.737,1.0,.10,.918,24,'Shadow')
ring(.001,.75,.10,.12,24,'Deep')
solids.append([wx-1.04,wz-1.04,wx+1.04,wz+1.04,0,1.02])

zone='Courtyard'
box(70,-18,94,-1.56,0,.08,'Paving')
wall(70,-18,94,-17.5,3.7)
wall(70,-18,70.5,-1.55,3.7)
wall(93.5,-18,94,-1.55,3.7)
for a,b in [(70,71.9),(74.1,87.9),(90.1,94)]:
    wall(a,-2.05,b,-1.55,3.7,mat='Ochre')
for x in [73,89]:
    portal(x,-1.8,closed=False)
    wall(x-1.1,-2.05,x+1.1,-1.55,1.2,2.5,'Ochre')
# Short entrance passages, rooms along the west and east and a washing floor.
for x in (75,91):
    wall(x,-7,x+.42,-2,3.3)
for x in [78,90.8]:
    for a,b in [(-17.5,-11.6),(-9.5,-7.3)]:
        wall(x,a,x+.44,b,3.25)
for a,b in [(70.5,71.9),(74.1,75),(91,93.5)]:
    wall(a,-7.6,b,-7.2,3.25)
wall(78,-7.7,78.44,-4,2.9)
wall(78,-4.4,82,-4,2.9)
box(82.7,-5.8,86.4,-2.06,.08,.19,'Light')
box(82.5,-5.8,82.7,-2.06,.08,.106,'Channel')
box(82.5,-1.55,82.7,.88,0,.036,'Channel')
for x in [82.23,82.72]:
    box(x,-1.55,x+.25,.88,0,.07,'Paving')
# West terrace accessible by the court stairs. Guard rails are masonry.
box(70.5,-17.5,78.5,-7.2,3.1,3.42,'Paving')
stairs(78.5,-16.5,6.4,2.1,.08,3.34,20)
for a,b in [(-17.5,-16.5),(-14.4,-7.2)]:
    wall(78.15,a,78.5,b,.7,3.42)
wall(70.5,-7.6,78.5,-7.2,.7,3.42)
box(90.8,-17.5,93.5,-7.2,3.1,3.42,'Paving')
for x in [79.5,83,86.5,89.8]:
    box(x,-7.4,x+.34,-7.06,.08,2.84,'Beam')
box(79.35,-7.48,90.4,-6.98,2.84,3.04,'Beam')
box(78.5,-7.6,91,-2.05,3.04,3.24,'Ochre')

zone='Main street'
# Width 9.5 m. Street bends west to the climb, without a dead-end teleport.
for a,b in [(-20,-8),(-8,5),(5,16),(16,23),(23,32.25)]:
    block(44,a,60.25,b)
    for z in range(int(a)+2,int(b)-1,4):
        box(60.2,z,60.31,z+1.55,0,2.28,'Door')
        box(60.25,z-.26,60.55,z+1.81,2.28,2.54,'Beam')
for a,b in [(14,25),(25,34),(34,44)]:
    block(a,19,b,32.25)
    portal((a+b)/2,32.25)
for a,b in [(14,26),(26,40),(40,51),(51,63),(63,77)]:
    block(a,41.75,b,57)
    portal((a+b)/2,41.75,-1)
for a,b in [(14,25),(25,32),(32,42)]:
    block(69.75,a,84,b)
block(60.25,-20,69.75,-11)
masonry.channel(60.6,-11,44,True)
masonry.channel(14,32.4,46.6)
solids.extend([[60.6,-11,61.2,33,0,.125],[14,32.4,60.6,33,0,.125]])

zone='Citadel'
H=7.2
# Actual void for the Bath. No invisible floor across the basin.
for a,b,c,d in [(-96,-30,-35.5,65),(-28.5,-30,0,65),
                (-35.5,-30,-28.5,-6),(-35.5,6,-28.5,65)]:
    box(a,b,c,d,0,H,'Ochre',True,False)
stairs(0,33,14,8,0,H,40)
for z in (32.25,41):
    for i in range(10):
        wall(i*1.4,z,(i+1)*1.4,z+.75,H-i*.72+.52,mat='Base')
# Parapets and small plinths frame the upper view.
for a,b in [(-30,33),(41,65)]:
    wall(-.56,a,0,b,.72,H)
for z in [-30,64.35]:
    wall(-96,z,0,z+.65,.84,H)
wall(-96,-30,-95.35,65,.84,H)
for z in [-18,-10,-2,6,22,30,44,52]:
    wall(-4,z,-2,z+2,1.05,H,'Light')

quarters.terraces(box)

zone='Great Bath'
# Colonnade, short perimeter rooms and south entrance.
for x in (-45,-19.6):
    wall(x,-15,x+.6,15,3.75,H)
for a,b in [(-45,-34.5),(-29.5,-19)]:
    wall(a,14.4,b,15,3.75,H)
wall(-45,-15,-19,-14.4,3.75,H)
for x in (-38.7,-25.9):
    for z in [-9.5,-6.4,-3.2,0,3.2,6.4,9.5]:
        wall(x,z-.46,x+.94,z+.46,3.4,H,'Brick')
for z in (-9.5,9.5):
    for x in (-35.6,-29.35):
        wall(x,z-.46,x+.94,z+.46,3.4,H,'Brick')
    box(-38.8,z-.48,-24.9,z+.48,H+3.53,H+3.83,'Beam')
for x in (-38.7,-25.9):
    box(x,-9.5,x+.94,9.5,H+3.53,H+3.83,'Beam')
for z in [-11,-6,0,6,11]:
    wall(-44.4,z,-41.1,z+.48,3,H)
    wall(-22.9,z,-19.6,z+.48,3,H)
zone='Bath floor'
box(-35.5,-6,-28.5,6,0,H-2.4,'Base',True,False)
zone='Great Bath'
for side in (-1,1):
    for i in range(13):
        d=6-i*.26
        z,Z=sorted([d*side,(d-.26)*side])
        box(-33.65,z,-30.35,Z,H-2.4,H-.175*(i+1),'Paving',True,False)
# Southwest outlet behind the corbelled opening.
box(-35.5,4.5,-35.46,5.3,H-2.4,H-1.78,'Deep',False)
for x in [-35.85,-28.5]:
    box(x,-6.35,x+.35,6.35,H,H+.09,'Coping')
for z in [-6.35,6]:
    for a,b in [(-35.5,-33.65),(-30.35,-28.5)]:
        box(a,z,b,z+.35,H,H+.09,'Coping')

zone='Great Hall'
for i in range(9):
    for j in range(3):
        x,z=-88+i*5.7,20+j*9.55
        # Staggered setbacks expose several rebuilds and eroded faces.
        top=H+1.05+.24*math.sin(2*i+j*7)+.08*(i%3)
        box(x,z,x+4.4,z+7.9,H,top-.31,'Base')
        box(x+.072,z+.085,x+4.33,z+7.82,top-.31,top,'Brick' if j!=1 else 'Clay')
        masonry.foundation(x,z,top,i,j)
zone='Surroundings'
for i in range(-9,12):
    for j in range(-6,7):
        x,z=i*17,j*16
        if (x+15< -96 or x>0 or z+14<-30 or z>65) and (x+15<0 or x>153 or z+14<-20 or z>57 or (x>=85 and z>=16) or (x+15<=44 and z+14<=19 and x>0)):
            offset=math.sin(i*5+j*11)*.73
            block(x+offset,z-.45,x+15+offset,z+14,rng.uniform(2.7,5.1),True)
# Low distant horizon massing.
for i in range(64):
    a=math.tau*i/64
    x,z=30+math.cos(a)*238,math.sin(a)*215
    box(x-16,z-16,x+16,z+16,0,rng.uniform(8,21),'Ridge',False)

# Walkable surfaces previously used only as skyline geometry.
(root/'src/outer.json').write_text(json.dumps(outer,separators=(',',':'))+'\n')
if '--collision-only' in sys.argv:
    print(len(outer),'outer surfaces')
    sys.exit(0)

registry = json.loads((root/'src/history/registry.json').read_text())
def metadata(obj, part):
    catalogue.annotate(obj, part, registry)

masonry.lane()
masonry.well()
masonry.street()
masonry.bath()
house.build(solids)
quarters.details(solids)
craft.emit(metadata)
# Use a lighter copy of the previously modelled, chipped 4:2:1 specimen.
with bpy.data.libraries.load(str(root/'assets/brick.blend')) as (available, chosen):
    chosen.meshes = ['Brick_4x2x1']
sample = bpy.data.objects.new('Loose_fired_brick',chosen.meshes[0])
sample.data.materials.clear()
sample.data.materials.append(mats['Rust'])
sample.data.uv_layers.remove(sample.data.uv_layers.active)
sample.modifiers.new('Reduce for street view','DECIMATE').ratio=.24
sample.location = (133.32,-2.17,.209)
sample.rotation_euler.z = .38
metadata(sample,'brick')
bpy.context.collection.objects.link(sample)
# Blender's GPU instancing exporter groups siblings sharing one mesh.
holders = {}
for mesh in craft.linked.values():
    metadata(mesh, 'Masonry')
    parent = bpy.data.objects.new('Course_'+mesh.name, None)
    metadata(parent, 'Masonry')
    bpy.context.collection.objects.link(parent)
    holders[mesh] = parent
for obj in bpy.data.objects:
    if obj.data in holders:
        obj.parent = holders[obj.data]

for (section,material),blocks in groups.items():
    vs,fs=[],[]
    for vertices in blocks:
        fs.extend([[len(vs)+i for i in face] for face in faces])
        vs.extend((x,-z,y) for x,y,z in vertices)
    mesh=bpy.data.meshes.new(section+' '+material)
    mesh.from_pydata(vs,[],fs)
    mesh.materials.append(mats[material])
    obj=bpy.data.objects.new(mesh.name,mesh)
    focus = {'Street well':'well','Great Bath':'bath','Great Hall':'foundation'}.get(section,section)
    if section=='Bath floor':
        focus='bath'
    if section=='Covered drain':
        focus='drain'
    metadata(obj,focus)
    bpy.context.collection.objects.link(obj)

# The two level surfaces are part of the editable scene. The browser
# replaces their matte preview materials with the water shader.
waters = {'bath':(-32,6.12,0), 'well':(wx,.225,wz)}
for place,(x,y,z) in waters.items():
    if place=='bath':
        points=[(-3.5,-6),(-3.5,6),(3.5,6),(3.5,-6)]
    else:
        points=[(.75*math.cos(a*math.tau/48),-.75*math.sin(a*math.tau/48)) for a in range(48)]
    mesh=bpy.data.meshes.new('Water_'+place)
    mesh.from_pydata([(x+a,-z-b,y) for a,b in points],[],[tuple(range(len(points)))])
    obj=bpy.data.objects.new(mesh.name,mesh)
    material=bpy.data.materials.new('WaterSurface_'+place)
    material.diffuse_color=(.086,.265,.246,1)
    mesh.materials.append(material)
    obj['water']=place
    metadata(obj,place)
    bpy.context.collection.objects.link(obj)

bpy.data.orphans_purge(do_recursive=True)
daylight.bake()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'assets/town.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'public/models/town.glb'),export_format='GLB',export_apply=True,export_extras=True,export_gpu_instances=True)
route=[[138,0],[130,0],[120,0],[89,0],[89,-10],[83,-10],[84.5,-5],[84.5,-10],
       [73,-10],[73,0],[65,0],[65,37],[16,37],[0,37],[-10,37],[-10,17],
       [-32,17],[-32,7.6],[-27,7.6],[-27,-7.6],[-37,-7.6],[-37,7.6],
       [-32,7.6],[-32,17],[-52,17]]
stops=[['Street well', 0, -90], ['Lane drain', 1, -112], ['Courtyard house', 4, -90], ['Craft table', 5, 27], ['Great Bath', 17, 0], ['Great Hall', 24, -132]]
(root/'src/town.json').write_text(json.dumps(dict(solids=solids,plan=plan,route=route,stops=stops,views=catalogue.views,water=waters,sun=[daylight.SUN.x,daylight.SUN.z,-daylight.SUN.y]),separators=(',',':'))+'\n')
print(len(solids),'solids',sum(math.dist(a,b) for a,b in zip(route,route[1:])),'m')
