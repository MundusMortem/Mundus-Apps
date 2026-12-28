// Movement families and equipment variants
const families=[
 [0,[5,7],'Barbell','Close-grip bench press|Paused bench press|Decline bench press|Spoto press|Pin bench press|Wide-grip bench press|Larsen press|Barbell floor press'],
 [0,[5,7],'Bodyweight','Incline push-up|Decline push-up|Knee push-up|Archer push-up|Wide push-up|Paused push-up|Staggered push-up|Close-hand push-up'],
 [0,[5,7],'Dumbbell','Neutral-grip press|Decline dumbbell press|Alternating bench press|Squeeze press|Single-arm chest press|Incline neutral press'],
 [0,[],'Gym','Low cable fly|High cable fly|Standing cable fly|Single-arm cable fly|Incline pec deck|Incline cable fly'],
 [0,[5,7],'Band','Band chest press|Band incline press|Banded push-up'],
 [1,[6],'Gym','Neutral pulldown|Underhand pulldown|Wide pulldown|Kneeling pulldown|Single-arm pulldown|High row|Machine low row|Wide cable row|T-bar row|Meadows row|Seal row|Kneeling cable row|Rope row|Assisted pull-up|Assisted chin-up'],
 [1,[6],'Barbell','Pendlay row|Underhand barbell row|Wide barbell row|Landmine row|Yates row|Paused barbell row'],
 [1,[6],'Bodyweight','Neutral pull-up|Wide pull-up|Commando pull-up|Paused chin-up|Scapular pull-up|Underhand inverted row'],
 [1,[6],'Dumbbell','Renegade row|Two-arm row|Gorilla row|Incline wide row|Elbows-out row'],
 [1,[6],'Band','Band pulldown|Low band row|High band row|Single-arm band row'],
 [2,[4],'Barbell','Paused squat|Box squat|High-bar squat|Low-bar squat|Zercher squat|Barbell split squat|Barbell reverse lunge|Barbell walking lunge|Pin squat|Tempo squat'],
 [2,[4],'Dumbbell','Bulgarian split squat|Dumbbell front squat|Dumbbell step-up|Walking lunge|Dumbbell split squat|Lateral lunge|Heel-elevated goblet squat|Dumbbell box squat'],
 [2,[4],'Bodyweight','Forward lunge|Step-down|Heel-elevated squat|Chair squat|Cossack squat|Assisted pistol squat|Pistol squat|Bodyweight reverse lunge|Bodyweight lateral lunge|Skater squat'],
 [2,[4],'Gym','Belt squat|Pendulum squat|Smith squat|Horizontal leg press|Single-leg press|Smith split squat|Smith lunge|V-squat'],
 [2,[4],'Band','Band squat|Band split squat'],
 [3,[4],'Barbell','Stiff-leg deadlift|B-stance Romanian deadlift|Paused Romanian deadlift|Snatch-grip Romanian deadlift|Seated good morning'],
 [3,[4],'Dumbbell','Single-leg dumbbell RDL|Dumbbell stiff-leg deadlift|Dumbbell good morning|Staggered dumbbell hinge'],
 [3,[],'Gym','Lying leg curl|Standing leg curl|Seated leg curl|Single-leg seated curl|Cable leg curl|Glute-ham raise|Single-leg lying curl'],
 [3,[4],'Bodyweight','Hamstring walkout|Single-leg sliding curl|Long-lever bridge|Bodyweight good morning'],
 [3,[4],'Band','Band good morning|Band RDL|Standing band curl'],
 [4,[3],'Barbell','Barbell bridge|Paused hip thrust|Block pull|Deficit deadlift|Rack pull|B-stance hip thrust'],
 [4,[],'Bodyweight','Single-leg bridge|Frog pump|Fire hydrant|Side-lying hip raise|Donkey kick|Single-leg hip thrust|Quadruped hip extension|Clamshell'],
 [4,[],'Gym','Hip abduction|Cable pull-through|Glute drive|Smith hip thrust|Reverse hyperextension|Cable hip abduction|Back extension'],
 [4,[],'Band','Monster walk|Lateral band walk|Band kickback|Band bridge|Band clamshell'],
 [5,[7],'Barbell','Push press|Seated overhead press|Z press|Single-arm landmine press|Kneeling landmine press|Strict press from pins'],
 [5,[7],'Dumbbell','Arnold press|Seated neutral press|Single-arm overhead press|Half-kneeling press|Dumbbell push press|Alternating overhead press'],
 [5,[],'Dumbbell','Front raise|Incline rear fly|Scaption raise|Leaning lateral raise|Seated lateral raise|Prone Y raise|Cuban rotation'],
 [5,[],'Gym','Cable front raise|Machine lateral raise|Reverse pec deck|Cable rear fly|Cable Y raise|Cable external rotation|Cable upright row'],
 [5,[],'Band','Band face pull|Band lateral raise|Band front raise|Band external rotation|Band overhead press'],
 [6,[],'Dumbbell','Incline curl|Concentration curl|Spider curl|Zottman curl|Cross-body hammer curl|Alternating curl|Seated hammer curl|Dumbbell preacher curl|Reverse dumbbell curl'],
 [6,[],'Barbell','Reverse curl|Drag curl|EZ-bar curl|Wide-grip curl|Close-grip curl|Barbell preacher curl'],
 [6,[],'Gym','Bayesian curl|Rope hammer curl|Cable reverse curl|High cable curl|Cable preacher curl|Machine curl|Single-arm cable curl'],
 [7,[],'Gym','Rope pushdown|Cable overhead extension|Reverse-grip pushdown|Single-arm pushdown|Cable skull crusher|Cable kickback extension|Machine dip|Cross-body extension|Straight-bar pushdown'],
 [7,[],'Dumbbell','Triceps kickback|Lying dumbbell extension|Tate press|Single-arm overhead extension|Rolling extension'],
 [7,[],'Bodyweight','Bodyweight triceps extension|Bench dip|Kneeling triceps extension|Close-grip knee push-up'],
 [7,[],'Band','Overhead band extension|Band triceps kickback'],
 [8,[],'Gym','Leg press calf raise|Smith calf raise|Donkey calf raise|Single-leg seated calf raise|Hack squat calf raise'],
 [8,[],'Bodyweight','Bent-knee calf raise|Deficit calf raise|Paused calf raise|Wall calf raise|Pike calf raise'],
 [8,[],'Dumbbell','Seated dumbbell calf raise|Unilateral dumbbell calf raise|Bent-knee dumbbell calf raise'],
 [8,[],'Band','Band plantar flexion'],
 [9,[],'Bodyweight','Bird dog|Crunch|Sit-up|Lying leg raise|Hollow rock|V-up|Heel tap|Side plank dip|Plank shoulder tap|Mountain climber|Hanging leg raise|Flutter kick|Toe touch|Cross crunch|Knee tuck|Reverse sit-up|Bear crawl step|Heel slide'],
 [9,[],'Gym','Pallof press|Cable chop|Cable lift|Machine crunch|Decline crunch|Captain chair knee raise|Cable side bend'],
 [9,[],'Band','Band Pallof press|Band wood chop|Band crunch'],
 [9,[],'Dumbbell','Dumbbell side bend|Weighted sit-up|Dumbbell dead bug|Dumbbell plank drag']
]
for(const [m,other,e,names] of families)for(const name of names.split('|'))if(!catalog.some(x=>x.name===name))catalog.push({name,m,e,other})
const modes=['Auto','Linear','Double progression','Percentage','RIR based','Volume','Rep goal','Manual']
const splits=['Full body','Upper / lower','Push / pull / legs','Custom rotation']
const seed={ptPlans:[],ptLog:[],rules:{},checks:[],experiments:[],profiles:[],split:0,cycle:0,rotation:[],mode:0,block:4,deload:0,extra:0,level:true,weekdays:[1,3,5],photoIds:[],goals:{},windows:[],low:1,high:50,cardioTime:0}
function upgrade(){for(const [k,v] of Object.entries(seed))if(d[k]===undefined)d[k]=structuredClone(v)}
upgrade()
const value=id=>$(id).value, num=id=>+value(id)||0, checked=id=>$(id).checked
const pick=(id,label,items,i=0,fn='')=>`<label>${label}<select id="${id}" onchange="${fn}">${opts(items,i)}</select></label>`
const box=(id,label,v=false)=>`<label><input id="${id}" type="checkbox" ${v?'checked':''}> ${esc(label)}</label>`
const rule=x=>d.rules[x.name]||{},nday=86400000,today=()=>localDate(Date.now()),latest=()=>d.checks.find(c=>c.day===(plannedDate||today()))
function blockWeek(){
 let monday=plannedDate?+dateAt(shiftDate(plannedDate,-((dateAt(plannedDate).getDay()+6)%7))):startWeek()
 return 1+Math.max(0,Math.round((monday-(d.anchor||startWeek()))/(7*nday)))
}
function lightWeek(){return !!d.deload&&!(blockWeek()%d.block)}
function allowed(x){return equipmentMatch(x)}
function creditList(x){
 if(detailOnly(x))return []
 let a=[[x.m,1]]
 if(d.fraction)muscles.forEach((_,i)=>{let v=regionDose(x,i);if(i!==x.m&&v>0)a.push([i,v])})
 return a
}
function focusGroup(){
 let i=d.cycle
 if(d.split===1)return i%2?[2,3,4,8,9]:[0,1,5,6,7]
 if(d.split===2)return [[0,5,7],[1,6],[2,3,4,8,9]][i%3]
 return muscles.map((_,j)=>j)
}
function nextTemplate(){return d.split===3&&d.rotation.length?d.templates.find(t=>t.title===d.rotation[d.cycle%d.rotation.length]):null}
function splitName(){return nextTemplate()?.title||(['Full body',['Upper','Lower'][d.cycle%2],['Push','Pull','Legs'][d.cycle%3],'Full body'][d.split])}
function progression(x){
 let cfg=rule(x),method=cfg.mode??d.mode,a=previousWork(x,past(x).find(y=>workCount(y))),base=prescription(x),max=maxFor(x)
 let s={...base},lo=cfg.lo||6,hi=cfg.hi||10,step=cfg.step||d.step,pct=cfg.pct||d.load
 let reason='Plan target',bonus=0
 if(method===3||cfg.pct){s.w=max?round(max*pct/100):base.w;reason=pct+'% of max'}
 if(method===2)s.r=lo
 if(a.length&&method&&method!==3){
 let ok=a.every(t=>t.r>=lo),last=a[0];s.w=last.w;s.r=last.r
 let advance=method===1&&ok||method===2&&a.every(t=>t.r>=hi)||method===4&&a.every(t=>t.rir!==''&&t.rir>=2&&t.r>=lo)||method===6&&sum(a.map(t=>t.r))>=(cfg.total||24)
 if(advance){s.w+=step;s.r=lo;reason='Target met · add '+step+' '+d.unit}
 else if(method===2){s.r=clamp(Math.min(...a.map(t=>t.r))+1,lo,hi);reason='Build toward '+hi+' reps'}
 else if(method===4&&a.some(t=>t.rir!==''&&t.rir<1)){s.w=Math.max(0,last.w-step);reason='Lower load after 0 RIR'}
 else if(method===5){bonus=ok?1:0;reason=ok?'Add a set if time permits':'Repeat volume'}
 else reason='Repeat last effort'
 }else if(!method&&a.length&&base.w!==a[0].w)reason='Updated from last session'
 if(d.goal===2){s.r=3;pct=clamp(pct,30,70);if(max)s.w=round(max*pct/100)}
 if(lightWeek()){s.w=+(s.w*.9).toFixed(2);reason='Deload · 10% lighter'}
 let hint=trialLoad(x,s.r)
 if(hint){Object.assign(s,hint);reason=hint.w?'Try a comfortable load. Reduce it if form changes.':'No weight fits the trial limit. Choose a lighter implement.'}
 return {s,reason,bonus,pct}
}
function makeExercise(x,n=2,planned=false){
 if(isHang(x))return hangExercise(x,n)
 let {s,reason,bonus,pct}=progression(x)
 if(special(x)&&!past(x).length){
 s={...s,w:0,r:10,chooseLoad:x.e!=='Bodyweight',trial:true};pct=0;bonus=0;reason='Set your own load and reps.'
 }
 return adaptive(x,n,s,bonus,pct,reason,planned)
}
function buildPlan(finish=false,limit=budgetToday(),counts=totals(),gaps=finish?null:gapContext()){
 let check=latest(),skip=check?.avoid||[],left=d.targets.map((v,i)=>remainingSets(i,counts[i])),days=finish?1:Math.max(1,d.days-(previewSessions??sessions()))
 let a=[],budget=Math.max(0,(limit-cardioBudget()-bufferMinutes())*60*(check?.easy?.75:1)-ptMinutes()*60)
 const fit=y=>{while(y.sets.length&&schedule([...a,y]).seconds>budget)trimLast(y);if(y.sets.length)a.push(y)}
 let t=nextTemplate()
 if(t&&!finish){
 for(let x of t.items)if(manualEligible(x)){
 let y=makeExercise(x,Math.max(1,plannedCount(x)));y.group=x.group||0;y.heavy=x.heavy
 if(isHang(x)||(rule(x).mode??d.mode)===7||x.sets.some(s=>s.warm||s.intent!=null&&s.intent!==d.goal)||!y.over&&x.sets.some(s=>s.side||s.intent!=null))y.sets=x.sets.map(freshWork)
 fit(adaptLoads(y))}
 return a}
 let order=(finish?muscles.map((_,i)=>i):focusGroup()).filter(i=>!skip.includes(i))
 let pool=db().filter(x=>!special(x)&&eligible(x)),ctx=rotationContext(),covered=new Set()
 if(gaps)pool=coveragePool(pool,gaps)
 let anchors=new Set(pool.filter(x=>rule(x).pinned).map(x=>x.m))
 let score=i=>(gaps?.trained.has(i)?200:0)+(anchors.has(i)?100:0)+(i===d.priority?50:0)+left[i]/d.targets[i]*10+left[i]/10
 order.sort((a,b)=>score(b)-score(a))
 let due=left.map(n=>finish?n:Math.ceil(n/days))
 let used=new Set()
 for(let round=0;round<10&&budget>0;round++){
 let before=a.length
 for(let i of order){
 if(due[i]<=0||left[i]<=0)continue
 let choices=pool.filter(z=>z.m===i&&!used.has(z.name))
 let rank=z=>(locationProfile()&&!equipped().includes("bw")&&!noKit(z)?1:0)+(rule(z).favorite?20:0)+(past(z).length?4:0)+sum(z.other.map(m=>d.fraction&&due[m]>0?regionDose(z,m):0))-(z.name==='Deadlift'&&a.some(x=>x.m===3)?2:0)
 if(!choices.length)continue
 let n=Math.min(3,Math.ceil(left[i]),Math.max(2,Math.ceil(due[i])))
 if(lightWeek())n=Math.ceil(n/2)
 choices=preferCoverage(choices,gaps,covered)
 if(!choices.length)continue
 let y=makeExercise(rankRotation(choices,ctx,a,rank),n,true);while(plannedCount(y)>Math.min(3,Math.ceil(left[i])))trimLast(y)
 used.add(y.name);fit(y)
 if(y.sets.length&&gaps)for(let [k,v] of detailsFor(y))if(v===1)covered.add(k)
 for(let [m,v] of creditList(y)){left[m]=+(left[m]-v*plannedCount(y)).toFixed(8);due[m]=+(due[m]-v*plannedCount(y)).toFixed(8)}
 if(lightWeek()||y.reduced)due[i]=0
 }
 if(a.length===before)break
 }
 return a
}
function athletePlan(){
 let days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
 return `<details data-draft="program"><summary>Program · ${esc(splitName())} · week ${blockWeek()}</summary>
 ${pick('rotationMode','Split',splits,d.split)}${pick('defaultRule','Default progression',modes,d.mode)}
 <p>Rotations advance after a saved lifting day. A missed day keeps the same workout next. For a custom split, save routines in Train and enter their numbers in order.</p>
 ${d.templates.map((x,i)=>'<small>'+(i+1)+' · '+esc(x.title)+'</small>').join('')}
 ${fields([['orderField','Custom sequence (e.g. 1,2,1)',d.rotation.map(n=>d.templates.findIndex(t=>t.title===n)+1).join(','),'text'],['blockSize','Block length in weeks',d.block],['reserveTime','Minutes reserved for cardio',d.cardioTime]])}
 ${box('deloadOn','Deload in the last week of each block',d.deload)}
 <small id="pendingprogram"></small>${btn('Save program','setProgram()','primary full')}${btn('Export next four weeks · calendar','calendarFile()','full')}${btn('Restart rotation and block','restartProgram()','full')}
 ${btn('Share program','sharePlan()','full')}
 <label>Import Forge program<input type="file" accept=".json" onchange="importProgram(this.files[0])"></label></details>
 <details data-draft="ranges"><summary>Volume bounds & rep filters</summary><p>Minimum / weekly target / warning threshold. Upper bounds flag volume and do not prevent logging.</p>
 ${muscles.map((m,i)=>`<small>${m}</small><div class="row">${fields([['min'+i,'Min',d.windows[i]?.[0]??1],['goal'+i,'Target',d.targets[i]],['max'+i,'Max',d.windows[i]?.[1]??20]])}</div>`).join('')}
 <div class="row">${fields([['loReps','Min reps',d.low],['hiReps','Max reps',d.high]])}</div>
 <small id="pendingranges"></small>${btn('Save ranges','bounds()','full')}</details>`
}
function bounds(){
 delete planDraft.ranges
 d.targets=muscles.map((_,i)=>clamp(Math.round(num('goal'+i)),1,20))
 d.windows=d.targets.map((n,i)=>[clamp(num('min'+i),0,n),clamp(num('max'+i),n,100)])
 d.low=clamp(num('loReps'),1,9999);d.high=clamp(num('hiReps'),d.low,9999);closeSave()
}
function restartProgram(){d.cycle=0;d.varietyStart=startWeek();delete d.mix;d.anchor=startWeek();closeSave()}
function setProgram(){
 let names=value('orderField').split(',').map(x=>d.templates[+x-1]?.title).filter(Boolean)
 if(num('rotationMode')===3&&!names.length)return alert('Choose at least one saved routine.')
 if(d.split!==num('rotationMode'))d.cycle=0
 d.split=num('rotationMode');d.mode=num('defaultRule');d.rotation=names;d.anchor??=startWeek()
 d.block=clamp(Math.round(num('blockSize')),2,52);d.deload=+checked('deloadOn');d.cardioTime=clamp(num('reserveTime'),0,d.limit-5)
 delete planDraft.program
 closeSave();say('Program saved')
}
function calendarFile(){
 let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mundus//Forge//EN']
 for(let i=0;i<28;i++){let t=new Date();t.setDate(t.getDate()+i);let event=onDate(localDate(t));if(!event.lift&&!event.program)continue
 let day=localDate(t).replaceAll('-','')
 lines.push('BEGIN:VEVENT','UID:forge-'+day+'@mundus','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+day,'SUMMARY:Forge '+[event.lift?types[d.goal]+' training':'',event.program?cardioNames[event.program]:''].filter(Boolean).join(' + '),'END:VEVENT')}
 if(lines.length===3)return say('Select calendar days first')
 exportFile('forge.ics',lines.concat('END:VCALENDAR','').join('\r\n'),'text/calendar')
}
function movement(x){
 if(special(x))return [special(x).label,special(x).cue]
 const n=x.name.toLowerCase()
 if(/kettlebell.*swing/i.test(n))return ['Hinge','Drive the bell with your hips and let it float. Keep the arms relaxed.']
 if(/turkish get-up/i.test(n))return ['Get-up','Practice the sequence unloaded before adding a bell.']
 if(/row|pull-up|chin-up|pulldown/.test(n))return ['Pull','Lead with your elbows. Keep the torso steady and return under control.']
 if(/squat|leg press|lunge|step-up/.test(n))return ['Knee dominant','Keep pressure across the foot and let knees follow the toes.']
 if(/deadlift|hinge|good morning/.test(n))return ['Hinge','Move the hips back and keep the resistance close.']
 if(/fly|pec deck/.test(n))return ['Fly','Hold a soft elbow bend as your arms move in an arc.']
 if(/press|push-up|dip/.test(n))return ['Push','Brace the torso and keep wrists aligned with the forearms.']
 return [['Chest','Pull','Knee extension','Knee flexion','Hip work','Shoulder work','Elbow flexion','Elbow extension','Ankle extension','Trunk'][x.m],['Control the stretch and bring the arms together.','Keep shoulders away from ears.','Extend the knee without swinging.','Move through a controlled range without bouncing.','Keep ribs stacked over your pelvis.','Lead with elbows and avoid shrugging.','Hold upper arms steady and bend the elbows.','Keep upper arms stable as elbows extend.','Pause at the top and lower the heel smoothly.','Breathe steadily and control the pelvis.'][x.m]]
}
function coach(i){
 let x=db()[i],c=rule(x),[pattern,cue]=movement(x)
 let alt=db().filter(z=>!special(z)&&!special(x)&&z.m===x.m&&z.name!==x.name&&eligible(z)).sort((a,b)=>Number(movement(b)[0]===pattern)-Number(movement(a)[0]===pattern))
 return `${box('splitDefault','Preload separate left and right rows',sidesDefault(x))}<p>${pattern} · ${/pistol|archer|nordic|push press/i.test(x.name)?'Advanced':x.e==='Barbell'?'Intermediate':'General'}<br>${cue}</p><small ${special(x)?"hidden":""}>Alternatives · ${alt.slice(0,3).map(z=>esc(z.name)).join(', ')||'None for this profile'}</small>
 <div ${special(x)?"hidden":""}>${box('pinLift','Pin as an anchor lift',c.pinned)}</div><details><summary>Progression & cues</summary>${pick('method','Method',['Use plan',...modes],(c.mode??-1)+1)}
 ${fields([['cueField','My cue or machine ID',c.cue||'','text'],['ruleStep','Weight step',c.step||d.step],['rulePct','Override % (0 follows plan)',c.pct||0],['ruleRest','Rest seconds (0 follows plan)',c.rest||0]])}
 <div class="row">${fields([['floorR','Rep floor',c.lo||6],['ceilR','Ceiling',c.hi||10],['sumR','Total',c.total||24]])}</div>
 <div ${special(x)?'hidden':''}>${box('fave','Prefer in workouts',c.favorite)}<p>Target credit · 0 to 1 in ¼ steps. Applies to group totals, including history.</p>
 <div class="checks">${muscles.map((m,j)=>j===x.m?'':fields([['coef'+j,m,regionDose(x,j)]]).replace('step="any"','step="0.25" max="1"')).join('')}</div>
 </div><label>Reference image<input type="file" accept="image/*" onchange="attachImage(this.files[0],'exercise',${i})"></label>${imageSlot('exercise',x.name)}</details>`
}
function saveCoach(i){
 let x=db()[i],lo=clamp(num('floorR'),1,100)
 d.rules[x.name]={sides:checked('splitDefault'),mode:num('method')?num('method')-1:null,step:clamp(num('ruleStep'),.1,100),pct:clamp(num('rulePct'),0,100),rest:clamp(num('ruleRest'),0,360),lo,hi:clamp(num('ceilR'),lo,100),total:clamp(num('sumR'),1,500),pinned:checked('pinLift'),favorite:checked('fave'),cue:value('cueField'),weights:special(x)?undefined:muscles.map((_,j)=>x.m===j?1:clamp(num('coef'+j),0,1))}
}
function restFor(x,s){return heavy(x,s)?clamp(rule(x).rest||d.rest,180,360):clamp(rule(x).rest||d.other,30,180)}

function preferenceScore(z,x){
 if(!x)return Number(!!rule(z).favorite)
 return 100*Number(z.m===x.m)+20*Number(movement(z)[0]===movement(x)[0])+5*Number(!!rule(z).favorite)+2*Number(!!past(z).length)+creditList(z).filter(([m])=>creditList(x).some(([j])=>j===m)).length
}
function setDuration(x){return schedule([x]).seconds}
function goalProfile(i){
 d.byGoal??={}
 d.byGoal[d.goal]={base:d.base,targets:d.targets.slice(),load:d.load,windows:structuredClone(d.windows)}
 let profile=d.byGoal[i]
 if(profile)Object.assign(d,structuredClone(profile))
 else{d.load=[80,70,50][i];if(i===1&&d.targets.every(v=>v===6)){d.base=10;d.targets.fill(10)}}
 change('goal',i)
}
function smartShorten(){
 let h=d.active,n=+prompt('Minutes remaining')
 if(!(n>0))return
 let a=structuredClone(h.items).sort((x,y)=>(y.m===d.priority)-(x.m===d.priority)||creditList(y).length-creditList(x).length)
 let limit=Math.max(0,n-extraMinutes(h.items)-ptMinutes()-Math.max(0,cardioBudget()-sum(h.cardio.map(c=>c.min))))*60
 let keep=a.map(x=>({...x,sets:x.sets.filter(s=>s.done)}))
 for(let [i,x] of a.entries())for(let b of bundles(x.sets)){
 let todo=b.filter(s=>!s.done)
 if(!todo.length)continue
 keep[i].sets.push(...todo)
 if(schedule(keep,{...h,items:keep}).seconds>limit)keep[i].sets.splice(-todo.length)
 }
 a=keep
 a=a.filter(x=>x.sets.length)
 if(!confirm('Keep '+sum(a.map(x=>x.sets.filter(s=>!s.done).length))+' pending sets, with priority and compound exercises first?'))return
 h.items=a;save();render()
}
function paceReport(h){
 let steps=h.items.flatMap((x,i)=>x.sets.filter(s=>s.id&&s.done).map(s=>({...s,index:i}))).sort((a,b)=>a.id-b.id)
 let switches=0,recovery=0
 for(let i=1;i<steps.length;i++){
 let prev=steps[i-1],now=steps[i],gap=Math.max(0,(now.id-prev.id)/1000-(now.seconds||45))
 let rest=Math.min(prev.restSeconds??restFor(h.items[prev.index],prev),gap)
 recovery+=rest
 if(prev.index!==now.index)switches+=gap-rest
 }
 return steps.length<2?'':('Estimated rest '+clock(recovery)+' · Transitions '+clock(switches)+'<br>')
}
function planNotice(items){
 if(d.active)return ''
 let existing=totals(),weeksLeft=Math.max(1,d.days-(previewSessions??sessions())),remaining=sum(d.targets.map((v,i)=>remainingSets(i,existing[i])))
 let shortfall=remaining>sum(items.map(x=>sum(creditList(x).map(([m,v])=>v))*plannedCount(x)))*weeksLeft
 return shortfall?'<p class="note">This pace may leave sets unfinished. Review your time budget, weekly targets and equipment.</p>':''
}


// Trial loads are bounded heuristics for familiar, controlled movements only.
// Each row sets a fraction of body mass and a ceiling in pounds.
const trialRules=[
 [.25,55,'Bench press|Barbell floor press|Bent-over row|Back squat|Box squat|Hip thrust'],
 [.2,45,'Incline bench press|Close-grip bench press|Paused bench press|Front squat|Paused squat|High-bar squat|Low-bar squat|Underhand barbell row'],
 [.3,70,'Deadlift|Sumo deadlift|Romanian deadlift|Trap bar deadlift'],
 [.12,30,'Overhead press|Barbell curl|EZ bar curl'],
 [.075,18,'Dumbbell press|Incline dumbbell press|Floor press|Neutral-grip press|Single-arm chest press|Single-arm row|Chest-supported row|Two-arm row|Dumbbell RDL|Dumbbell calf raise|Kettlebell row|Single-arm kettlebell row|Kettlebell floor press|Single-arm kettlebell floor press|Kettlebell suitcase march'],
 [.1,25,'Goblet squat|Heel-elevated goblet squat|Dumbbell hip thrust|Kettlebell goblet squat|Kettlebell glute bridge|Kettlebell calf raise'],
 [.15,35,'Kettlebell deadlift|Kettlebell Romanian deadlift|Kettlebell sumo deadlift'],
 [.045,12,'Dumbbell curl|Hammer curl|Shoulder press|Reverse lunge|Dumbbell split squat|Walking lunge|Dumbbell step-up|Overhead extension|Kettlebell overhead press|Kettlebell horn curl|Kettlebell triceps extension|Kettlebell reverse lunge|Kettlebell split squat'],
 [.025,6,'Lateral raise|Reverse fly|Dumbbell fly|Weighted crunch']
]
const trials=new Map(trialRules.flatMap(([ratio,cap,names])=>names.split('|').map(n=>[n,{ratio,cap}])))
const trialLevels=['New or returning','Regular lifting','Experienced']
function trialLoad(x,reps,profile=d.starter){
 let spec=trials.get(x.name),key=weightKey(x)
 if(!profile||!spec||!['bb','db','kb','ez','trap'].includes(key)||maxFor(x)||past(x).length||(rule(x).mode??d.mode)===7)return null
 let unit=d.unit==='kg'?0.45359237:1
 let amount=Math.min(spec.cap*unit,profile.weight*spec.ratio*[.75,1,1.15][profile.level])*Math.min(1,12/reps)
 if(lightWeek())amount*=.9
 let step=rule(x).step||d.step
 let w=configuredBar(x)||locationProfile()?.loads?.[key]?.length?capWeight(x,amount):+(Math.floor((amount+1e-7)/step)*step).toFixed(2)
 return {w,chooseLoad:!w,trial:true}
}
function loadBasis(x){
 let k=weightKey(x)
 return k==='db'?(/goblet|hip thrust|overhead extension|weighted crunch/i.test(x.name)?'one dumbbell':'per hand'):k==='kb'?'one bell':'including bar'
}
function trialLabel(x){
 let s=x.sets.find(t=>!t.warm)
 if(!s?.trial||s.aimPct)return ''
 if(s.borrowed)return 'Trial · '+s.w+' '+d.unit+' · '+x.reason
 if(special(x))return 'Choose your own load and reps'
 return s.chooseLoad?'Choose a lighter implement or leave unloaded':'Trial · '+s.w+' '+d.unit+' · '+loadBasis(x)
}
function starterCard(){
 return '<section><div class="between"><h2>Starting weights</h2>'+btn(d.starter?'Edit weights':'Set up','starterForm()')+'</div><small>'+(d.starter?trialLevels[d.starter.level]+' · Trial loads for new lifts only':'Use body weight and experience to prefill new free-weight exercises.')+'</small></section>'
}
function starterForm(){
 let p=d.starter,latest=d.body[0]?.w
 popup('Starting weights',`<p>For adult lifters. Start light and check your form. Lower or clear any suggestion that feels difficult or uncomfortable.</p>
 ${fields([['startMass','Body weight ('+d.unit+')',p?.weight??latest??'']])}
 ${latest?btn('Use latest weigh-in · '+latest+' '+d.unit, "useWeighIn()" ,'link'):''}
 ${pick('startLevel','Lifting experience',trialLevels,p?.level??0,'trialPreview()')}
 <div id="trialSample"></div>
 <p>Forge scales trial loads by body weight and experience, then caps them for each exercise. They don’t predict your maximum. Check the actual bar weight. Your logged sets and tested max take priority.</p>
 <small>Saved on this device and in full backups. Your gym and program shares exclude this profile. Save for future workouts or apply to eligible sets now.</small>
 <div id="applyStarter"></div>
 ${btn(d.active?'Save for future workouts':'Save starting weights','saveStarter()','primary full')}
 ${p?btn('Turn off and remove profile','delete d.starter;closeSave()','full link'):''}`)
 $('startMass').oninput=trialPreview
 trialPreview()
}
function useWeighIn(){$('startMass').value=d.body[0].w;trialPreview()}
function starterInput(){
 let weight=num('startMass'),level=num('startLevel'),kg=weight*(d.unit==='kg'?1:.45359237)
 return kg>=25&&kg<=500&&trialLevels[level]?{weight,level}:null
}
function trialStatus(x,s){
 if(!allowed(x))return 'Outside selected equipment'
 if(maxFor(x)||past(x).length)return 'Using your max or training history'
 if((rule(x).mode??d.mode)===7)return 'Manual weights'
 if(!s)return x.e==='Bodyweight'?'Bodyweight':'No estimate for this movement'
 if(s.w)return s.w+' '+d.unit+' · '+loadBasis(x)
 let gym=locationProfile(),weights=gym?.loads?.[weightKey(x)]
 return weights?.length?'Lightest listed weight ('+Math.min(...weights)+' '+gym.unit+') exceeds the trial target':'Below your '+(rule(x).step||d.step)+' '+d.unit+' increment'
}
function starterReview(p){
 let changes=[],rows=[],items=d.active?.items||generate()
 for(let x of items){
 let fixed=d.active&&x.sets.some(s=>s.done&&!s.warm)
 let pending=x.sets.filter(s=>!s.done&&!s.warm&&!s.weightEdited&&!s.borrowed&&(s.trial||!s.w))
 let hint=trialLoad(x,(pending[0]||x.sets[0])?.r||1,p)
 let status=trialStatus(x,hint)
 if(fixed)status='Already started · unchanged'
 else if(hint&&allowed(x)){
 if(!pending.length)status='Existing weights kept'
 else{
 let count=0
 for(let set of pending){
 let next=trialLoad(x,set.r,p)
 if(!next?.w||d.active&&set.w===next.w)continue
 count++
 changes.push({x,set,next})
 }
 if(d.active&&!count&&hint.w)status+=' · already set'
 else if(count)status+=' · '+count+(count===1?' set':' sets')
 }
 }
 rows.push('<div class="line"><div class="grow"><b>'+esc(x.name)+'</b><small>'+esc(status)+'</small></div></div>')
 }
 return {changes,rows}
}
function trialPreview(){
 let p=starterInput(),sample=$('trialSample'),apply=$('applyStarter')
 apply.innerHTML=''
 if(!p){sample.textContent='Enter your current body weight in '+d.unit+'.';return}
 let {changes,rows}=starterReview(p),n=changes.length,examples=[],blocked=[]
 for(let x of db().filter(allowed)){
 if(!trials.has(x.name))continue
 let hint=trialLoad(x,progression(x).s.r,p)
 let line='<div class="line"><div class="grow"><b>'+esc(x.name)+'</b><small>'+esc(trialStatus(x,hint))+'</small></div></div>'
 ;(hint?.w?examples:blocked).push(line)
 }
 let opened=$('allTrials')?.open
 let summary=n?(n===1?'1 set':n+' sets')+(d.active?' can be updated':' will be prefilled'):'No new weights to apply'
 sample.innerHTML='<p><b>'+(d.active?'Current workout':'Next workout')+' · '+esc(gearLabel())+'</b></p><strong>'+summary+'</strong>'+
 (rows.join('')||'<p>No exercises scheduled.</p>')+
 '<details id="allTrials" '+(opened?'open':'')+'><summary>Examples with your equipment</summary><small>'+examples.length+' available · '+blocked.length+' without a new suggestion</small>'+
 (examples.concat(blocked).join('')||'<p>No supported free-weight exercises match this equipment. Check your gym selection.</p>')+'</details>'+
 '<small>Rounding and exercise limits can keep weights the same when you change your profile.</small>'
 if(d.active&&n)apply.innerHTML=btn('Save & apply to current workout','saveStarter(true)','primary full')
}
function saveStarter(apply=false){
 let p=starterInput()
 if(!p)return say('Check your body weight and unit')
 let {changes}=starterReview(p)
 if(apply&&d.active)for(let {x,set,next} of changes){
 Object.assign(set,next)
 x.reason='Trial weight · adjust for comfort and form'
 }
 d.starter=p;closeSave()
 let count=changes.length
 say(d.active&&!apply?'Saved for future workouts':count?count+(count===1?' set':' sets')+(d.active?' updated':' prefilled'):'Profile saved · no eligible sets')
}
