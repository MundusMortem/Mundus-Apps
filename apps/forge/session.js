const tags=['Normal','Warm-up','Drop','Partial','Failure','Assisted','Weighted'],sides=['Both','Left','Right']
function setOptions(i,j){
 let x=d.active.items[i],s=x.sets[j]
 popup(x.name+' · Set '+(j+1),pick('setKind','Type',tags,s.warm?1:s.kind||0)+pick('setSide','Side',sides,s.side||0)+fields([['rpe','RPE (optional, 10 − RIR)',s.rir===''?'':10-s.rir],['helpWeight','Assistance ('+d.unit+')',s.help||0],['workSeconds','Active seconds',s.seconds||0]])+btn('Save set details',`updateSet(${i},${j})`,'primary full')+btn('Start timing this set',`timeSet(${i},${j})`,'full'))
}
function timeSet(i,j){
 let s=d.active.items[i].sets[j]
 if(s.done)return alert('Undo the logged set first.')
 s.began=Date.now();closeSave();say('Timing until you log the set')
}
function updateSet(i,j){
 let s=d.active.items[i].sets[j]
 s.side=num('setSide');s.kind=num('setKind');s.warm=s.kind===1
 s.rir=s.kind===4?0:value('rpe')===''?'':10-clamp(num('rpe'),0,10)
 s.help=num('helpWeight');s.seconds=clamp(num('workSeconds'),0,3600)
 closeSave()
}
function sessionBar(h){
 let g=d.history.find(x=>x.time===h.ghost)
 return `<div class="row">${btn('Ghost','pickGhost()')}${btn('Intervals','intervals()')}${btn('Circuits','groups()')}</div>
 ${g?`<article><div class="between"><b>Ghost · ${date(g.time)}</b>${btn('Stop','delete d.active.ghost;closeSave()','link')}</div><small>Today / ${esc(g.title)}</small><p>${totalReps(h)} / ${totalReps(g)} reps · ${Math.round(totalWeight(h))} / ${Math.round(totalWeight(g))} ${d.unit} · ${Math.floor(elapsed(h)/60)} / ${g.minutes} min</p></article>`:''}
 ${d.interval?'<button class="full" id="intervalBadge" onclick="intervals()">Timer</button>':''}
 ${nextRound(h)}`
}
function pickGhost(){
 let hs=d.history.map((h,i)=>({h,i})).filter(({h})=>h.items.some(x=>d.active.items.some(z=>x.name===z.name)))
 const one=({h,i},prefix='')=>btn(prefix+date(h.time)+' · '+esc(h.title)+' · '+Math.round(totalWeight(h))+' '+d.unit,`d.active.ghost=d.history[${i}].time;closeSave()`,'full')
 popup('Race a past workout',hs.length?one(hs.slice().sort((a,b)=>totalWeight(b.h)-totalWeight(a.h))[0],'Highest volume · ')+hs.map(z=>one(z)).join(''):'<p>No prior session shares an exercise with this workout yet.</p>')
}
function groups(){
 popup('Supersets & circuits','<p>Assign the same letter to movements performed in rotation. Two form a superset. Three or more form a circuit. Heavy rest stays in effect.</p>'+d.active.items.map((x,i)=>pick('grp'+i,esc(x.name),['Solo','A','B','C','D'],x.group||0)).join('')+btn('Apply groups','saveGroups()','primary full'))
}
function saveGroups(){d.active.items.forEach((x,i)=>x.group=num('grp'+i));closeSave()}
function nextRound(h){
 let rounds=h.items.map((x,i)=>({x,i,n:x.sets.filter(s=>s.done).length})).filter(z=>z.x.group&&z.x.sets.length>z.n).sort((a,b)=>a.x.group-b.x.group||a.n-b.n)
 let z=rounds[0];return z?btn('Group '+(' ABCD'[z.x.group])+' · Next '+esc(z.x.name),`$('exercise${z.i}').scrollIntoView({block:'center'})`,'full'):''
}
function personal(x,h){
 let g=d.history.find(y=>y.time===h.ghost)?.items.find(y=>y.name===x.name)
 return `<small>${x.group?'Group '+(' ABCD'[x.group])+' · ':''}${esc(rule(x).cue||x.reason||movement(x)[1])}</small>${g?'<p>Ghost · '+completed(g).map(s=>s.w+' × '+s.r).join(' / ')+'</p>':''}`
}
function cardioForm(){
 let choices=['Running','Cycling','Walking','Rucking','Rowing','Stairs','HIIT','Loaded carry','Calisthenics','Mobility','Swimming','Custom']
 popup('Log activity',pick('sport','Activity',choices,1,"$('activity').value=this.selectedOptions[0].text")+fields([['activity','Name','Cycling','text']])+'<div class="row">'+fields([['mins','Minutes',20],['mi','Miles',0]])+'</div>'+panel('More measurements',fields([['res','Resistance'],['rpm','RPM'],['watts','Watts'],['elev','Elevation (ft)'],['incline','Incline %'],['floors','Floors'],['carry','Carried '+d.unit],['meters','Distance (m)'],['rounds','Rounds or holds'],['workSec','Work seconds'],['restSec','Rest seconds'],['repCount','Reps']]))+btn('Add activity','addActivity()','full primary'))
}
function addActivity(){
 if(!value('activity').trim()||num('mins')<=0)return alert('Enter an activity and duration.')
 let min=clamp(num('mins'),.01,1440),mi=num('meters')?num('meters')/1609.344:num('mi')
 let info=['res','rpm','watts','elev','incline','floors','carry','meters','rounds','workSec','restSec','repCount'].map((k,i)=>num(k)?num(k)+' '+['resistance','rpm','W','ft','% incline','floors',d.unit,'m','rounds','s work','s rest','reps'][i]:'').filter(Boolean)
 if(mi>0)info.push(clock(Math.round(min*60/mi))+'/mi',clock(Math.round(min*60*500/(mi*1609.344)))+'/500 m')
 d.active.cardio.push({name:value('activity'),mi:+mi.toFixed(3),min,info:info.join(' · ')});closeSave()
}
const timerTypes=['Intervals','EMOM','AMRAP','Tabata','Stopwatch','Countdown']
function intervals(){
 let t=d.interval
 popup('Training timer',t?`<h1 id="intervalClock"></h1><p>${timerTypes[t.mode]} · Keep the app open for vibration.</p>${btn(t.paused?'Continue':'Pause','holdTimer()','full')}${d.active?btn('Log elapsed time','recordTimer()','full'):''}${btn('Stop & reset','stopTimer()','full')}`:pick('timerMode','Type',timerTypes,0,'timerPreset(+this.value)')+fields([['work','Work seconds',40],['restTime','Rest seconds',20],['repeats','Rounds',8]])+btn('Start timer','beginTimer()','primary full'))
 paintTimer()
}
function timerPreset(i){let a=[[40,20,8],[60,0,10],[600,0,1],[20,10,8],[0,0,1],[180,0,1]][i];['work','restTime','repeats'].forEach((k,i)=>$(k).value=a[i])}
function beginTimer(){
 let mode=num('timerMode'),work=clamp(Math.round(num('work')),1,86400),rest=clamp(Math.round(num('restTime')),0,3600),n=clamp(Math.round(num('repeats')),1,999)
 if([2,4,5].includes(mode)){rest=0;n=1}
 if(mode===1){rest=0;work=60}
 d.interval={mode,work,rest,n,start:Date.now()};save();intervals()
}
function timerState(t,now=Date.now()){
 let elapsed=Math.floor(((t.paused||now)-t.start)/1000),period=t.work+t.rest,round=Math.floor(elapsed/period),offset=elapsed%period,over=round>=t.n
 return {elapsed:t.mode===4?elapsed:Math.min(elapsed,t.n*period),label:t.mode===4?clock(elapsed):over?'Complete':(offset<t.work?'Work ':'Rest ')+(round+1)+'/'+t.n+' · '+clock((offset<t.work?t.work:period)-offset),phase:over?'end':round*2+Number(offset>=t.work)}
}
function paintTimer(){
 let t=d.interval;if(!t)return
 let s=timerState(t)
 if(t.phase!==undefined&&t.phase!==s.phase&&t.mode!==4)navigator.vibrate?.([100,100,100]);t.phase=s.phase
 for(let k of ['intervalClock','intervalBadge'])if($(k))$(k).textContent=(t.paused?'Paused · ':'')+s.label
}
setInterval(paintTimer,400)
function holdTimer(){let t=d.interval;if(t.paused){t.start+=Date.now()-t.paused;t.paused=0}else t.paused=Date.now();save();intervals()}
function stopTimer(){delete d.interval;closeSave()}
function recordTimer(){let t=d.interval;d.active.cardio.push({name:timerTypes[t.mode],min:+(timerState(t).elapsed/60).toFixed(2),mi:0,info:t.mode===4?'':t.work+'s / '+t.rest+'s · '+t.n+' planned rounds'});stopTimer()}
let screenLock
async function wake(){
 try{if(screenLock&&!screenLock.released){await screenLock.release();screenLock=null;say('Screen lock restored')}
 else {screenLock=await navigator.wakeLock.request('screen');say('Keeping screen on while visible')}}catch{say('Screen wake lock unavailable here')}
}
function toolbox(){return panel('Timers & calculators',btn(d.interval?'View timer':'Interval timer & stopwatch','intervals()','full')+btn('Toggle screen wake lock','wake()','full')+
 pick('calc','Tool',['1RM & percentages','Warm-up sets','Weight conversion','Body composition','Protein target','Training volume','Running pace'],0,'calcFields()')+'<div id="operands">'+operands(0)+'</div>'+btn('Calculate','calculate()','primary full')+'<p id="resultCalc"></p>')}
