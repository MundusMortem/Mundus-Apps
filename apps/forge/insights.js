const allSets=h=>h.items.flatMap(completed),totalWeight=h=>sum(h.items.map(x=>itemWeight(h,x))),totalReps=h=>sum(allSets(h).map(s=>s.hold?0:s.r))
const avg=a=>a.length?+(sum(a)/a.length).toFixed(1):0
const metric=(label,n)=>`<div><strong>${esc(n)}</strong><small>${label}</small></div>`
const panel=(title,body)=>`<details><summary>${title}</summary>${body}</details>`
function checkin(){
 let c=latest()||{}
 popup('Daily check-in',fields([['sleep','Sleep hours',c.sleep??''],['hr','Resting pulse · optional',c.hr||'']])+
 ['Sleep quality','Energy','Motivation','Stress','Soreness'].map((m,i)=>pick('rating'+i,m,['1 · Very low','2 · Low','3 · Moderate','4 · High','5 · Very high'],c.ratings?.[i]??2)).join('')+
 fields([['ache','Joint discomfort or notes',c.ache||'','text']])+
 '<p>Skip these muscles today, including secondary work</p><div class="checks">'+muscles.map((m,i)=>box('avoid'+i,m,c.avoid?.includes(i))).join('')+'</div>'+
 box('lighter','Shorten generated session by 25%',c.easy)+btn('Save check-in','logCheck()','full primary'))
}
function logCheck(){
 let c={day:today(),sleep:value('sleep')===''?null:clamp(num('sleep'),0,24),hr:clamp(num('hr'),0,250),ratings:[0,1,2,3,4].map(i=>num('rating'+i)),avoid:muscles.map((_,i)=>i).filter(i=>checked('avoid'+i)),ache:value('ache'),easy:checked('lighter')}
 d.checks=[c,...d.checks.filter(z=>z.day!==c.day)];closeSave()
}
function readiness(c){
 if(!c)return 'No check-in'
 let [q,e,m,t,s]=c.ratings
 return q+e+m+8-t-s<8?'Consider a lighter session':c.avoid.length||c.ache?'Review discomfort before training':'Check-in saved'
}
function todayTools(){
 let c=latest()
 return `<div class="line"><div class="grow"><b>${esc(splitName())} · ${lightWeek()?'Deload':types[d.goal]}</b><small>${readiness(c)}</small></div>${btn(c?'Edit check-in':'Check in','checkin()')}</div>`
}
let mapMode=0
function countingSwitch(){
 return `<label><input type="checkbox" ${d.filterTargets?'checked':''} onchange="change('filterTargets',this.checked)"> Apply set filters to map, targets and planning</label>`
}
function muscleMap(W=week(),a=totals(W)){
 let freq=[],rest=[],data=[]
 let now=Date.now(),history=(d.active?[d.active,...d.history]:d.history).filter(h=>h.time<=now)
 for(let i=0;i<muscles.length;i++){
 let hit=h=>h.items.some(x=>creditList(x).some(([m])=>m===i)&&countedWork(x)>0)
 freq[i]=new Set(W.filter(hit).map(h=>localDate(h.time))).size
 let last=history.filter(hit).reduce((t,h)=>Math.max(t,h.time),-Infinity)
 rest[i]=Number.isFinite(last)?Math.floor((now-last)/3600000):null
 let ratio=[a[i]/d.targets[i],freq[i]/2,rest[i]===null?0:Math.min(1,rest[i]/48),remainingSets(i,a[i])/d.targets[i]][mapMode]
 data.push(latest()?.avoid.includes(i)?'#a894ff':ratio<=0?'#38363f':ratio<.5?'#883543':ratio<1?'#f24b60':mapMode===3?'#ff344b':'#68d9b4')
 }
 const part=(i,path)=>`<path d="${path}" fill="${data[i]}" stroke="#16151c" stroke-width="1.3"><title>${muscles[i]}</title></path>`
 function figure(back){
 let half=part(5,'M-8 30 Q-28 30 -29 52 L-17 46Z')+part(back?7:6,'M-29 51 Q-34 63 -33 76 L-24 71 L-18 48Z')+
 '<path fill="#56525e" d="M-34 75L-24 71 -35 100 -35 109 -40 114 -43 104Z M-6 201L-7 213 -23 213 -17 201Z M-18 149L-4 150 -5 160 -17 162Z"/>'+
 part(back?3:2,'M-17 101 Q-26 124 -18 148 L-5 151 -1 112Z')+part(8,'M-17 159 Q-22 171 -15 202 L-7 202 -4 160Z')
 if(back)half+=part(1,'M0 23L-10 30 -20 46 -12 74 -15 88 0 92Z')+part(4,'M0 89 Q-19 81 -20 103 Q-16 114 -1 110Z')
 else half+=part(0,'M-1 33L-10 31 -19 47 Q-16 60 -1 55Z')+part(9,'M-1 56L-16 57 -12 79 -16 93 -1 104Z')+part(9,'M-1 57H-9V68H-1ZM-1 69H-9V79H-1ZM-1 80H-9L-1 96Z')
 return `<g transform="translate(${back?161:53} 4)"><ellipse cy="14" rx="10" ry="13" fill="#706c78"/><path d="M-6 22H6V38H-6Z" fill="#56525e"/>${half}<g transform="scale(-1 1)">${half}</g></g>`
 }
 return `<section><div class="between"><h2>Muscle map</h2>${btn('Details','mapBreakdown()','link')}</div>${btn('Muscle coverage','openAtlas()','full')}${pick('mapSelect','View',['Weekly sets','Training frequency','Time since training','Remaining work'],mapMode,'mapMode=+this.value;render()')}
 ${mapMode===3?'<small>Remaining work uses your ten group targets.</small>':pick('heatDepth','Detail',['Individual muscles','Target groups'],Number(heatGroups),'heatGroups=!!+this.value;render()')}
 ${mapMode!==3&&!heatGroups?detailHeat():`<svg viewBox="0 0 214 232" class="anatomy" role="img" aria-label="Front and back muscle activity">${figure(false)+figure(true)}<g text-anchor="middle" fill="#b9b6be" font-size="10"><text x="53" y="230">Front</text><text x="161" y="230">Back</text></g></svg>`}
  ${countingSwitch()}<small>${basis()} · ${W.includes(d.active)?'Includes logged sets in the active workout.':d.active?'Active workout started outside this week.':'Monday–Sunday.'}</small>
 <h3>Target groups</h3><p>${['Red shows partial progress. Green meets the target. Details shows credit by exercise.','Green means two or more training days this week.','Green marks 48+ hours since training. This is a time estimate, not a recovery measurement.','Brighter red means more work remaining. PT replaces the calf target when enabled.'][mapMode]} Purple marks exclusions.</p>
 <div class="maplist">${muscles.map((m,i)=>`<div><i style="background:${data[i]}"></i>${m} <b>${[ptProtect({m:i})?a[i]+' · PT':a[i]+'/'+d.targets[i],freq[i]+'d',rest[i]===null?'—':rest[i]+'h',ptProtect({m:i})?'PT':remainingSets(i,a[i])][mapMode]}</b></div>`).join('')}</div></section>`
}
function filterReason(s){
 if(s.hold)return ''
 if(s.r<d.low||s.r>d.high)return 'outside rep range'
 if(d.min&&!(s.pct>=d.min))return s.pct?'below minimum load':'unknown % of max'
 if(d.rir<10&&(s.rir===''||s.rir==null))return 'missing RIR'
 if(s.rir!==''&&s.rir!=null&&s.rir>d.rir)return 'above RIR limit'
 return ''
}
function qualifies(s){return !filterReason(s)}
function mapBreakdown(){
 let W=week(),a=totals(W),raw=totals(W,false),qualified=totals(W,true)
 let rows=muscles.map((m,i)=>{
 let direct=0,lines=[]
 for(let h of W)for(let x of h.items){
 let weight=creditList(x).find(([k])=>k===i)?.[1],sets=completed(x)
 if(!weight||!sets.length)continue
 let counted=earned(x,d.filterTargets)
 if(x.m===i)direct+=counted.length
 let skipped=d.filterTargets?sets.map(filterReason).filter(Boolean):[]
 lines.push(`<p>${date(h.time)}${h===d.active?' · active':''} · ${esc(x.name)}<small>${sets.length} rows logged · ${counted.length} × ${weight} ${x.m===i?'direct':'secondary'} = ${+(counted.length*weight).toFixed(2)}${skipped.length?' · '+skipped.length+' excluded ('+[...new Set(skipped)].join(', ')+')':''}</small></p>`)
 }
 let [lo,hi]=d.windows[i]||[1,20],status=ptProtect({m:i})?'PT rotation':a[i]>=d.targets[i]?'Met':remainingSets(i,a[i])+' left'
 return `<details><summary>${m} · ${a[i]} · ${status}</summary><small>${direct} direct + ${+(a[i]-direct).toFixed(2)} secondary · ${raw[i]} before filters · ${qualified[i]} qualifying</small>${a[i]>hi?'Above warning threshold':a[i]<lo&&!ptProtect({m:i})?'Below minimum':''}${lines.join('')||'<p>No work sets this week.</p>'}</details>`
 })
 popup('Weekly volume','<p>'+basis()+' · Warm-ups, PT and unlogged sets are excluded. A bilateral set or a matched left/right pair counts once and may also give partial credit to other muscles.</p><small>Plan → Set filters · '+d.low+'–'+d.high+' reps · minimum '+d.min+'% · maximum '+d.rir+' RIR</small>'+rows.join(''))
}
function stats(hist){
 let S=hist.flatMap(allSets),time=sum(hist.map(h=>h.minutes)),r=S.filter(s=>s.rir!==''),pct=S.filter(s=>s.pct)
 return [hist.length,sum(hist.map(workTotal)),sum(hist.map(totalReps)),Math.round(sum(hist.map(totalWeight))),time,time?+(60*sum(hist.flatMap(h=>h.items.map(x=>workCount(x,true))))/time).toFixed(1):0,r.length?avg(r.map(s=>s.rir)):'—',pct.length?avg(pct.map(s=>s.pct))+'%':'—',sum(hist.flatMap(h=>h.cardio.map(c=>c.min)))]
}
const labels=['Sessions','Working sets','Repetitions','Volume','Minutes','Qualifying sets / h','Average RIR','Mean load','Cardio min']
function period(start,end){return d.history.filter(h=>localDate(h.time)>=start&&localDate(h.time)<=end)}
function compareNow(){
 let a=stats(period(value('from1'),value('to1'))),b=stats(period(value('from2'),value('to2')))
 $('comparison').innerHTML='<div class="line"><b class="grow">Metric</b><b> A / B</b></div>'+labels.map((l,i)=>`<div class="line"><span class="grow">${l}</span>${a[i]} / ${b[i]}</div>`).join('')
}
function comparison(){
 let ago=n=>localDate(Date.now()-n*nday)
 return panel('Compare periods',[[55,28],[27,0]].map(([a,b],i)=>'<div class="row">'+fields([['from'+(i+1),'Period '+(i?'B':'A'),ago(a),'date'],['to'+(i+1),'Through',ago(b),'date']])+'</div>').join('')+btn('Compare','compareNow()','full')+'<div id="comparison"></div>')
}
function records(i){
 let x=db()[i],hist=d.history.filter(h=>h.items.some(y=>y.name===x.name)),a=past(x),s=a.flatMap(completed),best={},trend=[],bw=d.body[0]?.w
 if(isHang(x))return '<h3>Dead hang</h3><p>'+s.length+' holds · '+sum(s.map(t=>t.seconds))+' seconds · longest '+Math.max(0,...s.map(t=>t.seconds))+'s</p>'+hist.map(h=>'<p>'+date(h.time)+' · '+h.items.filter(isHang).flatMap(completed).map(t=>t.seconds+'s · '+hangLoad(h,t)).join(' / ')+'</p>').join('')
 for(let t of s)best[t.r]=Math.max(best[t.r]||0,t.w)
 for(let y of a.slice().reverse())trend.push(strengthPeak(x,y))
 let left=s.filter(t=>t.side===1),right=s.filter(t=>t.side===2)
 return `<h3>${esc(x.name)}</h3><p>${esc(repRecord(x))}</p><p>${sum(a.map(y=>workCount(y)))} sets · ${sum(s.map(t=>t.r))} reps · ${hist.length} sessions</p>
 <p>Best single · ${best[1]||'—'} · Best load · ${Math.max(0,...s.map(t=>t.w))} ${d.unit}<br>Best session volume · ${Math.max(0,...hist.map(h=>sum(h.items.filter(y=>y.name===x.name).map(y=>itemWeight(h,y)))))}</p>
 <p>Peak estimated 1RM / bodyweight · ${bw&&Math.max(0,...trend)?(Math.max(...trend)/bw).toFixed(2)+'×':'—'}</p>
 ${trend.length>=3&&trend.at(-1)>0&&trend.at(-1)<=trend.at(-2)&&trend.at(-2)<=trend.at(-3)?'<p>Three sessions without a new estimated high. Review effort, rest and progression.</p>':''}
 <small>Estimated max · last 16 performances, up to 12 reps</small>${chart(trend.filter(Boolean).slice(-16),hist.slice().reverse().flatMap(h=>h.items.filter(y=>y.name===x.name&&strengthPeak(x,y)>0).map(()=>date(h.time))).slice(-16))}
 <p>Left / right reps · ${sum(left.map(t=>t.r))} / ${sum(right.map(t=>t.r))}</p>
 ${Object.entries(best).map(([r,w])=>`<div class="between"><small>${r} reps</small><b>${w} ${d.unit}</b></div>`).join('')}`
}
function analytics(){
 let names=db().map((x,i)=>({x,i})).filter(({x})=>past(x).length)
 return panel('Exercise trends & rep records',names.length?`<label>Exercise<select onchange="$('recap').innerHTML=records(+this.value)">${names.map(({x,i})=>`<option value="${i}">${esc(x.name)}</option>`).join('')}</select></label><div id="recap">${records(names[0].i)}</div>`:'<p>Log a working set to compare lifts.</p>')+comparison()+panel('Session efficiency',d.history.map(h=>{
 let events=allSets(h).filter(t=>t.id).sort((a,b)=>a.id-b.id),gaps=events.slice(1).map((s,i)=>(s.id-events[i].id)/1000)
 let timed=sum(events.map(s=>s.seconds||0)),change=h.items.map(x=>completed(x)).filter(a=>a.length>1&&a.at(-1).w===a[0].w).map(a=>100*(a.at(-1).r/a[0].r-1))
 return `<article><b>${date(h.time)} · ${esc(h.title)}</b><p>${h.planned||'—'} planned / ${h.minutes} actual min · ${stats([h])[5]} sets/h<br>${paceReport(h)}Timed work · ${clock(timed)} · Mean gap between logs · ${Math.round(avg(gaps))}s<br>First to last set at same load · ${change.length?avg(change)+'%':'—'} reps</p></article>`
 }).join('')||'<p>Log a session to see efficiency.</p>')
}
function recoveryReport(){
 let pairs=d.history.map(h=>[h,d.checks.find(c=>c.day===localDate(h.time))]).filter(([h,c])=>c&&c.sleep!=null)
 return panel('Readiness history',`<p>Average logged volume by sleep duration. Differences may reflect exercise choice and session length.</p>`+['Under 7 hours','7 hours or more'].map((l,i)=>{let z=pairs.filter(([h,c])=>+!!(c.sleep>=7)===i);return '<p>'+l+' · '+(z.length?avg(z.map(([h])=>totalWeight(h))):'—')+' '+d.unit+' (n = '+z.length+')</p>'}).join('')+d.checks.map((c,i)=>`<div class="line"><div class="grow"><b>${esc(c.day)}</b><small>${c.sleep??'—'} h · ${c.hr||'—'} bpm · Energy ${c.ratings[1]+1}/5<br>${esc(c.ache)}</small></div>${btn('Delete',`removeEntry('checks',${i})`,'link')}</div>`).join(''))
}
function experiments(){
 return panel('Training experiments',btn('New comparison','newTrial()','full')+d.experiments.map((t,i)=>{
 let [a,b]=[period(t.a,t.b),period(t.c,t.e)]
 let calc=z=>z.map(h=>stats([h])[t.metric]).map(parseFloat).filter(Number.isFinite),u=calc(a),v=calc(b)
 return `<article><h3>${esc(t.name)}</h3><p>${esc(t.note)}</p><small>${labels[t.metric]} per workout</small><p>${esc(t.a)} – ${esc(t.b)} · ${u.length?avg(u):'—'} (n=${u.length})<br>${esc(t.c)} – ${esc(t.e)} · ${v.length?avg(v):'—'} (n=${v.length})</p><b>${u.length&&v.length?'Change '+(avg(v)-avg(u)).toFixed(1):'Waiting for both periods'}</b><p>Workload, sleep, exercise selection and time may confound this comparison.</p>${btn('Delete',`removeEntry('experiments',${i})`,'link')}</article>`
 }).join(''))
}
function newTrial(){popup('New comparison',fields([['trial','What changed?','','text'],['trialNote','Conditions A and B','','text']])+pick('metricField','Measure',labels)+['A start','A end','B start','B end'].map((s,i)=>fields([['dt'+i,s,localDate(Date.now()+[-28,-15,-14,0][i]*nday),'date']])).join('')+btn('Save comparison','saveTrial()','primary full'))}
function saveTrial(){
 let [a,b,c,e]=[0,1,2,3].map(i=>value('dt'+i));if(!a||!value('trial')||!(a<=b&&b<c&&c<=e))return alert('Name the comparison and choose consecutive, non-overlapping periods.')
 d.experiments.unshift({a,b,c,e,name:value('trial'),note:value('trialNote'),metric:num('metricField')});closeSave()
}
function character(){
 if(!d.level)return btn('Enable character sheet',"change('level',true)",'full')
 const h=d.history,S=h.flatMap(t=>t.items.flatMap(x=>earned(x).map(b=>b[0]))),dates=new Set(h.map(x=>day(x.time))),sets=totals(),v=sum(h.map(totalWeight))*(d.unit==='lb'?1:2.20462)
 let milestones=[['Iron Initiate',h.length>=10],['Two Plates',h.some(t=>t.items.some(x=>x.name==='Bench press'&&completed(x).some(s=>s.w*(d.unit==='lb'?1:2.20462)>=225)))],['Gravity Defiant',h.some(t=>t.items.some(x=>x.name==='Pull-up'&&completed(x).some(s=>s.r>=15)))],['The Centurion',h.length>=100],['Balanced Warrior',sets.every((n,i)=>n>=d.targets[i])],['Unbroken',d.days>0&&Array.from({length:12},(_,i)=>new Set(h.filter(x=>Math.floor((startWeek()-x.time)/(7*nday))===i).map(x=>day(x.time))).size>=d.days).every(Boolean)],['Million Pound Club',v>=1e6]]
 let xp=dates.size*100+milestones.filter(x=>x[1]).length*150
 let attrs=[S.filter(s=>s.pct>=80).length,h.flatMap(t=>t.cardio).length*4,h.flatMap(t=>t.items).flatMap(x=>earned(x).filter(b=>!isHang(x)&&savedGoal(x,b[0])===2)).length*3,dates.size*2,h.flatMap(t=>t.cardio).filter(x=>/mobility|stretch/i.test(x.name)).length*5,Math.floor(S.length/5)]
 return panel('Level '+(1+Math.floor(xp/500))+' · Character sheet',`<p>${xp} XP · 100 per training day, 150 per active badge</p><progress value="${xp%500}" max="500"></progress><small>Game scores reflect logged activity only.</small>`+['Strength','Endurance','Power','Consistency','Mobility','Work capacity'].map((m,i)=>m+' · '+Math.min(100,attrs[i])+'<progress max="100" value="'+attrs[i]+'"></progress>').join('')+milestones.map(([n,ok])=>'<div class="line">'+(ok?'◆':'◇')+' '+n+'</div>').join('')+btn('Hide game features',"change('level',false)",'link'))
}
function extraProgress(){return character()+analytics()+recoveryReport()+experiments()+physique()+transfer()}


