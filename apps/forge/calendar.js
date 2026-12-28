// Calendar keys are local dates. Move by calendar days, including DST changes.
let weekOffset=0,plannedDate=null,previewSessions=null
const dateAt=k=>new Date(k+'T12:00:00'),shiftDate=(k,n)=>{let v=dateAt(k);v.setDate(v.getDate()+n);return localDate(v)}
const dateTitle=k=>dateAt(k).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric',year:'numeric'})
const sessionsOn=k=>d.history.filter(h=>localDate(h.time)===k)
const cardioNames=['No cardio','Norwegian 4×4','Easy 20','Steady 30','Endurance 45']
const cardioModes=['Cycling','Running','Incline walking','Rowing','Elliptical','Other']
function phasesFor(id){
 if(id===1){
 let a=[['Warm up',600]]
 for(let i=1;i<=4;i++){
 a.push(['Hard '+i+'/4',240])
 if(i<4)a.push(['Active recovery '+i+'/3',180])
 }
 return [...a,['Cool down',300]]
 }
 return [['Warm up',300],[id===2?'Easy':'Steady',([0,0,20,30,45][id]-10)*60],['Cool down',300]]
}
const cardioLength=id=>id?sum(phasesFor(id).map(a=>a[1]))/60:0
function onDate(k){
 let wd=dateAt(k).getDay()
 return d.datePlans?.[k]??{lift:d.weekdays.includes(wd),program:d.cardioWeek?.[wd]||0}
}
function cardioBudget(k=plannedDate||today()){
 let dayPlan=onDate(k),id=dayPlan.program
 let logged=sessionsOn(k).some(h=>h.cardio.some(c=>c.program===id&&c.min>=cardioLength(id)))
 return Math.max(d.cardioTime,dayPlan.lift&&!logged?cardioLength(id):0)
}
function dateStrip(){
 let monday=shiftDate(localDate(startWeek()),7*weekOffset)
 let html=Array.from({length:7},(_,i)=>{
 let k=shiftDate(monday,i),v=dateAt(k),{lift,program}=onDate(k)
 let hit=sessionsOn(k).length||d.ptLog.some(l=>l.day===k)
 let label=k<today()?(hit?'Done':'—'):lift?(program?'Both':'Lift'):program?'Cardio':'Rest'
 return `<button aria-label="${dateTitle(k)} · ${label}${hit?' · logged':''}" class="day ${k===today()?'current':''} ${hit?'hit':''}" onclick="openDay('${k}')">${'MTWTFSS'[i]}<b>${v.getDate()}</b><small>${hit&&k>=today()?'✓ ':''}${label}</small></button>`
 }).join('')
 let p=onDate(today()),t=d.interval
 return `<div class="between weekNav">${btn('‹','moveWeek(-1)')}<button onclick="moveWeek(0)">${dateAt(monday).toLocaleDateString('en-US',{month:'short',day:'numeric'})} – ${dateAt(shiftDate(monday,6)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}${weekOffset?' · Reset':''}</button>${btn('›','moveWeek(1)')}</div>
 <div class="week dates">${html}</div>
 <div class="between">${btn('Cardio program','cardioPlan()','link')}${soundButton()}</div>
 ${t?'<button class="full primary" id="intervalBadge" onclick="intervals()">Resume timer</button>':''}
 ${!t&&p.program?btn((sessionsOn(today()).some(h=>h.cardio.some(c=>c.program===p.program&&c.min>=cardioLength(p.program)))?'Logged · ':'Today · ')+cardioNames[p.program]+' · '+cardioLength(p.program)+' min','cardioReady('+p.program+')','full'):''}`
}
function moveWeek(n){weekOffset=n?weekOffset+n:0;render()}
function forecast(k){
 // Only simulate the selected week in detail. Advance split rotations for intervening weeks.
 let original=d,base=today(),monday=shiftDate(k,-((dateAt(k).getDay()+6)%7)),first=base>monday?base:monday
 try{
 d={...original};projectedLifts=[]
 for(let dt=base;dt<first;dt=shiftDate(dt,1))if(onDate(dt).lift&&!sessionsOn(dt).some(h=>h.items.length))d.cycle++
 let counts=first===base?totals():muscles.map(()=>0)
 previewSessions=first===base?sessions():0
 for(let dt=first;dt<=k;dt=shiftDate(dt,1)){
 plannedDate=dt
 let active=dt===base&&d.active&&localDate(d.active.time)===base?d.active:null
 if(!active&&(!onDate(dt).lift||dt!==k&&sessionsOn(dt).some(h=>h.items.some(x=>completed(x).length))))continue
 let items=active?active.items:generate(false,budgetToday(),counts)
 if(dt===k)return {items,title:splitName(),minutes:sessionMinutes(items),range:switchEstimate(items)}
 if(items.length)projectedLifts.unshift({day:dt,items})
 for(let x of items)for(let [m,v] of credits(x))counts[m]+=v*(plannedCount(x)-workCount(x))
 if(items.length&&!sessionsOn(dt).some(h=>h.items.some(x=>completed(x).length))){
 d.cycle++;if(!active||!items.some(x=>completed(x).length))previewSessions++
 }
 }
 }finally{projectedLifts=[];d=original;plannedDate=null;previewSessions=null}
}
function openDay(k){
 let plan=onDate(k),id=plan.program,hist=sessionsOn(k),pastDay=k<today(),now=k===today()
 let logs=hist.map(h=>`<article><b>${esc(h.title)}</b>${sessionRecap(h)}
 ${h.items.map(x=>'<p>'+esc(x.name)+'<small>'+x.sets.map(s=>(s.warm?'Warm-up ':'')+(isHang(x)?s.seconds+'s · '+hangLoad(h,s):loadText(h,x,s)+' × '+s.r+(s.side?' · '+sides[s.side]:'')+(s.warm?'':' · '+mixNames[savedGoal(x,s)]))).join(' · ')+'</small></p>').join('')}
 ${h.cardio.map(c=>'<p>'+esc(c.name)+' · '+c.min+' min '+esc(c.info||'')+'</p>').join('')}
 ${esc(h.notes||'')}</article>`).join('')
 let pt=d.ptLog.filter(l=>l.day===k)
 if(pt.length)logs+='<p>PT · '+pt.map(l=>esc(l.name)+(l.target?' · '+sum(l.sets.map(heelTotal))+' reps':'')).join(' · ')+'</p>'
 let html=logs|| (pastDay?'<p>No sessions logged on this day.</p>':'')
 if(!pastDay){
 if(plan.lift&&cardioLength(id)>budgetToday())html+='<p>Cardio alone exceeds your session budget. Choose a shorter session or raise the budget.</p>'
 if(id)html+='<article><b>'+cardioNames[id]+' · '+cardioLength(id)+' min</b>'+cardioDescription(id)+(now?btn('Open cardio timer','cardioReady('+id+')','full'):'')+'</article>'
 if(now&&d.active)html+=preview(d.active.items)+btn('Resume workout →','go(1)','primary full')
 else if(plan.lift&&!(now&&hist.some(h=>h.items.length))){
 let f=forecast(k)
 html+='<h2>'+esc(f.title)+' · '+f.range+'</h2><small>Projected from your split, weekly targets and equipment. Actual work may change.</small>'+preview(f.items)
 if(now&&f.items.length)html+=btn('Start lifting','start(generate(),types[d.goal])','primary full')
 }else if(!id&&!plan.lift)html+='<p>Rest day</p>'
 let due=ptRows(k).filter(r=>r.state==='Due')
 if(due.length)html+='<p>PT due · '+due.map(r=>esc(r.m.name)).join(' · ')+'</p>'
 html+='<hr><p>'+(d.datePlans?.[k]?'Date override active':'Using weekly schedule')+'</p>'+box('dayLifting','Strength workout',plan.lift)+pick('dayProgram','Cardio for this date',cardioNames,id)+btn('Save this date',"setDatePlan('"+k+"')",'primary full')+(d.datePlans?.[k]?btn('Use weekly schedule',"setDatePlan('"+k+"',true)",'full'):'')+btn('Edit weekly schedule','cardioPlan()','full')
 }
 popup(dateTitle(k),'<div class="between">'+btn('‹ Previous',"openDay('"+shiftDate(k,-1)+"')")+btn('Next day ›',"openDay('"+shiftDate(k,1)+"')")+'</div>'+html)
}
function setDatePlan(k,clear=false){
 d.datePlans??={}
 if(clear)delete d.datePlans[k]
 else d.datePlans[k]={lift:checked('dayLifting'),program:num('dayProgram')}
 save();render();openDay(k);say('Calendar updated')
}
const dayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
function cardioPlan(){
 popup('Weekly schedule',`${box('flexQuota','Flexible weekly lifting target',d.flex)}${fields([['quota','Sessions if flexible',d.days||3]])}<small>Normally the checked days set your weekly target. In flexible mode they are suggested dates only.</small><p>Check lift days and select a cardio session per day. Single-date changes take priority. Combined days reserve cardio time inside your session budget.</p>
 ${btn('Try Norwegian 4×4','cardioReady(1)','full')}
 ${btn('Suggest easy Tuesday + 4×4 Saturday', 'suggestCardio()', 'full link')}
 ${[1,2,3,4,5,6,0].map(i=>'<div class="row scheduleDay">'+box('liftDay'+i,dayNames[i],d.weekdays.includes(i))+pick('cardioDay'+i,'Cardio',cardioNames,d.cardioWeek?.[i]||0)+'</div>').join('')}
 ${pick('cardioActivity','Preferred activity',cardioModes,d.cardioMode||0)}
 ${cueHelp()}
 ${btn('Save weekly schedule','saveCardioPlan()','full primary')}
 ${btn('Start cardio now','cardioReady(0)','full')}${soundButton()}`)
}
function suggestCardio(){$('cardioDay2').value=2;$('cardioDay6').value=1}
function saveCardioPlan(){
 d.weekdays=dayNames.map((_,i)=>i).filter(i=>checked('liftDay'+i))
 d.flex=checked('flexQuota');if(d.flex)d.days=clamp(Math.round(num('quota')),1,7);else syncDays()
 d.cardioWeek=Object.fromEntries(dayNames.map((_,i)=>[i,num('cardioDay'+i)]))
 d.cardioMode=num('cardioActivity');closeSave();say('Weekly schedule saved')
}
function cardioDescription(id){
 return id===1?'<p>Session template · adjust effort to readiness or choose easy cardio. 10 min warm-up · 4 × 4 min hard with 3 min active recovery between efforts · 5 min cool-down.</p><small>Hard, controlled effort. Ease off if needed. Choose easy cardio if you’re new to intervals. Stop if you feel unwell. <a href="https://www.ntnu.edu/cerg/regimen" target="_blank" rel="noopener noreferrer">NTNU guide</a></small>':'<p>5 min warm-up · '+(cardioLength(id)-10)+' min at a comfortable, conversational pace · 5 min cool-down.</p>'
}
function cardioReady(id=0){
 if(d.interval)return intervals()
 let choice=id||onDate(today()).program||1,activity=$('cardioActivity')&&modal.open?num('cardioActivity'):d.cardioMode||0
 popup('Cardio timer',pick('programNow','Session',cardioNames.slice(1).map((n,i)=>n+' · '+cardioLength(i+1)+' min'),choice-1,'showProgram()')+
 pick('modeNow','Activity',cardioModes,activity)+'<div id="cardioGuide">'+cardioDescription(choice)+'</div>'+
 btn('Start cardio','launchCardio()','primary full')+soundButton()+'<small>Keep Forge visible and media volume on for beeps. Screen lock may suspend audio.</small>')
}
function showProgram(){$('cardioGuide').innerHTML=cardioDescription(num('programNow')+1)}
function launchCardio(){
 if(d.interval)return intervals()
 let now=Date.now()
 d.interval={mode:6,program:num('programNow')+1,sport:num('modeNow'),time:now,start:now}
 chirp();save();render();intervals()
}
function cardioState(t,now){
 let phases=phasesFor(t.program),elapsed=Math.max(0,Math.floor(((t.paused||now)-t.start)/1000)),end=0
 for(let [phase,[name,length]] of phases.entries()){
 end+=length
 if(elapsed<end)return {phase,elapsed,label:name+' · '+clock(end-elapsed),next:phases[phase+1]?.[0]||'Finish'}
 }
 return {elapsed:end,phase:'end',label:'Complete',next:'Save your session'}
}
function showCardioTimer(t){
 popup(cardioNames[t.program],`<p>${cardioModes[t.sport]} · ${cardioLength(t.program)} min</p>
 <article class="cardioClock"><h1 id="intervalClock"></h1><small id="phaseNext"></small></article>
 <details><summary>Distance & effort · optional</summary>${fields([['covered','Miles'],['effortScore','Perceived effort 1–10']])}</details>
 ${btn(t.paused?'Continue':'Pause','holdTimer()','full')}${btn(d.active?'Add elapsed to workout':'Save cardio to history','recordCardio()','full primary')}
 ${btn('Stop & reset','discardCardio()','full link')}${btn('Toggle screen wake lock','wake()','full')}${soundButton()}
 <small>Keep Forge visible for sound. Closing this panel leaves the timer running.</small>
 ${phasesFor(t.program).map(([n,sec],i)=>'<div class="line phaseRow" id="leg'+i+'"><span class="grow">'+n+'</span>'+clock(sec)+'</div>').join('')}`)
 paintTimer()
}
function discardCardio(){if(confirm('Discard this timer without logging cardio?'))stopTimer()}
function recordCardio(){
 let t=d.interval,s=timerState(t)
 if(!s.elapsed)return say('Start moving before logging time')
 if(s.phase!=='end'&&!confirm('Log only the '+clock(s.elapsed)+' completed so far?'))return
 let c={name:cardioNames[t.program],program:t.program,min:+(s.elapsed/60).toFixed(2),mi:clamp(num('covered'),0,9999),info:cardioModes[t.sport]+(num('effortScore')?' · effort '+clamp(Math.round(num('effortScore')),1,10)+'/10':'')+' · '+(s.phase==='end'?'Completed':'Partial')}
 if(d.active)d.active.cardio.push(c)
 else d.history.unshift({time:t.time,title:c.name,minutes:c.min,items:[],cardio:[c],notes:''})
 stopTimer();if(c.mi)openTool(6);say(d.active?'Added to current workout':'Cardio saved')
}
let audioBus
function unlockSound(){
 if(d.mute)return
 try{
 let AC=globalThis.AudioContext||globalThis.webkitAudioContext
 if(!AC)return
 audioBus??=new AC()
 if(audioBus.state==='suspended')audioBus.resume().catch(()=>{})
 }catch{}
}
document.addEventListener?.('click',unlockSound,true)
document.addEventListener?.('keydown',unlockSound,true)
// Stop work: one sustained low tone. Go: two distinct higher pulses.
function chirp(end=false){
 if(d.mute||!audioBus)return
 try{
 let a=audioBus,base=a.currentTime
 for(let delay of end?[0]:[0,.24]){
 let t=base+delay,duration=end?.80:.145,o=a.createOscillator(),g=a.createGain()
 o.frequency.value=end?620:880
 let peak=end?.22:.15
 g.gain.setValueAtTime(0,t)
 g.gain.linearRampToValueAtTime(peak,t+.012)
 g.gain.setValueAtTime(peak,t+duration-.045)
 g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+duration)
 }
 }catch{}
}
function cueHelp(){
 return panel('Timer sounds','<p>Two short beeps mean go or resume. One long beep means stop, pause or start recovery. Rest ending gives the go signal. Turn sound on to preview. Use media volume and keep Forge visible.</p>'+('<div class="row">'+btn('Test go','previewCue(false)')+btn('Test stop','previewCue(true)')+'</div>'))
}
function previewCue(end){if(d.mute)return say('Turn sound on first');chirp(end)}
function soundButton(){return btn(d.mute?'Sound off':'Sound on','toggleSound(this)','link soundToggle')}
function toggleSound(el){
 d.mute=!d.mute;save()
 if(!d.mute){unlockSound();chirp()}
 for(let button of document.querySelectorAll('.soundToggle'))button.textContent=d.mute?'Sound off':'Sound on'
}
function restSignals(h,now){
 let changed=false,audible=false
 for(let t of timers(h,now).events)if(t.until<=now&&!t.s.restAlert){
 t.s.restAlert=true;changed=true
 if(now-t.until<3000)audible=true
 }
 if(changed)save()
 if(audible){announce('Rest finished');chirp();navigator.vibrate?.(80)}
}
