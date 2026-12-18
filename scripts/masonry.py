"""Architectural details for the lane, court, mound and bathing complex."""
from math import sin, cos, pi, tau
from craft import add, bridge, slab, tube, turn, unit, rng


def doorway(a,b,side):
    # Vary the frontage while keeping the two court passages fixed.
    return a+(b-a)*(.49+.112*sin(a*1.57+side))


def row(x,y,z,length,depth=.18,h=.076,across=False,wear=0,offset=0):
    count = max(1, round(length/.284))
    step = length/count
    for i in range(count):
        if wear and abs(i-offset)<wear:
            continue
        mid = step*(i+.5)
        drift = rng.uniform(-.016,.016)
        mat = rng.choices(['RedUnit','PaleUnit','BurntUnit'],[6,3,1])[0]
        unit(i%3,mat,x+(drift if across else mid),y,z+(mid if across else drift),
             step-.006,h*rng.uniform(.93,1.05),depth,pi/2 if across else 0)


def parapet(x,z,X,Z,y,across=False):
    start, length = (z,Z-z) if across else (x,X-x)
    mid = ((x+X)/2 if across else (z+Z)/2)
    offset = rng.uniform(.1,.9)*length/.284
    for i in range(rng.choice([2,3,4])):
        inset = i%2*.12
        row(mid if across else start+inset,y+i*.075,start+inset if across else mid,
            length-inset*2,.36,.077,across, i*1.35 if i else 0,offset)


def patch(x,z,y,side,radius,part='LaneWear',across=False):
    # Broken edge of a surviving patch of earthen render and branching fissures.
    radius *= .45
    def pt(u,v,off):
        return (x+side*off,y+v,z+u) if across else (x+u,y+v,z+side*off)
    for i in range(16):
        a,b = tau*i/16,tau*(i+1)/16
        if i==0:
            start = prev = pt(radius,0,.007)
        end = pt(cos(b)*radius*rng.uniform(.6,1.25),sin(b)*radius*.72*rng.uniform(.65,1.35),.007) if i<15 else start
        tri = [pt(0,0,.013),prev,end]
        add(part,'Patch',tri,[(0,1,2) if (side>0)!=across else (2,1,0)])
        prev = end
    if rng.random()<.54:
        return
    u,v = .11*radius, .95*radius
    for i in range(12):
        last = pt(u,v,.016)
        u += rng.uniform(-.14,.14)*radius
        v -= radius*rng.uniform(.09,.19)
        tube(part,'Joint',[last,pt(u,v,.016)],.004-i*.00026,4)
        if i in (4,7):
            tube(part,'Joint',[last,pt(u+.056,v-.02,.016),pt(u+.087,v-.056,.016)],.002,4, .001)


def entrance(x,z,s):
    # Inset door boards and two unequal timber ends.
    for i in range(7):
        slab('DoorPlanks','Bark' if i%3==0 else 'Board',x-.594+i*.198,.145,z+s*.126,
             .191,rng.uniform(1.89,1.95),.023,.007)
    for dx in (-.78,.78):
        tube('Lintel','Bark',[(x+dx,2.33,z),(x+dx,2.36,z+s*rng.uniform(.4,.62))],.087)
    for h in (.53,1.75):
        slab('DoorPlanks','Bark',x,h,z+s*.165,1.36,.108,.05)
    for i in range(4):
        unit(i%3,'PaleUnit',x-.74+i*.49,.105,z+.39*s,.48,.052,.25)
    tube('Latch','Lash',[(x+.42,1.25,z+s*.18),(x+.39,1.09,z+s*.25),(x+.35,1.24,z+s*.18)],.014)


