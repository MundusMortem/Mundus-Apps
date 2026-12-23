// Run with node scripts/release-forge.mjs [alternative distribution directory]
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const release='14.1'
const root=process.argv[2]||fileURLToPath(new URL('../apps/forge/',import.meta.url))
const read=name=>readFileSync(join(root,name),'utf8')
const index=read('index.html')
const shared=index.includes('../../theme.css')?'../../':''
const assets=['./','index.html','forge.css',...Array.from(index.matchAll(/<script src="(.*?)"/g),m=>m[1]),
 'gym.html','bar.svg','manifest.webmanifest',...['install.css','install.mjs','theme.css','icon-192.png','icon-512.png'].map(a=>shared+a)]
for(const asset of assets)if(asset!=='./'&&!asset.startsWith('../'))read(asset)
for(const name of ['index.html','gym.html','update.html','sw.js','forge.js']){
 let body=read(name).replaceAll(/release=[\d.]+/g,'release='+release).replace(/Forge [\d.]+ ·/,'Forge '+release+' ·')
 if(name==='sw.js')body="const id='mundus-forge-v"+release+"', assets="+JSON.stringify(assets)+'\n'+body.slice(body.indexOf('\n')+1)
 writeFileSync(join(root,name),body)
}
