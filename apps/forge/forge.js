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
const clamp=(x,a,b)=>Math.min(b,Math.max(a,Number(x)||0)),sum=a=>a.reduce((x,y)=>x+y,0),clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'),day=t=>new Date(t).toLocaleDateString('en-CA'),date=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'}),db=()=>catalog.concat(d.custom),available=x=>allowed(x)
const opts=(a,i)=>a.map((s,j)=>`<option value="${j}" ${j==i?'selected':''}>${esc(s)}</option>`).join('')
const btn=(s,f,c='')=>`<button class="${c}" onclick="${f}">${s}</button>`
function popup(title,html){modal.innerHTML=`<div class="between"><h2 id="forgeModalTitle">${esc(title)}</h2>${btn('Close','modal.close()','link')}</div>`+html;if(!modal.open)modal.showModal();modal.scrollTop=0;loadImages()}
function go(i){if(!i)weekOffset=0;page=i;modal.close();render();scrollTo(0,0)}
const startWeek=()=>{let t=new Date();t.setHours(0,0,0,0);return +t.setDate(t.getDate()-(t.getDay()+6)%7)}
function week(){
 const monday=startWeek(),now=Date.now()
 return (d.active?[...d.history,d.active]:d.history).filter(h=>h.time>=monday&&h.time<=now)
}
const sessions=()=>new Set(week().filter(h=>h.items.some(x=>completed(x).length)).map(h=>localDate(h.time))).size
const completed=x=>x.sets.filter(s=>s.done&&!s.warm&&s.r>0)
function credits(x){return creditList(x)}
function totals(hist=week(),filtered=d.filterTargets===true){
 let a=muscles.map(()=>0)
 for(let h of hist)for(let x of h.items){
 let n=workCount(x,filtered)
 
for(let [i,v] of credits(x))a[i]+=v*n}
 return a.map(v=>+v.toFixed(2))
}
const past=x=>d.history.flatMap(h=>h.items.filter(y=>x.name===y.name)).filter(y=>completed(y).length)
const estimate=s=>s.w*(s.r===1?1:1+s.r/30),maxFor=x=>isHang(x)?0:d.records[x.name]||Math.max(0,...past(x).map(y=>strengthPeak(x,y)))
const round=w=>Math.max(d.step,Math.round(w/d.step)*d.step)
function prescription(x){
 let max=maxFor(x),prev=past(x).find(y=>workCount(y)),last=previousWork(x,prev),pct=d.load,reps=d.goal===2?3:clamp(Math.round(30*(100/pct-1))-2,1,20)
 let w=x.e==='Bodyweight'?0:max?round(max*pct/100):last[0]?.w||0
 if(prev&&prev.load===pct&&prev.goal===d.goal&&!d.records[x.name]&&last[0].w){
 w=last[0].w
 if(last.every(s=>s.r>=reps&&s.rir!==''&&s.rir>=2)&&d.goal!==2)w+=d.step
 else if(last.every(s=>s.r<reps))w=Math.max(d.step,w-d.step)}
 return {w,r:reps,rir:'',done:false,warm:false}
}
function exercise(x,n=2){return makeExercise(x,n)}
function heavy(x,s){return !s.warm&&(x.heavy||(s.aimPct??x.load)>=80||(s.w>0&&maxFor(x)>0&&s.w*(s.side&&sharedStack(x)?2:1)>=.8*maxFor(x)))}
const duration=x=>setDuration(x)
function generate(finish=false,limit=budgetToday(),counts=totals()){return buildPlan(finish,limit,counts)}
function start(items,title='Custom workout'){
 if(d.active){go(1);return}
 chirp();if(items.length)d.varietyStart??=startWeek();d.active={title,planned:sessionMinutes(items),time:Date.now(),items,notes:'',paused:0,breaks:0,cardio:[]};save();go(1)
}
const minutes=a=>Math.ceil(schedule(a).seconds/60),count=a=>sum(a.map(plannedCount))
const cue=()=>['Priority lift first. Use a complete, comfortable range of motion.','Consider 10+ weekly sets per muscle. Control the lowering phase. Leave about 2–3 reps in reserve.','Use fast lifting intent. Stop when speed declines.'][d.goal]
function remainingSets(i,n){return ptProtect({m:i})?0:Math.max(0,+(d.targets[i]-n).toFixed(2))}
function basis(){return d.filterTargets?'Filtered work sets':'All work sets'}
function volume(a){return muscles.map((m,i)=>ptProtect({m:i})?'<div class="line"><span class="grow">Calves</span><small>PT rotation · '+a[i]+' lifting sets</small></div>':`<div class="between"><span>${m}</span><small>${a[i]} / ${d.targets[i]} sets</small></div><small>${remainingSets(i,a[i])} left</small><progress aria-label="${m}" max="${d.targets[i]}" value="${a[i]}"></progress>`).join('')}
function home(){
 let W=week(),a=totals(W),items=generate(false,budgetToday(),a),active=d.active
 return `${homeHeader(items)}${todayTools()}${ptBlock()}<div class="grid"><div><section><div class="between"><h2>This week</h2>${btn('Edit plan','go(2)','link')}</div><div class="row stats"><div><strong>${sessions()} / ${d.days}</strong><small>Lift days</small></div><div><strong>${sum(W.map(workTotal))}</strong><small>Logged work sets</small></div><div><strong>${sum(W.map(h=>h===active?Math.floor(elapsed(h)/60):h.minutes))}</strong><small>Minutes</small></div></div></section>
</div>
 <div>${muscleMap(W,a)}<section><div class="between"><h2>Muscle targets</h2>${btn('Finish week','finishWeek()','link')}</div><p>Monday–Sunday · ${basis()} · ${d.fraction?'Includes secondary credit':'Direct work only'}</p>${volume(a)}</section></div></div>`
}
function preview(items,pins=false){return items.map(x=>`<div class="line"><div class="grow"><b>${esc(x.name)}</b><small>${muscleLabel(x)} · ${esc(gearText(x))}</small><details><summary>How to</summary>${formCard(x)}</details>${x.over?'<small>'+esc(x.reason)+'</small>':trialLabel(x)?'<small>'+esc(trialLabel(x))+'</small>':''}</div><span>${repPreview(x)}</span>${pins?btn(rule(x).pinned?'Unpin':'Pin','togglePin('+db().findIndex(z=>z.name===x.name)+')','link'):''}</div>`).join('')||'<p>No exercises scheduled. Adjust your equipment or add a movement.</p>'}
function finishWeek(){if(d.active)return go(1);let a=generate(true);popup('Finish my week',`<p>Up to ${budgetToday()} minutes of remaining work. Recheck after logging for any outstanding sets. ${ptMinutes()?'Includes '+ptMinutes()+' minutes reserved for PT.':''}</p>${timingNote(a)}${preview(a)}${a.length?btn('Start · '+(sessionMinutes(a))+' min',"start(generate(true),'Finish my week')",'full primary'):''}`)}
function change(k,v){d[k]=v;save();render()}
function goal(i){if(planDraft.ranges&&!confirm('Changing goals clears pending ranges. Continue?'))return render();delete planDraft.ranges;undoVolume=null;goalProfile(i)}
function range(label,k,min,max,step,unit,value=d[k],code="change('"+k+"',+this.value)"){
 return `<label><div class="between">${label}<b class="red">${unit==='time'?clock(value):value+unit}</b></div><input aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" oninput="this.previousElementSibling.lastElementChild.textContent=${unit==='time'?'clock(+this.value)':"this.value+'"+unit+"'"}" onchange="${code}"></label>`
}
function select(label,k,a,fn="change('"+k+"',+this.value)"){return `<label>${label}<select onchange="${fn}">${opts(a,d[k])}</select></label>`}
function plan(){
 const [lo,hi]=[[60,90],[55,85],[30,70]][d.goal]
 return `${planBasics()}${gearCard()}${starterCard()}${ptSettings()}${athletePlan()}<div class="grid"><div><section><h2>Programming</h2>${range('Plan intensity','load',lo,hi,5,'% 1RM')}<p>${cue()} ${d.goal===0&&d.load<80?'For strength, ACSM highlights loads at or above 80%.':''}</p>
 <p>Personal setting · intensity is a target until a maximum is available. The upper set and rest limits are optional. Target · ${prescription(catalog[0]).r} reps per set. Enter a tested maximum in Library or log a set to estimate loads.</p>
 ${select('First priority','priority',muscles)}</section><section><h2>Rest timers</h2>${soundButton()}${cueHelp()}${range('Heavy sets','rest',180,360,15,'time')}<p>3–6 minutes for ≥80% planned or known maximum, or manually marked heavy work.</p>${range('Other sets','other',30,180,15,'time')}</section>
 <details><summary>Progression & units</summary>${range('Weight increment','step',.5,10,.5,' '+d.unit)}<p>Auto mode · At the same intensity, completing every working set at target with 2+ RIR adds one increment next time. Missing every target removes one. Tested max overrides progression. Power work stays percentage-based.</p>${btn('Switch to '+(d.unit==='lb'?'kg':'lb'),'units()')}</details></div>
 <div><section><h2>Weekly sets</h2>${range('Baseline for all muscles','base',1,20,1,' sets',d.base,'baseline(+this.value)')}${undoVolume?.goal===d.goal?btn('Undo baseline','revertVolume()'):''}<p>Moving the baseline resets muscle targets and warning ranges.</p><details><summary>Individual muscle targets</summary>${muscles.map((m,i)=>range(m,'',1,20,1,'',d.targets[i],`d.targets[${i}]=+this.value;save();render()`)).join('')}
 </details><label><input type="checkbox" ${d.fraction?'checked':''} onchange="change('fraction',this.checked)"> Secondary credit (½ assisting, ¼ minor · edit in Library)</label>
 <details><summary>Set filters · ${basis()}</summary>${countingSwitch()}${range('Minimum known load','min',0,90,5,'%')}${range('Maximum RIR','rir',0,10,1,'')}<p>Filters also use the rep range in Volume bounds. 0% disables the load minimum. RIR 10 allows blank effort. Missing values fail active limits. Warm-ups never count.</p></details></section>
 <details><summary>ACSM guidance · 2026</summary><p>Currier et al., MSSE 58, 851–872. Healthy adults should train all major muscle groups with high effort at least twice weekly. Repeat sessions across the week and review coverage.</p><p>Strength · Prioritize heavy lifts early, full range and 2–3 sets per exercise. Hypertrophy · Aim for 10+ sets per muscle weekly. Returns may taper around 18–20. Eccentric overload may help. Failure is optional.</p><p>Power · 30–70% of maximum, fast lifting and low volume (up to 24 reps per exercise). Forge uses sets of three. Rest limits, progression, fractional credits, rep formulas and time estimates are app settings.</p></details></div></div>`
}

