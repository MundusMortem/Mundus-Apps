// The unit here is a distinct exercise, independent of its load and volume.
const mixNames=['Strength','Muscle growth','Power','Unassigned']
const savedGoal=(x,s)=>[0,1,2].includes(s.intent??x.goal)?s.intent??x.goal:3
const quantity=(n,label)=>n+' '+label+(n===1?'':'s')
function exerciseMix(h){
 const byName=new Map(),weights=[0,0,0,0]
 let unmatched=0,warm=0,seconds=0,sets=0
 for(const x of h.items){
  const groups=earned(x)
  warm+=x.sets.filter(s=>s.done&&s.warm).length
  unmatched+=completed(x).filter(t=>t.side).length-groups.filter(b=>b.length===2).length*2
  if(isHang(x)){seconds+=sum(completed(x).map(t=>t.seconds||0));continue}
  if(!groups.length)continue
  const key=x.name.trim().toLowerCase()
  if(!byName.has(key))byName.set(key,{name:x.name,parts:[0,0,0,0]})
  for(const b of groups){
   sets++
   for(const s of b)byName.get(key).parts[savedGoal(x,s)]+=1/b.length
  }
 }
 const entries=[...byName.values()]
 for(const {parts} of entries)parts.forEach((n,i)=>weights[i]+=n/sum(parts))
 const exact=weights.map(w=>100*w/(entries.length||1)),pct=exact.map(Math.floor)
 const order=[0,1,2,3].sort((a,b)=>(exact[b]-pct[b])-(exact[a]-pct[a]))
 if(entries.length)for(const i of order.slice(0,100-sum(pct)))pct[i]++
 return {entries,sets,unmatched,warm,seconds,weights,pct}
}
function mixLabel(m){
 return m.entries.length?m.pct.map((v,i)=>m.weights[i]?mixNames[i]+' '+v+'%':'').filter(Boolean).join(', '):'No completed rep exercises'
}
function mixStrip(m){
 return m.weights.map((v,i)=>v?'<span class="goal'+i+'" style="flex:'+v+'"></span>':'').join('')
}
function mixGraph(m){
 if(!m.entries.length)return '<small>No completed rep exercises to chart. Holds and cardio are tracked by time.</small>'
 return '<div class="tag">Exercise mix · '+quantity(m.entries.length,'exercise')+'</div>'+
 '<div class="mixBar" role="img" aria-label="'+mixLabel(m)+'">'+mixStrip(m)+'</div>'+
 '<div class="mixKey">'+m.pct.map((v,i)=>i===3&&!m.weights[i]?'':'<div class="goal'+i+'"><strong>'+v+'%</strong>'+mixNames[i]+'</div>').join('')+'</div>'+
 '<details><summary>How the exercises count</summary><p>Each exercise gets one equal share. Switching goals splits its share by completed work sets. A left and right pair counts once. Percentages are rounded to total 100%.</p>'+
 m.entries.map(({name,parts})=>'<div class="line"><b>'+esc(name)+'</b><small>'+parts.map((v,i)=>v?mixNames[i]+' × '+v:'').filter(Boolean).join(' · ')+'</small></div>').join('')+
 '<p>These are the goals you logged. Actual gains can overlap. Older sets without a goal stay unassigned. Warm-ups, single unmatched sides, timed holds, cardio and separate PT logs stay out of the mix.</p></details>'
}
function sessionRecap(h,live=false){
 const m=exerciseMix(h),reps=totalReps(h),volume=Math.round(totalWeight(h)),mins=h.minutes
 const delta=+(mins-h.planned).toFixed(1),notes=[]
 if(!live&&mins>0)notes.push(mins+' min'+(h.planned>0?' · '+(delta?Math.abs(delta)+' min '+(delta>0?'over':'under')+' the '+h.planned+' min estimate':'right on the planned time'):'')+'.')
 if(m.sets)notes.push('You completed '+quantity(m.sets,'work set')+' across '+quantity(m.entries.length,'exercise')+'.')
 if(m.seconds)notes.push('Dead hang · '+m.seconds+' seconds held.')
 if(h.cardio?.length)notes.push('Cardio · '+h.cardio.map(c=>esc(c.name)+' ('+(+c.min.toFixed(2))+' min)').join(', ')+'.')
 if(m.warm)notes.push(quantity(m.warm,'warm-up row')+' excluded from work totals.')
 if(m.unmatched)notes.push(quantity(m.unmatched,'unmatched side')+' included in reps and volume. Only matched pairs earn set credit.')
 if(live){
  const pending=sum(h.items.map(x=>x.sets.filter(s=>!s.done).length))
  if(pending)notes.push('Saving drops '+quantity(pending,'unchecked row')+'.')
 }
 const missing=h.items.some(x=>!isHang(x)&&completed(x).some(s=>!s.w&&bodyShare(x)&&!weighAt(h,s)))
 return '<div class="recap"><p>'+notes.join(' ')+'</p>'+
 (reps?'<div class="between"><b>'+quantity(reps,'rep')+'</b><b>~'+volume.toLocaleString('en-US')+' '+d.unit+' × reps</b></div><small>Volume adds load × reps for each side or bilateral row, including estimated body weight where applicable.'+(missing?' Some body weight is missing. Check Measurements.':'')+'</small>':'')+
 mixGraph(m)+'</div>'
}
function recapPanel(i){
 const h=d.history[i]
 return '<h3>'+date(h.time)+' · '+esc(h.title)+'</h3>'+sessionRecap(h)
}
function selectRecap(i){
 $('selectedRecap').innerHTML=recapPanel(i)
 document.querySelectorAll('.volumeBars button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.index===i)))
}
function volumeHistory(a,vol){
 const peak=Math.max(1,...vol)
 return '<h3>Volume by workout</h3><small>Height shows total volume. Colors show the exercise mix. Select a bar to review that session.</small>'+
 '<div class="volumeBars">'+a.map((h,j)=>{
  const i=a.length-1-j,m=exerciseMix(h)
  const label=esc(date(h.time)+' · '+h.title+' · '+Math.round(vol[j])+' '+d.unit+' × reps · '+mixLabel(m))
  return '<button data-index="'+i+'" aria-pressed="'+(i===0)+'" title="'+label+'" aria-label="'+label+'" onclick="selectRecap('+i+')"><span style="height:'+Math.max(3,100*vol[j]/peak)+'%">'+mixStrip(m)+'</span></button>'
 }).join('')+'</div><div class="between"><small>'+date(a[0].time)+'</small><small>Latest</small></div>'+
 '<div id="selectedRecap" aria-live="polite">'+recapPanel(0)+'</div><details><summary>Chart values</summary>'+a.map((h,j)=>'<p>'+date(h.time)+' · '+esc(h.title)+' · '+Math.round(vol[j])+' '+d.unit+' × reps<br>'+mixLabel(exerciseMix(h))+'</p>').join('')+'</details>'
}