// Effective resistance is for volume only. Keep the logged external load intact.
function bodyShare(x){
 if(isHang(x))return 1
 let n=x.name.toLowerCase().replace(/[ -]/g,'')
 if(/^(standing|smith|donkey)calfraise$/.test(n))return .85
 if(n.includes('pushup'))return n.includes('knee')?.5:n.includes('incline')?.45:n.includes('decline')?.75:.7
 if(/pullup|chinup|^dip$/.test(n))return 1
 if(/invertedrow|australianrow/.test(n))return .6
 if(/squat|lunge|stepup|calfraise/.test(n)&&!['Gym','Band'].includes(x.e))return .85
 if(x.e!=='Bodyweight'&&!required(x).includes('bw'))return 0
 if(/bridge|hipthrust/.test(n))return .5
 if(/crunch|situp/.test(n))return .4
 if(/legraise|kneeraise/.test(n))return .3
 return 0
}
function weighAt(h,s){
 let time=s?.id||h.time
 return d.body.reduce((a,b)=>b.w>0&&b.time<=time&&(!a||b.time>a.time)?b:a,null)?.w||0
}
function effectiveWeight(h,x,s){
 let added=s.w*(s.pieces??(s.done?1:defaultPieces(x)))
 if(s.w>0&&x.e!=='Bodyweight'&&!sharedBody(x)&&weightKey(x)!=='vest')return Math.max(0,added-(s.help||0))
 let fraction=s.bwPct!=null?s.bwPct/100:bodyShare(x)
 return Math.max(0,(added||0)+weighAt(h,s)*fraction-(s.help||0))
}
function itemWeight(h,x){return isHang(x)?0:sum(completed(x).map(s=>effectiveWeight(h,x,s)*s.r))}
function loadText(h,x,s){
 let w=effectiveWeight(h,x,s)
 if(s.side&&(sharedStack(x)||sharedBody(x)&&weighAt(h,s))&&w)return +w.toFixed(2)+' '+d.unit+' (≈'+compareLoad(h,x,s)+' both sides)'
 return s.w?(s.w+(s.pieces>1?' × '+s.pieces:'')+(w!==s.w?' (≈'+(+w.toFixed(1))+' '+d.unit+' net)':'')): (w?'≈'+(+w.toFixed(1))+' '+d.unit+' BW':(bodyShare(x)||s.bwPct?'BW (no prior weigh-in)':'0'))
}
function bodyHint(h,x){
 let s=x.sets.find(s=>!s.done&&!s.warm)??x.sets[0]
 if(s?.w&&(x.e==='Bodyweight'||weightKey(x)==='vest')&&bodyShare(x))return '<small>Extra load plus estimated bodyweight · '+(weighAt(h,s)?(+effectiveWeight(h,x,s).toFixed(1))+' '+d.unit+' per rep':'missing weigh-in, only added load counted')+'</small>'
 if(!s||s.w||loadPrompt(x,s))return ''
 let pct=s.bwPct??Math.round(bodyShare(x)*100)
 if(!pct)return '<small>For unloaded movements, set a body weight percentage by tapping the set number.</small>'
 return '<small>0 '+d.unit+' · '+pct+'% body weight · '+(weighAt(h,s)?'≈'+(+effectiveWeight(h,x,s).toFixed(1))+' '+d.unit+' per rep':'Log a weigh-in under Progress → Measurements')+' · Tap a set number to adjust</small>'
}