function units(){
 if(d.active)return say('Finish your session before switching units')
 let k=d.unit==='lb'?1/2.20462262:2.20462262,convert=w=>+(w*k).toFixed(2)
 for(let h of [...d.history,...d.templates])for(let x of h.items)for(let s of x.sets){s.w=convert(s.w);if(s.help)s.help=convert(s.help);if(s.startWeight)s.startWeight=convert(s.startWeight)}
 if(d.starter)d.starter.weight=convert(d.starter.weight)
 for(let r of d.body)r.w=convert(r.w)
 for(let n in d.records)d.records[n]=convert(d.records[n])
 for(let c of Object.values(d.rules))if(c.step)c.step=convert(c.step);if(d.goals.w)d.goals.w=convert(d.goals.w);delete d.stock;d.step=k>1?5:2.5;change('unit',k>1?'lb':'kg')
}
function fields(labels){return labels.map(([id,name,v='',type='number'])=>`<label>${name}<input id="${id}" type="${type}" value="${esc(v)}" ${type==='number'?'min="0" step="any"':''}></label>`).join('')}
function train(){
 let h=d.active,weekly=totals()
 if(!h)return `<h1>Train</h1>${gearShortcut()}${ptBlock()}<section><div class="between"><h2>${types[d.goal]} · ${d.load}%</h2>${btn('Edit plan','go(2)','link')}</div><p>${cue()}</p>${timingNote(generate())}${mixControls(generate())}${gapTools(generate())}${preview(generate(),!nextTemplate())}${generate().length?btn('Start planned workout','start(generate(),types[d.goal])','full primary'):''}${btn('Finish my week','finishWeek()','full')}${btn('+ Empty workout or cardio','start([])','full')}</section><section><h2>Saved routines</h2><p>Save your exercise lineup during a workout.</p>${d.templates.map((t,i)=>`<div class="line"><b class="grow">${esc(t.title)}</b>${btn('Start',`repeat(d.templates[${i}])`)}${btn('Delete',`removeEntry('templates',${i})`,'link')}</div>`).join('')}</section>`
 return `<div class="between"><h1>${esc(h.title)}</h1>${btn('Finish','finish()','primary')}</div>
 <div class="between sticky"><div><small>Elapsed</small><b id="elapsed"></b></div>${btn(h.paused?'Resume':'Pause','pause()')}<div><small id="restLabel">Last rest</small><b id="remaining" class="red"></b></div>${btn('Next ↓','focusNext()')}</div>
 ${focusPanel(h)}${sessionBar(h)}${btn('Starting weights','starterForm()','full link')}${ptBlock()}<p>${h.items.length} exercises · ${count(h.items)} sets · ${workTotal(h)} work sets done</p>
 ${h.items.map((x,i)=>{
 let last=past(x)[0],max=maxFor(x)
 if(isHang(x))return `<section id="exercise${i}"><div class="between"><b id="cool${i}"></b><button hidden id="more${i}" onclick="addRest(${i})">+15s</button></div><div class="between"><h2>Dead hang</h2>${btn('Options','options('+i+')','link')}</div>${practiceTools(x,i)}${last?'<small>Last · '+completed(last).map(s=>s.seconds+'s + '+s.w+' '+d.unit).join(' / ')+'</small>':''}${hangUI(h,x,i)}</section>`
 return `<section id="exercise${i}"><div class="between restInfo"><b class="status" id="cool${i}"></b><button hidden id="more${i}" onclick="addRest(${i})">+15s</button></div><div class="between"><h2>${esc(x.name)}</h2>${btn('Options',`options(${i})`,'link')}</div>${practiceTools(x,i)}<p>${x.over?'Progression':trialLabel(x)?'First lift':x.sets.some(s=>s.aimPct)?'Per-set goals':x.load+'%'} · ${muscleLabel(x)} · ${trialLabel(x)?esc(trialLabel(x)):max?'Max '+(+max.toFixed(1))+' '+d.unit:'Check the load below'}<br>${last?'Last · '+completed(last).map(s=>(s.side?sides[s.side]+' ':'')+s.w+'×'+s.r).join(' / '):'First session'}${last?.note?'<br>'+esc(last.note):''}</p>
 <small class="liveCredit">${detailOnly(x)?'Muscle detail only':`${esc(muscleLabel(x))} this week · ${weekly[x.m]} / ${d.targets[x.m]} · ${remainingSets(x.m,weekly[x.m])} left · ${basis()}`}</small>${coachingNote(x)}${liftTools(x,i)}<small id="convert${i}">${converted(x.sets.find(s=>!s.done)?.w)}</small>${bodyHint(h,x)}${panel('Muscle credit',doseCard(x))}${personal(x,h)}${kbNote(x)}<div class="sets"><small>#</small><small>${d.unit}</small><small>Reps</small><small>RIR</small><small>Log</small></div>
 ${x.sets.map((s,j)=>`${aimStrip(x,s,i,j)}<div class="sets ${s.done?'done':''}"><button class="kind" title="Set details" aria-label="Set ${j+1} details" onclick="setOptions(${i},${j})">${s.warm?'W':s.kind?tags[s.kind][0]:j+1}${s.side?sides[s.side][0]:''}</button>${['w','r','rir'].map((k,q)=>`<input type="number" aria-label="${['Weight','Reps','Reps in reserve'][q]} ${j+1}" inputmode="${q?'numeric':'decimal'}" min="0" step="any" placeholder="Load" value="${k==='w'&&loadPrompt(x,s)?'':s[k]}" onfocus="this.select()" oninput="setval(${i},${j},'${k}',this)" ${s.done?'disabled':''}>`).join('')}${setAction(x,s,i,j)}</div>${barKey(x)?`<div class="plateHint" aria-live="polite" id="plate_${i}_${j}">${plateHint(x,s,i,j)}</div>`:''}`).join('')}
 <div class="between">${btn('+ Set',`addSet(${i})`,'link')}${btn('+ Warm-up',`addSet(${i},true)`,'link')}<small>${heavy(x,x.sets.find(s=>!s.done&&!s.warm)||x.sets.at(-1))?'Heavy · '+clock(restFor(x,x.sets.find(s=>!s.done&&!s.warm)||x.sets.at(-1))):clock(restFor(x,x.sets.find(s=>!s.done&&!s.warm)||x.sets.at(-1)))} rest</small></div>
 <details><summary>Notes & effort</summary><label><input type="checkbox" ${x.heavy?'checked':''} onchange="d.active.items[${i}].heavy=this.checked;save();render()"> Heavy working sets</label><textarea placeholder="Exercise notes" oninput="d.active.items[${i}].note=this.value;save()">${esc(x.note)}</textarea><p>Tap a set number for RPE, type, side or timing. RIR means reps left before failure. Use Undo to correct a logged set.</p></details></section>`}).join('')}
 ${btn('+ Add exercise','picker(-1)','full')}${btn('+ Log cardio','cardioForm()','full')}
 ${h.cardio.map((c,i)=>`<div class="line"><span class="grow">${esc(c.name)} · ${c.min} min ·  ${c.mi} mi<small>${esc(c.info)}</small></span>${btn('Remove',`d.active.cardio.splice(${i},1);save();render()`,'link')}</div>`).join('')}
 <label>Session notes<textarea oninput="d.active.notes=this.value;save()">${esc(h.notes)}</textarea></label>
 <div class="row">${btn('Save routine','template()')}${btn('Discard','discard()','link')}</div>`
}
function setval(i,j,k,el){
 let s=d.active.items[i].sets[j];if(k==='w'){s.chooseLoad=el.value==='';delete s.trial;s.weightEdited=true;delete s.borrowed;let hint=$('convert'+i);if(hint)hint.textContent=converted(+el.value);s.unloaded=el.value!==""&&+el.value===0}s[k]=k==='rir'&&el.value===''?'':clamp(el.value,0,k==='rir'?10:9999)
 if(k!=='w'&&s[k]!=='')s[k]=Math.floor(s[k]);save();if(k==="w"){updateSideText(i,j);paintPlates(i,j)}
}
function addSet(i,warm=false){let x=d.active.items[i],s={...x.sets.at(-1),warm,kind:warm?1:0,done:false,rir:''};delete s.id;delete s.began;delete s.seconds
 if(isHang(x)){x.sets.push(freshWork(x.sets.at(-1)));save();render();return}
 if(warm){delete s.pair;s.side=0}
 else if(s.pair){let pair=Math.max(...x.sets.map(t=>t.pair||0))+1;x.sets.push({...s,pair,side:1},{...s,pair,side:2});save();render();return}
 if(warm){let target=s.w*.5;s.w=capWeight(x,+target.toFixed(2));s.chooseLoad=target>0&&!s.w;x.sets.unshift(s)}else x.sets.push(s);delete s.id;delete s.seconds;delete s.began;save();render()}
