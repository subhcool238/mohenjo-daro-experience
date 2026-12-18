"""Generate seamless diffuse detail for the architectural study, offline."""
from pathlib import Path

import numpy as np
from PIL import Image

out = Path(__file__).resolve().parents[1]/'public'/'surfaces'
out.mkdir(exist_ok=True)
random = np.random.default_rng(138)


def noise(n, m=None):
    """Bicubic interpolation with wrap on all four boundaries."""
    m = m or n
    a = np.pad(random.normal(size=(m,n)).astype('float32'),2,mode='wrap')
    return np.asarray(Image.fromarray(a).resize((size,size),Image.Resampling.BICUBIC,box=(2,2,n+2,m+2)))


def save(name, value, tint=0):
    rgb = np.stack([value,value+tint*.51,value+tint],axis=-1)
    Image.fromarray(np.clip(rgb,35,255).astype('uint8')).save(out/(name+'.jpg'),quality=91,optimize=True)


def relief(h):
    return (np.roll(h,1,0)-np.roll(h,-1,0))*.8+(np.roll(h,1,1)-np.roll(h,-1,1))*.5


size=2048
# 16 stretchers × 64 courses. Perturb the bed joints, then vary each
# vertical joint independently while keeping adjacent bricks contiguous.
y,x=np.indices((size,size),dtype='float32')
grit = noise(760)*.48 + noise(370)*.53 + noise(size)*.37
clay = noise(72)*.4 + noise(145)*.31 + noise(310)*.36
fines = noise(12)*.5 + noise(37)*.32 + noise(8)*.47
Y = (y+1.24*noise(16,60)+.68*clay+.43*grit)/32
row = np.floor(Y).astype(int)%64
X = (x+3*noise(22)+1.3*clay+.6*grit)/128 + (row%2)*.5
joints = random.uniform(-.091,.091,(64,16))
col = np.floor(X+.5).astype(int)%16
dx = (X-np.floor(X+.5)-joints[row,col])*128
col = (col-(dx<0))%16
edge = np.minimum(abs(dx),np.minimum(Y%1,1-Y%1)*32)
colour = random.normal(0,1,(64,16))[row,col]
age = noise(48)*.47+noise(94)*.32+grit*.31
chips = np.maximum(0,-age-.4)*5
height = np.clip((edge-1.4-chips+grit*.42+clay*.75)/3.8,0,1)
salt = np.maximum(0,fines+.5*clay-.81)
pores = np.maximum(0,-grit-.84)
brick = 220+13*colour+9*clay+7*grit+fines*14-28*pores
mortar = 155+fines*17+grit*13+14*clay
silt = np.clip(noise(7)*.42+age*.31-.33,0,1)
surface = mortar+(brick-mortar)*height + relief(height)*30
save('course',surface*(1-silt)+(216+16*clay+grit*15)*silt+salt*17,
     (1-height)*31+colour*6+salt*33+silt*21)
size=1024
dust = noise(6)*.48+noise(16)*.42+noise(57)*.27
grain = noise(240)*.62+noise(560)*.4+noise(size)*.42
stone = np.clip((noise(116)*.6+grain*.47-.95)*2,0,1)
save('soil',214+dust*17+grain*15-44*stone+relief(stone)*48+noise(83)*6,9*dust)
save('fired',221+grain*14+dust*11+noise(46)*7-32*np.maximum(0,grain-1),dust*7)
fibre = noise(170,6)*.77+noise(440,17)*.56+noise(83,3)*.49
save('grain',212+fibre*19+dust*12+grain*8-48*np.maximum(0,-fibre-1.33),fibre*7)


def normal_map(name, relief_map, amount):
    # Tangent-space normals from the same tileable heights as the colour
    # texture. The top of the source image is +V in the browser.
    dx = np.roll(relief_map,1,1)-np.roll(relief_map,-1,1)
    dy = np.roll(relief_map,-1,0)-np.roll(relief_map,1,0)
    normal = np.stack([amount*dx,amount*dy,np.ones_like(dx)],axis=-1)
    normal /= np.linalg.norm(normal,axis=2,keepdims=True)
    image = Image.fromarray(np.uint8(127.5+127.5*normal))
    image.resize((1024,1024),Image.Resampling.LANCZOS).save(
        out/(name+'-normal.jpg'),quality=93,subsampling=0,optimize=True)


normal_map('course', height*(1-silt)*2.3+clay*.27-pores*.19,.67)
normal_map('rough',grain*.22+stone*.32+dust*.25,.52)
