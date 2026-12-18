"""Reconstructed neighbouring courts and exposed wall ends. Web axes, metres."""
from math import pi
from random import Random
from craft import unit

layout = Random(221)


def compound(box, x,z,X,Z,h,base=0,near=False):
    # Four unequal roof spans around a yard, with a passage to one side.
    left=x+(X-x)*layout.uniform(.19,.36)
    right=X-(X-x)*layout.uniform(.22,.35)
    back=z+(Z-z)*layout.uniform(.22,.46)
    front=Z-(Z-z)*layout.uniform(.18,.32)
    spans=[(x,z,left,Z),(left,z,right,back),(right,z,X,Z),(left,front,right-1.35,Z)]
    for i,(a,b,c,d) in enumerate(spans):
        high=base+h+layout.uniform(-.75,.67)
        material=layout.choice(['Ochre','Light','Brick','Clay'] if near else ['Distant','Ochre','Light'])
        box(a,b,c,d,base,high,material,near)
        if i==0 or (i==2 and layout.random()<.43):
            box(a+.34,b+.63,c-.38,d-1.31,high,high+layout.uniform(.78,2.36),material,False)
        if near:
            box(a,b,c,b+.31,high,high+layout.uniform(.23,.51),'Coping',False)
            box(a,d-.32,c,d,high,high+layout.uniform(.24,.47),'Coping',False)
            if i in (0,2):
                box(a+.72,d,c-.74,d+.06,base,base+2.06,'Door',False)
                box(a+.5,d,c-.5,d+.24,base+2.06,base+2.27,'Beam',False)


def terraces(box):
    # Keep open passages through to the Bath, foundation and perimeter.
    for x,z,X,Z,h in [(-92,-27,-73,-9,3.4),(-71,-26,-53,-9,4.2),
                      (-51,-28,-34,-17,4.8),(-32,-27,-15,-17,3.5),
                      (-91,-6,-70,13,3.1),(-68,-6,-48,12,4.4),
                      (-16,-13,-6,3,3.1),(-34,22,-16,35,2.96),
                      (-89,50,-67,62,3.6),(-63,50,-47,62,3.3),
                      (-40,48,-24,61,4.1),(-20,44,-6,60,3.38)]:
        compound(box,x,z,X,Z,h,7.2,True)
    # Low terraces along the approach to the wide flight.
    for z,Z in [(19,32.25),(41.76,56)]:
        for i in range(3):
            box(0,z,5.3-1.26*i,Z,i*1.58,(i+1)*1.58,'Clay' if i==0 else 'Ochre')


def return_wall(solids,x,z,dx,dz,profile,base=0):
    """Course counts walk along a broken wall. Offset alternate joints."""
    n=len(profile)
    def point(u,v):
        return x+dx*u-dz*v,z+dz*u+dx*v
    for i,count in enumerate(profile):
        a,b=point(i*.28,-.198)
        c,d=point((i+1)*.28,.198)
        solids.append([min(a,c),min(b,d),max(a,c),max(b,d),base,base+.07*count])
    for j in range(max(profile)):
        shift=.14*(j%2)
        for i in range(n):
            if j>=profile[i]:
                continue
            cap=j==profile[i]-1
            width=.28 if i else .28-shift
            mid=(i+1)*.28-shift-width/2
            a,b=point(mid,layout.uniform(-.018,.018))
            mat=layout.choices(['PaleUnit','RedUnit','BurntUnit'],[9 if cap else 5,4,1])[0]
            unit((i+j)%3,mat,a,base+j*.07,b,width-.004,layout.uniform(.066,.076),
                 .455-j*.004+layout.uniform(-.016,.016),pi/2 if dz else 0)
    for i in range(n*2):
        a,b=point(layout.uniform(.24,n*.28+.28),layout.choice([1,-1])*layout.uniform(.29,.68))
        s=layout.uniform(.045,.18)
        unit(i%3,layout.choice(['RedUnit','BurntUnit','PaleUnit']),
             a,base,b,s,.033+s*.17,s*.68,layout.uniform(-1.6,1.6))


def details(solids):
    return_wall(solids,133.73,-4.5,0,1,[17,16,14,14,12,11,11,10,10,9,8])
    return_wall(solids,133.51,-1.7,-1,0,[10,9,9,9,8,6,5])
    return_wall(solids,123.28,-4.45,0,1,[12,12,12,10,10,8,7])
    for z in [3.8,18.8,29.6]:
        return_wall(solids,69.75,z,-1,0,[18,17,16,16,13,12,11])
        return_wall(solids,68.02,z+.23,0,1,[11,10,10,9,9,8,7,7,7,6,5,5,4])
    return_wall(solids,-16.3,3,0,1,[15,14,14,13,12,9,8,8,7,7,6],7.2)
    return_wall(solids,-34,22,0,-1,[14,13,13,12,10,9,8,7,7,6],7.2)
