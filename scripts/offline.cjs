const fs=require('fs'), es=require(process.cwd()+'/node_modules/esbuild')
const read=p=>fs.readFileSync(p,'utf8')
const data=(p,t)=>'data:'+t+';base64,'+fs.readFileSync(p).toString('base64')
async function build(){
const assets={}
for(const d of ['sun','surfaces'])for(const f of fs.readdirSync('dist/'+d))assets[d+'/'+f]=data('dist/'+d+'/'+f,f.endsWith('.jpg')?'image/jpeg':'image/png')
const js=(await es.build({entryPoints:['src/visit.ts'],bundle:true,write:false,format:'iife',minify:true,define:{'import.meta.env.BASE_URL':'""','import.meta.env.DEV':'false'},plugins:[{name:'offline',setup(b){
b.onLoad({filter:/render\.ts$/},args=>({loader:'ts',contents:read(args.path)
.replace(/loader.loadAsync\((import.meta.env.BASE_URL[^\n]+?)\)/g,'loader.loadAsync(offlineAssets[$1])')
.replace("fetch(path+'town.pack')","fetch(offlinePack)")}))
}}]})).outputFiles[0].text
const css=read('dist/assets/'+fs.readdirSync('dist/assets').find(f=>/^render.*css$/.test(f))).replace(/url\((?:\.\/)?([^)]*woff2)\)/g,(_,f)=>'url('+data('dist/assets/'+f,'font/woff2')+')')
let html=read('index.html').replaceAll('./mark.svg',data('dist/mark.svg','image/svg+xml')).replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>').replace(/    <a href=".\/brick.html".*/,'').replace(/<script type="module".*<\/script>/,()=>'<script>const offlineAssets='+JSON.stringify(assets)+',offlinePack="'+data('dist/models/town.pack','application/octet-stream')+'";'+js+'</script>')
for(const f of fs.readdirSync('dist/licenses'))html+='\n<!--'+read('dist/licenses/'+f).replaceAll('--','- -')+'-->'
fs.writeFileSync(process.argv[2] || 'Mohenjo-daro.html',html)
}
build()
