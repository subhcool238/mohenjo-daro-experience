"""Domestic architecture and close-range object groups in the courtyard."""
from math import sin, cos, tau
from craft import slab, turn, tube, rng
from masonry import patch, row


def vessels():
    # Foot, body, flared lip and inner wall of four different profiles.
    profiles = [
        [(.16,0),(.17,.04),(.26,.125),(.309,.26),(.31,.38),(.27,.51),(.145,.61),(.14,.69),(.18,.73)],
        [(.109,0),(.112,.03),(.168,.14),(.19,.295),(.15,.37),(.07,.424),(.066,.53),(.095,.548)],
        [(.085,0),(.107,.015),(.155,.044),(.225,.15),(.23,.177)],
        [(.13,0),(.15,.032),(.052,.18),(.052,.28),(.18,.316),(.266,.396),(.27,.432)]]
    for i,(x,z) in enumerate([(79.81,-9.08),(80.39,-8.91),(80.12,-8.45),(79.49,-8.39)]):
        shape=profiles[i]
        r,h = shape[-1]
        rim = [(r+.008,h+.014),(r-.008,h+.023)]
        inner = [(a-.021,b+.008) for a,b in reversed(shape[1:])]
        if i==3:
            inner = inner[:3]
        turn('pottery',['Rust','OchreSlip','Slip','BronzeClay'][i],x,.08,z,shape+rim+inner,40,.004,cap=True)
        turn('pottery','Painted',x,.08,z,[(r+.003,h),(r+.011,h+.014),(r-.007,h+.025)],40,.003)
        for j in ([3,4,5] if i<2 else [len(shape)-2]):
            r,h = shape[j]
            R,H = shape[j+1]
            turn('pottery','Painted',x,.08,z,[(r+.003,h),(r+.003+(R-r)*.17,h+(H-h)*.17)],40,.003)
        if i==0:
            for k in range(18):
                line = []
                for j in range(3):
                    a = tau*(k+j*.5)/18
                    line.append((x+.317*cos(a),.388+.059*(j%2),z+.317*sin(a)))
                tube('pottery','Painted',line,.005,5)
    # Saddle quern and small handstone.
    slab('Grinding','Quern',80.92,.08,-8.48,.55,.118,.36,.048,.24)
    slab('Grinding','ChertLight',80.95,.20,-8.48,.12,.084,.29,.04,.16)


def seal(x,y,z):
    # A signless, original schematic carving based on the humped-bull motif.
    slab('seal','Steatite',x,y,z,.037,.012,.037,.0012)
    def line(points, r=.00038):
        tube('seal','Cut',[(x+a*.001,y+.01199,z+b*.001) for a,b in points],r,7)
    # The animal faces left. No symbols above the back.
    line([(-15,1),(-13,-1),(-12,-3),(-10,-4),(-9,-7),(-7,-9),(-5,-8),(-3,-4),
          (2,-3),(9,-4),(11,-3),(12,-1),(12,2),(10,5),(12,11),(10,11),
          (7,6),(5,4),(0,5),(-4,4),(-5,6),(-6,11),(-8,11),(-8,5),
          (-10,4),(-11,1),(-14,3),(-15,2),(-15,1)])
    line([(-12,-3),(-15,-6),(-15,-11),(-14,-7),(-10,-4)])
    line([(-11,-4),(-10,-7),(-11,-11),(-9,-9),(-9,-7)])
    line([(9,-4),(12,-4),(14,-1),(14,5),(13,8)])
    line([(6,5),(4,10),(2,11),(4,4)])
    line([(-9,5),(-11,10),(-13,11),(-10,4)])
    line([(-12,-1),(-11.55,-1.2)],.0006)
    line([(-8,-6),(-6,0),(-4,4)])
    line([(-13,.8),(-12,.5)],.00021)
    line([(9,-2),(7,-.5),(7,2),(9,4)],.00024)


def ornaments(x,y,z):
    for i in range(3):
        r=.034+i*.004
        turn('ornaments',['Faience','Rust','Bone'][i],x,y+i*.011,z,
             [(r,0),(r+.007,0),(r+.009,.005),(r+.007,.011),(r,.011),(r-.001,.005),(r,0)],44)
    # Thread an oval, with grouped disc spacers and three pinned drops.
    cx=x+.119
    def loop(a):
        return cx+.067*sin(a), y+.006, z+.059*cos(a)
    def stone(a,b,r,m,n=14):
        # Swell from the perforation to the belly in five sections.
        def at(t):
            return tuple(u+(v-u)*t for u,v in zip(a,b))
        for t,T,l,L in [(0,.13,.49,.81),(.13,.5,.81,1),(.5,.87,1,.81),(.87,1,.81,.49)]:
            tube('ornaments',m,[at(t),at(T)],r*l,n,r*L)
    tube('ornaments','Bark',[loop(tau*i/80) for i in range(81)],.00085,6)
    for j in range(12):
        a=j*tau/12
        stone(loop(a+.105),loop(a+.419),.0068,'Honey')
        if j:
            for k in range(5):
                u=a+(k-2)*.038
                stone(loop(u-.017),loop(u+.017),rng.uniform(.0042,.0052),
                      'Agate' if k%2 else 'Slip',10)
    for i,m in enumerate(['Agate','Jade','Slip']):
        a=(i-1)*.168
        def at(d):
            return cx+(.067+d)*sin(a),y+.006,z+(.059+d)*cos(a)
        tube('ornaments','Pin',[at(-.001),at(.029)],.001,10)
        stone(at(.002),at(.021),.0061,m,18)
        for d in [0,.021]:
            stone(at(d),at(d+.0017),.0026,'Pin',10)


