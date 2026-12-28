// Gym snapshots use an explicit allowlist. No program or training log is serialized.
const gymBase='https://mundusmortem.github.io/Mundus-Apps/apps/forge/gym.html#gym='
const gymFormat='mundus-forge-gym/1'
let outgoingGym=null,pendingGym=null,scannerStream=null,scanToken=0
function gymId(){return crypto.randomUUID()}
function gymCheck(ok){if(!ok)throw Error('Invalid gym')}
function gymText(s){return typeof s==='string'&&s.trim()&&s.length<=256&&!/[\x00-\x1f\x7f]/.test(s)}
function validGym(g){
 gymCheck(g?.format===gymFormat&&gymText(g.name)&&['lb','kg'].includes(g.unit))
 gymCheck(typeof g.id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(g.id))
 gymCheck(Array.isArray(g.items)&&g.items.length>0&&g.items.length<=500)
 gymCheck(g.items.every(k=>gymText(k)&&!(k in Object.prototype)))
 gymCheck(g.weights&&typeof g.weights==='object'&&!Array.isArray(g.weights))
 const weights={}
 for(let [k,v] of Object.entries(g.weights)){
  gymCheck(loadIds.includes(k)&&Array.isArray(v)&&v.length>0&&v.length<=500&&v.every(n=>Number.isFinite(n)&&n>0&&n<=9999))
  weights[k]=[...new Set(v)].sort((a,b)=>a-b)
 }
 let legacy
 if(g.legacy!==undefined){
  gymCheck(Array.isArray(g.legacy)&&g.legacy.length&&g.legacy.every(s=>['Gym','Bodyweight','Dumbbell','Barbell','Band'].includes(s)))
  legacy=[...new Set(g.legacy)]
 }
 return {format:gymFormat,id:g.id,name:g.name.trim(),unit:g.unit,items:[...new Set(g.items)],weights,...legacy?{legacy}:{},...g.rig?{rig:cleanRig(g.rig)}:{}}
}
function snapshotGym(){
 const p=locationProfile()
 if(p&&!p.shareId){p.shareId=gymId();save()}
 return validGym({format:gymFormat,id:p?p.shareId:'preset_'+d.gear,name:gearLabel(),unit:p?.unit||d.unit,
  items:equipped(),rig:p?.rig,weights:p?.loads||{},legacy:p&&!p.itemsGear?p.gears:undefined})
}
function packGym(g){
 // Shorten regularly spaced inventories while preserving exact decimal values.
 const weights={}
 for(let [k,v] of Object.entries(g.weights)){
  let step=+(v[1]-v[0]).toFixed(4)
  weights[k]=v.length>4&&step>0&&v.every((w,i)=>w===+(v[0]+step*i).toFixed(4))?[v[0],-step,v.length]:v
 }
 return [1,g.id,g.name,g.unit,g.items,weights,g.legacy||null,...g.rig?[g.rig]:[]]
}
function gymUrl(g){
 const bytes=new TextEncoder().encode(JSON.stringify(packGym(g)))
 if(bytes.length>12000)return ''
 return gymBase+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function readGymUrl(input){
 const s=input.trim()
 gymCheck(s.length<17000&&s.startsWith(gymBase))
 const data=s.slice(gymBase.length)
 gymCheck(/^[a-zA-Z0-9_-]+$/.test(data))
 const bytes=Uint8Array.from(atob(data.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const tuple=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
 gymCheck(Array.isArray(tuple)&&[7,8].includes(tuple.length)&&tuple[0]===1)
 const [,id,name,unit,items,weights,legacy,rig]=tuple
 for(let [k,v] of Object.entries(weights)){
  if(Array.isArray(v)&&v.length===3&&v[1]<0){
   gymCheck(Number.isInteger(v[2])&&v[2]>0&&v[2]<=500&&Number.isFinite(v[0])&&Number.isFinite(v[1]))
   weights[k]=Array.from({length:v[2]},(_,i)=>+(v[0]-v[1]*i).toFixed(4))
  }
 }
 return validGym({format:gymFormat,id,name,unit,items,weights,rig,legacy:legacy??undefined})
}
function gymQR(text){
 if(!text||text.length>2200)return ''
 const code=new ForgeQR(0,text.length<1450?0:1)
 code.addData(text);code.make()
 const side=code.getModuleCount()
 let path=''
 for(let y=0;y<side;y++)for(let x=0;x<side;x++)if(code.isDark(y,x))path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'
 return '<svg class="gymQR" viewBox="0 0 '+(side+8)+' '+(side+8)+'" role="img" aria-label="Scan gym link with a phone camera" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+path+'" fill="black"/></svg>'
}
function gymDescription(g){
 const items=g.legacy||g.items.map(k=>gearNames[k]||k)
 return '<h3>'+esc(g.name)+'</h3><p>'+items.length+(g.legacy?' equipment categories':' equipment selections')+' · '+g.unit+'</p>'+
 '<details><summary>Review equipment and weights</summary><p>'+esc(items.join(' · '))+'</p>'+
 (g.rig?'<p>'+esc(rigText(g.rig))+'</p>':'')+Object.entries(g.weights).map(([k,v])=>'<b>'+esc(loadNames[k])+'</b><p>'+v.join(', ')+' '+g.unit+'</p>').join('')+'</details>'
}
function openGymShare(){
 let g
 try{g=outgoingGym=snapshotGym()}catch{return alert('Check the location name, inventory and weights before sharing.')}
 const url=gymUrl(g)
 let qr=''
 try{qr=gymQR(url)}catch{}
 popup('Share gym',`<div class="gymShare">${gymDescription(g)}
 <p>Anyone with this snapshot can see the gym name, equipment and available weights. Workouts, records, routines and photos stay private. Share again after changes.</p>
 ${url?`<div class="row">${navigator.share?btn('Share link','sendGymLink()','primary'):''}${btn('Copy link','copyGymLink()',navigator.share?'':'primary')}</div>
 <input id="gymUrlField" aria-label="Gym link" value="${esc(url)}" readonly onclick="this.select()">
 ${qr?qr+'<small>Scan with a phone camera to preview in Mundus Apps.</small>':'<p>This inventory is too large for a QR code. Send the file or link.</p>'}`:'<p>Use a file for this large inventory.</p>'}
 ${btn('Download gym file','saveGymFile()','full')}<small role="status" id="shareStatus"></small></div>`)
}
function saveGymFile(){
 exportFile('forge-gym-'+outgoingGym.name.replace(/[^a-z0-9]+/gi,'-').slice(0,48)+'.json',JSON.stringify(outgoingGym))
}
async function copyGymLink(){
 let field=$('gymUrlField'),status=$('shareStatus')
 try{await navigator.clipboard.writeText(field.value);status.textContent='Gym link copied.'}
 catch{field.focus();field.select();status.textContent='Link selected. Use Copy in your browser.'}
}
async function sendGymLink(){
 try{await navigator.share({title:'Mundus Forge · '+outgoingGym.name,url:$('gymUrlField').value})}
 catch(e){if(e.name!=='AbortError')$('shareStatus').textContent='Sharing unavailable here. Copy the link or download the file.'}
}
function openGymImport(){
 stopGymScanner()
 popup('Import gym',`<p>Scan a Forge gym QR code with your phone camera, paste a link, or choose a gym file.</p>
 ${typeof BarcodeDetector!=='undefined'&&navigator.mediaDevices?.getUserMedia?btn('Scan QR code','scanGym()','full')+'<video id="gymCamera" playsinline muted hidden></video>':''}
 <label>Gym link<input id="gymPaste" type="url" placeholder="Paste a shared link" autocomplete="off"></label>
 ${btn('Preview link',"receiveGymLink($('gymPaste').value)",'primary full')}
 <label>Gym file (.json)<input type="file" accept=".json,application/json" onchange="readGymFile(this.files[0])"></label>
 <small role="status" id="importStatus"></small>`)
}
function stopGymScanner(){
 scanToken++
 scannerStream?.getTracks().forEach(track=>track.stop());scannerStream=null
 if($('gymCamera'))$('gymCamera').hidden=true
}
async function scanGym(){
 stopGymScanner()
 let token=scanToken,video=$('gymCamera'),status=$('importStatus')
 try{
 const detector=new BarcodeDetector({formats:['qr_code']})
 let feed=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
 if(token!==scanToken||!modal.open){feed.getTracks().forEach(t=>t.stop());return}
 scannerStream=feed;video.hidden=false;video.srcObject=feed;await video.play()
 while(token===scanToken&&modal.open&&video.isConnected){
  const codes=await detector.detect(video)
  if(token!==scanToken)return
  if(codes.length){receiveGymLink(codes[0].rawValue);return}
  await new Promise(resolve=>setTimeout(resolve,280))
 }
 if(token===scanToken)stopGymScanner()
 }catch{if(token===scanToken){stopGymScanner();status.textContent='Use your phone camera to scan, or paste the gym link.'}}
}
function gymError(){
 stopGymScanner()
 if(!$('importStatus')||!modal.open)openGymImport()
 $('importStatus').textContent='Invalid gym share. Choose a Forge gym file or link. Nothing was changed.'
}
function receiveGymLink(url){try{reviewGym(readGymUrl(url))}catch{gymError()}}
async function readGymFile(file){
 if(!file)return
 stopGymScanner()
 try{gymCheck(file.size<1000000);let gym=validGym(JSON.parse(await file.text()));if(modal.open&&$('importStatus'))reviewGym(gym)}catch{gymError()}
}
function gymMatch(g){
 let locations=intro?.profiles||d.profiles
 let exact=locations.findIndex(p=>p.shareId===g.id)
 return exact>=0?exact:locations.findIndex(p=>p.name.trim().toLowerCase()===g.name.toLowerCase())
}
function reviewGym(g){
 stopGymScanner()
 let match=gymMatch(g),current=(intro?.profiles||d.profiles)[match]
 pendingGym={g,match,current}
 popup('Preview gym',`<div class="gymShare">${gymDescription(g)}
 <p>Only this location changes. Your plan, personal records, active workout and history stay as they are.</p>
 ${current?`<p>Update <b>${esc(current.name)}</b> (${itemsFor(current).length} selections) with this snapshot, or save another copy with a different name.</p>`:''}
 ${fields([['gymImportName','Save as',g.name,'text']])}
 ${box('gymActivate','Use for my next workout',true)}
 ${current?btn('Update existing gym','importGym(true)','primary full'):''}
 ${btn(current?'Save as new gym':'Add gym','importGym(false)',current?'full':'primary full')}
 <small id="gymResult" role="status"></small></div>`)
}
function importGym(update){
 let {g,match,current}=pendingGym,locations=intro?.profiles||d.profiles
 let name=value('gymImportName').trim(),target=update?match:locations.length
 const error=s=>$('gymResult').textContent=s
 if(!gymText(name))return error('Enter a gym name up to 256 characters.')
 if(update&&(!current||locations[target]!==current))return error('Reopen this share to review the latest location.')
 if(locations.some((p,i)=>i!==target&&p.name.trim().toLowerCase()===name.toLowerCase()))return error('Choose a different name or update the existing location.')
 const shareId=!update&&locations.some(p=>p.shareId===g.id)?gymId():g.id
 const p={name,shareId,unit:g.unit,loads:g.weights,...g.rig?{rig:g.rig}:{},...g.legacy?{gears:g.legacy}:{itemsGear:g.items}}
 if(intro){pendingGym=null;return stageGym(p,target,checked('gymActivate'))}
 const profiles=d.profiles.slice();profiles[target]=p
 const gear=checked('gymActivate')?target+5:d.gear
 try{localStorage.setItem(key,JSON.stringify({...d,profiles,gear}))}
 catch{return error('Not enough browser storage. Nothing changed.')}
 d.profiles=profiles;d.gear=gear;pendingGym=null;go(2);say(update?'Gym updated':'Gym saved')
}
function incomingGym(){
 if(!location.hash.startsWith('#gym='))return
 const url=gymBase+location.hash.slice(5)
 history.replaceState(null,'',location.pathname+location.search)
 receiveGymLink(url)
}
function enableGymSharing(){
 modal.addEventListener('close',stopGymScanner)
 window.addEventListener('hashchange',incomingGym)
 window.addEventListener('pagehide',stopGymScanner)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGymScanner()})
 incomingGym()
}

