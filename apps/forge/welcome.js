// The draft lives only for the duration of setup. Preview uses the real planner.
let intro=null
const setupDays=[1,2,3,4,5,6,0]
const planCards=[
 ['Get stronger','Build strength with heavier weights and fewer reps.','M3 10v4m3-8v12m12-12v12m3-8v4M6 12h12'],
 ['Build muscle','Do more sets across the week to focus on muscle growth.','M4 20v-5h3v5zm7 0V9h3v11zm7 0V4h3v16z'],
 ['Train for power','Practice quick, controlled lifts with lighter weights. Best if you know the movements.','M14 2 4 14h7l-1 8 10-12h-7z']
]
const gymCards=[
 [0,'Full gym','M3 19h18M5 19V6h14v13M3 10h18M8 8v4m8-4v4'],
 [-1,'Kettlebell','M8 10C2-1 22-1 16 10M9 9h6a6 6 0 0 1 2 12H7a6 6 0 0 1 2-12Z'],
 [1,'Bodyweight','M12 3a2 2 0 1 0 .01 0M3 8l9 2 9-2M12 10v5m-6 6 6-6 6 6'],
 [2,'Dumbbells',planCards[0][2]],
 [3,'Barbell','M2 12h20M4 8v8m3-11v14M17 5v14m3-11v8'],
 [4,'Bands','M5 19c-3-3 0-7 4-11s7-6 10-3 0 7-4 11-7 6-10 3Zm3-3 8-8']
]
function setupIcon(path){
 return '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"><path d="'+path+'"/></svg>'
}
function setupForge(first=false){
 intro={first,page:0,goal:d.goal,gear:d.gear,profiles:d.profiles.slice(),days:d.weekdays.slice(),minutes:d.limit,
 split:first?-1:d.split,flex:!!d.flex,quota:d.days,level:d.starter?.level??0,mass:d.starter?.weight??d.body[0]?.w??'',
 trial:!!d.starter,variety:varietyLevel()}
 let el=$('intro')
 el.oncancel=e=>{e.preventDefault();if(intro.page)setupMove(-1);else exitIntro()}
 if(!el.open)el.showModal()
 drawIntro()
}
function welcomeNewUser(){
 if(location.hash.startsWith('#gym=')||modal.open||d.welcomed||d.active||d.history.length)return
 try{if(localStorage.getItem(key)===null)setupForge(true)}catch{}
}
function exitIntro(){
 if(intro.first){d.welcomed=true;save()}
 intro=null;$('intro').close();$('intro').innerHTML='';render()
}
function setupSplit(){
 let n=intro.flex?intro.quota:intro.days.length
 return intro.split!==-1?intro.split:n>=5?2:n===4?1:0
}
function setupPick(group,n,title,caption='',icon=''){
 return `<button class="pickCard" aria-pressed="${intro[group]===n}" onclick="chooseIntro('${group}',${n},this)">${icon?setupIcon(icon):''}<span>${esc(title)}${caption?'<small>'+esc(caption)+'</small>':''}</span><i aria-hidden="true"></i></button>`
}
function chooseIntro(k,v,button){
 intro[k]=v
 for(let el of button.parentElement.children)el.setAttribute('aria-pressed',String(el===button))
 if(k==='gear')setupCount()
 if(k==='minutes'){$('firstTime').value=v;setupSchedule()}
}
function setupCount(){
 let old=d
 try{
 d={...d,profiles:intro.profiles,gear:intro.gear}
 $('gymCount').textContent=gearLabel()+' · '+db().filter(allowed).length+' matching exercises'
 }finally{d=old}
}
function stageGym(p,index,activate=true){
 intro.profiles[index]=p
 if(activate)intro.gear=index+5
 modal.close();drawIntro()
}
function setupSchedule(){
 let q=intro,days=q.flex?q.quota:q.days.length
 $('weekHint').textContent=days?days+' lifting '+(days===1?'day':'days')+' · '+splits[setupSplit()]+' · '+(q.minutes||0)+' min each':'Select at least one day.'
 $('splitHint').textContent=['Train several muscle groups each session.','Alternate upper and lower body days.','Rotate push, pull and leg days.','Use your saved routine order.'][setupSplit()]
}
function toggleFirstDay(el,n){
 let days=new Set(intro.days)
 if(days.has(n))days.delete(n);else days.add(n)
 intro.days=setupDays.filter(i=>days.has(i))
 el.setAttribute('aria-pressed',String(days.has(n)));setupSchedule()
}
function setupProblem(){
 let q=intro
 if(q.page===2){
 if(!q.days.length&&!q.flex)return 'Choose at least one lifting day.'
 if(!Number.isInteger(q.minutes)||q.minutes<15||q.minutes>180)return 'Choose 15 to 180 whole minutes.'
 }
 if(q.page===3&&q.trial){
 let kg=q.mass*(d.unit==='kg'?1:.45359237)
 if(!Number.isFinite(kg)||kg<25||kg>500)return 'Check your weight in '+d.unit+', or turn off starting weight estimates.'
 }
 return ''
}
function setupMove(delta){
 let msg=delta>0&&setupProblem()
 if(msg){$('firstError').textContent=msg;return}
 intro.page+=delta;drawIntro()
}
function proposedPlan(){
 let q=intro,plan={...d,profiles:q.profiles,gear:q.gear,limit:q.minutes,weekdays:q.days.slice(),days:q.flex?q.quota:q.days.length,
 flex:q.flex,split:setupSplit(),variety:q.variety,welcomed:true}
 if(plan.split!==d.split)plan.cycle=0
 if(q.goal!==d.goal){
 plan.byGoal={...d.byGoal,[d.goal]:{base:d.base,targets:d.targets.slice(),load:d.load,windows:structuredClone(d.windows)}}
 let previous=plan.byGoal[q.goal]
 if(previous)Object.assign(plan,structuredClone(previous))
 else{
 plan.load=[80,70,50][q.goal]
 if(q.goal===1&&d.targets.every(v=>v===6)){plan.base=10;plan.targets=d.targets.map(()=>10)}
 }
 plan.goal=q.goal
 }
 if(q.trial)plan.starter={weight:q.mass,level:q.level};else delete plan.starter
 if(q.variety!==varietyLevel()||q.gear!==d.gear||q.goal!==d.goal)delete plan.mix
 if(q.minutes!==d.limit)delete plan.dayBudget
 return plan
}
function introReview(){
 let old=d
 try{
 d=proposedPlan()
 let week=Array.from({length:7},(_,i)=>shiftDate(today(),i))
 let next=week.find(k=>onDate(k).lift)||today()
 let items=next===today()?generate():forecast(next)?.items||[]
 let summary=week.map(k=>{
 let p=onDate(k),what=p.lift?(p.program?'Both':'Lift'):p.program?'Cardio':'Rest'
 return `<div class="${p.lift?'liftDay':''}"><b>${dayNames[dateAt(k).getDay()].slice(0,3)}</b><small>${what}</small></div>`
 }).join('')
 let planned=onDate(next).lift
 intro.canStart=!!(planned&&next===today()&&items.length&&!d.active)
 return `<div class="reviewPlan"><small>${esc(gearLabel())} · ${varietyNames[d.variety]}</small><strong>${types[d.goal]} · ${splits[d.split]}</strong>
 <p>${d.days} lifting ${d.days===1?'day':'days'} per week · ${d.limit} min each</p></div>
 <h3>Next 7 days</h3><div class="introDays sampleWeek">${summary}</div>
 <h3>${planned?'Next lift · '+dateTitle(next):'Optional workout'}</h3>
 ${d.active?'<p>Your saved workout stays as it is. These choices apply to future workouts.</p>':items.length?
 '<p>'+items.length+' exercises · '+count(items)+' sets · '+(next===today()?switchEstimate(items):forecast(next).range)+' including rest</p>'+
 '<small>'+ (missing(items)?missing(items)+' exercises need a weight. Enter a comfortable load before logging.':'Review your weights before logging.')+'</small>'+
 '<div class="firstExercises">'+preview(items)+'</div>':
 '<p>No sets fit this plan right now. Check your time, available equipment, exclusions and remaining targets. You can save the plan and adjust it later.</p>'}
 <small>Timing varies with station changes. You can edit everything in Plan → Setup.</small>`
 }finally{d=old}
}
function finishSetup(begin=false){
 if(!intro||intro.page!==4)return
 let plan=proposedPlan()
 try{localStorage.setItem(key,JSON.stringify(plan))}catch{$('firstError').textContent='Could not save. Check available browser storage and try again.';return}
 d=plan
 let launch=begin&&intro.canStart&&!d.active
 intro=null;$('intro').close();$('intro').innerHTML=''
 if(launch){let items=generate();if(items.length)return start(items,types[d.goal])}
 go(0);say('Your plan is ready')
}
function introBody(q){
 switch(q.page){
 case 0:return `<div class="introHero"><small>WELCOME TO FORGE</small><h2 id="introTitle">What’s your<br>goal?</h2></div>
 <p>Pick a starting point. You can change it anytime.</p>
 <div class="pickStack">${planCards.map(([name,desc,path],i)=>setupPick('goal',i,name,desc,path)).join('')}</div>
 <small class="localNote">No sign-up. Your workouts stay in this browser unless you choose to share or export them.</small>`
 case 1:return `<h2 id="introTitle">What can you train with?</h2><p>Pick the closest match. You can fine-tune individual equipment later.</p>
 <div class="pickStack gymGrid">${gymCards.map(([i,name,path])=>setupPick('gear',i,name,'',path)).join('')}${q.profiles.map((p,i)=>setupPick('gear',i+5,p.name,'',gymCards[0][2])).join('')}</div>
 <p id="gymCount" role="status"></p><div class="row">${btn('Build a gym','gearEditor(false)')}${btn('Import gym','openGymImport()')}</div>
 <small>Use Build a gym to combine equipment or list the weights you own.</small>`
 case 2:return `<h2 id="introTitle">Make it fit your week</h2><p>Tap the days you usually have time to lift.</p>
 <div class="introDays">${setupDays.map(i=>`<button aria-label="${dayNames[i]}" aria-pressed="${q.days.includes(i)}" onclick="toggleFirstDay(this,${i})">${dayNames[i].slice(0,2)}</button>`).join('')}</div>
 ${q.flex?'<label><input type="checkbox" checked onchange="intro.flex=this.checked;setupSchedule()"> Keep flexible target of '+q.quota+' days</label>':''}
 <h3>Minutes per workout</h3><div class="timePicks">${[15,30,45,60,90].map(t=>setupPick('minutes',t,t)).join('')}</div>
 <label>Or enter minutes<input type="number" id="firstTime" inputmode="numeric" min="15" max="180" value="${esc(q.minutes)}" oninput="intro.minutes=+this.value;document.querySelectorAll('.timePicks button').forEach(el=>el.setAttribute('aria-pressed',String(+el.textContent===intro.minutes)));setupSchedule()"></label>
 <label>Workout split<select id="firstSplit" onchange="intro.split=+this.value;setupSchedule()"><option value="-1">Choose for me</option>${splits.slice(0,d.split===3?4:3).map((s,i)=>'<option value="'+i+'" '+(q.split===i?'selected':'')+'>'+s+'</option>').join('')}</select></label>
 <small id="splitHint"></small><p class="introHint" id="weekHint" role="status"></p>`
 case 3:return `<h2 id="introTitle">Find your rhythm</h2><p>Keep a familiar routine or try different lifts as you go.</p>
 <label>Exercise variety <b id="firstStyle">${varietyNames[q.variety]}</b>
 <input type="range" min="0" max="4" step="1" aria-label="Workout variety" aria-valuetext="${varietyNames[q.variety]}" value="${q.variety}" oninput="intro.variety=+this.value;$('firstStyle').textContent=varietyNames[intro.variety];this.setAttribute('aria-valuetext',varietyNames[intro.variety]);$('firstVariety').textContent=varietyNotes[intro.variety]"></label>
 <small id="firstVariety">${varietyNotes[q.variety]}</small>
 <h3>Starting weights</h3><p>Enter weights as you train. Forge remembers each lift for next time.</p>
 <label class="trialOpt"><input type="checkbox" ${q.trial?'checked':''} onchange="intro.trial=this.checked;$('trialInputs').hidden=!this.checked"> Suggest weights for new lifts</label>
 <div id="trialInputs" ${q.trial?'':'hidden'}>${pick('firstLevel','Lifting experience',trialLevels,q.level,'intro.level=+this.value')}
 <label>Body weight (${d.unit})<input id="firstMass" type="number" inputmode="decimal" step="any" value="${esc(q.mass)}" oninput="intro.mass=+this.value"></label>
 <small>Used for rough estimates on supported lifts. Adjust for comfort and technique. You can remove this information in Starting weights.</small></div>`
 case 4:return '<h2 id="introTitle">Your week at a glance</h2>'+introReview()
 }
}
function drawIntro(){
 let q=intro,i=q.page,el=$('intro'),body=introBody(q)
 el.innerHTML=`<div class="introWrap"><div class="introTop"><b>FORGE <span> / </span> ${i+1} of 5</b>${btn(q.first?'Skip for now':'Cancel','exitIntro()','link')}</div>
 <div class="introSteps" aria-hidden="true">${[0,1,2,3,4].map(n=>'<i class="'+(n<=i?'filled':'')+'"></i>').join('')}</div>
 <div class="introContent">${body}</div><div class="introBottom"><small role="alert" id="firstError"></small>
 ${i===4&&q.canStart?btn('Save & start workout','finishSetup(true)','full primary'):''}
 <div class="introActions">${i?btn('Back','setupMove(-1)'):''}${i===4?btn(q.canStart?'Save for later':'Save my plan','finishSetup()',q.canStart?'':'primary'):btn(i===3?'Preview my plan':'Continue','setupMove(1)','primary')}</div></div></div>`
 if(i===1)setupCount()
 if(i===2)setupSchedule()
 el.scrollTop=0
 let title=$('introTitle');title.tabIndex=-1;title.focus?.({preventScroll:true})
}
