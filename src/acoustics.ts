import type {Position} from './walk'

// These bounds match the roofs, paved surfaces and stair flights in town.py.
// The unroofed centre of the house stays outdoors.
export function acoustics({x,y,z}:Position) {
  const house=x>=70 && x<=94 && z<=-1.55 && z>=-18
  const bath=x>=-45 && x<=-19 && Math.abs(z)<=15
  const indoors=house && y<3 && ((z<=-7.2 && (x<78.5 || x>90.8)) ||
    (z>=-7.6 && x>=78.5 && x<=91)) ||
    bath && (x< -39.37 || x> -24.88) && Math.abs(z)<11.4
  const stairs=(x>=0 && x<=14 && z>=33 && z<=41) ||
    (x>=78.5 && x<=84.9 && z>=-16.5 && z<=-14.4) ||
    (Math.abs(x+32)<1.65 && Math.abs(z)<=6 && Math.abs(z)>=2.62)
  const submerged=bath && y<6.12
  const floor:'water'|'stone'|'brick'|'earth'=submerged?'water':stairs?'stone':house||x<0||y>.025?'brick':'earth'
  return {floor,indoors,bath} as const
}

// Use travelled distance so pushing against masonry stays silent.
export function stride(distance:number, floor:string) {
  const length=floor==='stone'?.72:floor==='water'?.68:1.06
  return {step:distance>=length, remainder:distance%length}
}

// Smoothstep has zero slope at both ends. Local emitters fall silent outside range.
export function proximity(distance:number,range:number) {
  const u=Math.min(1,Math.max(0,distance/range))
  return (1-u)*(1-u)*(1+2*u)
}
