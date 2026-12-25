// Physical therapy is private, opt-in and independent of lifting progression.
const ptSources=[
 [
 ['2023 heel pain clinical guideline','https://www.orthopt.org/uploads/content_files/files/koc_et_al_2023_heel_pain_plantar_fasciitis_revision_2023.pdf'],
 ['East Lancashire NHS · morning stretching','https://www.elht.nhs.uk/application/files/7115/2293/8773/Plantar_Fasciitis_-_Patient_Information_and_Exercises_-_PHYSIO_001.pdf'],
 ['Royal Orthopaedic Hospital · calf stretches','https://roh.nhs.uk/services-information/foot-and-ankle/calf-stretching'],
 ['Berkshire NHS · supported heel raises','https://www.berkshirehealthcare.nhs.uk/media/uqyhau4u/bh1165p-plantar-heel-pain-v1-feb-2026.pdf'],
 ['Rathleff et al. · alternate-day loading trial','https://pubmed.ncbi.nlm.nih.gov/25145882/'],
 ['Foot angle study · muscle activation in healthy adults','https://pubmed.ncbi.nlm.nih.gov/20581696/']
 ],
 [['Dynamic Health NHS · knee osteoarthritis','https://dynamichealth.nhs.uk/help-and-advice/osteoarthritis-oa/']],
 [['Cambridge University Hospitals · back mobility','https://www.cuh.nhs.uk/patient-information/back-mobility-exercises/']],
 [['Leeds Teaching Hospitals · shoulder mobility','https://www.leedsth.nhs.uk/patients/resources/shoulder-exercises/']],[]]
