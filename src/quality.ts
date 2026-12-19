// Scale only the moving view. Use a fixed high-resolution stop for reading
// and photography, even if walking on a slow software renderer.
export function movingQuality() {
  let score=0,scale=1
  return (delta:number,moving:boolean)=>{
    if(!moving) {
      score=0
      return 1
    }
    if(delta>0) {
      if(delta>40) score-=delta>80?3:1
      else if(delta<25) score++
      else score=0
    }
    if(score<=-9) {
      scale=Math.max(.56,scale-.15)
      score=0
    }
    if(score>=90) {
      scale=Math.min(1,scale+.075)
      score=0
    }
    return scale
  }
}
