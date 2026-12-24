// Exercise selection is deterministic. Previewing a day never advances the rotation.
const varietyNames=['Consistent','Moderate','Balanced','High','Surprise me']
const varietyNotes=[
 'Keep familiar lifts. Shuffle only when you ask.',
 'Keep the main lifts and rotate some accessories.',
 'Aim to keep about 60% of lifts and rotate 40%, favoring familiar main lifts.',
 'Rotate most movements and regularly revisit familiar lifts.',
 'Explore less-used alternatives at every opportunity.'
]
const varietyLevel=()=>d.variety??2
const varietyWeeks=()=>d.varietyWeeks??6
const rotationDay=()=>plannedDate||today()
const shuffleNumber=()=>d.mix?.day===rotationDay()?d.mix.n:0
const patternNames=['Horizontal push','Vertical push','Horizontal pull','Vertical pull','Squat / lunge','Hip hinge']
function patternOf(x){
 let n=x.name
 if(x.m===0&&/press|push.up/i.test(n)||x.m===7&&/push.up/i.test(n))return 0
 if(x.m===5&&/press|pike push/i.test(n)||[0,7].includes(x.m)&&/\bdip\b/i.test(n))return 1
 if(x.m===1&&/row/i.test(n))return 2
 if(x.m===1&&/pull.up|chin.up|pulldown/i.test(n)&&!/straight.arm/i.test(n))return 3
 if(x.m===2&&/squat|lunge|leg press|step.up|step.down|pistol/i.test(n))return 4
 if([3,4].includes(x.m)&&/deadlift|rdl|good morning|swing|pull.through|block pull|rack pull|hinge/i.test(n))return 5
 return -1
}
function liftingDays(){
 let days=new Map()
 for(let h of d.history){
 if(!Number.isFinite(h.time)||localDate(h.time)>rotationDay())continue
 let moves=h.items.filter(x=>completed(x).length)
 if(!moves.length)continue
 let day=localDate(h.time)
 if(!days.has(day))days.set(day,[])
 days.get(day).push(...moves)
 }
 return [...days].map(([day,items])=>({day,items})).sort((a,b)=>b.day.localeCompare(a.day))
}
function rotationBlock(day){
 let origin=localDate(d.varietyStart??startWeek())
 return Math.max(0,Math.floor((Date.parse(day)-Date.parse(origin))/(nday*7*varietyWeeks())))
}
let projectedLifts=[]
function rotationContext(){
 let days=[...projectedLifts,...liftingDays()],hits=muscles.map(()=>[]),recent=new Map(),patterns=patternNames.map(()=>0)
 days.forEach(({day,items},age)=>{
 for(let x of items){
 if(special(x))continue
 if(!recent.has(x.name))recent.set(x.name,age)
 let p=patternOf(x)
 if(age<6&&p>=0)patterns[p]++
 if(hits[x.m].at(-1)?.day!==day)hits[x.m].push({day,name:x.name})
 }
 })
 return {hits,recent,patterns,block:rotationBlock(rotationDay()),level:varietyLevel(),mix:shuffleNumber()}
}
// Stagger changes by muscle and by visits to that muscle, including split programs.
function rankRotation(list,ctx,selected,rank){
 let {hits,recent,patterns,block,level,mix}=ctx,m=list[0].m,visits=hits[m],last=visits[0],main=[0,2,3,5].includes(m)
 let phase=(visits.length+[4,0,2,1,2,3,1,3,4,2][m])%5
 let refresh=level>0&&last&&block>rotationBlock(last.day)
 let rotate=level===4||!!last&&(refresh||level===3&&phase!==0||level===2&&phase<(main?1:3)||level===1&&!main&&phase<2)
 let pins=list.filter(x=>rule(x).pinned)
 if(pins.length)list=pins
 else if(rotate||mix){
 let ordinary=list.filter(x=>recent.has(x.name)||rule(x).favorite||!/snatch|clean\b|turkish|get.up|nordic|archer|pistol|push press|high pull|handstand|zercher|ring dip|ab rollout|dragon flag/i.test(x.name))
 if(ordinary.length)list=ordinary
 }
 if(!level&&!mix)return list.sort((a,b)=>rank(b)-rank(a))[0]
 let changing=rotate||mix
 let counts=patterns.slice()
 for(let x of selected)if(patternOf(x)>=0)counts[patternOf(x)]++
 let score=x=>{
 let p=patternOf(x),age=recent.get(x.name)??Infinity
 if(!changing)return (rule(x).favorite?40:0)+(last?.name===x.name?20:0)+rank(x)
 let preferred=rule(x).favorite?4:0
 let balance=p<0?0:3+Math.max(0,Math.min(5,counts[p^1]-counts[p]))
 let cooldown=age===0?100:age===1?30:age===2?10:0
 return preferred+balance-cooldown+(age===Infinity?6:Math.min(age,12)/3)+(last?.name===x.name?-100:0)
 }
 let ranked=list.map(x=>({x,score:score(x)})).sort((a,b)=>b.score-a.score)
 if(pins.length||!mix&&level!==4)return ranked[0].x
 let fresh=ranked.filter(o=>o.score>=ranked[0].score-7)
 let index=mix?mix+m:d.cycle*7+3*m+block
 return fresh[index%fresh.length].x
}
function rotationControls(){
 let v=varietyLevel(),pins=db().filter(x=>rule(x).pinned)
 return `<section class="rotation"><div class="between"><h2>Exercise variety</h2><b id="varietyLabel">${varietyNames[v]}</b></div>
 <input type="range" aria-label="Exercise variety" aria-valuetext="${varietyNames[v]}" min="0" max="4" step="1" value="${v}" oninput="previewVariety(this)" onchange="setVariety(+this.value)">
 <div class="between"><small>Consistent</small><small>Surprise me</small></div>
 <p id="varietyNote">${varietyNotes[v]}</p>
 <details><summary>Anchors (${pins.length}) & rotation blocks</summary>
 <p>Pin lifts in Library or the workout preview. Anchors come first when equipment, recovery, split, targets and time allow. Custom routines and PT keep their own order.</p>
 ${pins.map(x=>'<div class="line"><b class="grow">'+esc(x.name)+'</b>'+btn('Unpin','togglePin('+db().findIndex(z=>z.name===x.name)+')','link')+'</div>').join('')}
 ${range('Refresh unpinned lifts every','varietyWeeks',4,8,1,' weeks',varietyWeeks(),"d.varietyStart=startWeek();change('varietyWeeks',+this.value)")}
 <small>Block ${rotationBlock(today())+1} · Recent lifts get a break when alternatives fit. Consistent mode skips block changes. Each variation uses its own weight history.</small></details></section>`
}
function previewVariety(el){
 let v=+el.value
 $('varietyLabel').textContent=varietyNames[v];$('varietyNote').textContent=varietyNotes[v]
 el.setAttribute('aria-valuetext',varietyNames[v])
}
function setVariety(v){delete d.mix;change('variety',v)}
function togglePin(i){
 let x=db()[i]
 d.rules[x.name]={...rule(x),pinned:!rule(x).pinned}
 save();render();say(rule(x).pinned?'Anchor pinned':'Anchor removed')
}
function mixControls(items){
 if(d.active||!items.length||nextTemplate())return ''
 return `<div class="between mix"><small>${varietyNames[varietyLevel()]} · ${shuffleNumber()?'Shuffled':'Planned'}</small>${btn('Shuffle today','shuffleToday()')}${shuffleNumber()?btn('Reset','delete d.mix;closeSave()','link'):''}</div>`
}
function shuffleToday(){
 if(d.active||nextTemplate())return
 let original=d.mix,n=shuffleNumber(),key=a=>a.map(x=>x.name).sort().join('|'),before=key(generate())
 for(let i=1;i<=8;i++){
 d.mix={day:today(),n:n+i}
 let a=generate()
 if(a.length&&key(a)!==before){
 save();render()
 let review=$('rotationPreview')
 if(review)review.open=true
 return say('New lineup · check your loads')
 }
 }
 d.mix=original;say('No other lineup fits your current settings.')
}
function varietyTracker(){
 let days=liftingDays().slice(0,12)
 if(d.active&&d.active.items.some(x=>completed(x).length)){
 let k=localDate(d.active.time),h=days.find(t=>t.day===k)
 if(!h){h={day:k,items:[]};days.unshift(h);days=days.slice(0,12)}
 h.items.push(...d.active.items.filter(x=>completed(x).length))
 }
 let lists=days.map(h=>new Set(h.items.map(x=>x.name))),unique=new Set(lists.flatMap(s=>[...s]))
 let repeats=lists.slice(1).flatMap((s,i)=>[...lists[i]].map(n=>s.has(n))),available=db().filter(allowed)
 let rows=patternNames.map((name,p)=>{
 let n=days.filter(h=>h.items.some(x=>patternOf(x)===p)).length
 return '<div class="line"><span class="grow">'+name+'</span><b>'+(n?n+' days':available.some(x=>patternOf(x)===p)?'No recent sets':'No matching gear')+'</b></div>'
 })
 return `<section class="rotation"><div class="between"><h2>Exercise variety</h2>${btn('Adjust','go(2)','link')}</div>
 ${days.length?`<p>${unique.size} unique exercises · last ${days.length} lifting days</p>
 <small>${repeats.length?Math.round(100*repeats.filter(Boolean).length/repeats.length)+'% of exercises repeated from the previous lifting day.':'Log another lifting day to compare.'} Warm-ups and PT excluded.</small>
 <details><summary>Movement coverage</summary><p>Estimated from exercise names. Each pattern counts once per lifting day. Accessory work may fall outside these six patterns.</p>${rows.join('')}</details>
 ${panel('Exercise frequency',[...unique].map(n=>'<div class="line"><span class="grow">'+esc(n)+'</span>'+lists.filter(s=>s.has(n)).length+' days</div>').join(''))}`:'<p>Log working sets to see repeat rates and movement patterns.</p>'}</section>`
}
