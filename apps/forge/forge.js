const $=id=>document.getElementById(id),app=$('app'),modal=$('modal')
const muscles=['Chest','Back','Quads','Hamstrings','Glutes','Shoulders','Biceps','Triceps','Calves','Core']
const catalog=[]
function add(m,other,items){items.split('|').forEach(x=>{let [name,e='Gym']=x.split('/');catalog.push({name,m,other,e})})}
add(0,[5,7],'Bench press/Barbell|Incline bench press/Barbell|Dumbbell press/Dumbbell|Incline dumbbell press/Dumbbell|Push-up/Bodyweight|Chest press|Dip/Bodyweight|Floor press/Dumbbell')
add(0,[],'Cable fly|Pec deck|Dumbbell fly/Dumbbell')
add(1,[6],'Bent-over row/Barbell|Lat pulldown|Pull-up/Bodyweight|Single-arm row/Dumbbell|Seated cable row|Chin-up/Bodyweight|Chest-supported row/Dumbbell|Inverted row/Bodyweight|Band row/Band')
add(1,[],'Straight-arm pulldown|Pullover/Dumbbell')
add(2,[4],'Back squat/Barbell|Leg press|Goblet squat/Dumbbell|Split squat/Bodyweight|Front squat/Barbell|Reverse lunge/Dumbbell|Air squat/Bodyweight|Step-up/Bodyweight|Hack squat')
add(2,[],'Leg extension|Sissy squat/Bodyweight')
add(3,[4],'Romanian deadlift/Barbell|Dumbbell RDL/Dumbbell|Good morning/Barbell|Single-leg hinge/Bodyweight')
add(3,[],'Leg curl|Nordic curl/Bodyweight|Sliding curl/Bodyweight|Band leg curl/Band')
add(4,[3,1],'Deadlift/Barbell|Sumo deadlift/Barbell')
add(4,[],'Hip thrust/Barbell|Glute bridge/Bodyweight|Cable kickback|Dumbbell hip thrust/Dumbbell|Band abduction/Band')
add(5,[7],'Overhead press/Barbell|Shoulder press/Dumbbell|Pike push-up/Bodyweight|Machine shoulder press')
add(5,[],'Lateral raise/Dumbbell|Face pull|Reverse fly/Dumbbell|Band pull-apart/Band|Cable lateral raise')
add(6,[],'Dumbbell curl/Dumbbell|Hammer curl/Dumbbell|Barbell curl/Barbell|Cable curl|Preacher curl|Band curl/Band|Self-resisted curl/Bodyweight')
add(7,[],'Triceps pushdown|Overhead extension/Dumbbell|Skull crusher/Barbell|Diamond push-up/Bodyweight|Band pushdown/Band')
add(8,[],'Standing calf raise|Single-leg calf raise/Bodyweight|Seated calf raise|Dumbbell calf raise/Dumbbell|Barbell calf raise/Barbell')
add(9,[],'Cable crunch|Dead bug/Bodyweight|Hanging knee raise/Bodyweight|Ab rollout/Barbell|Weighted crunch/Dumbbell|Reverse crunch/Bodyweight|Bicycle crunch/Bodyweight')
const types=['Strength','Hypertrophy','Power'],equip=['Full gym','Bodyweight','Dumbbell','Barbell','Band'],key='mundus-forge-1'
const defaults={goal:0,load:80,rest:180,other:120,days:3,base:6,targets:muscles.map(()=>6),fraction:true,limit:60,gear:0,history:[],custom:[],records:{},templates:[],body:[],min:0,rir:10,unit:'lb',priority:0,excluded:[],step:5}
let d=structuredClone(defaults),page=0,toast,editing=null
try{Object.assign(d,JSON.parse(localStorage.getItem(key)))}catch{$('warn').hidden=false}
function save(){try{localStorage.setItem(key,JSON.stringify(d))}catch{$('warn').hidden=false}}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
function say(s){$('notice').textContent=s;$('notice').hidden=false;clearTimeout(toast);toast=setTimeout(()=>$('notice').hidden=true,3200)}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,Number(x)||0)),sum=a=>a.reduce((x,y)=>x+y,0),clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'),day=t=>new Date(t).toLocaleDateString('en-CA'),date=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'}),db=()=>catalog.concat(d.custom),available=x=>(!d.gear||x.e===equip[d.gear]||x.e==='Bodyweight')&&!d.excluded.includes(x.name)
const opts=(a,i)=>a.map((s,j)=>`<option value="${j}" ${j==i?'selected':''}>${esc(s)}</option>`).join('')
const btn=(s,f,c='')=>`<button class="${c}" onclick="${f}">${s}</button>`
function popup(title,html){modal.innerHTML=`<div class="between"><h2>${esc(title)}</h2>${btn('Close','modal.close()','link')}</div>`+html;if(!modal.open)modal.showModal()}
function go(i){page=i;modal.close();render();scrollTo(0,0)}
const startWeek=()=>{let t=new Date();t.setHours(0,0,0,0);return +t.setDate(t.getDate()-(t.getDay()+6)%7)}
const week=()=>d.history.filter(h=>h.time>=startWeek()&&h.time<=Date.now()),sessions=()=>new Set(week().filter(h=>h.items.length).map(h=>day(h.time))).size
const completed=x=>x.sets.filter(s=>s.done&&!s.warm&&s.r>0)
function credits(x){return [x.m,...(d.fraction?x.other:[])].map((m,i)=>[m,i?.5:1])}
function totals(hist=week()){
 let a=muscles.map(()=>0)
 for(let h of hist)for(let x of h.items){
 let n=completed(x).filter(s=>(s.rir===''?d.rir===10:s.rir<=d.rir)&&(!d.min||s.pct>=d.min)).length
 for(let [i,v] of credits(x))a[i]+=v*n}
 return a
}
const past=x=>d.history.flatMap(h=>h.items.filter(y=>x.name===y.name)).filter(y=>completed(y).length)
const estimate=s=>s.w*(s.r===1?1:1+s.r/30),maxFor=x=>d.records[x.name]||Math.max(0,...past(x).flatMap(completed).filter(s=>s.r<=12).map(estimate))
const round=w=>Math.max(d.step,Math.round(w/d.step)*d.step)
function prescription(x){
 let max=maxFor(x),prev=past(x)[0],last=prev?completed(prev):[],pct=d.load,reps=d.goal===2?3:clamp(Math.round(30*(100/pct-1))-2,1,20)
 let w=x.e==='Bodyweight'?0:max?round(max*pct/100):last[0]?.w||0
 if(prev&&prev.load===pct&&prev.goal===d.goal&&!d.records[x.name]&&last[0].w){
 w=last[0].w
 if(last.every(s=>s.r>=reps&&s.rir!==''&&s.rir>=2)&&d.goal!==2)w+=d.step
 else if(last.every(s=>s.r<reps))w=Math.max(d.step,w-d.step)}
 return {w,r:reps,rir:'',done:false,warm:false}
}
function exercise(x,n=2){
 const s=prescription(x)
 return {...x,load:d.load,goal:d.goal,sets:Array.from({length:n},()=>({...s})),note:'',heavy:false}
}
function heavy(x,s){return !s.warm&&(x.heavy||x.load>=80||(s.w>0&&maxFor(x)>0&&s.w>=.8*maxFor(x)))}
const duration=x=>sum(x.sets.map((s,i)=>45+(i?(heavy(x,s)?d.rest:d.other):0)))+75
function generate(finish=false,limit=d.limit,counts=totals()){
 let left=d.targets.map((v,i)=>Math.max(0,v-counts[i])),days=finish?1:Math.max(1,d.days-sessions()),items=[],sec=0
 let choices=db().filter(available)
 let order=muscles.map((_,i)=>i).sort((a,b)=>(b===d.priority)-(a===d.priority)||left[b]-left[a]||a-b)
 for(let pass=0;pass<4;pass++){
 for(let i of order){
 let list=choices.filter(x=>x.m===i&&!items.some(y=>y.name===x.name))
 if(!list.length||left[i]<=0)continue
 if(i===4&&items.some(y=>y.m===3))list.sort((a,b)=>a.other.length-b.other.length)
 let x=list.find(z=>past(z).length)||list[0]
 let n=Math.min(3,Math.ceil(left[i]/days))
 if(n===1&&left[i]>=2)n=2
 let y=exercise(x,n)
 while(y.sets.length&&sec+duration(y)>limit*60)y.sets.pop()
 if(!y.sets.length)continue
 items.push(y);sec+=duration(y)
 for(let [m,v] of credits(y))left[m]-=v*y.sets.length
 if(!finish)left[i]=0
 }}
 return items
}
function start(items,title='Custom workout'){
 if(d.active){go(1);return}
 d.active={title,time:Date.now(),items,notes:'',paused:0,breaks:0,cardio:[]};save();go(1)
}
const minutes=a=>Math.ceil(sum(a.map(duration))/60),count=a=>sum(a.map(x=>x.sets.length))
const cue=()=>['Priority lift first. Use a complete, comfortable range of motion.','Consider 10+ weekly sets per muscle. Control the lowering phase. Leave about 2–3 reps in reserve.','Use fast lifting intent. Stop when speed declines.'][d.goal]
function volume(a){return muscles.map((m,i)=>`<div class="between"><span>${m}</span><small>${a[i]} / ${d.targets[i]} sets</small></div><progress aria-label="${m}" max="${d.targets[i]}" value="${a[i]}"></progress>`).join('')}
function home(){
 let W=week(),a=totals(),items=generate(),active=d.active,t=new Date(startWeek())
 return `<div class="between"><h1>Today</h1><small>${new Date().toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}</small></div>
 <div class="row week">${Array.from({length:7},(_,i)=>{let dt=new Date(t);dt.setDate(t.getDate()+i);return `<div class="day ${day(dt)===day(Date.now())?'current':''} ${W.some(h=>day(h.time)===day(dt))?'hit':''}">${'MTWTFSS'[i]}<b>${dt.getDate()}</b></div>`}).join('')}</div>
 <div class="hero section" style="border-radius:20px;border:1px solid var(--line)"><div class="tag">${active?'In progress':'Next workout'}</div><h2>${active?esc(active.title):items.length?types[d.goal]+' · '+d.load+'%':'Free training'}</h2><p>${active?count(active.items)+' planned sets':items.length?items.length+' exercises · '+count(items)+' sets<br>About '+minutes(items)+' min':'No matching sets due'}</p>${btn(active?'Resume workout →':items.length?'Start workout →':'Start empty workout →',active?'go(1)':'start(generate(),types[d.goal])','primary full')}</div>
 <div class="grid"><div><section><div class="between"><h2>This week</h2>${btn('Edit plan','go(2)','link')}</div><div class="row stats"><div><strong>${sessions()} / ${d.days}</strong><small>Lift days</small></div><div><strong>${sum(W.flatMap(h=>h.items.map(x=>completed(x).length)))}</strong><small>Work sets</small></div><div><strong>${sum(W.map(h=>h.minutes))}</strong><small>Minutes</small></div></div></section>
 <section><div class="between"><h2>${active?'Current session':'Workout preview'}</h2>${btn('Train','go(1)','link')}</div><p>${active?'Saved on this device':cue()}</p>${preview(active?.items||items)} </section></div>
 <section><div class="between"><h2>Muscle targets</h2>${btn('Finish week','finishWeek()','link')}</div><p>Monday–Sunday · ${d.fraction?'Includes half sets for secondary muscles':'Direct work only'}</p>${volume(a)}</section></div>`
}
function preview(items){return items.map(x=>`<div class="line"><div class="grow"><b>${esc(x.name)}</b><small>${muscles[x.m]} · ${esc(x.e)}</small></div><span>${x.sets.length} × ${x.sets[0]?.r||0}</span></div>`).join('')||'<p>No exercises scheduled. Adjust your equipment or add a movement.</p>'}
function finishWeek(){if(d.active)return go(1);let a=generate(true);popup('Finish my week',`<p>Up to ${d.limit} minutes of remaining work. Recheck after logging for any outstanding sets.</p>${preview(a)}${a.length?btn('Start · '+minutes(a)+' min',"start(generate(true),'Finish my week')",'full primary'):''}`)}
function change(k,v){d[k]=v;save();render()}
function goal(i){d.load=[80,70,50][i];change('goal',i)}
function range(label,k,min,max,step,unit,value=d[k],code="change('"+k+"',+this.value)"){
 return `<label><div class="between">${label}<b class="red">${unit==='time'?clock(value):value+unit}</b></div><input aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" oninput="this.previousElementSibling.lastElementChild.textContent=${unit==='time'?'clock(+this.value)':"this.value+'"+unit+"'"}" onchange="${code}"></label>`
}
function select(label,k,a,fn="change('"+k+"',+this.value)"){return `<label>${label}<select onchange="${fn}">${opts(a,d[k])}</select></label>`}
function plan(){
 const [lo,hi]=[[60,90],[55,85],[30,70]][d.goal]
 return `<h1>Training plan</h1><p>Changes save automatically and apply to new workouts.</p><div class="grid"><div><section><h2>Programming</h2>${select('Training goal','goal',types,'goal(+this.value)')}${range('Plan intensity','load',lo,hi,5,'% 1RM')}<p>${cue()} ${d.goal===0&&d.load<80?'For strength, ACSM highlights loads at or above 80%.':''}</p>
 <p>Target · ${prescription(catalog[0]).r} reps per set. Enter a tested maximum in Library or log a set to estimate loads.</p>
 ${select('First priority','priority',muscles)}${range('Training days per week','days',2,7,1,'')}${range('Session budget','limit',15,180,5,' min')}${select('Equipment','gear',equip)}
 </section><section><h2>Rest timers</h2>${range('Heavy sets','rest',180,360,15,'time')}<p>3–6 minutes for ≥80% planned or known maximum, or manually marked heavy work.</p>${range('Other sets','other',30,180,15,'time')}</section>
 <section><h2>Progression</h2>${range('Weight increment','step',.5,10,.5,' '+d.unit)}<p>At the same intensity, completing every working set at target with 2+ RIR adds one increment next time. Missing every target removes one. Tested max overrides progression. Power work stays percentage-based.</p>${btn('Switch to '+(d.unit==='lb'?'kg':'lb'),'units()')}</section></div>
 <div><section><h2>Weekly sets</h2>${range('Baseline for all muscles','base',1,20,1,' sets',d.base,'d.targets.fill(+this.value);change(\'base\',+this.value)')}<p>Moving the baseline resets all overrides. Adjust individual muscles below. Targets are goals, not limits.</p>
 ${muscles.map((m,i)=>range(m,'',1,20,1,'',d.targets[i],`d.targets[${i}]=+this.value;save();render()`)).join('')}
 <label><input type="checkbox" ${d.fraction?'checked':''} onchange="change('fraction',this.checked)"> Half credit for secondary muscles</label>
 <details><summary>Set filters</summary>${range('Minimum known load','min',0,90,5,'%')}${range('Maximum RIR','rir',0,10,1,'')}<p>0% and 10 disable filters. Unknown values are excluded when filtered. Warm-ups never count.</p></details></section>
 <details><summary>ACSM guidance · 2026</summary><p>Currier et al., MSSE 58, 851–872. Healthy adults should train all major muscle groups with high effort at least twice weekly. Repeat sessions across the week and review coverage.</p><p>Strength · Prioritize heavy lifts early, full range and 2–3 sets per exercise. Hypertrophy · Aim for 10+ sets per muscle weekly. Returns may taper around 18–20. Eccentric overload may help. Failure is optional.</p><p>Power · 30–70% of maximum, fast lifting and low volume (up to 24 reps per exercise). Forge uses sets of three. Rest limits, progression, fractional credits, rep formulas and time estimates are app settings.</p></details></div></div>`
}