// Each half is mirrored. The log records the movement, not a side.
const frontZones={
 pc:'M1 39L14 38L24 45L22 49Q10 45 1 47Z',
 ps:'M1 47Q11 45 23 50Q21 64 2 60Z',
 da:'M15 37Q31 35 30 55L24 48Z',
 dm:'M22 37Q38 38 35 60L29 55Q31 44 22 37Z',
 bi:'M24 50Q35 60 30 78L26 81Q20 70 24 50Z',
 br:'M32 57L35 60Q37 78 30 82Z',
 bra:'M35 78Q45 83 46 112L42 108L32 83Z',
 wf:'M27 83L33 83L43 112L39 114Q28 98 27 83Z',
 sa:'M11 60L22 55L19 63L12 66L20 64L18 70L11 72Z',
 ra:'M1 62L10 62L10 72L1 72Z M1 73H10V82H1Z M1 83H10L9 92H1Z M1 93H9L3 111H1Z',
 eo:'M11 73L18 70Q15 83 21 96L7 104L11 89Z',
 tf:'M21 97Q27 104 24 123L16 103Z',
 al:'M2 115L13 105L6 141Z',
 gr:'M2 121L6 143L3 156Z',
 rf:'M14 105Q28 132 13 162Q6 132 14 105Z',
 vl:'M20 114Q32 137 20 164L15 167Q22 142 20 114Z',
 vm:'M8 133Q5 149 3 157Q4 170 12 164Z',
 ti:'M17 177Q23 195 15 233L11 231Z',
 fl:'M19 179Q27 196 18 216L16 227Q22 190 19 179Z',
 mg:'M5 177Q0 196 7 205L9 186Z',
 so:'M5 202L10 207L9 227Z'
}
const backZones={
 tu:'M1 25L8 27Q10 34 23 37L12 44L1 45Z',
 tt:'M1 46L13 44L9 58L1 60Z',
 tl:'M1 61L11 57L1 80Z',
 dp:'M15 43Q29 31 31 56L25 51Z',
 dm:'M23 37Q37 39 35 59L30 55Q30 42 23 37Z',
 inf:'M14 45L24 50L10 56Z',
 tm:'M11 56L24 51L22 55L13 59Z',
 ter:'M12 60L22 56L21 62L15 65Z',
 lat:'M11 59L15 66L22 62Q15 79 17 89L6 94L5 77Z',
 es:'M1 82L5 71L6 95L1 103Z',
 long:'M23 52L29 56L29 77Q21 69 23 52Z',
 latT:'M29 56L35 60L36 77L30 71Z',
 med:'M25 73L29 78L31 73L34 81L28 81Z',
 we:'M28 83L36 80Q45 88 46 112L40 114Z',
 gm:'M5 96L18 90Q24 95 24 105Q17 97 5 101Z',
 gx:'M1 107Q12 94 24 106Q27 122 14 124L2 122Z',
 am:'M2 123L8 125L3 151Z',
 bl:'M14 125L24 119Q29 139 18 169L14 151Z',
 st:'M9 125L13 125L13 150L5 169Z',
 sm:'M3 155L8 132L5 165Z',
 mg:'M10 175Q-1 178 5 206Q13 207 12 187Z',
 lg:'M13 176Q24 176 21 201Q14 205 13 192Z',
 so:'M5 207L12 204L14 195L20 203L14 226L9 226Z'
}
function heatFigure(back,cells){
 let zones=back?backZones:frontZones
 let half='<path fill="#383741" d="M0 25H8L9 33L23 38L34 49L36 80L46 110L52 120L51 131L45 133L39 120L39 114L27 91L24 77L22 59L17 79L25 111L24 145L19 170L22 197L15 232L22 243L21 248L7 248L7 233L3 195L4 165L0 116Z"/>'
 for(let [k,path] of Object.entries(zones)){
 let c=cells[k]
 half+='<path data-zone="'+k+'" onclick="heatDetail(\''+k+'\')" fill="'+c.color+'" d="'+path+'"><title>'+atlas[k].name+' · '+c.label+'</title></path>'
 }
 return '<svg viewBox="-56 0 112 252" role="img" aria-label="'+(back?'Back':'Front')+' muscle heat map"><path fill="#565361" d="M-11 14Q-13 1 0 1Q13 1 11 14L9 23L4 29H-4L-9 23Z"/><g stroke="#16151d" stroke-width=".9" stroke-linejoin="round">'+half+'<g transform="scale(-1 1)">'+half+'</g></g></svg>'
}
let heatSide=0,heatGroups=false
function heatDetail(k){
 atlasRange=mapMode===2?-1:0
 let c=heatData(mapMode)[k]
 inspectMuscle(k, ['','This week · '+c.label+' trained',c.n===null?'No logged training':c.label+' since last session'][mapMode])
}
function heatTint(t){
 return 'hsl('+Math.round(330+78*t)+' 92% '+(44+22*t).toFixed(1)+'%)'
}
function heatData(mode){
 let rows=atlasLog(mode===2?-1:0).rows,now=Date.now(),cells={}
 for(let [k,r] of Object.entries(rows)){
 let days=new Set(r.entries.map(e=>localDate(e.time))).size
 let last=r.entries.reduce((t,e)=>Math.max(t,e.time),0)
 let hours=last?Math.floor((now-last)/3600000):null
 let n=[r.total,days,hours][mode]
 let label=mode===2?(hours===null?'—':hours+'h'):mode===1?days+'d':String(n)
 let color='#494853'
 if(last){
 let t=mode===2?1-Math.min(1,hours/96):mode===1?(Math.min(5,n)-1)/4:n<=3?(n-.25)/5.5:.5+(Math.min(n,12)-3)/18
 color=heatTint(t)
 }
 cells[k]={color,label,n,direct:r.direct}
 }
 return cells
}
function detailHeat(){
 let cells=heatData(mapMode),out='',rows='',count=0
 for(let {title,keys} of atlasGroups){
 let group=''
 for(let k of keys){
 let c=cells[k],name=atlas[k].name
 if(c.n!==null&&(mapMode===2||c.n>0))count++
 group+='<button data-muscle="'+k+'" onclick="heatDetail(\''+k+'\')"><i style="background:'+c.color+'"></i><span>'+name+'</span><b>'+c.label+'</b></button>'
 }
 rows+='<div class="heatGroup"><h3>'+title+'</h3>'+group+'</div>'
 }
 let unit=['Estimated sets this week','Training days this week','Hours since last session'][mapMode]
 let scale=[['¼','3','12+'],['1d','3d','5d+'],['96h+','48h','0h']][mapMode]
 for(let i=1;i<=2;i++)if(!heatSide||heatSide===i)out+='<div>'+heatFigure(i===2,cells)+(i===1?'Front':'Back')+'</div>'
 return '<div class="heatBody"><div class="heatSwitch">'+['Both','Front','Back'].map((t,i)=>'<button aria-pressed="'+(heatSide===i)+'" onclick="heatSide='+i+';render()">'+t+'</button>').join('')+'</div><div class="heatFigures">'+out+'</div><div class="heatUnit">'+unit+'<b>'+count+' / '+Object.keys(cells).length+' credited</b></div><div class="heatRamp" style="background:linear-gradient(90deg,'+[0,.25,.5,.75,1].map(heatTint).join(',')+')"></div><div class="heatTicks">'+scale.map(t=>'<span>'+t+'</span>').join('')+'</div><small>Gray · no credit or unmapped area. '+(mapMode===2?'Brighter means more recent. ':mapMode===0?'Colors cap at 12 sets. ':'')+' Tap a region for its logged sets. Both sides show the same estimate.</small><details class="heatMatrix"><summary>All muscles &amp; deep layers ('+Object.keys(cells).length+')</summary><input type="search" aria-label="Filter muscle map" placeholder="Find a muscle or region" oninput="filterHeat(this)"><small hidden>No matching muscles.</small>'+rows+'</details></div>'
}
function filterHeat(input){
 let n=0
 for(let group of input.parentElement.querySelectorAll('.heatGroup')){
 let shown=0
 for(let b of group.querySelectorAll('button')){
 b.hidden=!(group.firstElementChild.textContent+' '+b.textContent).toLowerCase().includes(input.value.trim().toLowerCase())
 if(!b.hidden)shown++
 }
 group.hidden=!shown;n+=shown
 }
 input.nextElementSibling.hidden=!!n
}