function logSet(i,j){
 let h=d.active,x=h.items[i],s=x.sets[j],max=maxFor(x)
 if(h.paused)return say('Resume to log sets')
 if(!s.done&&conflictText(x))return say(conflictText(x))
 if(loadPrompt(x,s))return say('Enter a weight or 0 for unloaded work')
 if(isHang(x)&&!s.done&&(s.hangStart||!(s.seconds>0)))return say('Stop the timer and enter seconds held')
 if(!s.r)return say('Enter at least one repetition')
 s.done=!s.done
 if(s.done){
 if(isHang(x))s.hold=true
 s.pieces??=s.side?sidePieces(x):defaultPieces(x)
 if(s.began){s.seconds=Math.round((Date.now()-s.began)/1000);delete s.began}
 s.pct=max?s.w*(s.side&&sharedStack(x)?2:1)/max*100:0
 let heavySet=heavy(x,s),now=Math.max(Date.now(),(timers(h).last?.id||0)+1)
 h.timer={until:now+1000*restFor(x,s),cap:now+1000*(heavySet?360:180),heavy:heavySet,id:now}
 s.id=now;s.restSeconds=restFor(x,s);s.wasHeavy=heavySet;s.restUntil=h.timer.until;s.restAlert=false;chirp(true)
 if(!s.warm&&!s.side&&setGoal(x,s)!==2&&s.w&&max&&s.r<=12&&estimate(s)>max)say('New estimated best · '+estimate(s).toFixed(1)+' '+d.unit)
 }else{delete s.id;delete s.restUntil;delete s.restSeconds;syncTimer(h)}
 save();let y=scrollY;render();scrollTo(0,y)
 if(s.done){announce(x.name+' logged. '+($('focusName')?.textContent||''));$('rotateNext')?.focus?.({preventScroll:true})}
}
function elapsed(h){return Math.max(0,Math.floor(((h.paused||Date.now())-h.time-h.breaks)/1000))}
function tick(){
 let h=d.active;if(!h)return;restSignals(h,Date.now());if(!$('remaining'))return
 let t=timers(h).events.filter(t=>t.until>Date.now()).sort((a,b)=>b.id-a.id)[0]||h.timer,n=t?Math.ceil((t.until-Date.now())/1000):0
 $('remaining').textContent=t?n>0?clock(n):'Ready':'—'
 $('restLabel').textContent=t?.heavy?'Heavy rest':'Rest'
 $('elapsed').textContent=clock(elapsed(h))
 updateRecovery(h)
}
setInterval(tick,500)
function extend(){let t=timers(d.active).events.filter(t=>t.until>Date.now()).sort((a,b)=>b.id-a.id)[0];if(t)addRest(t.i);else say('Log a set to start a timer')}
function pause(){let h=d.active;chirp(!h.paused);if(h.paused){h.breaks+=Date.now()-h.paused;h.paused=0}else h.paused=Date.now();save();render()}
function options(i){
 let x=d.active.items[i]
 popup(x.name,btn('Swap exercise',`picker(${i})`,'full')+btn('Move to top',`d.active.items.unshift(d.active.items.splice(${i},1)[0]);closeSave()`,'full')+btn('Remove last unfinished set',`popSet(${i})`,'full')+btn('Remove exercise',`if(confirm('Remove exercise and its sets?')){d.active.items.splice(${i},1);closeSave()}`,'full link'))
}
function popSet(i){let a=d.active.items[i].sets,j=a.findLastIndex(s=>!s.done);if(a.length>1&&j>=0){let b=bundles(a).find(g=>g.includes(a[j]));if(b.length===2&&b.every(s=>!s.done)){if(a.length>2)for(let s of b)a.splice(a.indexOf(s),1)}else a.splice(j,1)};closeSave()}
function closeSave(){modal.close();save();render()}
let swap=-1
function picker(i){
 swap=i;popup(i<0?'Add exercise':'Replace remaining sets',`<label>Find exercise<input type="search" id="search" oninput="results()"></label><div id="results"></div>`);results()
}
function results(){
 let x=d.active.items[swap]
 $('results').innerHTML=db().map((z,i)=>({z,i})).filter(({z})=>manualEligible(z)&&z.name!==x?.name&&searchLift(z,$('search').value)).sort((a,b)=>preferenceScore(b.z,x)-preferenceScore(a.z,x)).map(({z,i})=>btn(esc(z.name)+'<small>'+muscleLabel(z)+' · '+esc(gearText(z))+'</small>',`choose(${i})`,'full')).join('')||'No matches. Check plan equipment.'
}
function choose(i){
 if(!manualEligible(db()[i]))return say(conflictText(db()[i]))
 let a=d.active.items,x=a[swap],y=exercise(db()[i],x?Math.max(1,plannedCount(x)-workCount(x)):2)
 if(!x)a.push(y);else{y.group=x.group||0;x.sets=x.sets.filter(s=>s.done);a.splice(swap+(x.sets.length?1:0),x.sets.length?0:1,y)}
 closeSave()
}