function units(){
 if(d.active)return say('Finish your session before switching units')
 let k=d.unit==='lb'?1/2.20462262:2.20462262,convert=w=>+(w*k).toFixed(2)
 for(let h of [...d.history,...d.templates])for(let x of h.items)for(let s of x.sets)s.w=convert(s.w)
 for(let r of d.body)r.w=convert(r.w)
 for(let n in d.records)d.records[n]=convert(d.records[n])
 d.step=k>1?5:2.5;change('unit',k>1?'lb':'kg')
}
function fields(labels){return labels.map(([id,name,v='',type='number'])=>`<label>${name}<input id="${id}" type="${type}" value="${esc(v)}" ${type==='number'?'min="0" step="any"':''}></label>`).join('')}
function train(){
 let h=d.active
 if(!h)return `<h1>Train</h1><section><div class="between"><h2>${types[d.goal]} · ${d.load}%</h2>${btn('Edit plan','go(2)','link')}</div><p>${cue()}</p>${preview(generate())}${generate().length?btn('Start planned workout','start(generate(),types[d.goal])','full primary'):''}${btn('Finish my week','finishWeek()','full')}${btn('+ Empty workout or cardio','start([])','full')}</section><section><h2>Saved routines</h2><p>Save your exercise lineup during a workout.</p>${d.templates.map((t,i)=>`<div class="line"><b class="grow">${esc(t.title)}</b>${btn('Start',`repeat(d.templates[${i}])`)}${btn('Delete',`removeEntry('templates',${i})`,'link')}</div>`).join('')}</section>`
 return `<div class="between"><h1>${esc(h.title)}</h1>${btn('Finish','finish()','primary')}</div>
 <div class="between sticky"><div><small>Elapsed</small><b id="elapsed"></b></div>${btn(h.paused?'Resume':'Pause','pause()')}<div><small id="restLabel">Rest</small><b id="remaining" class="red"></b></div>${btn('+15s','extend()')}</div>
 <p>${h.items.length} exercises · ${count(h.items)} sets · ${sum(h.items.map(x=>completed(x).length))} work sets done</p>
 ${h.items.map((x,i)=>{
 let last=past(x)[0],max=maxFor(x)
 return `<section><div class="between"><h2>${esc(x.name)}</h2>${btn('Options',`options(${i})`,'link')}</div><p>${x.load}% · ${muscles[x.m]} · ${max?'Max '+(+max.toFixed(1))+' '+d.unit:'Enter weight or use 0 for bodyweight'}<br>${last?'Last · '+completed(last).map(s=>s.w+'×'+s.r).join(' / '):'First session'}${last?.note?'<br>'+esc(last.note):''}</p>
 <div class="sets"><small>#</small><small>${d.unit}</small><small>Reps</small><small>RIR</small><small>Log</small></div>
 ${x.sets.map((s,j)=>`<div class="sets ${s.done?'done':''}"><small>${s.warm?'W':j+1}</small>${['w','r','rir'].map((k,q)=>`<input type="number" aria-label="${['Weight','Reps','Reps in reserve'][q]} ${j+1}" inputmode="${q?'numeric':'decimal'}" min="0" step="any" value="${s[k]}" onfocus="this.select()" oninput="setval(${i},${j},'${k}',this)" ${s.done?'disabled':''}>`).join('')}${btn(s.done?'✓':'○',`logSet(${i},${j})`)}</div>`).join('')}
 <div class="between">${btn('+ Set',`addSet(${i})`,'link')}${btn('+ Warm-up',`addSet(${i},true)`,'link')}<small>${heavy(x,x.sets.find(s=>!s.done&&!s.warm)||x.sets.at(-1))?'Heavy · '+clock(d.rest):clock(d.other)} rest</small></div>
 <details><summary>Notes & effort</summary><label><input type="checkbox" ${x.heavy?'checked':''} onchange="d.active.items[${i}].heavy=this.checked;save();render()"> Heavy working sets</label><textarea placeholder="Exercise notes" oninput="d.active.items[${i}].note=this.value;save()">${esc(x.note)}</textarea><p>RIR means reps left before failure. Tap a checkmark to undo.</p></details></section>`}).join('')}
 ${btn('+ Add exercise','picker(-1)','full')}${btn('+ Log cardio','cardio()','full')}
 ${h.cardio.map((c,i)=>`<div class="line"><span class="grow">${esc(c.name)} · ${c.min} min · ${c.mi} mi</span>${btn('Remove',`d.active.cardio.splice(${i},1);save();render()`,'link')}</div>`).join('')}
 <label>Session notes<textarea oninput="d.active.notes=this.value;save()">${esc(h.notes)}</textarea></label>
 <div class="row">${btn('Save routine','template()')}${btn('Shorten','shorten()')}${btn('Discard','discard()','link')}</div>`
}
function setval(i,j,k,el){
 let s=d.active.items[i].sets[j];s[k]=k==='rir'&&el.value===''?'':clamp(el.value,0,k==='rir'?10:9999)
 if(k!=='w'&&s[k]!=='')s[k]=Math.floor(s[k]);save()
}
function addSet(i,warm=false){let x=d.active.items[i],s={...x.sets.at(-1),warm,done:false,rir:''};if(warm){s.w=+(.5*s.w).toFixed(2);x.sets.unshift(s)}else x.sets.push(s);save();render()}
function logSet(i,j){
 let h=d.active,x=h.items[i],s=x.sets[j],max=maxFor(x)
 if(h.paused)return say('Resume to log sets')
 if(!s.r)return say('Enter at least one repetition')
 s.done=!s.done
 if(s.done){
 s.pct=max?s.w/max*100:0
 let heavySet=heavy(x,s),now=Date.now()
 h.timer={until:now+1000*(heavySet?d.rest:d.other),cap:now+1000*(heavySet?360:180),heavy:heavySet,id:now}
 s.id=now
 if(!s.warm&&s.w&&max&&s.r<=12&&estimate(s)>max)say('New estimated best · '+estimate(s).toFixed(1)+' '+d.unit)
 }else if(s.id===h.timer?.id)h.timer=null
 save();let y=scrollY;render();scrollTo(0,y)
}
function elapsed(h){return Math.max(0,Math.floor(((h.paused||Date.now())-h.time-h.breaks)/1000))}
function tick(){
 let h=d.active;if(!h||!$('remaining'))return
 let t=h.timer,n=t?Math.ceil((t.until-Date.now())/1000):0
 $('remaining').textContent=t?n>0?clock(n):'Ready':'—'
 $('restLabel').textContent=t?.heavy?'Heavy rest':'Rest'
 $('elapsed').textContent=clock(elapsed(h))
 if(t&&n<=0&&!t.alerted){t.alerted=true;save();navigator.vibrate?.([180,80,180])}
}
setInterval(tick,500)
function extend(){let t=d.active.timer;if(t&&t.until>Date.now()){t.until=Math.min(t.until+15000,t.cap);save();tick()}else say('Log a set to start a timer')}
function pause(){let h=d.active;if(h.paused){h.breaks+=Date.now()-h.paused;h.paused=0}else h.paused=Date.now();save();render()}
function options(i){
 let x=d.active.items[i]
 popup(x.name,btn('Swap exercise',`picker(${i})`,'full')+btn('Move to top',`d.active.items.unshift(d.active.items.splice(${i},1)[0]);closeSave()`,'full')+btn('Remove last unfinished set',`popSet(${i})`,'full')+btn('Remove exercise',`if(confirm('Remove exercise and its sets?')){d.active.items.splice(${i},1);closeSave()}`,'full link'))
}
function popSet(i){let a=d.active.items[i].sets,j=a.findLastIndex(s=>!s.done);if(a.length>1&&j>=0)a.splice(j,1);closeSave()}
function closeSave(){modal.close();save();render()}
let swap=-1
function picker(i){
 swap=i;popup(i<0?'Add exercise':'Replace remaining sets',`<label>Find exercise<input type="search" id="search" oninput="results()"></label><div id="results"></div>`);results()
}
function results(){
 let x=d.active.items[swap]
 $('results').innerHTML=db().map((z,i)=>({z,i})).filter(({z})=>available(z)&&z.name!==x?.name&&(z.name+muscles[z.m]).toLowerCase().includes($('search').value.toLowerCase())).sort((a,b)=>(b.z.m===x?.m)-(a.z.m===x?.m)).map(({z,i})=>btn(esc(z.name)+'<small>'+muscles[z.m]+' · '+esc(z.e)+'</small>',`choose(${i})`,'full')).join('')||'No matches. Check plan equipment.'
}
function choose(i){
 let a=d.active.items,x=a[swap],y=exercise(db()[i],x?Math.max(1,x.sets.filter(s=>!s.done).length):2)
 if(!x)a.push(y);else{x.sets=x.sets.filter(s=>s.done);a.splice(swap+(x.sets.length?1:0),x.sets.length?0:1,y)}
 closeSave()
}
function cardio(){popup('Cardio',fields([['activity','Activity','Cycling','text'],['mins','Minutes',20],['mi','Miles',0]])+btn('Add activity',`if(+mins.value>0&&activity.value.trim()){d.active.cardio.push({name:activity.value,min:clamp(mins.value,1,1440),mi:clamp(mi.value,0,999)});closeSave()}`,'full primary'))}
function template(){let name=prompt('Routine name',d.active.title);if(name&&d.active.items.length){d.templates.push({title:name,items:structuredClone(d.active.items)});save();say('Saved in Train')}}
function repeat(t){start(t.items.map(x=>{let y=exercise(x,x.sets.length);y.heavy=x.heavy;y.sets=x.sets.map(s=>({...s,done:false,rir:''}));return y}),t.title)}
function shorten(){
 let n=+prompt('Minutes remaining');if(!(n>0))return
 let a=structuredClone(d.active.items)
 for(let x of a)x.sets=x.sets.filter(s=>{if(s.done)return true;let cost=(45+(heavy(x,s)?d.rest:d.other))/60;if(n<cost)return false;n-=cost;return true})
 if(confirm('Keep '+sum(a.map(x=>x.sets.filter(s=>!s.done).length))+' pending sets in order?')){d.active.items=a.filter(x=>x.sets.length);save();render()}
}
function discard(){if(confirm('Discard this workout?')){delete d.active;save();go(0)}}
function finish(){
 let h=d.active,n=sum(h.items.map(x=>x.sets.filter(s=>s.done).length))
 if(!n&&!h.cardio.length)return say('Log a set or activity first')
 popup('Finish session',`<p>${n} logged sets. Unchecked sets will be dropped.</p>`+fields([['titleField','Name',h.title,'text'],['lengthField','Total minutes',Math.max(1,Math.ceil(elapsed(h)/60),sum(h.cardio.map(c=>c.min)))]])+btn('Save workout','commit()','primary full'))
}
function commit(){
 let h=d.active;h.title=$('titleField').value||h.title;h.minutes=clamp($('lengthField').value,1,9999)
 h.items=h.items.filter(x=>(x.sets=x.sets.filter(s=>s.done)).length);delete h.timer
 d.history.unshift(h);delete d.active;save();go(3);say('Workout saved')
}
function removeEntry(k,i){if(confirm('Delete this entry?')){d[k].splice(i,1);closeSave()}}

