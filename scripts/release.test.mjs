import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {pose,shots,length} from '../src/camera.ts'
import world from '../src/town.json' with {type:'json'}

test('each frame has a clear camera position and finite projection',()=>{
  assert.equal(length,24)
  for(let i=0;i<length*24;i++) {
    const {x,y,z,yaw,pitch,title,index}=pose(i/24)
    assert.equal(title,shots[Math.floor(i/72)][0])
    assert.ok([x,y,z,yaw,pitch].every(Number.isFinite))
    assert.ok(Math.abs(pitch)<Math.PI/2)
    for(const [l,t,r,b,bottom,top] of world.solids) {
      assert.ok(x<l||x>r||z<t||z>b||y<bottom||y>top,'blocked shot '+index+' frame '+i)
    }
  }
  assert.equal(pose(length).index,shots.length-1)
})

test('three page entry points, fonts and runtime assets resolve under the project prefix',()=>{
  const base=new URL('https://example.org/mohenjo-daro-experience/')
  function check(path,from='') {
    const url=new URL(path,new URL(from,base))
    assert.ok(url.href.startsWith(base.href),path)
    const file='dist/'+url.href.slice(base.href.length)
    assert.ok(existsSync(file),file)
  }
  for(const html of ['index.html','reel.html','brick.html']) {
    const contents=readFileSync('dist/'+html,'utf8')
    for(const [,href] of contents.matchAll(/(?:href|src)="([^"]+)"/g)) check(href,html)
  }
  for(const file of readdirSync('dist/assets').filter(name=>name.endsWith('.css'))) {
    const css=readFileSync('dist/assets/'+file,'utf8')
    for(const [,path] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) check(path,'assets/'+file)
  }
  for(const dir of ['models','surfaces','sun','licenses']) {
    for(const file of readdirSync('public/'+dir)) check(dir+'/'+file)
  }
  assert.deepEqual(gunzipSync(readFileSync('dist/models/town.pack')),readFileSync('public/models/town.glb'))
})