function operands(i){return fields([
 [['v1','Weight ('+d.unit+')'],['v2','Reps',5],['v3','Target %',80]],
 [['v1','Working weight'],['v2','Empty bar',d.unit==='lb'?45:20]],
 [['v1','Weight ('+d.unit+')']],
 [['v1','Weight'],['v2','Current body fat %'],['v3','Target body fat %',15]],
 [['v1','Weight ('+d.unit+')'],['v2','Chosen grams per kg',1.6]],
 [['v1','Weight'],['v2','Reps'],['v3','Sets']],
 [['v1','Minutes'],['v2','Distance in miles']]][i])}
function calcFields(){$('operands').innerHTML=operands(num('calc'));$('resultCalc').textContent=''}
function calculate(){
 let a=num('v1'),b=$('v2')?num('v2'):1,c=$('v3')?num('v3'):1,i=num('calc'),kg=d.unit==='lb'?a*.45359237:a
 if(a<=0||b<=0||c<=0||i===0&&b>12||i===3&&(b>=100||c>=100))return $('resultCalc').textContent='Enter positive values. Use 1–12 reps and percentages below 100 for body fat.'
 let e=estimate({w:a,r:b}),lean=a*(1-b/100)
 $('resultCalc').textContent=[
 'Epley '+e.toFixed(1)+' · Brzycki '+(a*36/(37-b)).toFixed(1)+' · '+c+'% of Epley '+(e*c/100).toFixed(1),
 [0.4,.6,.8].map((v,j)=>Math.min(a,Math.max(b,round(a*v)))+' × '+[8,5,3][j]).join(' → '),
 kg.toFixed(2)+' kg · '+(kg*2.20462262).toFixed(2)+' lb',
 'Lean '+lean.toFixed(1)+' · Fat '+(a-lean).toFixed(1)+' · At constant lean mass '+(lean/(1-c/100)).toFixed(1),
 (kg*b).toFixed(1)+' g/day',a*b*c+' '+d.unit,clock(Math.round(a*60/b))+'/mi'][i]
}
function inventory(){
 let sizes=value('stock').split(',').map(s=>s.split('x').map(Number)).filter(([w,n])=>w>0&&n>=1&&Number.isFinite(w)).sort((a,b)=>b[0]-a[0])
 let target=Math.round((num('target')-num('bar'))*50)
 if(target<0||target>500000)return $('platesOut').textContent='Check bar and target weights.'
 let paths=new Map([[0,[]]])
 for(let [w,n] of sizes)for(let j=0;j<Math.min(n,30);j++)for(let [total,a] of [...paths]){
 let v=total+Math.round(w*100);if(v<=target&&(!paths.has(v)||paths.get(v).length>a.length+1))paths.set(v,[...a,w])}
 let best=0;for(let k of paths.keys())best=Math.max(best,k)
 d.stock=value('stock');save();$('platesOut').textContent=(paths.get(best).join(' + ')||'No plates')+' per side · '+(target-best)/50+' '+d.unit+' short'
}