function template(){let name=prompt('Routine name',d.active.title);if(name&&d.active.items.length){d.templates.push({title:name,items:structuredClone(d.active.items)});save();say('Saved in Train')}}
function repeat(t){repeatAvailable(t)}
function shorten(){smartShorten()}
function discard(){if(confirm('Discard this workout?')){delete d.active;save();go(0)}}
function finish(){
 let h=d.active,n=sum(h.items.map(x=>x.sets.filter(s=>s.done).length))
 if(!n&&!h.cardio.length)return say('Log a set or activity first')
 popup('Finish session',`<p>${workTotal(h)} work sets · ${n} logged rows · ~${Math.round(totalWeight(h))} ${d.unit} moved. Unchecked sets will be dropped.</p>`+fields([['titleField','Name',h.title,'text'],['lengthField','Total minutes',Math.max(1,Math.ceil(elapsed(h)/60),sum(h.cardio.map(c=>c.min)))]])+btn('Save workout','commit()','primary full'))
}
function commit(){
 let h=d.active;if(h.items.some(x=>completed(x).length)){d.varietyStart??=startWeek();delete d.mix;delete d.gapDate}chirp(true);h.title=$('titleField').value||h.title;h.minutes=clamp($('lengthField').value,1,9999)
 h.items=h.items.filter(x=>(x.sets=x.sets.filter(s=>s.done)).length);delete h.timer
 if(h.items.some(x=>completed(x).length)&&!d.history.some(z=>day(z.time)===day(h.time)&&z.items.some(x=>completed(x).length)))d.cycle++;d.history.unshift(h);delete d.active;save();go(3);say('Workout saved')
}
function removeEntry(k,i){if(confirm('Delete this entry?')){d[k].splice(i,1);closeSave()}}

