import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
const src=['forge','training','insights','session','storage','equipment','qr','gym','therapy','calendar','rehab','guide','rotation','welcome','anatomy','practice','coaching','plates','summary'].map(x=>readFileSync(new URL('../apps/forge/'+x+'.js',import.meta.url),'utf8')).join('\n')
const run=body=>{
 const dom={},store={counter:0}
 const el=id=>dom[id]??={value:'',innerHTML:'',close(){},showModal(){}}
 runInNewContext(src+'\n'+body,{assert,console,structuredClone,crypto:{randomUUID:()=> 'test-'+(++store.counter)},TextEncoder,TextDecoder,btoa,atob,document:{getElementById:el,querySelectorAll:()=>[]},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},navigator:{},scrollTo(){},scrollY:0,setInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true})
}
test('Forge screens, dialogs and control handlers',()=>run(`
function check(html){
 for(let m of html.matchAll(/on(?:click|change|input|focus)="([^"]*)"/g))new Function(m[1])
 assert(!html.includes('NaN'))
}
assert(db().length>=300);console.log('Exercises',db().length)
for(let i=0;i<5;i++){go(i);check(app.innerHTML)}
for(let f of [checkin,()=>detail(0),newProfile,newTrial,bodyLog,viewPhotos,intervals,custom]){f();check(modal.innerHTML)}
start(generate(),'Strength');check(train())
for(let f of [groups,()=>setOptions(0,0),()=>options(0),cardioForm,pickGhost,()=>picker(0)]){f();check(modal.innerHTML)}
`))
test('Forge scheduling, equipment, volume and heavy rest',()=>run(`
for(let g=0;g<3;g++){
 goal(g)
 for(let v of [1,6,10,20])for(let gear=0;gear<5;gear++){
 d.targets.fill(v);d.gear=gear
 for(let finish of [true,false]){
 let a=generate(finish)
 assert(a.length&&a.every(x=>available(x)&&plannedCount(x)<=3));assert(minutes(a)<=d.limit)
 }
 }}
d.gear=0;goal(0);d.split=1;d.rest=360
start(generate(),'Strength');assert(d.active.items.every(x=>focusGroup().includes(x.m)))
let x=d.active.items[0];x.sets[0].w=190
logSet(0,0);assert.equal(d.active.timer.until-d.active.timer.id,360000)
$('titleField').value='Day 1';$('lengthField').value=30;commit()
assert.equal(totals()[0],1);assert.equal(totals()[7],.5);assert.equal(d.cycle,1)
assert(generate().every(x=>focusGroup().includes(x.m)))
d.records[x.name]=200;d.rest=180;x.load=60
assert.equal(restFor(x,{w:160}),180)
d.rules[x.name]={rest:45};assert.equal(restFor(x,{w:160}),180)
assert.equal(restFor(x,{w:150}),45)
d.checks.push({day:today(),avoid:[2],ratings:[2,2,2,2,2]})
assert(generate().every(y=>y.m!==2))
testState(JSON.parse(JSON.stringify(d)));testState(structuredClone(defaults))
`))
test('Forge timer boundaries and prescription methods',()=>run(`
let t={mode:3,start:0,work:20,rest:10,n:8}
assert.match(timerState(t,20000).label,/Rest/);assert.match(timerState(t,30000).label,/Work 2/);assert.equal(timerState(t,240000).label,'Complete')
let x=exercise(db()[0]);x.sets.forEach(s=>Object.assign(s,{w:100,r:10,rir:2,done:true}))
d.history.push({time:Date.now(),title:'Session',items:[x],minutes:30,cardio:[]})
for(let mode=0;mode<8;mode++){d.mode=mode;let p=progression(x);assert(p.s.w>0);if(mode===2)assert.equal(p.s.w,105);if(mode===7)assert.equal(p.s.w,100)}
d.checks.push({day:today(),ratings:[1,2,3,4,0],avoid:[],easy:true})
d.experiments.push({name:'Test',a:today(),b:today(),c:today(),e:today(),metric:2,note:'Run'})
d.photoIds=['progress:123'];d.goals={w:200};d.profiles=[{name:'Gym',gears:['Barbell']}];d.rules[x.name]={weights:[1,0,0,0,0,.25,0,.5,0,0],cue:'Brace'}
testState(JSON.parse(JSON.stringify(d)))
`))

