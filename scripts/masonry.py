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
    # Remnants of a second leaf on the street face.
    for x,z in [(135,2.9),(124,-4.5),(114,1.5),(105,-1.65),(100,1.45),(78,-1.55)]:
        scar(x,z,False)


def scar(x,z,across):
    for i in range(10):
        count=int(5+7*abs(sin(.52*i+.31*x))+rng.uniform(-2,2))
        for j in range(count):
            u=.28*i+.14*(j%2)
            v=rng.uniform(-.038,.038)
            unit(i%3,rng.choice(['RedUnit','PaleUnit','RedUnit','BurntUnit']),
                 x+(v if across else u),j*.071,z+(u if across else v),
                 .275,.072,.16+rng.uniform(-.03,.045),pi/2 if across else 0)


def channel(x,z,length,across=False):
    # Paired brick cheeks, a dark silt bed and transverse bridge covers.
    # Course coordinates follow the drain irrespective of street direction.
    def stone(u,v,y,w,h,d,m):
        a,b=(x+v,z+u) if across else (x+u,z+v)
        rings=[]
        for Y,inset in [(y,0),(y+h,.008)]:
            rings.append([(a+i*(d if across else w)*.5-i*inset+rng.uniform(-.009,.009),
                           Y+rng.uniform(-.005,.005),
                           b+k*(w if across else d)*.5-k*inset+rng.uniform(-.009,.009))
                          for i,k in [(-1,-1),(-1,1),(1,1),(1,-1)]])
        bridge('drain',m,rings,True)
    n=round(length/.28)
    span=length/n
    for i in range(n):
        u=span*(i+.5)
        for v in (.075,.525):
            stone(u,v,0,span-.004,rng.uniform(.113,.135),.151,rng.choice(['PaleUnit','RedUnit','BurntUnit']))
        stone(u,.30,0,span,.021,.32,rng.choice(['Shadow','Silt','Shadow']))
        if i%27<7 or (not across and any(a-.16<x+u<a+1.24 for a in (82,98,117,125))):
            continue
        stone(u,.30+rng.uniform(-.032,.032),.115,span-.012,rng.uniform(.041,.064),
              rng.uniform(.48,.59),rng.choice(['Limestone','PaleUnit','Joint','RedUnit']))


def well():
    x,z=130,-1.65
    for j in range(13):
        top=j==12
        for i in range(26):
            if top and i in (3,4,17):
                continue
            a=(i+.5*(j%2))*tau/26
            inner=.665+rng.uniform(-.042,.035)
            outer=1.06+rng.uniform(-.03,.04)
            low=.1+j*.069
            high=low+(rng.uniform(.073,.11) if top else .069)
            rings=[]
            for y,b in [(low,.009),(low+.014,0),(high-.018,0),(high,.017)]:
                rings.append([(x+r*cos(a+t)+rng.uniform(-.009,.009),y+rng.uniform(-.01,.01),
                               z+r*sin(a+t)+rng.uniform(-.009,.009)) for r,t in
                              [(inner+b,-.118+b),(inner+b,.118-b),(outer-b,.118-b),(outer-b,-.118+b)]])
            bridge('well',rng.choice(['Limestone','Steatite','PaleUnit'] if j>9 else
                   ['BurntUnit','RedUnit','PaleUnit','Joint']),rings,True)
    # Low landing and pail on the paving leave the mouth unobstructed.
    for i in range(4):
        row(x-.57,.096+i*.071,z-1.09,1.21,.43)
    x,z=x+1.23,z+.27
    turn('well','Board',x,.10,z,[(.126,0),(.157,.29),(.134,.29),(.109,.026)],24,cap=True)
    for h in (.03,.24):
        turn('well','Bark',x,.10+h,z,[(.14+h*.11,0),(.141+h*.11,.033)])
    tube('well','Lash',[(x-.15,.37,z),(x,.56,z),(x+.15,.37,z)],.013)
    tube('well','Reed',[(x+.18*cos(t*.16),.112+t*.0005,z+.18*sin(t*.16)) for t in range(125)],.011,6)


def street():
    for z in [1.8,10,17,24,30]:
        scar(69.73,z,True)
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
                for j in range(3):
                    row(x-.51,7.2+j*.072,z+.42,1.02,.24)
                    row(x-.51,7.2+j*.072,z-.42,1.02,.24)
    for s in (-1,1):
        # Thick cheeks along the stair flights, bond above the lining.
        for x in (-33.8,-30.2):
            for i in range(9):
                y=7.2-.175*(i+1)
                slab('bath','BurntUnit',x,y,s*(5.87-i*.26),.29,.29,.264,.024)
                row(x-.15,y+.282,s*(5.87-i*.26),.30,.266)
        for j in range(4):
            row(-35.54 if s<0 else -28.46,6.925+.07*j,-5.97+.12*(j%2),11.88,.175,.069,True)
        for x in (-35.5,-30.31):
            for j in range(4):
                row(x,6.926+.07*j,s*6,1.82,.16,.07)

    for x in (-44.3,-24.88):
        for i in range(17):
            z = -11.1+i*1.38
            tube('BathShelter','Bark',[(x,10.81,z),(x+4.93,10.88,z+.05)],.11)
        for j in range(8):
            slab('BathShelter','Reed',x+.31+j*.62,10.95,-.11,.615,.106,22.62)
    # Tight, edge-laid paving at the base of the tank.
    for i in range(34):
        z = -2.55+i*.15
        for j in range(25):
            x = -35.5+j*.28
            # A flat, close-set bed. Reuse material batches rather than the
            # deeply chipped wall-top meshes on this protected floor.
            corners = [(x,z),(x,z+.147),(x+.277,z+.147),(x+.277,z)]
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


def foundation(x,z,y,i,j):
    # Uneven broken upper courses above the surviving core.
    for k in range(3):
        row(x+.08+.12*(k%2),y+k*.071,z+.19,4.23-.24*(k%2),.37,.074,
            wear=1.8*k,offset=3+(i*7+j*3)%11)
    if j==0:
        for dx in (.18,4.21):
            row(x+dx,y,z+.4,7.36,.32,.076,True,1.8,6+i)
        for dx in (.72,3.62):
            slab('foundation','Shadow',x+dx,y,z+.86,.43,.015,.43)
            if i in (1,4,7):
                slab('foundation','Bark',x+dx,y,z+.86,.32,.61 if dx<1 else .29,.314,.026)
        for k in range(3):
            row(x+.24,y+.071*k,z+2.1,2.8-k*.43,.31)
        for k in range(12):
            unit(k%3,'PaleUnit',x+rng.uniform(.55,3.9),y,z+rng.uniform(2.5,6),.23,.067,.126,rng.uniform(-1,1))

def crown(x,z,length,h,across=False):
    # Remove stretches of parapet right down to the weathered roof deck.
    n=round(length/.28)
    for i in range(n):
        count=max(0,round(3+2*sin(i*.31+x)+1.6*cos(i*.44+z)+rng.uniform(-1.2,1.2)))
        for j in range(count):
            u=(i+.5)*length/n-.115*(j%2)
            v=rng.uniform(-.027,.027)
            unit((i+j)%3,rng.choice(['PaleUnit','RedUnit','PaleUnit']),
                 x+(v if across else u),h+j*.072,z+(u if across else v),
                 length/n-.005,.074,.325+rng.uniform(-.028,.025),pi/2 if across else 0)