function progressView(){
 let h=d.history,a=h.slice(0,12).reverse(),vol=a.map(totalWeight)
 return `<h1>Progress</h1><div class="row">${btn('Measurements',"$('measure').scrollIntoView()")}${btn('Backups',"$('backups').scrollIntoView()")}${btn('Trends',"$('trends').scrollIntoView()")}</div>${h.length?'<p>Latest · '+date(h[0].time)+' · '+esc(h[0].title)+' · '+Math.round(totalWeight(h[0]))+' '+d.unit+' moved</p>':''}<div class="grid"><div><section><h2>Training history</h2><p>This week · ${sessions()} lift days${d.days?" of "+d.days:""}</p>${durationReport()}<div class="row stats"><div><strong>${h.length}</strong><small>Workouts</small></div><div><strong>${sum(h.map(x=>x.minutes))}</strong><small>Minutes</small></div><div><strong>${sum(h.map(workTotal))}</strong><small>Work sets</small></div></div>
 ${a.length?'<p>Volume · last '+a.length+' sessions ('+d.unit+' × reps)</p>'+chart(vol,a.map(h=>date(h.time))):'<p>Finish a workout to see your history.</p>'}
 ${h.map((x,i)=>`<details><summary>${date(x.time)} · ${esc(x.title)}</summary><p>${x.minutes} min · ${Math.round(totalWeight(x))} ${d.unit} lifted</p>${x.items.map(y=>'<b>'+esc(y.name)+'</b><p>'+y.sets.map(s=>(s.warm?'W ':'')+(isHang(y)?s.seconds+'s · '+hangLoad(x,s)+' (+'+s.w+' '+d.unit+')':loadText(x,y,s)+' × '+s.r+(s.warm?'':' · '+aims[setGoal(y,s)]))+(s.kind?' '+tags[s.kind]:'')+(s.side?' '+sides[s.side]:'')+(s.help?' −'+s.help:'')+(s.rir!==''?' @ '+s.rir+' RIR':'')).join(' / ')+' '+esc(y.note)+'</p>').join('')}${x.cardio.map(c=>'<p>'+esc(c.name)+' · '+c.min+' min · '+c.mi+' mi · '+esc(c.info)+'</p>').join('')}<p>${esc(x.notes)}</p><div class="row">${!d.active&&x.items.length?btn('Repeat',`repeat(d.history[${i}])`):''}${btn('Edit',`editHistory(${i})`)}${btn('Delete',`removeEntry('history',${i})`,'link')}</div></details>`).join('')}</section>
 <section><h2>Personal records</h2><p>Top estimated maximum · Epley, up to 12 reps</p>${db().map((x,i)=>{let a=past(x).flatMap(completed);if(!a.length)return '';return `<div class="line"><b class="grow">${esc(x.name)}</b>${btn(isHang(x)?Math.max(...a.map(s=>s.seconds))+'s':maxFor(x)?maxFor(x).toFixed(1)+' '+d.unit:Math.max(...a.map(s=>s.r))+' reps',`detail(${i})`,'link')}</div>`}).join('')}</section></div>
 <div><section><div class="between"><h2 id="measure">Measurements</h2>${btn('+ Log','bodyLog()','link')}</div><div class="row">${btn("Body composition","openTool(3)")}${btn("Protein","openTool(4)")}</div>${chart(d.body.slice(0,12).reverse().map(x=>x.w),d.body.slice(0,12).reverse().map(x=>date(x.time)))}${d.body.map((b,i)=>`<div class="line"><span class="grow">${date(b.time)} · ${b.w} ${d.unit}<small>${b.waist?'Waist '+b.waist+' in · ':''}${b.bf?b.bf+'% body fat · '+(b.w*(1-b.bf/100)).toFixed(1)+' lean '+d.unit:''}</small></span>${btn('Delete',`removeEntry('body',${i})`,'link')}</div>`).join('')}</section>
 <section><h2 id="backups">Data & backups</h2><p>Forge 22 · <a class="red" href="update.html">Refresh offline app</a></p><p>Last export · ${d.backup?date(d.backup):"none recorded"}. Full backups include photos, notes, measurements, health routines and PT history. Keep the file private. CSV combines sessions on a date and skips existing dates on import. Saved only in this browser. Export before changing devices or clearing site data. Restoring replaces all Forge data.</p>${btn('Export full backup','fullBackup()','full')}${btn('Export sets CSV','download(true)','full')}<label>Restore JSON backup<input type="file" accept=".json" onchange="restoreData(this.files[0])"></label></section></div></div><div id="trends">${varietyTracker()}${btn("Volume","openTool(5)")}${btn("Pace","openTool(6)")}${ptProgress()}${extraProgress()}</div>`
}
function chart(a,dates=[]){return a.length?`<div class="chart">${a.map((x,i)=>`<div title="${esc(dates[i])} · ${x}" style="height:${Math.max(2,x/Math.max(1,...a)*100)}%"></div>`).join('')}</div><div class="between"><small>First · ${+a[0].toFixed(1)}</small><small>Latest · ${+a.at(-1).toFixed(1)}</small></div><details><summary>Chart values</summary><ol>${a.map((v,i)=>'<li>'+esc(dates[i])+' · '+Number(v).toFixed(1)+'</li>').join('')}</ol></details>`:''}
function editHistory(i){
 editing=structuredClone(d.history[i]);popup('Edit session',fields([['dateField','Workout date',localDate(editing.time),'date'],['lengthField','Minutes',editing.minutes]])+editing.items.map((x,j)=>`<b>${esc(x.name)}</b><small>${isHang(x)?'Extra '+d.unit+' / seconds':d.unit+' / reps / RIR'}</small>${x.sets.map((s,k)=>(s.side?'<small>'+sides[s.side]+'</small>':'')+'<div class="row">'+(isHang(x)?['w','seconds']:['w','r','rir']).map(f=>`<label><input aria-label="${f}" type="number" value="${s[f]}" oninput="editing.items[${j}].sets[${k}].${f}=${f==='rir'?"this.value===''?'':":''}clamp(this.value,${f==='r'||f==='seconds'?1:0},${f==='rir'?10:9999})"></label>`).join('')+'</div>').join('')}`).join('')+`<textarea id="memo">${esc(editing.notes)}</textarea>`+btn('Save',`saveEdit(${i})`,'primary full'))
}
function localDate(t){return new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,10)}
function saveEdit(i){
 let t=+new Date($('dateField').value+'T00:00:00');if(!t||t>Date.now())return alert('Select a date up to today.')
 editing.time=t===+new Date(localDate(editing.time)+'T00:00:00')?editing.time:t
 editing.notes=$('memo').value;editing.minutes=clamp($('lengthField').value,1,9999)
 for(let x of editing.items)for(let s of x.sets){let max=maxFor(x);s.pct=max?100*s.w*(s.side&&sharedStack(x)?2:1)/max:0}
 d.history[i]=editing;d.history.sort((a,b)=>b.time-a.time);closeSave()
}