def lane():
    for s in (-1,1):
        for a,b,width,h in [(134,142,2.9,3.8),(123,134,4.5 if s<0 else 2.7,3.3),
                            (113,123,1.5,3.8),(103,113,1.65,3.1),(94,103,1.45,4.2),(70,94,1.55,3.7)]:
            z = width*s
            parapet(a,z+s*.07,b,z+s*.18,h)
            door = doorway(a,b,s)
            if a!=70 or s>0:
                entrance(door,z,-s)
            for j in range(2):
                px = a+(b-a)*(.18 if j==0 else .84)+rng.uniform(-.44,.4)
                patch(px,z,rng.uniform(.53,1.5),-s,rng.uniform(.32,.85))
                if j==1:
                    # Scar of a partial replacement course.
                    for k in range(3):
                        row(px-.7+k*.12,.073*k+.19,z+s*.03,1.35-k*.22,.135)
            for i in range(int(b-a)*3):
                px = rng.uniform(a,b)
                size = rng.uniform(.02,.105)
                # Loose fragments against the wall, clear of the lane centre.
                if abs(px-door)>.9 and not (72<px<74 or 88<px<90):
                    slab('LaneShards',rng.choice(['Dust','Pebble','BronzeClay']),
                         px,0,z-s*rng.uniform(.12,.48),size,size*.45,size*.72,.02,rng.random()*pi)
    for x,z,side in [(134,2.9,-1),(123,-1.5,1),(113,1.65,-1),(94,-1.45,1)]:
        # Ragged ends of a partially dismantled outer leaf at a corner.
        for i in range(13):
            start=x+.025 if i%2 else x+.115
            width=1.36-.066*i+rng.uniform(-.15,.15)
            row(start,.073*i,z+side*.022,width,.16)
        for i in range(4):
            slab('LaneShards','BurntUnit',x+.15+i*.21,.002,z+side*rng.uniform(.2,.48),
                 rng.uniform(.09,.19),.064,.128,.018,rng.uniform(-.6,.6))
    # Secondary openings suggest shade in a narrow street.
    for x,z,s in [(136,2.9,-1),(125,-4.5,1),(109,-1.65,1),(99,1.45,-1),(89,-1.55,1)]:
        for i in (-1,1):
            tube('ReedShade','Bark',[(x+i,2.71,z),(x+i,2.44,z+s*1.32)],.055)
        for i in range(18):
            v = .071*i
            tube('ReedShade','Reed' if i%4 else 'Lash',[(x-1.15,2.78-v*.2,z+s*v),
                 (x+1.14+rng.uniform(-.055,.055),2.77-v*.2,z+s*v)],.04,6)
    for x in (98,117,125):
        z = 1.9 if x==125 else .88
        for k in (0,1):
            slab('drain','Joint',x+.08+k*.84,.04,z+.3,.16,.082,.55)
        for j in range(3):
            slab('drain','Silt',x+.25+j*.205,.038,z+.28,.185,.024,.28)
    for x in (134,131,124,121,111,108,101,95,79):
        z = 2.2 if x>=123 else 1.18
        slab('drain','Limestone',x+.23,.06,z,.452,.057,.58,.02,rng.uniform(-.04,.04))


def well():
    x,z = 130,-1.65
    for j in range(13):
        top = j==12
        for i in range(24):
            a = (i+.5*(j%2))*tau/24
            inner,outer = (.63,1.11) if top else (.67,1.05)
            low = .10+j*.07
            high = low+(.14 if top else .07)-.004
            rings=[]
            for y,b in [(low,.006),(low+.009,0),(high-.01,0),(high,.01)]:
                rings.append([(x+r*cos(a+t),y,z+r*sin(a+t)) for r,t in
                              [(inner+b,-.127+b),(inner+b,.127-b),(outer-b,.127-b),(outer-b,-.127+b)]])
            bridge('well',rng.choice(['RedUnit','RedUnit','PaleUnit','BronzeClay']),rings,True)
    # Lash the beam ends. A rope passes over the beam to a suspended pail.
    for dx in (-.94,.94):
        for j in range(6):
            turn('well','Lash',x+dx,2.26+j*.03,z,[(.126,0),(.13,.014),(.126,.028)],12)
    tube('well','Reed',[(x-.23,.24,z-.18),(x-.16,2.64,z-.13),(x-.12,2.69,z),
                         (x-.08,2.66,z+.14),(x+.23,1.59,z+.29)],.024)
    x,z = x+.23,z+.29
    turn('well','Board',x,1.13,z,[(.126,0),(.157,.29),(.134,.29),(.109,.026)],24,cap=True)
    for h in (.03,.24):
        turn('well','Bark',x,1.13+h,z,[(.14+h*.11,0),(.141+h*.11,.033)])
    tube('well','Lash',[(x-.15,1.39,z),(x,1.59,z),(x+.15,1.39,z)],.013)


