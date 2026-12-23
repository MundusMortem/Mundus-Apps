// Run with node scripts/release-forge.mjs [alternative distribution directory]
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const release=14
const root=process.argv[2]||fileURLToPath(new URL('../apps/forge/',import.meta.url))
for(const name of ['index.html','gym.html','update.html','sw.js','forge.js']){
 const file=join(root,name)
 const body=readFileSync(file,'utf8').replaceAll(/release=\d+/g,'release='+release).replace(/mundus-forge-v\d+/,'mundus-forge-v'+release).replace(/Forge \d+ ·/,'Forge '+release+' ·')
 writeFileSync(file,body)
}
const worker=readFileSync(join(root,'sw.js'),'utf8')
for(const [,asset] of readFileSync(join(root,'index.html'),'utf8').matchAll(/<script src="(.*?)"/g)){
 if(!worker.includes("'"+asset+"'"))throw Error('Offline asset missing '+asset)
 readFileSync(join(root,asset))
}