def cart(x,y,z):
    # Open rail body, projecting axle, narrow bed and paired long shafts.
    for i in range(6):
        slab('cart','BronzeClay' if i%2 else 'Slip',x,y+.075,z+(i-2.5)*.021,
             .237+rng.uniform(0,.005),.011,.02,.003,rng.uniform(-.006,.006))
    for s in (-1,1):
        tube('cart','Board',[(x+.123,y+.073,z+s*.047),(x-.112,y+.071,z+s*.047),
                              (x-.34,y+.009,z+s*.034)],.008,9,.005)
        for i in range(6):
            u=x-.111+i*.044
            tube('cart','BronzeClay',[(u,y+.077,z+.061*s),
                 (u+rng.uniform(-.004,.004),y+.15,z+.071*s)],.0046,8,.0035)
        for h in [.103,.143]:
            tube('cart','Board',[(x-.123,y+h,z+.069*s),(x+.123,y+h+.003,z+.069*s)],.005)
        for i in [0,3,5]:
            for k in range(3):
                turn('cart','Reed',x-.111+i*.044,y+.139+k*.002,z+.07*s,
                     [(.0068,0),(.007,.002)],10)
        # Uneven fired discs with a recessed shoulder, hub and axle hole.
        radii=[rng.uniform(.972,1.024) for _ in range(36)]
        rings=[]
        for d,r in [(.077,.008),(.078,.062),(.081,.073),(.092,.074),
                    (.096,.069),(.096,.062),(.093,.058),(.096,.026),
                    (.102,.019),(.111,.017),(.112,.008),(.077,.008)]:
            rings.append([(x+cos(a)*r*radii[i],y+.074+sin(a)*r*radii[i],z+s*d)
                          for i in range(36) for a in [s*tau*i/36]])
        from craft import bridge
        bridge('cart','Slip',rings)
    tube('cart','Bark',[(x,y+.074,z-.121),(x,y+.074,z+.121)],.007)
    tube('cart','Board',[(x-.33,y+.014,z-.085),(x-.33,y+.014,z+.085)],.005)


def build(solids):
    # Low display surface, reed mat and fired clay furnishings are conjectural.
    slab('CourtBench','Patch',85,.08,-12.3,3.26,.54,.91,.045)
    for i in range(10):
        slab('CourtBench','Board',83.56+i*.32,.62,-12.3,.316,.057,.98,.008)
    slab('CourtBench','Reed',85,.677,-12.3,2.94,.013,.71,.004)
    for i in range(31):
        slab('CourtBench','Lash',85,.689,-12.63+i*.022,2.94,.002,.003,.0005)
    y=.692
    seal(85.02,y,-12.14)
    ornaments(85.57,y,-12.19)
    cart(84.16,y,-12.23)
    for i,a in enumerate([.069,.054,.043,.034,.027]):
        slab('weights',['Chert','Quern','ChertLight','Chert','ChertLight'][i],
             85.07+i*.074,y,-12.39+.012*sin(i),a,a,a,.002,.057*sin(i))
    vessels()
    solids.extend([[83.37,-12.79,86.63,-11.81,.08,.7],[79.22,-9.4,80.62,-8.1,.08,.83],
                   [80.63,-8.7,81.2,-8.22,.08,.29]])
    for i in range(20):
        # Scuffed ends on the staircase.
        row(78.5+i*.32,.08+3.34*(1-i/20)-.058,-16.49,2.08,.306,.064,True)
    for x in (79.67,83.17,86.67,89.97):
        slab('CourtSupports','BurntUnit',x,.08,-7.23,.45,.19,.45)
        for i in range(4):
            slab('CourtSupports','Lash',x,2.64+i*.037,-7.23,.365,.03,.365)
    for i in range(18):
        x=78.69+i*.71
        tube('CourtRoof','Bark',[(x,3.02,-2.08),(x,3.02,-7.96+rng.uniform(-.16,.16))],.083)
    for i in range(6):
        row(70.67+i*1.22,4.24,-7.42,1.22,.4)
    for x in (76.6,85.12,87.2,91.92):
        patch(x,-17.5,1.8,1,.88,'HouseWear')
    # Slight pitch toward the side channel, with a dark outlet at the wall.
    for i in range(13):
        x=82.84+i*.282
        for j in range(13):
            slab('bathing','PaleUnit' if (i+j)%4 else 'BronzeClay',x,
                 .176+i*.003,-5.65+j*.278,.276,.024,.273,.005)
    slab('bathing','Silt',82.6,.106,-3.95,.19,.015,3.66)
    for j in range(6):
        row(82.35,.08+j*.07,-5.73,3.83-.28*j,.22,.074,True,j*.53,6)
    for j in range(4):
        row(82.71,.19+j*.07,-2.23,2.76-j*.31,.27,.074,False,j*.55,5)
    slab('bathing','Shadow',82.61,.193,-2.057,.238,.196,.032)
    for s in (-1,1):
        slab('bathing','RedUnit',82.61+s*.165,.19,-2.13,.102,.205,.17)
    slab('bathing','BronzeClay',82.61,.392,-2.13,.44,.074,.18)
    turn('bathing','Slip',83.12,.209,-2.83,
         [(.095,0),(.18,.15),(.173,.22),(.1,.31),(.12,.33),(.1,.346),(.078,.30),(.15,.17),(.08,.025)],cap=True)
    solids.append([82.94,-3.01,83.3,-2.65,.19,.55])