def street():
    # Vary remaining masonry and roof timbers along the long street.
    for z,Z in [(1.55,14),(14,25),(25,34)]:
        for k in range(3):
            row(69.75,.072*k,z+.14*(k%2),Z-z-.28,.24,.075,True)
        for k in range(3):
            v=z+(Z-z)*(k+.38)/3
            patch(69.75,v,rng.uniform(.7,2.05),-1,rng.uniform(.34,1.14),'StreetWear',True)
    for z in (-7,-3,2,9,13,18,25,29):
        patch(60.25,z,1.4,1,.83,'StreetWear',True)
        for j in range(4):
            row(60.25,.074*j,z-.84,1.86-j*.21,.21,.075,True)
    for x,z,s in [(19.5,32.25,1),(28.5,32.25,1),(38,32.25,1),(20,41.75,-1),
                  (33,41.75,-1),(45.5,41.75,-1),(57,41.75,-1),(70,41.75,-1)]:
        entrance(x,z,s)
        patch(x+2.33,z,.94,s,.8,'StreetWear')
    # Risers with staggered repairs along the sides.
    for i in range(40):
        for z in (33.05,40.12):
            row(13.83-.35*i,.18*(i+1)-.06,z,.82,.35,.068,True)
    for i in range(10):
        for z in (32.6,41.38):
            row(i*1.4,7.84-i*.72,z,1.4,.76)


def bath():
    # Treads, worn parapet edges, inset ledges and imposts on the piers.
    for s in (-1,1):
        for i in range(13):
            row(-33.64,7.2-.175*(i+1)-.058,s*(5.868-i*.26),3.28,.255,.064)
        for x in (-35.55,-30.32):
            row(x,7.28,s*6.17,1.87,.346,.055)
        for x in (-35.68,-28.32):
            row(x,7.28,0 if s>0 else -6.28,6.28,.34,.055,True)
        for x in (-38.23,-25.43):
            for z in (s*3.2,s*6.4,s*9.5):
                for height,d in [(7.2,1.08),(7.39,1.02),(10.46,1.09),(10.61,1.21)]:
                    slab('BathPiers','BronzeClay',x,height,z,d,.164,d,.024)
    for x in (-44.3,-24.88):
        for i in range(17):
            z = -11.1+i*1.38
            tube('BathShelter','Bark',[(x,10.81,z),(x+4.93,10.88,z+.05)],.11)
        for j in range(8):
            slab('BathShelter','Reed',x+.31+j*.62,10.95,-.11,.615,.106,22.62)
    # Tight, edge-laid paving at the base of the tank.
    for i in range(68):
        z = -2.55+i*.075
        for j in range(25):
            x = -35.5+j*.28
            # A flat, close-set bed. Reuse material batches rather than the
            # deeply chipped wall-top meshes on this protected floor.
            corners = [(x,z),(x,z+.072),(x+.277,z+.072),(x+.277,z)]
            bridge('bath',rng.choice(['RedUnit','BronzeClay','BronzeClay']),
                   [[(a,y,b) for a,b in corners] for y in (4.799,4.808+rng.uniform(-.002,.002))],True)
    # Recessed corbelled surround for the southwest outlet.
    for i in range(8):
        for s in (-1,1):
            slab('bath','BurntUnit',-35.4,4.8+i*.088,4.9+s*(.49-.042*i),
                 .22,.086,.207)
    slab('bath','Joint',-35.4,5.50,4.9,.24,.09,.51)
    for z in (-7.5,4,12):
        patch(-19.6,z,8.72,-1,.65,'BathWear',True)
    for i in range(9):
        x = -88+i*5.7
        for j in range(3):
            z = 20+j*9.55
            row(x,8.87,z+.073,4.4,.215)
            if i%3==0:
                row(x+.08,8.87,z+.21,7.65,.2,.077,True)
            if rng.random()<.42:
                patch(x+rng.uniform(.78,3.57),z,7.98,-1,rng.uniform(.34,.68),'FoundationWear')
        for dx in (.675,3.705):
            slab('foundation','Bark',x+dx,8.87,20.78,.476,.21,.475)
            for k in range(4):
                slab('foundation','Lash',x+dx,10.6+k*.045,20.78,.336,.036,.361)