const ptNames=['Plantar fasciitis','Knee osteoarthritis','Low back stiffness','Shoulder stiffness','Custom routine','Grip strength · dead hang','Carpal tunnel · tendon glides']
const ptAreas=[8,2,9,5,-1,6,6],ptSides=['Affected side','Left','Right','Both sides']
const ptFrequency=['Daily','Every other day','Selected weekdays']
const ptFoot=['Toes forward','Toes in + toes out','Toes in only','Toes out only']
const ptGuide='Use movements you can do comfortably. Stop for sharp pain or increasing symptoms. If symptoms are worse later or next morning, reduce the load or repetitions and seek guidance if this persists. Follow your clinician’s restrictions, especially after injury or surgery.'
function ptMove(name,cue,reps,hold=0,daily=1,interval=1){
 return {name,cue,reps,hold,daily,interval,enabled:true,sets:1,id:crypto.randomUUID()}
}
function ptPreset(k){
 let moves
 if(k===0)moves=[
 ptMove('Plantar fascia stretch','Before your first morning steps, sit and cross the affected foot over your knee. Draw the toes toward the shin until you feel gentle tension along the arch. Space later rounds through the day.',10,10,3),
 ptMove('Straight-knee calf stretch','Face a wall with hands supported. Put the affected foot behind you, toes forward and heel down. Keep that knee straight and lean in gently without bouncing.',3,30),
 ptMove('Bent-knee calf stretch','Keep the back heel planted and toes forward. Bend the back knee slightly until you feel a gentle stretch lower in the calf.',3,30),
 {...ptMove('Supported calf raises','Stand on level ground with both hands on a steady support. Rise on both feet and lower slowly. Start with bodyweight only. Keep knees tracking with toes. Do not force rotation. Use toes forward if turning is uncomfortable.',10,0,1,2),heel:true}]
 if(k===1)moves=[ptMove('Seated knee extension','Sit on a stable chair. Slowly straighten the affected knee, draw toes toward you and tighten the thigh. Pause and lower gently.',5,3)]
 if(k===2)moves=[ptMove('Knee rolls','Lie on your back with knees bent and feet on the floor. Keep shoulders down and gently roll both knees a short distance to one side, then the other. Return to center for one rep.',5),ptMove('Pelvic tilts','Lie with knees bent. Gently flatten the lower back toward the floor and release to a comfortable resting position.',5)]
 if(k===3)moves=[ptMove('Shoulder pendulum','Support yourself with the other hand and let the affected arm hang loosely. Shift your body gently so the relaxed arm swings forward and back, then side to side.',1,60)]
 if(k===5)moves=[{...ptMove(hangName,hangCue,1,10,1,2),hang:true}]
 if(k===6)moves=[ptMove('Gentle hook glide','Keep wrist straight and start with fingers open. Gently bend the middle and tip joints into a loose hook, keeping the large knuckles straight. Open again. Stop if symptoms increase.',1)]
 if(k===4)moves=[ptMove('','',1)]
 return {id:crypto.randomUUID(),kind:k,name:ptNames[k],moves,side:0,angle:0,enabled:true,replace:k===0,days:[1,3,5]}
}
function ptInfo(k){
 if(k===5||k===6)return '<p class="warning">Hanging requires strong gripping. Avoid it with wrist symptoms unless your clinician has cleared it. Stop if tingling, numbness or pain increases. Seek care for worsening symptoms or weakness.</p><p>'+(k===5?'Grip practice only. Set a comfortable hold duration. Extra load is optional and never increases automatically. Requires a secure pull-up bar.':'Use the glide only as advised by your therapist. A dead hang is not a standard carpal tunnel treatment. If explicitly cleared, log it separately under Grip strength.')+'</p><a class="refLink" href="https://www.nhs.uk/conditions/carpal-tunnel-syndrome/" target="_blank" rel="noopener">NHS · carpal tunnel guidance ↗</a><a class="refLink" href="https://elht.nhs.uk/application/files/2416/6842/8169/Carpal_Tunnel_Syndrome_advice_leaflet_Sept_2022.pdf#page=5" target="_blank" rel="noopener">Tendon glide examples ↗</a>'
 let note=k===0?'Guidelines support fascia and calf stretching plus foot and ankle strengthening. These editable doses combine examples from several sources. The supported, alternate-day raises are a lighter adaptation of studied loading. Toe angles have been studied for muscle activity, with no established advantage for heel pain.':'Movement examples from patient guidance. The starting amounts are editable examples. Use the schedule agreed with your physical therapist.'
 return k===4?'':panel('Evidence & sources','<p>'+note+'</p>'+ptSources[k].map(([t,u])=>'<p><a class="red" target="_blank" rel="noopener noreferrer" href="'+u+'">'+t+' ↗</a></p>').join(''))
}
let ptDraft=null,ptEditing=-1,ptClock=null
function ptSettings(){
 return `<section class="pt"><div class="between"><h2>Physical therapy</h2>${btn('+ Routine','ptChoose()','link')}</div>
 ${d.ptPlans.length?d.ptPlans.map((p,i)=>`<div class="line"><div class="grow"><b>${esc(p.name)}</b><small>${p.enabled?'In rotation':'Paused'} · ${p.moves.filter(m=>m.enabled).length} exercises</small></div>${btn('Edit',`ptEdit(${i})`)}${btn(p.enabled?'Pause':'Resume',`ptToggle(${i})`,'link')}</div>`).join(''):'<p>Add stretches and strengthening exercises to your workout rotation.</p>'+btn('Plantar fasciitis','ptNew(0)','full')+ptAngleButton()+btn('Other conditions & custom exercises','ptChoose()','full')}
 <small>Private to this browser. Full backups include PT. Gym and program shares exclude it.</small></section>`
}
function ptAngleButton(){return btn('Plantar fasciitis · toes in + out','ptNew(0,1)','full')}
function ptChoose(){popup('Physical therapy','<p>Select an existing condition or enter your own routine.</p>'+ptNames.map((s,k)=>btn(s,`ptNew(${k})`,'full')+(k===0&&!d.ptPlans.some(p=>p.kind===0)?ptAngleButton():'')).join(''))}
function ptNew(k,angle=0){
 let i=d.ptPlans.findIndex(p=>p.kind===k&&k!==4)
 if(i>=0)return ptEdit(i)
 ptEditing=-1;ptDraft=ptPreset(k);ptDraft.angle=angle;ptForm()
}
function ptEdit(i){if(d.ptPlans[i].moves.some(m=>m.work))return say('Finish or undo your calf sets before editing.');ptEditing=i;ptDraft=structuredClone(d.ptPlans[i]);ptForm()}
function ptToggle(i){d.ptPlans[i].enabled=!d.ptPlans[i].enabled;ptClock=null;closeSave()}
function ptMoveFields(m,i){
 return `<article class="ptExercise" id="ptRow${i}">
 <div class="between">${box('ptUse'+i,m.name||'New exercise',m.enabled)}${btn('Remove',`ptRemoveMove(${i})`,'link')}</div>
 <small>${esc(m.cue)}</small>
 <div class="row">${m.hang?'<input type="hidden" id="ptSets'+i+'" value="1"><input type="hidden" id="ptReps'+i+'" value="1">'+fields([['ptHold'+i,'Seconds per hold',m.hold]]):fields([['ptSets'+i,'Sets',m.sets],['ptReps'+i,m.heel?'Total reps':'Reps',m.reps],['ptHold'+i,'Hold (sec)',m.hold]])}</div>
 <div class="row">${pick('ptFreq'+i,'Frequency',ptFrequency,m.interval-1)}${fields([['ptDaily'+i,'Rounds per day',m.daily]])}</div>
 ${m.heel?pick('ptAngle','Foot position',ptFoot,ptDraft.angle)+'<small>Toes in + toes out splits the total reps between positions. Use only a small, comfortable angle. Neither angle is required for plantar fasciitis.</small>':''}
 ${m.heel?heelSetup(m):""}
 <details ${m.name?'':'open'}><summary>Name & instructions</summary>${fields([['ptName'+i,'Exercise',m.name,'text']])}<label>Technique or therapist instructions<textarea id="ptCue${i}">${esc(m.cue)}</textarea></label></details></article>`
}
function ptForm(){
 let p=ptDraft
 popup(p.kind===4?'Custom PT routine':p.name,`<div class="ptForm"><p>${ptGuide}</p>
 ${p.kind===4?fields([['ptTitle','Condition or routine name',p.name,'text']]):''}
 ${ptInfo(p.kind)}
 ${pick('ptSide','Side for individual stretches and movements',ptSides,p.side)}
 ${p.kind===0?box('ptReplace','Replace regular calf exercises in generated workouts',p.replace):''}
 <p>One round is done at a time. A hold of 0 means repetitions without a timer.</p>
 ${p.moves.map(ptMoveFields).join('')}
 ${btn('+ Add my exercise','ptAddMove()','full')}
 <details><summary>Selected weekdays</summary><p>Applies to exercises using the selected weekdays option.</p><div class="checks">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((s,i)=>box('ptDay'+i,s,p.days.includes(i))).join('')}</div></details>
 ${ptEditing>=0?btn('Remove routine','ptDelete()','full link'):''}
 <div class="ptSave">${btn(ptEditing<0?'Add to rotation':'Save & enable routine','ptSavePlan()','primary full')}</div></div>`)
}
function ptRead(){
 let p=ptDraft
 if(p.kind===4)p.name=value('ptTitle').trim()
 p.side=num('ptSide');p.replace=p.kind===0&&checked('ptReplace')
 p.days=[0,1,2,3,4,5,6].filter(i=>checked('ptDay'+i))
 p.moves.forEach((m,i)=>{
  m.enabled=checked('ptUse'+i);m.name=value('ptName'+i).trim();m.cue=value('ptCue'+i).trim()
  m.sets=num('ptSets'+i);m.reps=num('ptReps'+i);m.hold=num('ptHold'+i);m.interval=num('ptFreq'+i)+1;m.daily=num('ptDaily'+i)
  if(m.heel){p.angle=num('ptAngle');readHeel(m)}
 })
}
function ptAddMove(){ptRead();ptDraft.moves.push(ptMove('','',1));ptForm();$('ptName'+(ptDraft.moves.length-1)).focus()}
function ptRemoveMove(i){ptRead();ptDraft.moves.splice(i,1);ptForm()}
function ptDelete(){
 if(!confirm('Remove this routine? Your PT log will stay.'))return
 d.ptPlans.splice(ptEditing,1);ptClock=null;closeSave()
}
const ptInt=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b
function ptValidMove(m){return typeof m.name==='string'&&m.name.trim()&&typeof m.cue==='string'&&ptInt(m.sets,1,20)&&ptInt(m.reps,1,200)&&ptInt(m.hold,0,600)&&ptInt(m.daily,1,10)&&ptInt(m.interval,1,3)}
function ptSavePlan(){
 ptRead()
 let p=ptDraft
 if(p.moves.some(m=>m.hang&&m.enabled&&(!m.hold||m.reps!==1||m.sets!==1)))return alert('Set one timed hold per round and enter seconds.')
 if(!p.name||!p.moves.some(m=>m.enabled))return alert('Name the routine and enable at least one exercise.')
 if(p.moves.some(m=>!ptValidMove(m)))return alert('Name each exercise. Use whole numbers for sets (1–20), reps (1–200), seconds (0–600) and rounds (1–10).')
 if(!p.days.length&&p.moves.some(m=>m.enabled&&m.interval===3))return alert('Select the weekdays for this routine.')
 if(p.angle===1&&p.moves.some(m=>m.heel&&m.enabled&&m.reps<2))return alert('Use at least two total reps for two positions.')
 if(p.moves.some(m=>m.heel&&(!ptInt(m.grams??0,0,45000)||!ptInt(m.step??0,0,2000))))return alert('Check load and increment. Maximum added load is '+fromGrams(45000)+' '+d.unit+' and maximum increment is '+fromGrams(2000)+' '+d.unit+'.')
 if(p.moves.some(m=>m.heel&&m.stage&&!p.side))return alert('Select left, right or both sides for this variation.')
 p.enabled=true;d.ptPlans[ptEditing<0?d.ptPlans.length:ptEditing]=p;ptClock=null
 closeSave();say('PT rotation saved')
}
function ptProtect(x){
 return x.m===8&&d.ptPlans.some(p=>p.enabled&&p.kind===0&&p.replace)
}
const ptDayNumber=s=>Date.parse(s+'T00:00:00Z')/86400000
function ptDose(p,m){
 if(m.hang)return m.hold+'s · 100% body weight + optional load'
 let side=!m.heel&&p.kind!==2?' · '+ptSides[p.side]:''
 let reps=m.heel&&p.angle===1?Math.ceil(m.reps/2)+' toes in + '+Math.floor(m.reps/2)+' toes out':m.reps+(m.hold?' × '+m.hold+' sec':' reps')+(m.heel?' · '+ptFoot[p.angle]:'')
 if(m.heel&&p.angle===1&&m.hold)reps+=' · '+m.hold+' sec each'
 return (m.sets>1?m.sets+' sets · ':'')+reps+side
}
function ptRows(dt=today()){
 let rows=[]
 d.ptPlans.forEach((p,i)=>{
 if(!p.enabled)return
 let blocked=latest()?.avoid?.includes(ptAreas[p.kind])
 p.moves.forEach((m,j)=>{
 if(!m.enabled)return
 let logs=d.ptLog.filter(l=>l.moveId===m.id&&l.day<=dt),done=logs.filter(l=>l.day===dt).length
 let yesterday=logs.some(l=>ptDayNumber(dt)-ptDayNumber(l.day)===1)
 let off=m.interval===2&&yesterday&&!done||m.interval===3&&!p.days.includes(new Date(dt+'T12:00:00').getDay())
 let state=done>=m.daily?'Done':m.hang&&!db().some(x=>isHang(x)&&manualAllowed(x))?'Select pull-up bar':blocked?'Check-in exclusion':off?'Rest day':done?'Later today':'Due'
 rows.push({p,m,i,j,state,done,seconds:m.heel?Math.max(0,(m.sets*heelLegs(heelTarget(p,m)).length-(dt===today()?m.work?.sets.length||0:0))*(m.reps*((m.hold||4)+2)+(m.rest??90))-(m.rest??90))+15:m.sets*m.reps*((m.hold||4)+2)*(p.side===3&&p.kind!==2&&!m.hang?2:1)+15})
 })
 })
 return rows
}
function ptMinutes(){return Math.ceil(sum(ptRows(plannedDate||today()).filter(r=>r.state==='Due').map(r=>r.seconds))/60)}
function ptJump(){go(2);document.querySelector('.pt').scrollIntoView({block:'start'})}
function ptBlock(){
 const rows=ptRows(),ready=rows.filter(r=>r.state==='Due'),mins=ptMinutes()
 if(!rows.length)return page===0?btn('+ Physical therapy','ptChoose()','full link'):''
 return `<section class="pt"><div class="between"><h2>Physical therapy</h2>${btn('Manage','ptJump()','link')}</div>
 <small>${ready.length?ready.length+' due · about '+mins+' min':'No first rounds due'} · Saves separately from lifting</small>
 ${rows.map(({p,m,i,j,state,done})=>`<div class="line"><div class="grow"><b>${esc(m.name)}</b><small>${esc(ptDose(p,m))}</small><small>${state} · ${done}/${m.daily} rounds</small></div>${state==='Due'||state==='Later today'?btn(m.work?'Resume sets':done?'Next round':'Start PT',`ptOpen(${i},${j})`,done?'':'ptStart'):''}</div>${m.heel?heelPanel(p,m,i,j):''}`).join('')}
 ${rows.some(r=>r.m.daily>1)?'<p>Space additional rounds through the day. Do not double up missed rounds.</p>':''}
 ${rows.some(r=>r.p.kind===0&&r.p.replace)?'<small>Regular calf exercises are paused in generated workouts. Review any sets already in progress.</small>':''}
 </section>`
}

