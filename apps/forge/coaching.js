// The stored set rows remain the source of individual loads, repetitions and rest events.
function bundles(rows){
 let groups=[],waiting=new Map()
 for(let s of rows){
 if(!s.side){groups.push([s]);continue}
 let key=(s.warm?'warm':'work')+':'+(s.pair||0)
 if(!waiting.has(key))waiting.set(key,[[],[],[]])
 let q=waiting.get(key),other=q[3-s.side]?.shift()
 if(other)other.push(s)
 else {let a=[s];groups.push(a);q[s.side]?.push(a)}
 }
 return groups
}
const completeBundle=b=>!b[0].side||b.length===2
const earned=(x,filter=false)=>bundles(x.sets).filter(b=>completeBundle(b)&&b.every(s=>s.done&&!s.warm&&s.r>0&&(!filter||qualifies(s))))
const workCount=(x,filter=false)=>earned(x,filter).length
const workTotal=h=>sum(h.items.map(x=>workCount(x)))
const plannedCount=x=>bundles(x.sets.filter(s=>!s.warm)).filter(completeBundle).length
const autoSides=new Set((
 'Split squat|Reverse lunge|Step-up|Single-leg hinge|Cable kickback|Band abduction|Self-resisted curl|Archer push-up|Alternating bench press|Renegade row|Gorilla row|Meadows row|'+
 'Barbell split squat|Barbell reverse lunge|Barbell walking lunge|Bulgarian split squat|Dumbbell step-up|Walking lunge|Dumbbell split squat|Lateral lunge|Forward lunge|Step-down|Cossack squat|Assisted pistol squat|Pistol squat|Bodyweight reverse lunge|Bodyweight lateral lunge|Skater squat|Smith split squat|Smith lunge|Band split squat|B-stance Romanian deadlift|Staggered dumbbell hinge|Standing leg curl|Cable leg curl|Standing band curl|B-stance hip thrust|Fire hydrant|Side-lying hip raise|Donkey kick|Quadruped hip extension|Clamshell|Hip abduction|Cable hip abduction|Band kickback|Band clamshell|'+
 'Half-kneeling press|Kneeling landmine press|Alternating overhead press|Lateral raise|Cable lateral raise|Front raise|Scaption raise|Leaning lateral raise|Seated lateral raise|Cable front raise|Cable external rotation|Band external rotation|'+
 'Dumbbell curl|Hammer curl|Incline curl|Concentration curl|Spider curl|Zottman curl|Cross-body hammer curl|Alternating curl|Seated hammer curl|Dumbbell preacher curl|Reverse dumbbell curl|Bayesian curl|Cable kickback extension|Cross-body extension|Triceps kickback|Band triceps kickback|'+
 'Side plank dip|Pallof press|Cable chop|Cable lift|Cable side bend|Band Pallof press|Band wood chop|Dumbbell side bend|Dumbbell plank drag|Kettlebell row|Kettlebell high pull|Kettlebell reverse lunge|Kettlebell split squat|Kettlebell lateral lunge|Kettlebell clean|Kettlebell clean and press|Kettlebell snatch|Half-kneeling kettlebell press|Kettlebell suitcase march|Kettlebell side bend|Kettlebell Turkish get-up|Kettlebell windmill|'+
 'Dumbbell wrist curl|Dumbbell wrist extension|Dumbbell finger curl|Band pronation|Band supination|Band ankle eversion|Band ankle inversion|Side-lying hip adduction|Cable hip adduction|Standing band hip flexion|Band internal rotation'
).split('|'))
function sidesDefault(x){
 return !isHang(x)&&(rule(x).sides??(autoSides.has(x.name)||/(?:^| )(single[- ](arm|leg)|unilateral|self-resisted) /i.test(x.name)))
}
// A shared stack is divided between limbs. A per-hand entry is already a limb load.
const sharedStack=x=>/^(single-leg |single-arm |seated |standing |lying |horizontal )*(leg extension|leg press|leg curl|seated curl|lying curl|chest press|machine shoulder press|machine curl|machine lateral raise|hip abduction|hip adduction)$/i.test(x.name)
function sharedBody(x){
 return /^(standing|smith|donkey|dumbbell|barbell|kettlebell|kettlebell single-leg|unilateral dumbbell|bent-knee dumbbell) calf raise$/i.test(x.name)||x.e==='Bodyweight'&&/squat|calf raise|pull-up|chin-up|push-up|dip|bridge|step-up|lunge|inverted row/i.test(x.name)
}
function compareLoad(h,x,s){
 let load=effectiveWeight(h,x,s)
 return +(load*(s.side&&(sharedStack(x)||sharedBody(x))?2:1)).toFixed(2)
}
function sidePieces(x){return /lunge|split squat|step-up|dumbbell RDL|staggered dumbbell hinge/i.test(x.name)?defaultPieces(x):1}
function floorLoad(x,w){
 let step=rule(x).step||d.step
 return capWeight(x,locationProfile()?.loads?.[weightKey(x)]?.length?w:+(Math.floor(w/step+1e-7)*step).toFixed(2))
}
function expandPair(x,s,pair){
 let w=sharedStack(x)?floorLoad(x,s.w/2):s.w
 return [1,2].map(side=>({...s,pair,side,w,chooseLoad:s.chooseLoad||!!s.w&&!w,oldPieces:s.pieces??defaultPieces(x),pieces:sidePieces(x)}))
}
function trimLast(x){
 let last=x.sets.at(-1)
 if(last?.pair)x.sets=x.sets.filter(s=>s.pair!==last.pair)
 else x.sets.pop()
}
function previousWork(x,y){
 if(!y)return []
 return earned(y).map(b=>{
 let s=b.reduce((a,t)=>a.w<t.w||a.w===t.w&&a.r<t.r?a:t)
 return {...s,intent:s.intent??y.goal,w:s.w*(s.side&&sharedStack(x)?2:1),r:Math.min(...b.map(t=>t.r)),rir:b.some(t=>t.rir===''||t.rir==null)?'':Math.min(...b.map(t=>t.rir))}
 })
}
function strengthPeak(x,y){
 if(isHang(x)||x.e==='Bodyweight')return 0
 return Math.max(0,...previousWork(x,y).filter(s=>s.r<=12&&!s.help&&s.intent!==2&&!(s.intent==null&&y.goal===2)).map(estimate))
}
function repRecord(x){
 if(isHang(x))return ''
 let best=past(x).flatMap(completed).sort((a,b)=>b.r-a.r||b.w-a.w)[0]
 if(!best)return ''
 return 'Rep best · '+best.r+' × '+(best.w?(x.e==='Bodyweight'?'BW + ':'')+best.w+' '+d.unit+(weightKey(x)==='db'?' per hand':''):x.e==='Bodyweight'?'body weight':'unloaded')+(best.side?' · '+sides[best.side]:'')+(best.r>12?' · high reps tracked separately':'')
}
const transfers=[
 ['Push-up','Bench press',.5],['Push-up','Dumbbell press',.2],
 ['Bench press','Incline bench press',.7],['Incline bench press','Bench press',.8],
 ['Bench press','Dumbbell press',.32],['Dumbbell press','Bench press',1.25],
 ['Dumbbell press','Incline dumbbell press',.75],['Dumbbell press','Floor press',.8],
 ['Back squat','Front squat',.6],['Front squat','Back squat',.8],
 ['Deadlift','Romanian deadlift',.55],['Romanian deadlift','Deadlift',.75],
 ['Romanian deadlift','Dumbbell RDL',.32],['Dumbbell curl','Hammer curl',.8],
 ['Hammer curl','Dumbbell curl',.8],['Overhead press','Shoulder press',.3],
 ['Barbell curl','Dumbbell curl',.35],['Bent-over row','Two-arm row',.35]
]
function borrowed(x){
 if(d.records[x.name]||past(x).length)return null
 for(let [name,to,ratio] of transfers){
 if(to!==x.name)continue
 for(let h of d.history){
 if(h.time>Date.now())continue
 let y=h.items.find(t=>t.name===name)
 if(!y)continue
 let loads=completed(y).filter(t=>!t.side&&!t.help&&t.r>=5&&t.kind!==3&&t.kind!==5&&t.intent!==2)
 .map(t=>name==='Push-up'?(weighAt(h,t)?effectiveWeight(h,y,t):0):t.w).filter(w=>w>0)
 if(!loads.length)continue
 let w=floorLoad(x,Math.min(...loads)*ratio)
 if(w>0)return {w,source:name,ratio}
 }
 if(name!=='Push-up'&&d.records[name]>0){
 let w=floorLoad(x,d.records[name]*.65*ratio)
 if(w>0)return {w,source:name+' tested max',ratio:.65*ratio}
 }
 }
 return null
}
const aims=['Strength','Growth','Power']
const goalspec=[ [3,6,82.5],[8,12,70],[2,5,50] ]
function setGoal(x,s){return s.intent??x.goal??d.goal}
function doseGoal(x,g){
 let [lo,hi,pct]=goalspec[g]
 if(g===d.goal)pct=clamp(rule(x).pct||d.load,...[[80,90],[60,80],[30,70]][g])
 let recent=past(x).map(y=>previousWork(x,y).filter(t=>setGoal(y,t)===g)).find(a=>a.length)||[]
 let reps=[5,10,3][g],delta=0
 if(recent.length){
 let min=Math.min(...recent.map(t=>t.r)),easy=recent.every(s=>s.rir!==''&&s.rir>=2),hard=recent.some(s=>s.rir!==''&&s.rir<=0)
 if(min<lo||hard){reps=lo;delta=-1}
 else if(min>=hi&&easy){reps=lo;delta=1}
 else reps=clamp(min+(easy?1:0),lo,hi)
 }
 if(g===0)reps=Math.min(reps,pct>=88?3:pct>=85?4:6)
 if(lightWeek())delta=Math.min(0,delta)
 return {reps,pct,delta,recent}
}
function adaptive(x,n,s,bonus,pct,reason){
 let g=d.goal,cfg=rule(x),mode=cfg.mode??d.mode,hint=borrowed(x),peak=maxFor(x)
 let auto=!mode&&(!cfg.lo&&!cfg.hi||cfg.lo===6&&cfg.hi===10)
 let reduced=false
 if(auto){
 let a=doseGoal(x,g),last=a.recent[0],step=cfg.step||d.step
 s.r=a.reps
 if(!cfg.pct)pct=a.pct
 let suggested=peak?round(peak*pct/100):s.w
 if(last&&!cfg.pct&&!d.records[x.name]){
 suggested=last.w
 if(a.delta<0){
 suggested=Math.max(0,last.w-step)
 reduced=true
 if(n>1)bonus=-1
 reason='Below range or no reserve · reduce work'
 }else if(a.delta>0&&n<3&&a.recent.length<=n&&!lightWeek()){
 bonus=1
 reason='Top of range with reserve · add a set at the same load'
 }else if(a.delta>0){
 if(last.w)suggested=last.w+step
 reason=last.w?'Top of range with reserve · increase load':'Top of range · consider a harder variation'
 }else reason='Build reps within range at the previous load'
 if(g===2&&peak)suggested=Math.min(suggested,peak*.70)
 }
 if(g===2&&peak&&(!last||last.w>peak*.7))suggested=peak*pct/100
 if(g===2&&!peak&&s.trial&&s.w)s.w=floorLoad(x,s.w*.6)
 if(!s.trial&&(peak||last)){
 s.w=floorLoad(x,suggested*(lightWeek()?.9:1))
 if(!s.w&&(peak||last?.w))s.chooseLoad=true
 }
 if(lightWeek())reason='Lighter week · reduced work'
 }
 if(hint){
 s.w=g===2?floorLoad(x,hint.w*.6):hint.w;s.borrowed=true;s.trial=true;s.chooseLoad=!s.w
 reason='Trial from '+hint.source+' · '+Math.round(hint.ratio*(g===2?60:100))+'% of reference load, rounded down. Verify before lifting.'
 }
 s.intent=g
 if(g===2){s.r=clamp(s.r,2,5);pct=clamp(pct,30,70)}
 let rows=Array.from({length:Math.max(1,Math.min(n+bonus,g===2?Math.floor(24/s.r):Infinity))},()=>({...s}))
 if(sidesDefault(x))rows=rows.flatMap((s,i)=>expandPair(x,s,i+1))
 return adaptLoads({...x,sets:rows,load:lightWeek()?pct*.9:pct,goal:g,heavy:false,note:'',reason,reduced})
}
function switchAim(i,j,g){
 let x=d.active.items[i],s=x.sets[j]
 if(s.done||s.warm||isHang(x)||!aims[g])return
 let group=bundles(x.sets).find(b=>b.includes(s))
 if(group.some(t=>t.done))return say('Undo the logged side before changing the pair')
 let a=doseGoal(x,g),max=maxFor(x)
 for(let t of group){
 t.intent=g;t.r=a.reps;t.aimPct=a.pct
 if(t.weightEdited)continue
 t.startWeight??=t.w
 if(max){
 let w=floorLoad(x,max*a.pct/100/(t.side&&sharedStack(x)?2:1))
 t.w=w;t.chooseLoad=!w;delete t.trial;delete t.borrowed
 }else if(t.startWeight){t.w=floorLoad(x,t.startWeight*(g===2?.6:1));t.chooseLoad=!t.w}
 }
 save();render()
}
function aimStrip(x,s,i,j){
 if(s.warm)return ''
 let g=setGoal(x,s)
 let disabled=s.done||s.pair&&x.sets.some(t=>t.pair===s.pair&&t.done)
 return '<div class="aimHead goal'+g+'"><select aria-label="Goal for set '+(j+1)+'" '+(disabled?'disabled':'')+' onchange="switchAim('+i+','+j+',+this.value)">'+opts(aims,g)+'</select><small id="sideInfo'+i+'_'+j+'">'+aimText(x,s)+'</small></div>'
}
function coachingNote(x){
 let count=workCount(x),pending=completed(x).filter(s=>s.side).length-earned(x).filter(b=>b.length===2).length*2
 return (repRecord(x)?'<small>'+esc(repRecord(x))+'</small>':'')+(x.sets.some(t=>t.side)?'<small>'+count+' credited sets · '+pending+' unmatched sides. One pair earns one set.</small>':'')+
 panel('How targets work','<p>Set colors show the selected goal. Strength 3–6 reps, growth 8–12, power 2–5 fast reps. Stop power work as speed drops. These are starting ranges. Use only movements safe to accelerate. Changing goals keeps manually entered weights and updates both sides of a pair.</p><p>Automatic progression uses completed sets, reps and reps in reserve. Log reserve to help adjust the next session. Above 12 reps Forge tracks a rep best instead of estimating a new max. Power sets are excluded from max estimates.</p><p>A shared stack or supported body weight on one side shows a doubled two-side comparison. This is a simple load comparison, not a predicted lift. Dumbbell loads are per hand. Volume uses actual logged resistance. Related-lift trials are conservative Forge estimates, not measured maxes.</p><a class="refLink" href="https://pubmed.ncbi.nlm.nih.gov/41843416/" target="_blank" rel="noopener">ACSM resistance training review ↗</a>')
}
function updateSideText(i,j){
 let x=d.active.items[i],s=x.sets[j],el=$('sideInfo'+i+'_'+j)
 if(s.side&&el&&!s.warm)el.textContent=aimText(x,s)
}

function aimText(x,s){
 let g=setGoal(x,s),a=goalspec[g],unit=d.unit,side=s.side?sides[s.side]+' · ':''
 let comp=s.side&&((sharedBody(x)&&weighAt(d.active,s))||(sharedStack(x)&&s.w))?' · ≈'+compareLoad(d.active,x,s)+' '+unit+' both sides':''
 return side+a[0]+'–'+a[1]+' reps'+(g===2?' · fast, stop if slowing':'')+comp
}