function progressView(){
 let h=d.history,a=h.slice(0,12).reverse(),vol=a.map(x=>sum(x.items.flatMap(completed).map(s=>s.r*s.w)))
 return `<h1>Progress</h1><div class="grid"><div><section><h2>Training history</h2><div class="row stats"><div><strong>${h.length}</strong><small>Workouts</small></div><div><strong>${sum(h.map(x=>x.minutes))}</strong><small>Minutes</small></div><div><strong>${sum(h.map(x=>sum(x.items.map(y=>completed(y).length))))}</strong><small>Work sets</small></div></div>
 ${a.length?'<p>Volume · last '+a.length+' sessions ('+d.unit+' × reps)</p>'+chart(vol):'<p>Finish a workout to see your history.</p>'}
 ${h.map((x,i)=>`<details><summary>${date(x.time)} · ${esc(x.title)}</summary><p>${x.minutes} min · ${Math.round(sum(x.items.flatMap(completed).map(s=>s.r*s.w)))} ${d.unit} lifted</p>${x.items.map(y=>'<b>'+esc(y.name)+'</b><p>'+y.sets.map(s=>(s.warm?'W ':'')+s.w+' × '+s.r+(s.rir!==''?' @ '+s.rir+' RIR':'')).join(' / ')+' '+esc(y.note)+'</p>').join('')}${x.cardio.map(c=>'<p>'+esc(c.name)+' · '+c.min+' min · '+c.mi+' mi</p>').join('')}<p>${esc(x.notes)}</p><div class="row">${!d.active&&x.items.length?btn('Repeat',`repeat(d.history[${i}])`):''}${btn('Edit',`editHistory(${i})`)}${btn('Delete',`removeEntry('history',${i})`,'link')}</div></details>`).join('')}</section>
 <section><h2>Personal records</h2><p>Top estimated maximum · Epley, up to 12 reps</p>${db().map((x,i)=>{let a=past(x).flatMap(completed);if(!a.length)return '';return `<div class="line"><b class="grow">${esc(x.name)}</b>${btn(maxFor(x)?maxFor(x).toFixed(1)+' '+d.unit:Math.max(...a.map(s=>s.r))+' reps',`detail(${i})`,'link')}</div>`}).join('')}</section></div>
 <div><section><div class="between"><h2>Measurements</h2>${btn('+ Log','measure()','link')}</div>${chart(d.body.slice(0,12).reverse().map(x=>x.w))}${d.body.map((b,i)=>`<div class="line"><span class="grow">${date(b.time)} · ${b.w} ${d.unit}<small>${b.waist?'Waist '+b.waist+' in · ':''}${b.bf?b.bf+'% body fat · '+(b.w*(1-b.bf/100)).toFixed(1)+' lean '+d.unit:''}</small></span>${btn('Delete',`removeEntry('body',${i})`,'link')}</div>`).join('')}</section>
 <section><h2>Data & backups</h2><p>Saved only in this browser. Export before changing devices or clearing site data. Restoring replaces all Forge data.</p>${btn('Export full backup','download(false)','full')}${btn('Export sets CSV','download(true)','full')}<label>Restore JSON backup<input type="file" accept=".json" onchange="restore(this.files[0])"></label></section></div></div>`
}
function chart(a){return a.length?`<div class="chart">${a.map(x=>`<div title="${x}" style="height:${Math.max(2,x/Math.max(1,...a)*100)}%"></div>`).join('')}</div><div class="between"><small>First · ${+a[0].toFixed(1)}</small><small>Latest · ${+a.at(-1).toFixed(1)}</small></div>`:''}
function editHistory(i){
 editing=structuredClone(d.history[i]);popup('Edit session',fields([['dateField','Workout date',localDate(editing.time),'date'],['lengthField','Minutes',editing.minutes]])+editing.items.map((x,j)=>`<b>${esc(x.name)}</b><small>${d.unit} / reps / RIR</small>${x.sets.map((s,k)=>'<div class="row">'+['w','r','rir'].map(f=>`<label><input aria-label="${f}" type="number" value="${s[f]}" oninput="editing.items[${j}].sets[${k}].${f}=${f==='rir'?"this.value===''?'':":''}clamp(this.value,${f==='r'?1:0},${f==='rir'?10:9999})"></label>`).join('')+'</div>').join('')}`).join('')+`<textarea id="memo">${esc(editing.notes)}</textarea>`+btn('Save',`saveEdit(${i})`,'primary full'))
}
function localDate(t){return new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,10)}
function saveEdit(i){
 let t=+new Date($('dateField').value+'T00:00:00');if(!t||t>Date.now())return alert('Select a date up to today.')
 editing.time=t===+new Date(localDate(editing.time)+'T00:00:00')?editing.time:t
 editing.notes=$('memo').value;editing.minutes=clamp($('lengthField').value,1,9999)
 for(let x of editing.items)for(let s of x.sets){let max=maxFor(x);s.pct=max?100*s.w/max:0}
 d.history[i]=editing;d.history.sort((a,b)=>b.time-a.time);closeSave()
}
function measure(){popup('Measurements',fields([['weightField','Weight ('+d.unit+')'],['waistField','Waist (in)'],['fatField','Body fat (%)']])+btn('Save',`if(+weightField.value>0){d.body.unshift({time:Date.now(),w:clamp(weightField.value,0,3000),waist:clamp(waistField.value,0,200),bf:clamp(fatField.value,0,100)});closeSave()}`,'primary full'))}
function download(csv){
 let content=JSON.stringify({version:1,forge:d})
 if(csv)content=['Date,Exercise,Weight,Unit,Reps,RIR,Warmup',...d.history.flatMap(h=>h.items.flatMap(x=>x.sets.map(s=>[localDate(h.time),'"'+x.name.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"',s.w,d.unit,s.r,s.rir,s.warm].join(','))))].join('\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:csv?'text/csv':'application/json'}));a.download='forge-'+localDate(Date.now())+(csv?'.csv':'.json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function restore(file){
 if(!file)return
 try{
 let {version,forge:b}=JSON.parse(await file.text())
 function check(v,k){
 if(Array.isArray(v)&&!['history','custom','targets','other','templates','excluded','body','items','sets','cardio'].includes(k))throw Error()
 if(typeof v==='string'&&!['name','title','note','notes','excluded','unit','e'].includes(k)&&v!=='')throw Error()
 if(v&&typeof v==='object'&&!Array.isArray(v)&&!['','history','custom','templates','body','items','sets','cardio','records','timer','active'].includes(k))throw Error()
 if(v&&typeof v==='object')for(let [f,x] of Object.entries(v))check(x,Array.isArray(v)?k:f)
 }
 check(b,'')
 if(version!==1||Object.keys(defaults).some(k=>typeof b[k]!==typeof defaults[k])||!['lb','kg'].includes(b.unit)||b.rest<180||b.rest>360||b.targets.length!==10||b.targets.some(x=>!Number.isInteger(x)||x<1||x>20))throw Error()
 for(let h of [...b.history,...b.templates,...(b.active?[b.active]:[])])for(let x of h.items)for(let s of x.sets)if(!Number.isFinite(s.w)||!Number.isFinite(s.r))throw Error()
 if(confirm('Replace all Forge data with this backup?')){
 let old=d;try{d=b;home();train();plan();progressView();library();save();go(0)}catch{d=old;throw Error()}}
 }catch{say('Invalid Forge backup')}
}
function library(){return `<div class="between"><h1>Library</h1>${btn('+ Custom','custom()')}</div><details><summary>Plate calculator</summary>${fields([['target','Total '+d.unit,d.unit==='lb'?135:60],['bar','Bar '+d.unit,d.unit==='lb'?45:20]])}${btn('Calculate per side','plates()','full')}<p id="platesOut"></p></details>
 <label>Search exercise, muscle or equipment<input id="find" type="search" oninput="filterLib()"></label><section id="lib">${listLib('')}</section>`}
function plates(){let v=(+$('target').value- +$('bar').value)/2,a=[];if(v<0)return $('platesOut').textContent='Target is below bar weight.'
 for(let w of d.unit==='lb'?[45,35,25,10,5,2.5]:[25,20,15,10,5,2.5,1.25]){let n=Math.floor(v/w);if(n)a.push(n+' × '+w);v-=w*n}
 $('platesOut').textContent=(a.join(' + ')||'No plates')+' per side'+(v?' · '+2*v+' '+d.unit+' unmatched':'')}
function listLib(q){return db().map((x,i)=>(x.name+' '+muscles[x.m]+' '+x.e).toLowerCase().includes(q)?`<div class="line"><div class="grow"><b>${esc(x.name)}</b><small>${muscles[x.m]} · ${esc(x.e)}${d.excluded.includes(x.name)?' · Excluded':''}</small></div>${btn('Details',`detail(${i})`,'link')}</div>`:'').join('')||'No matches'}
function filterLib(){$('lib').innerHTML=listLib($('find').value.toLowerCase())}
function detail(i){
 let x=db()[i],a=past(x),best=a.flatMap(completed).filter(s=>s.r<=12).map(estimate)
 popup(x.name,`<p>${muscles[x.m]} · ${esc(x.e)}<br>Secondary · ${x.other.map(j=>muscles[j]).join(', ')||'None'}</p><p>Best estimated 1RM · ${best.length?Math.max(...best).toFixed(1)+' '+d.unit:'—'}</p>${fields([['tested','Tested 1RM ('+d.unit+')',d.records[x.name]||'']])}<label><input type="checkbox" id="exclude" ${d.excluded.includes(x.name)?'checked':''}> Exclude from suggestions</label>${btn('Save',`saveDetail(${i})`,'primary full')}${a.map(y=>'<p>'+completed(y).map(s=>s.w+' × '+s.r).join(' / ')+'</p>').join('')}`)
}
function saveDetail(i){
 let n=db()[i].name;d.records[n]=clamp($('tested').value,0,9999);d.excluded=d.excluded.filter(x=>x!==n);if($('exclude').checked)d.excluded.push(n);closeSave()
}
function custom(){popup('Add exercise',fields([['customName','Exercise name','','text']])+`<label>Primary muscle<select id="muscle">${opts(muscles,0)}</select></label><label>Equipment<select id="eq">${opts(equip,0)}</select></label>`+btn('Create','makeCustom()','full primary'))}
function makeCustom(){let name=$('customName').value.trim();if(!name||name in Object.prototype||db().some(x=>x.name.toLowerCase()===name.toLowerCase()))return alert('Choose a unique exercise name.')
 d.custom.push({name,m:+$('muscle').value,other:[],e:equip[+$('eq').value]});closeSave()}
const icons=['M3 10 12 3 21 10V21H15V14H9V21H3Z','M2 10V14M5 6V18M8 8V16M8 12H16M16 8V16M19 6V18M22 10V14','M4 5H20V21H4ZM8 3V7M16 3V7M4 10H20M8 15L11 18 16 13','M4 19V12M10 19V6M16 19V10M22 19V3','M3 4H10L12 6 14 4H21V19H14L12 21 10 19H3ZM12 6V21']
function render(){
 $('nav').innerHTML=['Today','Train','Plan','Progress','Library'].map((s,i)=>btn(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg>${s}`,`go(${i})`,page===i?'on':'')).join('')
 app.innerHTML=[home,train,plan,progressView,library][page]();tick()
}
render()

