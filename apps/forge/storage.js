// Photos stay in IndexedDB. The session log remains compatible with Forge 1.
let database
function connect(){
 if(!database)database=new Promise((resolve,reject)=>{
 let r=indexedDB.open('mundus-forge-images',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('photos')
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
 return database
}
async function photos(action,id,v){
 let db=await connect()
 return new Promise((resolve,reject)=>{
 let tx=db.transaction('photos',action==='get'?'readonly':'readwrite'),s=tx.objectStore('photos')
 let op=action==='put'?s.put(v,id):s[action](id)
 tx.oncomplete=()=>resolve(op.result);tx.onabort=()=>reject(tx.error)
 })
}
function imageSlot(type,name){
 let id=type+':'+name
 return d.photoIds.includes(id)?`<img alt="Saved ${type} image" data-photo="${esc(id)}" class="savedPhoto">`:''
}
async function loadImages(){
 for(let el of document.querySelectorAll('img[data-photo]'))if(!el.src){
 try{let src=await photos('get',el.dataset.photo);if(src)el.src=src}catch{el.alt='Photo storage unavailable'}}
}
async function attachImage(file,type,i){
 if(!file)return
 try{
 let img=await createImageBitmap(file),scale=Math.min(1,1000/Math.max(img.width,img.height)),canvas=document.createElement('canvas')
 canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale)
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
 let id=type+':'+(type==='exercise'?db()[i].name:Date.now())
 await photos('put',id,canvas.toDataURL('image/jpeg',.82))
 if(!d.photoIds.includes(id))d.photoIds.unshift(id)
 save()
 if(type==='exercise'){let p=document.createElement('p');p.textContent='Reference saved';modal.append(p)}
 else viewPhotos()
 }catch{alert('Could not save image. Check file type and storage space.')}
}
function viewPhotos(a=0,b=1){
 let ids=d.photoIds.filter(s=>s.startsWith('progress:')),dates=ids.map(s=>new Date(+s.split(':')[1]).toLocaleString())
 popup('Progress photos','<label>Add a local photo<input type="file" accept="image/*" onchange="attachImage(this.files[0],\'progress\')"></label><div class="row">'+[a,b].map((i,j)=>ids[i]?`<div>${pick('photo'+j,'Photo '+(j+1),dates,i,j?'viewPhotos(num(\'photo0\'),+this.value)':"viewPhotos(+this.value,$('photo1')?num('photo1'):1)")}${imageSlot('progress',ids[i].split(':')[1])}${btn('Delete',`deleteImage(${d.photoIds.indexOf(ids[i])})`,'link')}</div>`:'').join('')+'</div>');loadImages()
}
async function deleteImage(i){if(confirm('Remove this saved photo?')){await photos('delete',d.photoIds[i]);d.photoIds.splice(i,1);save();viewPhotos()}}
function physique(){
 let a=d.body[0],z=d.body.at(-1),g=d.goals,slope=a&&z&&a.time>z.time?(a.w-z.w)/((a.time-z.time)/nday):0
 let remain=slope&&g.w?(g.w-a.w)/slope:0
 return panel('Physique & photos',btn('Compare photos','viewPhotos()','full')+fields([['goalW','Goal weight ('+d.unit+')',g.w||''],['goalF','Goal body fat %',g.f||'']])+btn('Save goals','storeGoals()','full')+
 (a?`<p>Last seven entries · ${avg(d.body.slice(0,7).map(b=>b.w))} ${d.unit}</p><p>${a.bf?'Fat mass '+(a.w*a.bf/100).toFixed(1)+' '+d.unit:''} ${a.bf&&g.f?' · At goal body fat with constant lean mass '+(a.w*(100-a.bf)/(100-g.f)).toFixed(1)+' '+d.unit:''}</p>
 <p>${remain>0&&remain<3650&&a.time-z.time>=7*nday?'At the recorded rate · '+localDate(a.time+remain*nday):'Projection needs a week of measurements trending toward your goal.'}</p>`:'')+
 d.body.filter(x=>x.sizes).map(x=>'<p>'+date(x.time)+' · '+esc(x.sizes)+'</p>').join(''))
}
function storeGoals(){d.goals={w:clamp(num('goalW'),0,3000),f:clamp(num('goalF'),0,95)};closeSave()}
function bodyLog(){
 popup('Measurements',fields([['weightField','Weight ('+d.unit+')'],['waistField','Waist (in)'],['fatField','Body fat (%)']])+panel('More measurements',fields(['Chest','Arm','Thigh','Calf'].map((x,i)=>['size'+i,x+' (in)']))+fields([['personalSize','Other measurement','','text']]))+btn('Save','saveBody()','full primary'))
}
function saveBody(){
 let w=num('weightField')
 if(!(w>0))return alert('Enter a weight.')
 let sizes=['Chest','Arm','Thigh','Calf'].map((s,i)=>num('size'+i)?s+' '+num('size'+i)+' in':'').concat(value('personalSize')).filter(Boolean).join(' · ')
 d.body.unshift({time:Date.now(),w,waist:clamp(num('waistField'),0,200),bf:clamp(num('fatField'),0,100),sizes});closeSave()
}
function exportFile(name,content,type='application/json'){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function fullBackup(prefix="forge-"){
 if(prefix==='forge-'&&!confirm('Save a private file including photos, measurements, workout notes and health history to Downloads?'))return
 try{
 let state=structuredClone(d),images={}
 for(let id of state.photoIds){images[id]=await photos('get',id);if(!images[id])throw Error()}
 exportFile(prefix+today()+'.json',JSON.stringify({version:2,forge:state,images}));d.backup=Date.now();save();if(page===3)render();return true
 }catch{alert('Backup incomplete. Check local image access.')}
}
const programKeys=['goal','load','rest','other','days','base','targets','fraction','limit','gear','templates','custom','min','rir','unit','priority','excluded','step','rules','profiles','split','rotation','mode','block','deload','weekdays','windows','low','high','cardioTime','cardioWeek','cardioMode','flex','stations','switchSeconds','buffer','filterTargets','variety','varietyWeeks']
function sharePlan(){
 if(!confirm('Share '+d.templates.length+' routines and '+d.profiles.length+' gym profiles including names, equipment, weights, exclusions and weekly schedule? History, health logs, individual dates and photos stay private.'))return
 let program=structuredClone(Object.fromEntries(programKeys.map(k=>[k,d[k]])))
 for(let c of Object.values(program.rules))delete c.cue
 for(let t of program.templates)for(let x of t.items){
 delete x.note;delete x.reason;x.sets=x.sets.map(freshWork)}
 exportFile('forge-program.json',JSON.stringify({program}))
}
function safeState(b){
 // Only allow text in fields rendered through the text escaper.
 const strings=new Set('phase gapDate id moveId name reason e unit title note notes cue day ache info sizes a b c excluded rotation gears itemsGear requiresGear shareId photoIds stock kg lb'.split(' '))
 function walk(v,k='',depth=0){
 if(depth>16)throw Error()
 if(typeof v==='string'&&v!==''&&!strings.has(k))throw Error("Unexpected field "+k)
 if(typeof v==='number'&&!Number.isFinite(v))throw Error()
 if(!v||typeof v!=='object')return
 if(Array.isArray(v)&&!('ptPlans moves days ptLog history templates targets other body checks experiments custom profiles weekdays windows rotation excluded items sets cardio weights ratings avoid photoIds gears itemsGear requiresGear'.split(' ').concat(loadIds).includes(k)))throw Error()
 for(let [f,x] of Object.entries(v)){
 if(['__proto__','prototype','constructor'].includes(f))throw Error()
 walk(x,Array.isArray(v)?k:f,depth+1)
 }}
 walk(b)
 if(b.gapDate!=null)valid(typeof b.gapDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(b.gapDate)&&Number.isFinite(Date.parse(b.gapDate)))
 valid([0,1,2,3,undefined].includes(b.stations))
 for(let [v,min,max] of [[b.switchSeconds,10,120],[b.buffer,0,30],[b.dayBudget?.minutes,15,180]])if(v!=null)valid(Number.isInteger(v)&&v>=min&&v<=max)
 if(b.variety!==undefined)valid(Number.isInteger(b.variety)&&b.variety>=0&&b.variety<=4)
 if(b.varietyWeeks!==undefined)valid(Number.isInteger(b.varietyWeeks)&&b.varietyWeeks>=4&&b.varietyWeeks<=8)
 if(b.mix)valid(Number.isSafeInteger(b.mix.n)&&b.mix.n>0&&typeof b.mix.day==='string')
 if(b.varietyStart!==undefined)valid(Number.isFinite(b.varietyStart)&&Number.isFinite(+new Date(b.varietyStart)))
 validatePT(b)
 const validProgram=v=>Number.isInteger(v)&&v>=0&&v<cardioNames.length
 for(let v of Object.values(b.cardioWeek||{}))valid(validProgram(v))
 for(let v of Object.values(b.datePlans||{}))valid(validProgram(v.program)&&typeof v.lift==='boolean')
 if(b.interval?.mode===6)valid(validProgram(b.interval.program)&&b.interval.program>0&&Number.isInteger(b.interval.sport)&&!!cardioModes[b.interval.sport]&&Number.isFinite(b.interval.time)&&Number.isFinite(b.interval.start))
 if(b.starter!==undefined)valid(Number.isFinite(b.starter?.weight)&&b.starter.weight>0&&b.starter.weight<=1103&&Number.isInteger(b.starter.level)&&!!trialLevels[b.starter.level])
 function valid(ok){if(!ok)throw Error()}
 valid(['lb','kg'].includes(b.unit)&&b.rest>=180&&b.rest<=360&&[0,1,2].includes(b.goal)&&b.load>=30&&b.load<=100&&b.step>0)
 valid(Array.isArray(b.targets)&&b.targets.length===10&&b.targets.every(v=>Number.isInteger(v)&&v>=1&&v<=20))
 for(let k of ['history','custom','body','templates','excluded'])valid(Array.isArray(b[k]))
 for(let p of b.profiles||[]){
 if(p.rig)p.rig=cleanRig(p.rig)
 valid(typeof p.name==='string'&&Array.isArray(p.itemsGear||p.gears))
 if(p.loads)for(let [id,weights] of Object.entries(p.loads))valid(loadIds.includes(id)&&Array.isArray(weights)&&weights.every(w=>Number.isFinite(w)&&w>0))
 }
 for(let x of b.custom)valid(typeof x.name==='string'&&muscles[x.m]&&Array.isArray(x.other))
 for(let h of [...b.history,...b.templates,...(b.active?[b.active]:[])]){
 valid(Array.isArray(h.items))
 for(let c of h.cardio||[])valid(typeof c.name==='string'&&Number.isFinite(c.min)&&c.min>=0)
 for(let x of h.items){
 valid(x.goal==null||[0,1,2].includes(x.goal))
 valid(typeof x.name==='string'&&muscles[x.m]&&Array.isArray(x.other)&&Array.isArray(x.sets)&&x.sets.length)
 for(let s of x.sets){
 valid(Number.isFinite(s.w)&&s.w>=0&&Number.isFinite(s.r)&&s.r>=0&&(s.rir===''||Number.isFinite(s.rir)))
 valid((s.intent==null||[0,1,2].includes(s.intent))&&(s.side==null||[0,1,2].includes(s.side)))
 if(s.hold)valid(Number.isFinite(s.seconds)&&s.seconds>0)
 }
 }}
 for(let h of b.history)valid(Number.isFinite(h.time)&&Number.isFinite(h.minutes)&&Array.isArray(h.cardio))
 for(let c of b.checks||[])valid(Array.isArray(c.ratings)&&c.ratings.every(Number.isFinite))
 for(let x of b.body)valid(Number.isFinite(x.w)&&Number.isFinite(x.time))
}
function testState(b){
 let old=d
 try{safeState(b);d=b;upgrade();home();train();plan();progressView();library();return d}
 finally{d=old}
}
async function restoreData(file){
 if(!file)return
 try{
 let {version,forge:b,images={}}=JSON.parse(await file.text())
 if(![1,2].includes(version))throw Error()
 b=testState(b)
 for(let id of b.photoIds)if(!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(images[id]))throw Error()
 if(!confirm('Restore '+b.history.length+' workouts, '+b.photoIds.length+' photos and '+b.templates.length+' routines'+(b.active?' plus a workout in progress':'')+'? This replaces local data. Forge will download a private rollback copy first.'))return
 if(!await fullBackup('forge-before-restore-')||!confirm('Check Downloads for the rollback file. Continue replacing all data?'))return
 let old=d.photoIds
 for(let id of b.photoIds)await photos('put',id,images[id])
 localStorage.setItem(key,JSON.stringify(b));d=b;planDraft={};undoVolume=null;go(0);say('Backup restored')
 for(let id of old)if(!d.photoIds.includes(id))await photos('delete',id).catch(()=>{})
 }catch{alert('Could not restore. Check the Forge backup and available space.')}
}
async function importProgram(file){
 if(!file)return
 try{
 let {program:p}=JSON.parse(await file.text())
 if(!p||p.unit!==d.unit)return alert('Match the program units in Plan before importing.')
 let b=structuredClone(d)
 for(let k of programKeys)if(k in p)b[k]=p[k]
 b.custom=[...d.custom,...p.custom.filter(x=>!db().some(z=>z.name===x.name))]
 b.templates=[...p.templates,...d.templates];b.cycle=0;b.anchor=b.varietyStart=startWeek();delete b.mix
 testState(b)
 if(confirm('Replace plan settings and gym profiles with '+b.profiles.length+' gyms, '+b.days+' lift days and '+b.limit+' minutes per workout? Add '+p.templates.length+' routines. History and date overrides stay here.')){d=b;planDraft={};undoVolume=null;save();go(2)}
 }catch{alert('Invalid Forge program')}
}
function csvLine(line){
 let a=[],v='',q=false
 for(let i=0;i<line.length;i++){
 let c=line[i]
 if(c==='"'){if(q&&line[i+1]==='"'){v+='"';i++}else q=!q}
 else if(!q&&c===','){a.push(v);v=''}else v+=c
 }
 if(q)throw Error()
 return [...a,v]
}
async function csvImport(file){
 if(!file)return
 try{
 let [head,...rows]=(await file.text()).trim().split(/\r?\n/)
 if(head!=='Date,Exercise,Weight,Unit,Reps,RIR,Warmup')throw Error()
 let h={},movements=db()
 for(let line of rows){
 let [date,name,w,u,r,rir,warm]=csvLine(line),x=movements.find(y=>y.name===name),time=+new Date(date+'T00:00:00')
 if(!x)throw Error('Unknown exercise · '+name+'. Create it in Library first.')
 if(!time||time>Date.now()||!['lb','kg'].includes(u)||!(+w>=0&&+w<10000&&+r>=1&&+r<=9999)||!['true','false'].includes(warm))throw Error()
 let session=h[date]??={time,title:'CSV import',minutes:0,items:[],cardio:[],notes:''}
 let y=session.items.find(t=>t.name===name)
 if(!y){y={...x,sets:[],goal:d.goal,load:d.load};session.items.push(y)}
 y.sets.push({w:+(+w*(u===d.unit?1:u==='kg'?2.20462:.453592)).toFixed(2),r:+r,rir:rir===''?'':clamp(rir,0,10),done:true,warm:warm==='true'})
 }
 let sessions=Object.values(h).filter(t=>!d.history.some(z=>localDate(z.time)===localDate(t.time)))
 if(!sessions.length)return alert('No new days. Existing dates are skipped.')
 if(confirm('Import '+sessions.length+' new days? Sets on the same date are grouped.')){d.history.push(...sessions);d.history.sort((a,b)=>b.time-a.time);closeSave()}
 }catch(e){alert(e.message||'Use a Forge sets CSV with its original header.')}
}
function transfer(){return panel('Import sets & share routines','<label>Import Forge CSV<input type="file" accept=".csv" onchange="csvImport(this.files[0])"></label><p>Program exports include routines, weights and profiles. Photos, journal and workout history stay private.</p>'+btn('Export program','sharePlan()','full')+(d.history.length&&Date.now()-(d.backup||0)>14*nday?'<p>Backup due · save a full backup under Data & backups.</p>':''))}