function download(csv){
 let content=JSON.stringify({version:1,forge:d})
 if(csv)content=['Date,Exercise,Weight,Unit,Reps,RIR,Warmup,Side,Seconds,HangLoad,Goal,Pair',...d.history.flatMap(h=>h.items.flatMap(x=>x.sets.map(s=>[localDate(h.time),'"'+x.name.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"',s.w,d.unit,isHang(x)?'':s.r,s.rir,s.warm,sides[s.side||0],s.seconds||'',isHang(x)&&weighAt(h,s)?effectiveWeight(h,x,s):'',s.warm||isHang(x)?'':aims[setGoal(x,s)],s.pair||''].join(','))))].join('\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:csv?'text/csv':'application/json'}));a.download='forge-'+localDate(Date.now())+(csv?'.csv':'.json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}

function detail(i){
 let x=db()[i],a=past(x),best=a.map(y=>strengthPeak(x,y)).filter(Boolean)
 if(isHang(x))return popup(x.name,formCard(x)+doseCard(x)+records(i)+(d.active&&manualEligible(x)?btn('Add to session','addAnatomyLift('+i+')','full'):''))
 popup(x.name,`${formCard(x)}${d.active&&manualEligible(x)?btn('Add to session','addAnatomyLift('+i+')','full'):''}${coach(i)}${doseCard(x)}<p>${muscleLabel(x)} · ${esc(gearText(x))}</p><p>${esc(repRecord(x))}</p><p>Best estimated 1RM · ${best.length?Math.max(...best).toFixed(1)+' '+d.unit:'—'}</p>${fields([['tested','Tested 1RM ('+d.unit+')',d.records[x.name]||'']])}<label><input type="checkbox" id="exclude" ${d.excluded.includes(x.name)?'checked':''}> Exclude from suggestions</label>${btn('Save',`saveDetail(${i})`,'primary full')}${a.map(y=>'<p>'+completed(y).map(s=>(s.side?sides[s.side]+' ':'')+s.w+' × '+s.r).join(' / ')+'</p>').join('')}`)
}
function saveDetail(i){
 saveCoach(i)
 let n=db()[i].name;d.records[n]=clamp($('tested').value,0,9999);d.excluded=d.excluded.filter(x=>x!==n);if($('exclude').checked)d.excluded.push(n);closeSave()
}
function custom(){popup('Add exercise',fields([['customName','Exercise name','','text']])+`<label>Primary muscle<select id="muscle">${opts(muscles,0)}</select></label>${customInventory()}`+btn('Create','makeCustom()','full primary'))}
function makeCustom(){let name=$('customName').value.trim();if(!name||name in Object.prototype||db().some(x=>x.name.toLowerCase()===name.toLowerCase()))return alert('Choose a unique exercise name.')
 d.custom.push(customMove(name,num('muscle')));closeSave()}
const icons=['M3 10 12 3 21 10V21H15V14H9V21H3Z','M2 10V14M5 6V18M8 8V16M8 12H16M16 8V16M19 6V18M22 10V14','M4 5H20V21H4ZM8 3V7M16 3V7M4 10H20M8 15L11 18 16 13','M4 19V12M10 19V6M16 19V10M22 19V3','M3 4H10L12 6 14 4H21V19H14L12 21 10 19H3ZM12 6V21']
function render(){
 closeOldHeelDrafts()
 $('nav').innerHTML=['Today','Train','Plan','Progress','Library'].map((s,i)=>btn(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg>${s}`,`go(${i})`,page===i?'on':'')).join('')
 let same=render.page===page,focus=document.activeElement,open=same?[...(app.querySelectorAll?.('details[open]')||[])].map(e=>e.firstElementChild.textContent):[]
 let idx=same?[...(app.querySelectorAll?.('input,select,button,summary')||[])].indexOf(focus):-1
 render.page=page
 app.innerHTML=[home,train,plan,progressView,library][page]();restoreDrafts()
 for(let e of app.querySelectorAll?.('details')||[])if(open.includes(e.firstElementChild.textContent))e.open=true
 let el=app.querySelectorAll?.('input,select,button,summary')?.[idx]
 if(el&&focus.tagName===el.tagName&&focus.outerHTML.split('value=')[0]===el.outerHTML.split('value=')[0])el.focus({preventScroll:true})
 tick();paintTimer()
}
