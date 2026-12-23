// Store external loads in grams so changing display units preserves comparable sessions.
const heelStages=['Supported · both feet','Supported · weight shifted','Supported · single leg']
const toGrams=w=>Math.round(w*(d.unit==='lb'?453.59237:1000))
const fromGrams=g=>+((g||0)/(d.unit==='lb'?453.59237:1000)).toFixed(2)
const heelLoad=g=>g?'+'+fromGrams(g)+' '+d.unit:'Bodyweight'
const heelTarget=(p,m)=>({stage:m.stage||0,angle:p.angle,side:p.side,sets:m.sets,reps:m.reps,grams:m.grams||0,hold:m.hold})
const heelLegs=t=>t.stage&&t.side===3?[1,2]:[t.stage?t.side:0]
const heelSummary=t=>heelStages[t.stage]+(t.stage?' · '+ptSides[t.side]:'')+' · '+t.sets+' × '+t.reps+(t.stage&&t.side===3?' each':'')+' · '+heelLoad(t.grams)
const heelTotal=s=>s.r+s.out
const heelMatch=(a,b)=>a&&b&&['angle','side','stage','reps','sets','grams','hold'].every(k=>a[k]===b[k])
function heelSetup(m){
 return pick('heelStage','Calf raise variation',heelStages,m.stage||0)+
 '<div class="row">'+fields([['heelWeight','Added '+d.unit,fromGrams(m.grams)],['heelRest','Rest (sec)',m.rest??90]])+'</div>'+
 fields([['heelStep','Approved increment ('+d.unit+', up to '+fromGrams(2000)+', 0 disables)',fromGrams(m.step)]])+
 box('heelAdvance','Allow supported variation suggestions',!!m.advance)+
 '<small>Enable harder variations or added weight only if cleared for your routine. Progression suggestions always require your approval. Use a steady support and stop if symptoms increase.</small>'
}
function readHeel(m){
 m.stage=num('heelStage');m.rest=Math.round(clamp(num('heelRest'),0,360))
 if(num('heelWeight')!==fromGrams(m.grams))m.grams=toGrams(num('heelWeight'))
 if(num('heelStep')!==fromGrams(m.step))m.step=toGrams(num('heelStep'))
 m.advance=checked('heelAdvance')
}
function heelProblem(l){
 return l.stop||l.after>l.before||l.morning!=null&&l.morning>l.before||l.sets.some(s=>s.pain>2||s.pain>l.before)||l.before>2
}
function heelGood(l){
 let t=l.target
 return l.morning!=null&&!heelProblem(l)&&l.morning<=2&&l.sets.length===t.sets*heelLegs(t).length&&l.sets.every(s=>
 s.r>=(t.angle===1?Math.ceil(t.reps/2):t.reps)&&s.out>=(t.angle===1?Math.floor(t.reps/2):0)&&s.grams===t.grams&&s.rir>=2&&s.clean)
}
function heelAdvice(p,m){
 let target=heelTarget(p,m),recent=d.ptLog.filter(l=>l.moveId===m.id),last=recent[0],prior=recent[1]
 let hold=why=>({why,target}),offer=(why,changes)=>({why,target,next:{...target,...changes}})
 if(!last?.target)return hold('Log your first session to establish a baseline.')
 if(!heelMatch(last.target,target))return hold('New target. Build a fresh baseline at this level.')
 if(heelProblem(last)){
 let msg='Symptoms need attention. Pause if painful. Seek guidance for sharp, worsening or persistent pain.'
 if(last.stop)return hold('Session stopped early. No increase. Resume only when comfortable and seek guidance for sharp or persistent pain.')
 if(target.grams)return offer(msg+' Once settled, remove added weight.',{grams:0})
 if(target.reps>=6)return offer(msg+' Once settled, try fewer reps.',{reps:target.reps-2})
 return hold(msg)
 }
 if(last.morning==null)return hold('Waiting for next-morning first-step pain. No increase without it.')
 if(!heelGood(last))return hold('Hold here. Aim for controlled reps, no symptom increase and at least two reps in reserve.')
 let gap=prior?ptDayNumber(last.day)-ptDayNumber(prior.day):0
 if(ptDayNumber(today())-ptDayNumber(last.day)>7||gap>7)return hold('After a break, recheck tolerance at a comfortable level.')
 if(!heelMatch(prior?.target,target)||!heelGood(prior)||gap<2)return hold('One qualifying session. Repeat on a separate day after recovery.')
 if(m.daily!==1||m.interval===1||m.hold)return hold('Custom schedule or holds. Review progression with your therapist.')
 if(target.reps<15)return offer('Two well-tolerated sessions. Increase total reps per set.',{reps:Math.min(16,target.reps+(target.angle===1?2:1))})
 if(target.sets<2)return offer('Spread the work across two shorter sets.',{sets:2,reps:Math.ceil(target.reps/2)})
 if(target.stage<2&&m.advance&&!target.grams){
 if(!p.side)return hold('Select left, right or both sides in Edit before changing variation.')
 return offer('If cleared, try the next supported variation with fewer reps.',{stage:target.stage+1,reps:6,sets:1})
 }
 if(m.step&&target.grams+m.step<=45000)return offer('Use your approved load step and reduce reps.',{grams:target.grams+m.step,reps:10})
 return hold('Current ceiling reached. Review variation or load options with your therapist.')
}
function heelCapacity(l){
 if(!l?.target||!l.sets.length)return 'No measured sets yet'
 let total=sum(l.sets.map(heelTotal)),clean=l.sets.filter(s=>s.clean&&s.pain<=2)
 let capacity=clean.length?Math.min(...clean.map(heelTotal)):0
 let reserve=clean.length?Math.min(...clean.map(s=>s.rir)):0
 return total+' reps logged · '+clean.length+'/'+l.sets.length+' controlled, low-pain sets'+(capacity?' · '+capacity+' reps minimum · '+reserve+' RIR minimum':'')
}
function heelPanel(p,m,i,j){
 let l=d.ptLog.find(l=>l.moveId===m.id),a=heelAdvice(p,m)
 let check=l?.target&&l.morning==null&&l.day<today()
 return `<article class="heel"><small>${esc(heelSummary(a.target))}</small>
 <b>${m.work?'Session in progress':a.next?'Review next target':'Calf raise capacity'}</b>
 <p>${esc(heelCapacity(l))}</p><small>${esc(a.why)}</small>
 ${check?btn('Log next-morning pain',`heelMorning(${d.ptLog.indexOf(l)})`,'full primary'):''}
 ${a.next&&!m.work?btn('Review · '+esc(heelSummary(a.next)),`heelReview(${i},${j})`,'full'):''}
 ${btn('History & progression',`heelHistory(${i},${j})`,'full link')}</article>`
}
function heelReview(i,j){
 let p=d.ptPlans[i],m=p.moves[j],a=heelAdvice(p,m)
 if(!a.next||m.work)return
 popup('Review progression','<small>Forge estimate · stage thresholds and toe angles are app settings. Review symptoms with your clinician.</small><p>'+esc(a.why)+'</p><small>Current</small><p>'+esc(heelSummary(a.target))+'</p><small>Proposed</small><h2>'+esc(heelSummary(a.next))+'</h2><p>'+esc(ptDose(p,{...m,...a.next}))+'</p><p>'+ptGuide+'</p>'+btn('Apply next target',`heelApply(${i},${j})`,'full primary')+btn('Keep current target','modal.close()','full'))
}
function heelApply(i,j){
 let p=d.ptPlans[i],m=p.moves[j],a=heelAdvice(p,m)
 if(!a.next||m.work)return
 Object.assign(m,{reps:a.next.reps,sets:a.next.sets,stage:a.next.stage,grams:a.next.grams})
 closeSave();say('Next target saved')
}
function heelMorning(index){
 let l=d.ptLog[index]
 if(!l?.target||today()<=l.day)return
 popup('First-step check-in','<p>For the morning of '+esc(shiftDate(l.day,1))+', after '+esc(l.name)+'. Only enter a score you remember.</p><small>Previous first steps · '+l.before+'/10</small>'+fields([['heelMorning','First-step pain (0–10)',l.morning??'']])+btn('Save morning score',`saveMorning(${index})`,'full primary'))
}
function heelNumber(id,max){return value(id)!==''&&ptInt(+value(id),0,max)}
function saveMorning(index){
 let l=d.ptLog[index]
 if(!heelNumber('heelMorning',10))return alert('Enter a number from 0 to 10.')
 if(!l?.target||today()<=l.day)return
 l.morning=num('heelMorning');closeSave();say('Morning score saved · recommendation updated')
}
function heelLogText(l){
 if(!l?.target)return ''
 let t=l.target
 return '<p>'+esc(heelSummary(t))+' · '+esc(ptFoot[t.angle])+'</p><small>First steps '+l.before+' · After '+(l.after??'—')+' · Next morning '+(l.morning??'—')+' / 10'+(l.stop?' · Stopped early':'')+'</small>'+
 l.sets.map((s,k)=>'<p>'+(k+1)+' · '+(t.stage?ptSides[s.side]+' · ':'')+(t.angle===1?s.r+' in + '+s.out+' out':s.r+' reps')+' · '+heelLoad(s.grams)+'<small>'+s.rir+' RIR · Pain '+s.pain+'/10 · '+(s.clean?'Controlled':'Form limited')+'</small></p>').join('')+
 (l.notes?'<p>'+esc(l.notes)+'</p>':'')+(today()>l.day?btn(l.morning==null?'Log next-morning pain':'Edit morning score',`heelMorning(${d.ptLog.indexOf(l)})`,'full link'):'')
}
function heelHistory(i,j){
 let m=d.ptPlans[i].moves[j],logs=d.ptLog.filter(l=>l.moveId===m.id&&l.target)
 let safe=logs.filter(heelGood)
 popup('Calf raise history','<h2>'+safe.length+' well-tolerated sessions</h2><p>Capacity uses the minimum completed reps and reps in reserve (RIR) across controlled sets with pain ≤2/10. It does not estimate a maximum lift.</p>'+
 heelTrend(logs)+panel('How Forge progresses','<p>Two comparable sessions 2–7 days apart, all targets met, controlled technique, at least 2 RIR, pain ≤2/10 and no worse after or the following morning. Missing scores block increases. These are conservative app rules, not a clinical test.</p><p>Forge suggests more reps, then sets. Harder variations and load steps require enabling in Plan. No change happens without your approval.</p>')+
 (logs.length?logs.map(l=>panel(esc(l.day)+' · '+sum(l.sets.map(heelTotal))+' reps · '+(heelProblem(l)?'Review':heelGood(l)?'Tolerated':l.morning==null?'Pending':'Hold'),heelLogText(l))).join(''):'<p>No detailed sessions yet.</p>'))
}
function heelFields(p,m){
 let w=m.work,t=heelTarget(p,m),sets=w?.sets||[],legs=heelLegs(t),k=sets.length,n=legs.length*t.sets
 let form=k<n&&!sets.some(s=>s.pain>2||!s.clean)
 let stage=['Rise and lower on both feet.','Keep both feet grounded and shift a comfortable amount toward the selected side.','Use a stable hand support and lift on the selected leg.'][t.stage]
 return `<article class="heel"><b>${heelSummary(t)}</b><p>${stage} Move slowly on level ground. Stop for sharp or increasing pain.</p>
 ${w?'<small>First-step pain · '+w.before+'/10</small>':fields([['heelBefore','This morning’s first-step pain (0–10)']])}
 ${sets.map((s,i)=>'<small>✓ '+(i+1)+' · '+(t.stage?ptSides[s.side]+' · ':'')+heelTotal(s)+' reps · '+heelLoad(s.grams)+' · '+s.rir+' RIR · '+s.pain+'/10 pain</small>').join('')}
 ${k?btn('Undo last set','heelUndo()','link'):''}
 <b id="heelTimer"></b>
 ${form?`<h2>Set ${Math.floor(k/legs.length)+1} of ${t.sets}${t.stage?' · '+ptSides[legs[k%legs.length]]:''}</h2>
 <div class="row">${fields(t.angle===1?[['heelReps','Toes in',Math.ceil(t.reps/2)],['heelOut','Toes out',Math.floor(t.reps/2)]]:[['heelReps','Actual reps',t.reps]])}</div>
 <div class="row">${fields([['heelAdded','Added '+d.unit,fromGrams(t.grams)],['heelRir','Reps left (RIR)']])}</div>
 ${fields([['heelPain','Peak pain this set (0–10)']])}
 ${box('heelClean','Controlled reps with good form',false)}
 ${btn('Log set','heelSet()','full primary')}`:'<p>'+ (k===n?'Sets logged. Record how you feel below.':'Pause here and review symptoms before doing more.')+'</p>'}
 </article>
 ${fields([['heelAfter','Pain after exercise (0–10)']])}
 <label>Session notes<textarea id="heelNotes"></textarea></label>
 ${box('heelStop','Sharp or increasing pain, or stopped early',false)}
 ${btn(k===n?'Save rehab session':'Save partial session','ptComplete()','full')}
 <small>Use 0 for no pain and 10 for worst pain. A partial session counts toward recovery and cannot earn an increase.</small>`
}
function heelRow(){
 let t=ptClock
 return t&&t.day===today()&&ptRows().find(r=>r.m.heel&&r.m.id===t.id&&['Due','Later today'].includes(r.state))
}
function heelSet(){
 let row=heelRow()
 if(!row)return say('Reopen today’s routine')
 let {p,m,i,j}=row,t=heelTarget(p,m),legs=heelLegs(t),w=m.work||{sets:[],before:num('heelBefore'),day:today()},k=w.sets.length
 if(!m.work&&!heelNumber('heelBefore',10))return alert('Enter this morning’s first-step pain from 0 to 10.')
 if(k>=legs.length*t.sets||w.day!==today())return
 if(!heelNumber('heelReps',200)||t.angle===1&&!heelNumber('heelOut',200)||!heelNumber('heelPain',10)||!heelNumber('heelRir',10)||value('heelAdded')===''||num('heelAdded')<0||num('heelAdded')>500)return alert('Enter actual reps, added weight, pain and RIR. Pain and RIR must be whole numbers from 0 to 10.')
 let s={r:num('heelReps'),out:t.angle===1?num('heelOut'):0,grams:num('heelAdded')===fromGrams(t.grams)?t.grams:toGrams(num('heelAdded')),side:legs[k%legs.length],pain:num('heelPain'),rir:num('heelRir'),clean:checked('heelClean')}
 if(!heelTotal(s))return alert('Record completed reps or save a partial session.')
 w.sets.push(s);m.work=w
 if(k+1<legs.length*t.sets&&s.clean&&s.pain<=2&&(m.rest??90)>0){w.until=Date.now()+(m.rest??90)*1000;chirp(true)}
 else {w.until=0;chirp(true)}
 let notes=value('heelNotes'),pain=value('heelAfter'),stop=checked('heelStop')
 save();ptOpen(i,j);heelTick()
 $('heelTimer')?.scrollIntoView?.({block:'center'})
 $('heelNotes').value=notes;$('heelAfter').value=pain;$('heelStop').checked=stop
}
function heelUndo(){
 let r=heelRow()
 if(!r?.m.work)return
 r.m.work.sets.pop();r.m.work.until=0
 if(!r.m.work.sets.length)delete r.m.work
 save();ptOpen(r.i,r.j)
}
function heelTick(){
 for(let p of d.ptPlans)for(let m of p.moves)if(m.work?.until){
 let n=Math.max(0,Math.ceil((m.work.until-Date.now())/1000))
 if(ptClock?.id===m.id&&$('heelTimer'))$('heelTimer').textContent=n?'Rest · '+clock(n):'Ready'
 if(!n){if(Date.now()-m.work.until<2500)chirp();m.work.until=0;save()}
 }
}
setInterval(heelTick,500)
function finishHeel(r){
 let {m,p}=r,w=m.work||{sets:[],before:num('heelBefore')}
 if(!heelNumber('heelAfter',10)||!m.work&&!heelNumber('heelBefore',10)){alert('Enter first-step and after-exercise pain scores.');return null}
 let t=heelTarget(p,m),partial=w.sets.length<t.sets*heelLegs(t).length
 if(partial&&!confirm('Save only the logged sets and end this session?'))return null
 delete m.work
 return {target:t,sets:w.sets,before:w.before,after:num('heelAfter'),notes:value('heelNotes'),stop:partial||checked('heelStop')}
}
function closeOldHeelDrafts(){
 for(let p of d.ptPlans)for(let m of p.moves){
 let w=m.work
 if(!m.heel||!w||w.day>=today())continue
 d.ptLog.unshift({moveId:m.id,day:w.day,time:+dateAt(w.day),name:m.name,title:p.name,note:'Partial · '+ptDose(p,m),target:heelTarget(p,m),sets:w.sets,before:w.before,after:null,stop:true})
 delete m.work;save()
 }
}
function checkRehab(b){
 function ok(v){if(!v)throw Error('Invalid rehab data')}
 function verify(t){
 ok(ptInt(t.stage,0,2)&&ptInt(t.angle,0,3)&&ptInt(t.side,0,3)&&ptInt(t.grams,0,500000)&&ptInt(t.sets,1,20)&&ptInt(t.reps,1,200))
 }
 function entries(w){
 ok(Array.isArray(w.sets)&&w.sets.length<=40&&ptInt(w.before,0,10))
 for(let s of w.sets)ok(ptInt(s.side,0,3)&&ptInt(s.grams,0,500000)&&ptInt(s.r,0,200)&&ptInt(s.out,0,200)&&ptInt(s.pain,0,10)&&ptInt(s.rir,0,10)&&typeof s.clean==='boolean')
 }
 for(let p of b.ptPlans||[])for(let m of p.moves){
 if(m.heel){verify(heelTarget(p,m));ok(ptInt(m.rest??90,0,360)&&ptInt(m.step??0,0,2000))}
 if(m.work){ok(m.heel&&typeof m.work.day==='string'&&Number.isFinite(ptDayNumber(m.work.day)));entries(m.work)}
 }
 for(let l of b.ptLog||[])if(l.target){
 verify(l.target);entries(l);ok((l.after===null&&l.stop||ptInt(l.after,0,10))&&(l.morning==null||ptInt(l.morning,0,10)))
 }
}
function heelTrend(logs){
 let recent=logs.slice(0,12).reverse()
 if(!recent.length)return ''
 let confirmed=recent.filter(heelGood),last=confirmed.at(-1)
 let demonstrated=last?Math.min(...last.sets.map(heelTotal)):0
 let text=last?'Last confirmed capacity · '+last.target.sets+' × '+demonstrated+' at '+heelLoad(last.target.grams)+' · '+heelStages[last.target.stage]+(last.target.stage?' · '+ptSides[last.target.side]:''):'No confirmed capacity yet'
 return '<article><b>'+text+'</b><p>Total reps per session</p>'+chart(recent.map(l=>sum(l.sets.map(heelTotal))),recent.map(l=>l.day))+'<p>Next-morning pain · recorded scores only</p>'+chart(recent.filter(l=>l.morning!=null).map(l=>l.morning),recent.filter(l=>l.morning!=null).map(l=>l.day))+'</article>'
}
