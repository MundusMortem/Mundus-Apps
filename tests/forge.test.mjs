import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
const src=['forge','training','insights','session','storage'].map(x=>readFileSync(new URL('../apps/forge/'+x+'.js',import.meta.url),'utf8')).join('\n')
const run=body=>{
 const dom={},store={}
 const el=id=>dom[id]??={value:'',innerHTML:'',close(){},showModal(){}}
 runInNewContext(src+'\n'+body,{assert,console,structuredClone,document:{getElementById:el,querySelectorAll:()=>[]},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},navigator:{},scrollTo(){},scrollY:0,setInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true})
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
 assert(a.length&&a.every(x=>available(x)&&x.sets.length<=3));assert(minutes(a)<=d.limit)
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