test('Legacy restore, split preferences, deload and program round trip',()=>run(`
let original=structuredClone(defaults)
let session=exercise(catalog[0])
original.active={title:'Started',time:Date.now(),items:[session],cardio:[],breaks:0,paused:0,notes:''}
d=testState(original)
assert.equal(d.active.title,'Started')
delete d.active
d.targets[0]=15;goal(1);d.targets[0]=12;goal(0);assert.equal(d.targets[0],15)
d.anchor=startWeek()-3*nday*7;d.deload=1;assert(lightWeek())
d.templates.push({title:'A',items:[session]});d.rotation=['A'];d.split=3
assert.equal(generate()[0].name,session.name)
d.checks=[{day:today(),avoid:[7],ratings:[0,0,0,0,0]}]
assert.equal(generate().length,0)
testState(JSON.parse(JSON.stringify(d)))
assert.throws(()=>testState({...d,rest:120}))
`))
test('Inventory covers every lift, single kettlebell, no equipment and dependent equipment',()=>run(`
assert.equal(new Set(catalog.map(x=>x.name)).size,catalog.length)
for(let x of catalog){
 assert(required(x).length>0,x.name)
 assert(required(x).every(id=>gearIds.includes(id)),x.name)
}
const lift=n=>db().find(x=>x.name===n)
d.gear=-1
assert.equal(new Set(db().filter(allowed).map(x=>x.m)).size,10)
for(let x of [...generate(),...generate(true)])assert.equal(x.e,'Kettlebell')
assert(allowed(lift('Kettlebell swing')))
assert(!allowed(lift('Push-up')))
d.gear=1
assert(allowed(lift('Push-up')))
for(let n of ['Pull-up','Dip','Bench dip','Step-up','Hanging knee raise'])assert(!allowed(lift(n)),n)
d.gear=5
d.profiles=[{name:'Basement',itemsGear:['bb','high','kb'],loads:{kb:[35,50]},unit:'lb'}]
assert(allowed(lift('Deadlift')))
assert(!allowed(lift('Bench press')))
assert(!allowed(lift('Face pull')))
d.profiles[0].itemsGear.push('bench','rack','rope')
assert(allowed(lift('Bench press')))
assert(allowed(lift('Face pull')))
assert(!allowed(lift('Incline bench press')))
assert.equal(capWeight(lift('Kettlebell swing'),45),35)
assert.equal(capWeight(lift('Kettlebell swing'),20),0)
assert.equal(capWeight(lift('Kettlebell swing'),90),50)
assert.equal(parseWeights('5-50/5, 20, 52.5').join(','),'5,10,15,20,25,30,35,40,45,50,52.5')
assert.throws(()=>parseWeights('5-50/0'))
d.unit='kg';assert.equal(capWeight(lift('Kettlebell swing'),18),15.88)
d.custom.push({name:'My bell',requiresGear:['kb'],m:0,other:[],e:'Kettlebell'})
d=testState(JSON.parse(JSON.stringify(d)))
assert.equal(d.profiles[0].loads.kb[1],50)
`))
test('Location editor, repeat workout and templates honor selected equipment',()=>run(`
newProfile()
$('gear_kb').checked=true;$('profileName').value='Garage';$('load_kb').value='16,20,24';$('inventoryUnit').value='1'
countGear();saveInventory()
assert.equal(d.gear,5);assert.equal(d.profiles[0].unit,'kg')
assert.equal(gearLabel(),'Garage')
let x=exercise(db().find(x=>x.name==='Kettlebell row')),y=exercise(db()[0])
x.sets[0].w=60
let t={title:'Test',items:[x,y]}
d.templates=[t];d.rotation=['Test'];d.split=3;d.mode=7
assert.equal(generate().length,1);assert.equal(generate()[0].sets[0].w,52.91)
repeat(t);assert.equal(d.active.items.length,1);assert.equal(d.active.items[0].sets[0].w,52.91)
assert.equal(t.items[0].sets[0].w,60)
`))
test('One gym round trips without training data and supports renamed updates',()=>run(`
d.profiles=[{name:'Gym 1 · 家',itemsGear:['kb','db','bench','Rower 2'],unit:'kg',loads:{kb:[16,20,24],db:parseWeights('5-50/5')},privateNote:'SECRET'}]
d.gear=5;d.records={'Bench press':255};d.checks=[{ache:'SECRET'}]
let g=snapshotGym(),url=gymUrl(g)
assert(!JSON.stringify(g).includes('SECRET'))
assert.equal(JSON.stringify(g),JSON.stringify(readGymUrl(url)))
assert(gymQR(url).includes('<svg'))
openGymShare();assert(modal.innerHTML.includes('Download gym file'))
d=structuredClone(defaults);upgrade();d.rest=330;d.targets[0]=19;d.records={'Bench press':175}
d.profiles=[{name:'Other',itemsGear:['bb'],unit:'lb',loads:{}}]
start([exercise(db()[0])],'Existing session')
const before=JSON.stringify({...d,profiles:[],gear:0})
receiveGymLink(url)
assert.equal(d.profiles.length,1)
$('gymImportName').value=g.name;$('gymActivate').checked=true;importGym(false)
assert.equal(d.gear,6);assert.equal(d.profiles.length,2)
assert.equal(locationProfile().unit,'kg');assert.equal(d.unit,'lb')
assert.equal(locationProfile().loads.kb.join(','),'16,20,24')
assert.equal(JSON.stringify({...d,profiles:[],gear:0}),before)
let revised=validGym({...g,name:'Garage',items:['kb'],weights:{kb:[24]}})
reviewGym(revised);assert.equal(pendingGym.match,1)
$('gymImportName').value='Garage';importGym(true)
assert.equal(d.profiles.length,2);assert.equal(gearLabel(),'Garage')
assert.equal(equipped().join(','),'kb')
assert.equal(JSON.stringify({...d,profiles:[],gear:0}),before)
testState(JSON.parse(JSON.stringify(d)))
`))
test('Gym input validation, preset sharing and same-name conflict',()=>run(`
for(let gear of [-1,0,1,2,3,4]){
 d.gear=gear
 let g=snapshotGym();assert.equal(readGymUrl(gymUrl(g)).items.join(','),equipped().join(','))
}
let g=snapshotGym()
assert.throws(()=>readGymUrl('https://example.com/#gym=bad'))
assert.throws(()=>validGym({version:2,forge:d}))
assert.throws(()=>validGym({...g,weights:{kb:[-5]}}))
assert.throws(()=>validGym({...g,items:['__proto__']}))
d.profiles=[{name:g.name,itemsGear:['kb'],unit:'lb',loads:{}}]
reviewGym(g);$('gymImportName').value=g.name;importGym(false)
assert.equal(d.profiles.length,1)
$('gymImportName').value='Extra bands';$('gymActivate').checked=false;importGym(false)
assert.equal(d.profiles.length,2);assert.equal(d.gear,4)
`))
test('PT scheduling, dosage, timer, privacy and backups',()=>run(`
assert.equal(ptRows().length,0)
ptNew(0,1)
let plantar=ptDraft
d.ptPlans.push(plantar)
assert.equal(ptRows().length,4)
assert.match(ptBlock(),/5 toes in [+] 5 toes out/)
assert.ok(ptMinutes()>0)
assert.ok(generate(true,180).every(x=>x.m!==8))
ptOpen(0,3)
$('heelBefore').value=1;$('heelPain').value=1;$('heelReps').value=5;$('heelOut').value=5;$('heelRir').value=3;$('heelAdded').value=0;$('heelClean').checked=true
heelSet();$('heelAfter').value=1;ptComplete()
assert.equal(ptRows()[3].state,'Done')
assert.equal(ptRows(localDate(Date.now()+nday))[3].state,'Rest day')
assert.equal(ptRows(localDate(Date.now()+2*nday))[3].state,'Due')
ptOpen(0,0);modal.open=true;ptHold();ptClock.until=Date.now()-100;ptTick()
assert.equal(ptClock.held,1)
ptComplete()
assert.equal(ptRows()[0].state,'Later today')
assert.equal(sum(totals()),0)
assert.ok(!programKeys.some(k=>k.startsWith('pt')))
assert.equal(testState(JSON.parse(JSON.stringify(d))).ptLog.length,2)
ptToggle(0);assert.equal(ptRows().length,0)
for(let i=1;i<=4;i++){ptNew(i);assert.ok(ptDraft.moves.length)}
`))
test('Opt-in starting weights, equipment, prior data, units and privacy',()=>run(`
let bench=catalog[0],kb=db().find(x=>x.name==='Kettlebell floor press')
assert.equal(exercise(bench).sets[0].w,0)
d.body=[{time:Date.now(),w:200}]
starterForm();$('startMass').value=200;$('startLevel').value=1;trialPreview();saveStarter()
let item=exercise(bench)
assert.equal(item.sets[0].w,50)
assert.match(preview([item]),/Trial · 50 lb/)
assert.equal(exercise(kb).sets[0].w,15)
assert.equal(exercise(catalog.find(x=>x.name==='Push-up')).sets[0].w,0)
assert.ok(!programKeys.includes('starter'))
assert.ok(!JSON.stringify(snapshotGym()).includes('starter'))
assert.equal(testState(JSON.parse(JSON.stringify(d))).starter.weight,200)
d.records[bench.name]=200;assert.equal(exercise(bench).sets[0].w,160)
delete d.records[bench.name];item.sets[0].done=true;item.sets[0].w=65;d.history=[{items:[item]}]
assert.equal(exercise(bench).sets[0].w,65)
d.history=[];units();assert.equal(d.starter.weight,90.72)
d.gear=5;d.profiles=[{itemsGear:['kb'],unit:'lb',loads:{kb:[10,25]}}]
assert.equal(exercise(kb).sets[0].w,4.54)
d.profiles[0].loads.kb=[25];assert.ok(exercise(kb).sets[0].chooseLoad)
`))
test('Preview lists equipment limits and applies only untouched work',()=>run(`
d.gear=5;d.profiles=[{name:'Bell',itemsGear:['kb'],unit:'lb',loads:{kb:[35,50]}}]
$('startMass').value=200;$('startLevel').value=1;trialPreview()
assert.match($('trialSample').innerHTML,/Lightest listed weight .35 lb/)
assert.match($('trialSample').innerHTML,/No new weights to apply/)
d.gear=0
start([exercise(catalog[0],4),exercise(catalog[1],2)])
let [x,y]=d.active.items
setval(0,0,'w',{value:'90'});setval(0,1,'w',{value:'0'})
x.sets[2].warm=true;y.sets[0].done=true
trialPreview()
assert.match($('trialSample').innerHTML,/1 set can be updated/)
saveStarter()
assert.equal(x.sets[3].w,0)
saveStarter(true)
assert.equal(x.sets[3].w,50)
assert.equal(x.sets[0].w,90);assert.equal(x.sets[1].w,0)
assert.equal(x.sets[2].w,0);assert.equal(y.sets[1].w,0)
assert.equal(starterReview(d.starter).changes.length,0)
`))
test('Circuits overlap independent rests and never shorten shared recovery',()=>run(`
let lift=name=>exercise(db().find(x=>x.name===name),2)
d.load=85;d.rest=180;d.fraction=false
let chest=lift('Bench press'),row=lift('Bent-over row'),press=lift('Overhead press')
assert.equal(schedule([chest]).seconds,270)
assert.equal(schedule([chest,press]).seconds,720)
assert.equal(schedule([chest,row]).seconds,335)
assert.ok(schedule([chest,row]).saved>0)
chest.sets[0].w=100;row.sets[0].w=80;start([chest,row,press]);logSet(0,0)
assert.equal($('exercise0').className,'cooling')
assert.equal($('exercise1').className,'available')
assert.equal($('exercise2').className,'cooling')
logSet(1,0);addRest(0)
let h=d.active,t=timers(h)
assert.equal(t.events.length,2);assert.equal(chest.sets[0].restSeconds,195)
assert.equal(row.sets[0].restSeconds,180)
let later=row.sets[0].id+180001
updateRecovery(h,later)
assert.equal($('exercise1').className,'available')
assert.equal($('exercise2').className,'cooling')
assert.equal(timers(JSON.parse(JSON.stringify(h)),later).locks[0],chest.sets[0].restUntil)
logSet(0,0);assert.equal(timers(h).locks[0],0);assert.ok(timers(h).locks[1]>0)
testState(JSON.parse(JSON.stringify(d)))
`))
test('Zero-load push-ups use historical mass while filtered work still colors chest',()=>run(`
let x=exercise(db().find(x=>x.name==='Push-up'),3)
d.min=65;d.rir=3;d.body=[{time:Date.now()+10000,w:250},{time:Date.now()-10000,w:200}]
start([x])
x.sets.forEach((s,i)=>{s.r=10;s.w=0;logSet(0,i)})
assert.equal(totalWeight(d.active),4200)
assert.equal(totals(week(),true)[0],0);assert.equal(totals()[0],3)
assert.match(muscleMap(),/Chest <b>3\\/6/)
$('lengthField').value=10;commit()
assert.match(muscleMap(),/Chest <b>3\\/6/)
assert.equal(maxFor(x),0);assert.equal(totalWeight(d.history[0]),4200)
x.sets[0].help=20
assert.equal(totalWeight(d.history[0]),4000)
d.body=[];assert.equal(totalWeight(d.history[0]),0)
`))
test('Day strip, forecasts, cardio reservations, overrides and local calendar dates',()=>run(`
let k=today(),tomorrow=shiftDate(k,1)
assert.equal(shiftDate('2027-03-14',1),'2027-03-15')
assert.equal(shiftDate('2026-12-31',1),'2027-01-01')
d.weekdays=[0,1,2,3,4,5,6];d.split=1
d.cardioWeek={[dateAt(k).getDay()]:1}
let before=JSON.stringify(d)
assert.equal(cardioBudget(),40)
assert.ok(minutes(generate())<=20)
assert.match(dateStrip(),/Norwegian/)
let f=forecast(tomorrow)
assert.equal(f.title,'Lower')
assert.equal(JSON.stringify(d),before)
openDay(tomorrow);assert.match(modal.innerHTML,/Projected/)
$('dayLifting').checked=false;$('dayProgram').value=3;setDatePlan(tomorrow)
assert.equal(onDate(tomorrow).program,3);assert.equal(onDate(tomorrow).lift,false)
assert.equal(onDate(shiftDate(tomorrow,7)).lift,true)
testState(JSON.parse(JSON.stringify(d)))
setDatePlan(tomorrow,true);assert.equal(onDate(tomorrow).lift,true)
`))
test('4x4 phases, pause, audio cues, restore and cardio-only logs',()=>run(`
let beeps=0
audioBus={currentTime:0,createOscillator(){return {frequency:{},connect(){},start(){beeps++},stop(){}}},createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}}
$('programNow').value=0;$('modeNow').value=0
launchCardio();let t=d.interval
assert.equal(beeps,2)
for(let [sec,label] of [[0,'Warm up'],[600,'Hard 1'],[840,'Active recovery 1'],[1020,'Hard 2'],[1440,'Hard 3'],[1860,'Hard 4'],[2100,'Cool down'],[2400,'Complete']])assert.ok(timerState(t,t.start+sec*1000).label.startsWith(label))
t.start-=600000;paintTimer();paintTimer();assert.equal(beeps,4)
holdTimer();assert.equal(timerState(t,t.start+999000).phase,1);holdTimer()
t.start-=1801000;paintTimer()
assert.equal(timerState(t).phase,'end')
testState(JSON.parse(JSON.stringify(d)));recordCardio()
assert.equal(d.history[0].minutes,40);assert.equal(d.cycle,0);assert.equal(sessions(),0)
openDay(today());assert.match(modal.innerHTML,/Cycling/)
d.mute=true;let was=beeps;chirp();assert.equal(beeps,was)
for(let i=2;i<=4;i++)assert.equal(cardioLength(i),[0,0,20,30,45][i])
start([]);launchCardio();d.interval.start-=2401000;recordCardio()
assert.equal(d.active.cardio[0].min,40);assert.equal(d.history.length,1)
`))
test('Heel progression checks comparable work, delayed pain, variations, load and units',()=>run(`
let p=ptPreset(0),m=p.moves[3];p.angle=1;p.side=1;d.ptPlans.push(p)
function log(days){
 let target=heelTarget(p,m)
 return {moveId:m.id,target,day:shiftDate(today(),-days),before:1,after:1,morning:1,stop:false,sets:Array.from({length:m.sets},()=>({r:Math.ceil(m.reps/2),out:Math.floor(m.reps/2),side:0,pain:1,rir:3,clean:true,grams:target.grams}))}
}
d.ptLog=[log(2),log(4)]
let advice=()=>heelAdvice(p,m)
assert.equal(advice().next.reps,12)
let l=d.ptLog[0];delete l.morning;assert.ok(!advice().next)
$('heelMorning').value='4';saveMorning(0);assert.equal(advice().next.reps,8)
l.morning=1;l.sets[0].out=4;assert.ok(!advice().next)
l.sets[0].out=5;l.sets[0].rir=1;assert.ok(!advice().next)
l.sets[0].rir=2;l.stop=true;assert.ok(!advice().next)
l.stop=false;heelApply(0,3);assert.equal(m.reps,12);assert.ok(!advice().next)
m.reps=16;m.sets=2;d.ptLog=[log(2),log(4)]
assert.ok(!advice().next);m.advance=true;assert.equal(advice().next.stage,1)
m.advance=false;m.step=1000;assert.equal(advice().next.grams,1000)
heelApply(0,3);units();assert.equal(fromGrams(m.grams),1)
assert.equal(sum(totals()),0);assert.equal(testState(JSON.parse(JSON.stringify(d))).ptLog.length,2)
`))
test('Saved rehab sets survive reload, expire safely and never count toward lifting',()=>run(`
let p=ptPreset(0),m=p.moves[3];m.sets=2;d.ptPlans=[p]
ptOpen(0,3)
for(let [id,v] of Object.entries({heelBefore:1,heelRir:3,heelPain:1,heelReps:10,heelAdded:0}))$(id).value=v
$('heelClean').checked=true;heelSet()
assert.ok(m.work.until>Date.now())
assert.equal(testState(JSON.parse(JSON.stringify(d))).ptPlans[0].moves[3].work.sets.length,1)
m.work.day=shiftDate(today(),-1);closeOldHeelDrafts()
assert.ok(!m.work);assert.ok(d.ptLog[0].stop);assert.equal(ptRows()[3].state,'Rest day')
assert.ok(!heelAdvice(p,m).next);assert.equal(d.history.length,0)
`))
test('Sound cues have distinct envelopes and respect mute',()=>run(`
let notes=[]
audioBus={currentTime:0,createOscillator(){let o={frequency:{},connect(){},start(t){this.begin=t},stop(t){this.end=t}};notes.push(o);return o},createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(v){notes.at(-1).peak=v},exponentialRampToValueAtTime(){}},connect(){}}}}
chirp();assert.equal(notes.length,2);assert.ok(notes[0].end<notes[1].begin)
chirp(true);assert.equal(notes.length,3);assert.equal(notes[2].end,.8)
assert.ok(notes[2].peak>notes[1].peak);assert.ok(notes[2].frequency.value<notes[0].frequency.value)
d.mute=true;chirp();chirp(true);assert.equal(notes.length,3)
`))
test('v14 check-in, explicit loads, equipment counts and scheduling',()=>run(`
d.fraction=false
let x=exercise(db().find(x=>x.name==='Bench press'),2)
d.checks=[{day:today(),avoid:[7],ratings:[]}]
assert(!eligible(x));assert(generate().every(y=>!involved(y).includes(7)))
start([x]);setval(0,0,'w',{value:'100'});logSet(0,0);assert(!x.sets[0].done)
d.checks=[];logSet(0,1);assert(!x.sets[1].done)
setval(0,1,'w',{value:'0'});logSet(0,1);assert(x.sets[1].done)
assert.equal(effectiveWeight(d.active,x,{w:20,pieces:2,help:5}),35)
d.active=null;d.buffer=5;d.dayBudget={day:today(),minutes:25};d.stations=0
assert(sessionMinutes(generate())<=25);assert.equal(schedule(generate()).saved,0)
d.weekdays=[3];syncDays();assert.equal(d.days,1)
assert.equal(testState(JSON.parse(JSON.stringify(d))).buffer,5)
`))
test('v14 setup, help, calculators, backup and bounded browsing',()=>run(`
setupForge();helpCenter();toolsIndex()
for(let i=0;i<8;i++)openTool(i)
toolKind=0;$('v1').value='150';$('v2').value='3.5';$('v3').value='80';calculate()
assert.match($('resultCalc').textContent,/whole/)
toolKind=1;$('v2').value='160';calculate();assert.match($('resultCalc').textContent,/lighter/)
$('stock').value='45x2,5x1';$('target').value='135';$('bar').value='45';inventory()
assert.match($('platesOut').textContent,/0 lb short/);assert.equal(testState(JSON.parse(JSON.stringify(d))).plates.lb,'45x2,5x1')
assert.equal(listLib('').split('libEntry').length-1,12)
`))
test('Weekly credit is identical in Train, Today, map, details and remaining work across undo and save',()=>run(`
let x=exercise(db().find(x=>x.name==='Push-up'),5)
d.min=65;d.rir=3;start([x])
x.sets[3].warm=true
for(let i=0;i<4;i++)logSet(0,i)
function check(n){
 let a=totals()
 assert.equal(a[0],n);assert.equal(a[7],n/2)
 assert.ok(volume(a).includes(n+' / 6 sets'))
 mapMode=0;assert.ok(muscleMap().includes('Chest <b>'+n+'/6'))
 mapMode=3;assert.ok(muscleMap().includes('Chest <b>'+(6-n)+'</b>'))
 mapBreakdown();assert.ok(modal.innerHTML.includes('Chest · '+n+' · '+(6-n)+' left'))
 if(d.active)assert.ok(train().includes('Chest this week · '+n+' / 6 · '+(6-n)+' left'))
}
check(3);logSet(0,2);check(2);logSet(0,2);check(3)
d.filterTargets=true;check(0);assert.match(modal.innerHTML,/unknown % of max/)
d.min=0;check(0);assert.match(modal.innerHTML,/missing RIR/)
x.sets[0].rir=2;check(1)
d.filterTargets=false;check(3)
d.targets[0]=3;assert(!generate(true).some(y=>y.m===0));d.targets[0]=6
$('lengthField').value=12;commit();check(3)
assert.equal(sessions(),1)
d.fraction=false;assert.equal(totals()[7],0)
d.history[0].time=startWeek()-1;check(0);assert.equal(sessions(),0)
`))
test('Weekly views handle duplicated training days, fractional credits, future and prior weeks',()=>run(`
let x=exercise(catalog[0],1);x.sets[0].done=true;x.sets[0].r=10
d.rules[x.name]={weights:{7:.3}}
let make=time=>({time,items:[x],minutes:20,cardio:[]})
d.history=[make(Date.now()+nday),make(startWeek()),make(startWeek()),make(startWeek()-1)]
d.active=make(startWeek()-1)
assert.equal(sessions(),1);assert.equal(totals()[0],2);assert.equal(totals()[7],.6)
mapMode=1;assert.ok(muscleMap().includes('Chest <b>1d'))
mapMode=3;assert.ok(muscleMap().includes('Triceps <b>5.4</b>'))
d.active=make(Date.now());assert.equal(totals()[0],3)
d.active.items=[{...x,sets:[{...x.sets[0],r:0}]}];assert.equal(totals()[0],2)
`))
test('Variety produces repeatable previews, preserves anchors, equipment, PT, budgets and custom rotations',()=>run(`
d.gear=-1;d.limit=30
assert.equal(varietyLevel(),2)
const lineup=()=>generate().map(x=>x.name).join('|')
let pin=db().findIndex(x=>x.name==='Kettlebell floor press')
togglePin(pin)
let original=lineup();shuffleToday()
assert.notEqual(original,lineup());assert.equal(lineup(),lineup())
assert.equal(generate()[0].name,db()[pin].name)
let saved=JSON.stringify(d)
assert.equal(testState(JSON.parse(saved)).mix.n,d.mix.n)
d.ptPlans.push(ptPreset(0))
for(let level=0;level<=4;level++){
 setVariety(level)
 for(let i=0;i<3;i++){
 shuffleToday()
 let items=generate()
 assert.equal(items[0].name,db()[pin].name)
 assert(items.every(x=>x.e==='Kettlebell'&&x.m!==8))
 assert(sessionMinutes(items)<=30)
 }
}
d.checks=[{day:today(),avoid:[7],ratings:[]}]
assert(generate().every(x=>!involved(x).includes(7)))
d.checks=[];d.split=3;d.rotation=['My plan'];d.templates=[{title:'My plan',items:[exercise(db().find(x=>x.name==='Kettlebell row'))]}]
assert.equal(lineup(),'Kettlebell row');shuffleToday();assert.equal(lineup(),'Kettlebell row')
`))
test('Balanced refreshes main and assistance work, keeps progression separate and tracks patterns',()=>run(`
const init=structuredClone(d)
function simulate(level){
 d=structuredClone(init);d.variety=level
 let sessions=[],now;Date.now=()=>now
 for(let w=0;w<4;w++)for(let j of [0,2,4]){
 now=+new Date(2026,10,2+w*7+j,12);d.varietyStart??=startWeek()
 let items=generate();assert(sessionMinutes(items)<=60)
 sessions.push(items.map(x=>x.name))
 for(let x of items)for(let s of x.sets){s.rir=2;s.done=true;s.w=weightKey(x)?30:0}
 d.history.unshift({time:now,items,minutes:60,cardio:[]});d.cycle++
 }
 return sessions
}
let unique=a=>new Set(a.flat()).size,base=simulate(0),balanced=simulate(2)
assert(unique(balanced)>unique(base))
let repeated=balanced.slice(1).flatMap((a,i)=>a.map(n=>balanced[i].includes(n)))
assert(Math.abs(repeated.filter(Boolean).length/repeated.length-.6)<.12)
assert.match(varietyTracker(),/12 lifting days/)
assert(patternNames.every((name,i)=>d.history.some(h=>h.items.some(x=>patternOf(x)===i))))
assert(unique(simulate(4))>unique(balanced))
d.records['Bench press']=200;d.records['Incline bench press']=100
assert.equal(exercise(catalog[0]).sets[0].w,160);assert.equal(exercise(catalog[1]).sets[0].w,80)
`))
test('Block refresh and forecasts respect logged history and leave previews unchanged',()=>run(`
let prior=exercise(catalog[0]);prior.sets[0].done=true
d.history=[{time:startWeek()-nday,items:[prior],minutes:15,cardio:[]}]
d.variety=1;d.varietyWeeks=4;d.varietyStart=startWeek()-28*nday
assert.notEqual(generate()[0].name,'Bench press')
let before=JSON.stringify(d)
forecast(shiftDate(today(),6));assert.equal(JSON.stringify(d),before);assert.equal(projectedLifts.length,0)
d.variety=0;assert.equal(generate()[0].name,'Bench press')
`))
test('Onboarding previews are reversible, use equipment, preserve privacy and honor the week',()=>run(`
const saved=JSON.stringify(d)
setupForge(true)
for(let n=1;n<=7;n++){
 intro.days=setupDays.slice(0,n)
 assert.equal(setupSplit(),n>=5?2:n===4?1:0)
}
intro.goal=1;intro.gear=-1;intro.minutes=30;intro.variety=3;intro.page=3;intro.trial=true;intro.mass=0
assert.ok(setupProblem());intro.mass=165;assert(!setupProblem())
intro.trial=false;intro.page=4;intro.days=[dateAt(today()).getDay()]
let html=introReview()
assert.match(html,/Kettlebell only/);assert.match(html,/Hypertrophy/);assert.equal(JSON.stringify(d),saved)
assert(intro.canStart)
finishSetup(true)
assert(d.active.items.length&&d.active.items.every(x=>x.e==='Kettlebell'))
assert(d.active.planned<=30);assert.equal(d.variety,3);assert.equal(d.starter,undefined)
assert.equal(d.goal,1);assert.equal(d.days,1)
let active=JSON.stringify(d)
setupForge();intro.goal=2;intro.gear=0;exitIntro()
assert.equal(JSON.stringify(d),active)
`))
test('Onboarding retains nested gym changes only on confirmation and keeps returning schedules',()=>run(`
d.flex=true;d.days=4;d.split=1;d.targets[0]=16
setupForge();intro.page=1
stageGym({name:'Custom A',itemsGear:['kb'],unit:'lb'},0)
assert.equal(d.profiles.length,0);assert.equal(intro.gear,5)
intro.page=4;assert.match(introReview(),/Custom A/)
finishSetup();assert.equal(d.gear,5);assert.equal(d.profiles.length,1);assert.equal(d.days,4)
assert.equal(d.targets[0],16);assert.equal(d.split,1);assert.equal(d.flex,true)
assert.equal(testState(JSON.parse(JSON.stringify(d))).gear,5)
`))
test('Anatomy profiles cover built-ins, never stack heads or infer unknown lifts',()=>run(`
assert.equal(Object.keys(atlas).length,60)
for(let x of catalog){
 let p=anatomyKey(x)
 assert(p,x.name)
 assert(Object.values(p.doses).includes(1),x.name)
 assert(Object.values(p.doses).every(n=>[1,.5,.25].includes(n)))
 assert.equal(new Set(creditList(x).map(([m])=>m)).size,creditList(x).length)
 doseCard(x)
}
let doses=name=>anatomyKey({name}).doses
assert(!doses('Back squat').rf&&!doses('Leg press').rf)
assert.equal(doses('Leg extension').rf,1)
assert(!doses('Romanian deadlift').bs)
assert.equal(doses('Leg curl').bs,1)
assert.equal(doses('Seated calf raise').so,1)
assert.equal(doses('Standing calf raise').mg,1)
assert.equal(creditList(catalog.find(x=>x.name==='Wall tibialis raise')).length,0)
assert.equal(detailsFor({name:'Custom squat'}).length,0)
`))
test('Minor credit reconciles active, archived, direct-only and manual group overrides',()=>run(`
let x=exercise(catalog.find(x=>x.name==='Cable fly'),4)
x.sets=Array.from({length:4},()=>({done:true,r:12,w:20}))
x.sets.push({done:true,r:10,warm:true},{done:false,r:10})
d.active={time:Date.now(),items:[x]}
assert.equal(atlasLog().rows.da.quarter,1)
assert.equal(atlasLog().rows.da.direct,0)
assert.equal(totals()[5],1)
assert.equal(totals()[0],4)
d.history=[d.active];d.active=null
assert.equal(atlasLog().rows.da.total,1)
d.rules[x.name]={weights:{5:.3}}
assert.equal(totals()[5],1.2)
assert.equal(atlasLog().rows.da.total,1)
d.fraction=false;assert.equal(atlasLog().rows.da.total,0);assert.equal(totals()[5],0)
d.history[0].time=Date.now()-16*86400000
assert.equal(atlasLog(14).lifts,0);assert.equal(atlasLog(28).lifts,4)
`))
test('Coverage workout targets gaps within budget and respects anchors, exclusions and gear',()=>run(`
d.history=[{time:Date.now(),cardio:[],items:['Leg press','Romanian deadlift'].map(name=>({...catalog.find(x=>x.name===name),sets:[{done:true,w:30,r:12}]}))}]
d.gapDate=today()
let items=buildPlan(false,120)
assert(items.some(x=>anatomyKey(x).doses.bs===1))
assert(items.some(x=>anatomyKey(x).doses.rf===1))
assert(minutes(buildPlan(false,30))<=30)
d.rules['Leg press']={pinned:true}
assert(!buildPlan(false,120).some(x=>x.name==='Leg press'))
assert.equal(buildPlan(false,120,totals(),null).find(x=>x.m===2).name,'Leg press')
d.rules['Leg extension']={pinned:true}
assert.equal(buildPlan(false,120).find(x=>x.m===2).name,'Leg extension')
d.excluded=['Leg press','Leg extension']
assert(buildPlan(false,120).every(x=>!d.excluded.includes(x.name)))
d.gear=-1;assert(buildPlan(false,120).every(x=>fits(x,['kb'])))
`))
test('Muscle heat uses precise credit, day counts, recency and a complete deep layer',()=>run(`
const logged=(name,n)=>({...catalog.find(x=>x.name===name),sets:Array.from({length:n},()=>({done:true,r:10,w:0}))})
d.active={time:Date.now(),items:[logged('Push-up',3),logged('Seated calf raise',1)]}
d.history=[{time:Date.now(),items:[logged('Cable fly',1)]},{time:Date.now()-30*86400000,items:[logged('Leg curl',3)]}]
let a=heatData(0)
assert.equal(a.ps.n,4);assert.equal(a.pc.n,2);assert.equal(a.da.n,1.75)
assert.equal(a.so.n,1);assert.equal(a.mg.n,.25)
assert.notEqual(a.mg.color,a.so.color);assert.equal(a.bs.n,0)
assert.equal(heatData(1).ps.n,1);assert.equal(heatData(2).bs.n,720)
assert.equal(heatData(2).ti.n,null)
let html=muscleMap()
for(let k of Object.keys(atlas))assert(html.includes('data-muscle="'+k+'"'))
for(let k of Object.keys({...frontZones,...backZones}))assert(html.includes('data-zone="'+k+'"'))
d.fraction=false;assert.equal(heatData(0).mg.n,0)
mapMode=3;assert(!muscleMap().includes('data-zone='))
`))
test('Home drill-down finds bodyweight options independently of the equipment shortlist',()=>run(`
d.gear=5;d.profiles=[{name:'Home',itemsGear:['kb'],loads:{},unit:'lb'}]
for(let k of Object.keys(atlas))assert(catalog.some(x=>noKit(x)&&manualEligible(x)&&anatomyKey(x).doses[k]),k)
for(let x of catalog)assert(instructions(x).length>20&&!instructions(x).startsWith('Custom exercise'),x.name)
assert(listLib('pushups',true).includes('Details for Push-up'))
inspectMuscle('ps');assert(modal.innerHTML.includes('<b>Push-up</b>'))
inspectMuscle('pc');assert(modal.innerHTML.includes('<b>Push-up</b>'))
assert(!manualEligible(db().find(isHang)))
d.excluded=['Push-up'];inspectMuscle('ps');assert(!modal.innerHTML.includes('<b>Push-up</b>'))
`))
test('Split a leg curl, log sides independently and preserve the logged pair when combining',()=>run(`
let x=exercise(db().find(y=>y.name==='Leg curl'),3)
for(let s of x.sets){s.w=20;s.r=10}
start([x]);splitWork(0)
assert.equal(x.sets.map(s=>s.side).join(''),'121212')
x.sets[0].w=18;assert.equal(x.sets[1].w,10)
logSet(0,0);assert(x.sets[0].done);splitWork(0)
assert.equal(x.sets.map(s=>s.side).join(''),'1200')
assert(x.sets[0].done&&!x.sets[1].done)
logSet(0,1);assert.equal(totalWeight(d.active),280)
assert.equal(totals()[3],1)
testState(structuredClone(d))
`))
test('Dead hangs use 100 percent at time of logging with added load and timed work only',()=>run(`
let x=exercise(db().find(isHang),1)
d.body=[{time:Date.now()-10000,w:200},{time:Date.now()+10000,w:300}]
start([x]);let s=x.sets[0];s.seconds=25
assert.equal(effectiveWeight(d.active,x,s),200);s.w=15
assert.equal(schedule([x]).seconds,30)
runHold(0,0);s.hangStart=Date.now()-26000;holdTick();assert(!s.hangStart)
logSet(0,0);assert.equal(effectiveWeight(d.active,x,s),215)
assert.equal(totalWeight(d.active),0);assert.equal(totalReps(d.active),0)
assert.equal(atlasLog().rows.fg.direct,1);assert.equal(maxFor(x),0)
assert.equal(freshWork(s).seconds,25)
testState(structuredClone(d))
`))
test('Grip and carpal tunnel PT are separate and timed hangs log actual seconds and load',()=>run(`
d.ptPlans=[ptPreset(5),ptPreset(6)];d.body=[{time:Date.now()-5000,w:200}]
assert(!d.ptPlans[1].moves.some(m=>m.hang))
ptOpen(0,0);$('heldActual').value=14;$('hangExtra').value=12;ptComplete()
assert.equal(d.ptLog[0].seconds,14);assert.equal(d.ptLog[0].grams,toGrams(12))
assert.equal(d.ptLog[0].bodyGrams,toGrams(200))
assert.equal(ptRows()[0].state,'Done')
testState(structuredClone(d))
`))
test('Paired rows reconcile week, muscle detail, filters, undo, old manual sides and matching IDs',()=>run(`
let x=exercise(catalog.find(x=>x.name==='Dumbbell curl'),2)
assert.equal(x.sets.length,4)
for(let s of x.sets){s.w=15;s.r=10;s.rir=1}
start([x]);logSet(0,0);logSet(0,3)
assert.equal(totals()[6],0);assert.equal(atlasLog().rows.bi.total,0)
assert.equal(workTotal(d.active),0);assert.equal(totalWeight(d.active),300)
logSet(0,1);assert.equal(totals()[6],1);assert.equal(atlasLog().rows.bi.total,1)
assert.equal(stats([{...d.active,minutes:10}])[1],1)
logSet(0,2);assert.equal(totals()[6],2)
d.filterTargets=true;d.rir=2;d.min=0;x.sets[1].rir=4
assert.equal(totals()[6],1);assert.equal(countedWork(x),1)
logSet(0,2);assert.equal(totals()[6],0)
d.filterTargets=false;for(let s of x.sets)delete s.pair
assert.equal(totals()[6],1);assert.equal(workTotal(d.active),1)
$('lengthField').value=10;commit();assert.equal(totals()[6],1)
testState(JSON.parse(JSON.stringify(d)))
`))
test('Two-side equivalent doubles shared resistance but leaves per-hand weight and tonnage intact',()=>run(`
let find=name=>db().find(x=>x.name===name)
let h={time:Date.now()};d.body=[{w:200,time:h.time-10}]
for(let [name,w,eq] of [['Pull-up',0,400],['Air squat',0,340],['Standing calf raise',0,340],['Leg extension',50,100],['Dumbbell curl',25,25]]){
 let x=find(name),s={w,side:1,pieces:1,done:true,r:4}
 assert.equal(compareLoad(h,x,s),eq,name)
 assert.equal(itemWeight(h,{...x,sets:[s]}),4*effectiveWeight(h,x,s))
}
assert(sidesDefault(find('Hip abduction'))&&sidesDefault(find('Cable hip adduction')))
assert(!sidesDefault(find('Bench press'))&&!sidesDefault(find('Goblet squat')))
let x=find('Leg extension');d.records[x.name]=200;let row=exercise(x,2);start([row]);splitWork(0)
assert.equal(row.sets[0].w,80);assert(heavy(row,row.sets[0]));splitWork(0);assert.equal(row.sets[0].w,160)
`))
test('Local set goal changes update a pair without changing others, explicit loads or history',()=>run(`
let x=catalog.find(t=>t.name==='Dumbbell curl')
d.records[x.name]=100;let y=exercise(x,2);start([y]);switchAim(0,0,2)
assert.equal(y.sets[0].w,50);assert.equal(y.sets[1].intent,2);assert.equal(y.sets[1].r,3)
assert.equal(y.sets[2].intent,0);assert.equal(y.sets[2].w,80)
setval(0,2,'w',{value:'60'});switchAim(0,3,1)
assert.equal(y.sets[2].w,60);assert.equal(y.sets[3].w,70);assert.equal(y.sets[3].r,10)
logSet(0,0);switchAim(0,1,0);assert.equal(y.sets[0].intent,2)
assert.equal(freshWork(y.sets[0]).intent,2)
`))
test('Trial transfer is discounted and superseded by exercise history, with high rep fallback and adaptive dose',()=>run(`
let x=catalog[0],p=exercise(db().find(t=>t.name==='Push-up'),1)
let time=Date.now();d.body=[{time:time-10,w:200}]
Object.assign(p.sets[0],{done:true,r:20})
d.history=[{time,items:[p],minutes:10,cardio:[]}]
let y=exercise(x);assert.equal(y.sets[0].w,70);assert.match(y.reason,/Push-up/)
for(let t of y.sets)Object.assign(t,{w:55,r:17,done:true,rir:2})
d.history.unshift({time,items:[y],minutes:10,cardio:[]})
assert.equal(maxFor(x),0);assert.match(repRecord(x),/17 × 55/)
let z=exercise(x);assert.equal(z.sets[0].w,60);assert.equal(z.sets.length,2);assert.equal(z.sets[0].r,6)
for(let t of y.sets)t.r=4
assert.equal(exercise(x).sets[0].r,5)
y.sets[0].rir=0;assert.equal(exercise(x).sets.length,1)
d.goal=2;let power=exercise(x,12)
assert(sum(power.sets.map(t=>t.r))<=24)
`))
test('Budget trimming never strands an automatically suggested side',()=>run(`
d.rules['Dumbbell curl']={pinned:true};d.gear=2
for(let minutes of [3,7,15,30,45]){
 let a=buildPlan(false,minutes)
 assert(sessionMinutes(a)<=minutes)
 for(let x of a)assert(bundles(x.sets).every(completeBundle))
}
`))
test('Auto carries 12/12/15 into the next session and prioritizes a real available load',()=>run(`
let x=catalog.find(t=>t.name==='Push-up')
d.rules[x.name]={pinned:true};d.gear=1;d.body=[{time:Date.now()-60000,w:200}]
let y=exercise(x,3)
start([y]);[12,12,15].forEach((r,j)=>{y.sets[j].r=r;logSet(0,j)})
$('lengthField').value=10;commit()
let next=()=>generate().find(t=>t.name===x.name)
let a=next()
assert.equal(repPreview(a),'13 / 12 / 15')
assert(preview([a]).includes('Last 12/12/15'))
assert(a.sets.every(s=>s.w===0))
d.gear=5;d.profiles=[{name:'Home',itemsGear:['vest'],unit:'lb',loads:{vest:[5,10,25]}}]
let b=next()
assert.equal(repPreview(b),'3 × 6')
assert(b.sets.every(s=>s.w===10))
assert.equal(effectiveWeight({time:Date.now()},b,b.sets[0]),150)
d.profiles[0].loads.vest=[25]
assert.equal(repPreview(next()),'13 / 12 / 15')
d.profiles[0].loads.vest=[5,10];d.targets[0]=5;assert.equal(plannedCount(next()),2)
d.targets[0]=6;d.history[0].items[0].sets[1].rir=0
assert.equal(repPreview(next()),'12 / 12 / 15')
assert(d.history[0].items[0].sets.every(s=>s.w===0))
`))
test('Every rep exercise checks over-range progress in strength and growth without changing goals or inventing equipment',()=>run(`
for(let g of [0,1])for(let x of catalog){
 d.history=[];d.goal=g
 let k=resistanceKind(x)
 if(k==='hold'){assert(exercise(x).sets[0].hold);continue}
 let y=exercise(x,3),w=['vest','band','reps','assistance'].includes(k)?0:100
 for(let t of y.sets)Object.assign(t,{w,r:15,done:true})
 d.history=[{time:Date.now(),items:[y],minutes:20,cardio:[]}]
 let z=makeExercise(x,2,true),first=z.sets[0]
 assert(z.over,x.name);assert.equal(plannedCount(z),3,x.name)
 assert.equal(first.intent,g)
 if(first.w>w){assert(first.r===goalspec[g][1]);if(w)assert(first.w<=110)}
 else assert.equal(first.r,16,x.name)
 if(['band','reps','assistance'].includes(k))assert.equal(first.w,0)
}
`))
test('Progression respects kg stacks, paired sides, explicit overrides, light weeks and power limits',()=>run(`
let x=catalog.find(t=>t.name==='Leg extension');d.rules[x.name]={sides:true}
let y=exercise(x,3);for(let t of y.sets)Object.assign(t,{r:15,w:50,done:true})
d.history=[{items:[y],time:Date.now(),minutes:20,cardio:[]}]
d.gear=5;d.profiles=[{unit:'kg',name:'Gym',itemsGear:['ext'],loads:{machine:[24,26]}}]
let z=makeExercise(x,2,true)
assert.equal(z.sets.length,6);assert(z.sets.every(t=>t.w===52.91))
d.mode=7;assert(!exercise(x).over)
d.mode=0;d.deload=1;d.block=1;assert(!exercise(x).over)
d.deload=0;d.goal=2;for(let t of y.sets)t.intent=2
d.records[x.name]=140;assert(exercise(x).sets.every(s=>s.w<=50&&s.r<=5))
`))
test('Olympic bar inventory drives automatic hints, plate limits, warm-ups, share and restore',()=>run(`
gearEditor(false,true,'bb')
$('profileName').value='Garage';$('gear_bb').checked=true;$('gear_bench').checked=true;$('gear_rack').checked=true
$('empty_bb').value='45';$('pairs_0').value='2';$('pairs_2').value='1';$('pairs_5').value='1';countGear();saveInventory()
let rig=locationProfile().rig
assert.equal(rig.stock,'45x2,25x1,2.5x1');assert(allowed(catalog[0]))
assert.equal(readGymUrl(gymUrl(snapshotGym())).rig.stock,rig.stock)
assert.equal(testState(JSON.parse(JSON.stringify(d))).profiles[0].rig.bb.w,45)
assert.equal(capWeight(catalog[0],194),190)
assert.equal(capWeight(catalog[0],40),0)
assert.equal(capWeight(catalog[0],999),280)
assert.equal(nextResistance(catalog[0],0,185,'bb',false),190)
assert.equal(plateResult(rig,'bb',225).stack,'2 × 45 lb')
assert.equal(plateResult(rig,'bb',190).stack,'45 + 25 + 2.5 lb')
assert.equal(plateResult(rig,'bb',45).stack,'Empty bar')
let x=exercise(catalog[0],2);start([x])
setval(0,0,'w',{value:'194'});assert.match($('plate_0_0').innerHTML,/Closest below · 190/)
assert.equal(x.sets[0].w,194);usePlateFit(0,0,190);assert.equal(x.sets[0].w,190)
addSet(0,true);assert.match(train(),/Each side/)
`))
test('Bounded plates solve non-greedy, fractional, mixed unit and single-end loading',()=>run(`
let rig=cleanRig({bb:{unit:'kg',w:20},ez:{unit:'lb',w:20},trap:{unit:'lb',w:60},unit:'lb',stock:'45x1,35x2,1.25x1'})
assert.equal(plateResult(rig,'ez',160).stack,'2 × 35 lb')
assert.equal(plateResult(rig,'trap',152.5).stack,'45 + 1.25 lb')
assert.equal(plateResult(rig,'bb',135).total,134.09)
assert.equal(plateResult(rig,'bb',134.09).exact,true)
assert.equal(plateResult(rig,'bb',65,true,'kg').total,61.96)
assert.equal(plateResult(rig,'ez',110,true).stack,'2 × 45 lb')
assert.throws(()=>platePairs('45x-1'));assert.throws(()=>platePairs('2.5x1.5'))
assert.throws(()=>platePairs('0x3'));assert.throws(()=>platePairs('45x10000'))
d.gear=5;d.profiles=[{name:'Test',rig,unit:'lb',itemsGear:['bb','trap','ez'],loads:{}}]
for(let x of catalog.filter(barKey)){
 let t=plateFit(x,219)
 assert(t<=219&&t>0,x.name)
 assert(plateHint(x,{w:t},0,0).includes(required(x).includes('land')?'Free end':'Each side'),x.name)
}
`))
test('Exercise mix gives each distinct lift one vote, splits mixed goals and handles incomplete pairs',()=>run(`
let row=(intent,side=0)=>({w:40,r:5,rir:'',done:true,intent,side})
let lift=(name,...sets)=>({...catalog[0],name,sets})
let h={title:'Mix',items:[lift('Bench',row(0),row(0),row(0)),lift('Bench',row(1)),lift('Row',row(2,1),row(2,2),row(0,1)),lift('Warm',{...row(2),warm:true})],time:Date.now(),minutes:25,planned:30,cardio:[]}
let m=exerciseMix(h)
assert.equal(m.entries.length,2)
assert.equal(m.sets,5)
assert.equal(m.unmatched,1)
assert.equal(m.warm,1)
assert.equal(m.pct.join(','),'38,12,50,0')
assert.equal(totalReps(h),35)
assert.match(sessionRecap(h),/5 min under/)
assert.match(sessionRecap(h),/1 unmatched side/)
h.items=[lift('One',row(0)),lift('Two',row(1)),lift('Three',row(2))]
assert.equal(exerciseMix(h).pct.join(','),'34,33,33,0')
h.items.push(lift('<img>',row(undefined)))
for(d.goal of [0,1,2])assert.equal(exerciseMix(h).pct.join(','),'25,25,25,25')
assert(!sessionRecap(h).includes('<img>'))
d.history=[h];assert.match(progressView(),/25%/)
`))
test('Timed holds, warm-ups and cardio without lifts have clear summaries and no made-up percentages',()=>run(`
let x=hangExercise(db().find(isHang),1);Object.assign(x.sets[0],{done:true,seconds:27})
let h={items:[x],time:Date.now(),minutes:39,cardio:[{name:'Bike',min:35.5}]}
assert.equal(sum(exerciseMix(h).pct),0)
assert.equal(totalReps(h),0)
assert.match(sessionRecap(h),/27 seconds held/)
h.items=[]
assert.match(sessionRecap(h),/Bike .35.5 min/)
assert(!sessionRecap(h).includes('%'))
`))
test('Power suggestions respect peak and total reps after high reps or coarse rounding',()=>run(`
let x=catalog[0];d.goal=2;d.load=70;d.step=5;d.records[x.name]=98
let y=exercise(x,8);assert(y.sets.every(t=>t.w<=68.6))
y.sets.forEach(s=>Object.assign(s,{done:true,w:80,r:8}))
d.history=[{items:[y],time:Date.now(),minutes:30,cardio:[]}]
let z=exercise(x,8)
assert(z.sets.every(t=>t.w<=68.6&&t.w>0))
assert(sum(z.sets.map(t=>t.r))<=24)
d.mode=3;assert(exercise(x,2).sets.every(t=>t.w<=68.6))
`))
test('Legacy pair trimming and import validation preserve the original workout',()=>run(`
let y=exercise(catalog[0],2)
y.sets.forEach((s,i)=>s.side=i+1)
trimLast(y);assert.equal(y.sets.length,0)
start([exercise(catalog[0],2)],'Lift')
safeState(structuredClone(d))
for(let bad of [{w:-5},{r:-1},{side:3},{intent:9}]){
 let copy=structuredClone(d)
 Object.assign(copy.active.items[0].sets[0],bad)
 assert.throws(()=>safeState(copy))
}
`))
test('Coverage stays selected, skips all same-day logs and only fills distinct direct gaps',()=>run(`
const entry=(name,extra={})=>({...catalog.find(x=>x.name===name),sets:[{done:true,w:30,r:10,rir:'',...extra}]})
const session=(...items)=>({time:Date.now(),minutes:20,items,cardio:[],title:'Earlier'})
d.history=[session(entry('Leg press'),entry('Bench press')),session(entry('Leg curl',{side:1}),entry('Push-up',{warm:true}))]
d.rules['Leg press']={pinned:true}
d.filterTargets=true;d.low=12
let c=coverageData()
assert(c.done.has('leg curl')&&c.done.has('leg press')&&c.done.has('bench press'))
assert(!c.done.has('push-up'))
let usual=JSON.stringify(generate())
for(let i=0;i<10;i++)setCoverage(true)
assert.equal(d.gapDate,today())
assert.equal(testState(structuredClone(d)).gapDate,today())
for(let i=0;i<6;i++){
 d.mix={n:i+1,day:today()}
 let seen=new Set(),items=generate()
 assert(items.length&&minutes(items)<=budgetToday())
 for(let x of items){
 assert(!c.done.has(x.name.toLowerCase()))
 assert(openTargets(x,c,seen).length,x.name)
 for(let [k,v] of detailsFor(x))if(v===1)seen.add(k)
 }
}
delete d.mix
for(let i=0;i<10;i++)setCoverage(false)
assert.equal(JSON.stringify(generate()),usual)
assert.equal(d.history.length,2)
`))
test('Coverage has a way back when nothing fits and expires on a new day',()=>run(`
let x=catalog[0];d.history=[{items:[{...x,sets:[{done:true,w:45,r:6,rir:''}]}],time:Date.now(),minutes:10,cardio:[]}]
d.excluded=catalog.filter(y=>y.name!==x.name).map(y=>y.name)
d.gapDate=today()
assert.equal(generate().length,0)
assert.match(home(),/No new muscle targets/)
assert.match(train(),/setCoverage\\(false\\)/)
assert(generate(true).length)
setCoverage(false);assert.equal(generate()[0].name,x.name)
d.gapDate=shiftDate(today(),-1)
assert.equal(gapContext(),null)
assert.equal(generate()[0].name,x.name)
`))