function ptOpen(i,j){
 let row=ptRows().find(r=>r.i===i&&r.j===j)
 if(!row||!['Due','Later today'].includes(row.state))return
 let {p,m,done}=row
 let total=m.hang?1:m.reps*m.sets*(m.heel?heelLegs(heelTarget(p,m)).length:p.side===3&&p.kind!==2&&!m.hang?2:1)
 ptClock={i,j,total,hang:m.hang,held:0,until:0,seconds:m.hold,day:today(),id:m.id}
 popup(m.name,`<article><small>${esc(p.name)} · Round ${done+1} of ${m.daily}</small><h2>${esc(ptDose(p,m))}</h2><p>${m.heel&&m.stage&&m.cue.startsWith('Stand on level ground with both hands')?'Use a steady support on level ground. Keep knees aligned with toes. Return to toes forward if turning is uncomfortable.':esc(m.cue)}</p>
 ${m.heel&&p.angle?'<p>Keep the angle small. Switch to toes forward if needed. Avoid twisting through your knees.</p>':''}
 ${m.hold?`<small>${m.hang?'5 seconds to get ready. ':''}Closing this panel ends the hold timer.</small><div class="ptTime"><h1 id="ptSeconds">${clock(m.hold)}</h1><small id="ptCount">0 of ${total} holds timed</small>${btn('Start hold','ptHold()','full')}${btn('Reset current hold','ptReset()','link')}</div>`:''}</article>
 <p>${ptGuide}</p>
 ${m.hang?'<p>Step down before fatigue. Stop for pain, tingling or numbness. For wrist symptoms, use only with clinician clearance.</p>'+fields([['heldActual','Actual seconds held',m.hold],['hangExtra','Added '+d.unit,0]])+'<small>'+hangLoad({time:Date.now()},{w:0})+' before extra load</small>':''}
 ${m.heel?heelFields(p,m):btn('Log completed round','ptComplete()','primary full')}
 ${m.heel?'':'<small>Log only after completing all prescribed reps and sides. Timing is optional.</small>'}`)
}
function ptHold(){
 let t=ptClock
 if(!t||t.until||t.held>=t.total)return
 chirp();t.until=Date.now()+1000*(t.seconds+(t.hang?5:0));t.started=false;ptTick()
}
function ptReset(){if(ptClock){if(ptClock.until)chirp(true);ptClock.until=0;if($('ptSeconds'))$('ptSeconds').textContent=clock(ptClock.seconds)}}
function ptTick(){
 let t=ptClock
 if(!t?.until)return
 if(!modal.open||!$('ptSeconds')){ptClock=null;return}
 let left=Math.max(0,Math.ceil((t.until-Date.now())/1000))
 if(t.hang&&left>t.seconds){$('ptSeconds').textContent='Ready '+(left-t.seconds);return}
 if(t.hang&&!t.started&&left){chirp();t.started=true}
 $('ptSeconds').textContent=clock(left)
 if(!left){
 t.held++;t.until=0
 $('ptCount').textContent=t.held+' of '+t.total+' holds timed · '+(t.held===t.total?'Complete':'Relax, then start the next hold')
 announce("Hold complete");chirp(true);navigator.vibrate?.(80)
 }
}
setInterval(ptTick,250)
function ptComplete(){
 let t=ptClock
 if(!t)return
 let r=ptRows().find(x=>x.m.id===t.id)
 if(t.day!==today()||!r||!['Due','Later today'].includes(r.state)){ptClock=null;closeSave();return say('Schedule changed. Review today’s routine.')}
 let record=r.m.heel?finishHeel(r):{}
 if(!record)return
 if(r.m.hang){
 let seconds=num('heldActual'),extra=num('hangExtra'),bw=weighAt({time:Date.now()})
 if(t.until)return say('Reset the hold timer before logging a shorter time')
 if(!ptInt(seconds,1,3600)||!Number.isFinite(extra)||extra<0)return say('Check hold time and added weight')
 record={seconds,grams:toGrams(extra),bodyGrams:toGrams(bw)}
 }
 if(t.until)chirp(true)
 d.ptLog.unshift({...record,moveId:r.m.id,day:today(),time:Date.now(),name:r.m.name,title:r.p.name,note:r.m.hang?record.seconds+'s · '+(record.bodyGrams?fromGrams(record.bodyGrams+record.grams)+' '+d.unit+' total':'Body weight unknown')+' (+'+fromGrams(record.grams)+' '+d.unit+')':ptDose(r.p,r.m)})
 ptClock=null;closeSave();say('PT round saved')
}
function ptProgress(){
 if(!d.ptPlans.length&&!d.ptLog.length)return ''
 let recent=d.ptLog.filter(l=>ptDayNumber(today())-ptDayNumber(l.day)<7)
 return panel('Physical therapy log · '+recent.length+' rounds in 7 days','<p>PT stays separate from strength targets, personal records and progression. Deleting a round makes it eligible again.</p>'+
 (d.ptLog.map((l,i)=>`<div class="line"><div class="grow"><small>${esc(l.day)} · ${esc(l.title)}</small><b>${esc(l.name)}</b><small>${esc(l.note)}</small>${l.target?panel('Sets & symptoms',heelLogText(l)):''}</div>${btn('Delete',`removeEntry('ptLog',${i})`,'link')}</div>`).join('')||'<p>No completed rounds yet.</p>'))
}
function validatePT(b){
 checkRehab(b)
 if(!Array.isArray(b.ptPlans??[])||!Array.isArray(b.ptLog??[]))throw Error()
 for(let p of b.ptPlans||[]){
 if(!ptInt(p.kind,0,6)||!ptInt(p.side,0,3)||!ptInt(p.angle,0,3)||!Array.isArray(p.days)||!Array.isArray(p.moves)||typeof p.name!=='string')throw Error()
 for(let m of p.moves)if((m.hang&&p.kind!==5)||!ptValidMove(m)||typeof m.id!=='string')throw Error()
 }
 for(let row of b.ptLog||[])if(typeof row.moveId!=='string'||!Number.isFinite(ptDayNumber(row.day)))throw Error()
}

