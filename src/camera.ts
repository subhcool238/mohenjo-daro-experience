// Camera rail and subject rail in metres, east / up / south.
// A cut between shots never interpolates through an intervening wall.
type Point=[number,number,number]
type Shot=[string,string,Point,Point,Point,Point]
export const shots:Shot[]=[
  ['Mohenjo-daro','C. 2500 BCE   /   RECONSTRUCTION',
    [-5,69,49],[-15,56,38],[-29,7,7],[-30,7,5]],
  ['Lower town','01    /    THE LANE',
    [138,1.54,.24],[134.45,1.43,.28],[129,1,-1.13],[128,1,-.88]],
  ['Street well','01    /    WATER',
    [131.83,3.1,-.52],[130.38,3.35,.38],[130,1.24,-1.65],[130,1.10,-1.65]],
  ['Courtyard house','02    /    AT HOME',
    [87.7,1.7,-9.9],[84,1.4,-9.85],[80.8,1.45,-13.6],[80.3,.83,-9.62]],
  ['Painted pottery','02    /    FIRED CLAY',
    [81.69,1.19,-7.94],[81.24,.93,-8.37],[79.97,.45,-8.78],[80.02,.4,-8.81]],
  ['Citadel steps','03    /    THE ASCENT',
    [9,4.27,34.15],[4.5,6.59,34.4],[1,6.5,33.85],[-4,7.6,34.2]],
  ['Great Hall','03    /    PROPOSED NAME',
    [-46,9.0,16.8],[-50.3,9.42,17.1],[-53,8.8,21],[-58,8.87,21.4]],
  ['The Great Bath','03    /    WESTERN MOUND',
    [-30.15,9.75,9],[-32,8.59,6.55],[-32,6.68,-1],[-32,6.62,-3.72]],
]
export const length=3*shots.length
export function pose(seconds:number) {
  const time=Math.max(0,Math.min(length,seconds))
  const index=Math.min(shots.length-1,Math.floor(time/3))
  const t=time/3-index
  const u=t-.48*Math.sin(2*Math.PI*t)/(2*Math.PI)
  const [title,tag,a,b,c,d]=shots[index]
  const mix=(p:Point,q:Point)=>p.map((v,i)=>v+(q[i]-v)*u)
  const [x,y,z]=mix(a,b),[X,Y,Z]=mix(c,d)
  return {x,y,z,yaw:Math.atan2(X-x,z-Z),pitch:Math.atan2(Y-y,Math.hypot(X-x,Z-z)),
    title,tag,index,t}
}
