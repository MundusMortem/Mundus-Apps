// Session choices and setup. Keep v13 data and the existing storage key.
const stationLabels=['Straight sets','Two stations','Three stations','Flexible circuit']
const stationSeconds=()=>d.switchSeconds??20
const circuitSize=()=>[1,2,3,Infinity][d.stations??3]
function budgetToday(){return d.dayBudget?.day===(plannedDate||today())?d.dayBudget.minutes:d.limit}
function bufferMinutes(){return d.buffer??0}
function extraMinutes(items){return Math.max(0,bufferMinutes()-Math.ceil(sum(items.flatMap(x=>x.sets.filter(s=>s.warm).map(()=>workSeconds(x))))/60))}
function switchEstimate(items){
 let slow=schedule(items,null,Date.now(),null,Math.max(60,stationSeconds()+20))
 let a=sessionMinutes(items),b=Math.max(a,Math.ceil(slow.seconds/60)+extraMinutes(items)+ptMinutes()+cardioBudget())
 return (b>a?a+'–'+b:a)+' min'
}
function conflicts(x){return regionsUsed(x).filter(i=>latest()?.avoid?.includes(i))}
function eligible(x){return allowed(x)&&!ptProtect(x)&&!conflicts(x).length}
function conflictText(x){
 if(conflicts(x).length)return 'Check-in exclusion · '+conflicts(x).map(i=>muscles[i]).join(', ')
 if(ptProtect(x))return 'Calf work is reserved for PT'
 if(!manualAllowed(x))return 'Unavailable at this gym or excluded'
 return ''
}
function targetUnknown(x,s){return !s.done&&!s.w&&!s.weightEdited&&!s.unloaded&&!!weightKey(x)&&x.e!=='Bodyweight'}
function loadPrompt(x,s){return !s.done&&!s.w&&(s.chooseLoad||targetUnknown(x,s))}
function missing(items){return items.filter(x=>x.sets.some(s=>loadPrompt(x,s))).length}
function noLoad(i){
 let x=d.active.items[i]
 for(let s of x.sets)if(loadPrompt(x,s)){s.w=0;s.weightEdited=s.unloaded=true;s.chooseLoad=false;delete s.trial}
 save();render()
}
d.flex??=d.days!==d.weekdays.length
function defaultPieces(x){return loadBasis(x)==='per hand'&&!/single.arm|one.arm|unilateral/i.test(x.name)?2:1}
function loadInfo(x){
 let key=weightKey(x)
 if(key==='db'&&x.sets?.some(s=>s.side&&s.pieces===1))return 'Enter the weight of one dumbbell per side'
 if(key==='db')return defaultPieces(x)===2?'Enter each dumbbell · set the number used in set details':'One dumbbell'
 if(key==='kb')return 'Enter one bell · set the number used in set details'
 if(['bb','trap','ez'].includes(key))return 'Total including the bar'
 return x.e==='Bodyweight'?'Enter only extra weight. Use 0 for bodyweight.':'Enter external load'
}
function currentReason(x){return (x.reason||'').replace(/^.*? · [0-9.e+-]+ sets left this week[.] /,'')}
function targetSource(x){
 let s=x.sets.find(s=>!s.warm&&!s.done)||x.sets[0]
 if(loadPrompt(x,s))return 'Choose weight or mark unloaded'
 if(s.over&&!s.weightEdited)return 'Auto · based on your last completed work sets'
 if(s.aimPct)return 'Set goal · '+aims[setGoal(x,s)]+' · '+(s.weightEdited?'manual load':maxFor(x)?s.aimPct+'% target':'verify the trial load')
 if(s.trial)return 'App estimate · '+trialLabel(x)
 if(s.weightEdited)return 'Your entry'
 if(!s.w)return 'No added load'
 if(lightWeek())return 'Deload week · reduced target'
 if(d.goal===2&&maxFor(x))return 'Power · percentage takes priority'
 if(d.records[x.name]&&[0,3].includes(rule(x).mode??d.mode))return 'Tested max × target, rounded to equipment'
 return (modes[rule(x).mode??d.mode]||'Plan')+' · '+(currentReason(x)||'Saved load')
}
function chooseTime(){
 popup('Time available',range('Only today','',15,180,5,' min',budgetToday(),'')+
 '<p>Includes scheduled cardio, PT and your preparation buffer. This changes new suggestions only.</p>'+
 btn('Use today', "d.dayBudget={day:today(),minutes:+modal.querySelector('input').value};closeSave()",'primary full')+
 btn('Use usual '+d.limit+' minutes','delete d.dayBudget;closeSave()','full'))
}
const weekdayText=()=>d.flex?'Flexible · '+d.days+' lifts / week':d.weekdays.map(i=>dayNames[i].slice(0,3)).join(' · ')||'No scheduled lifts'
function weekCount(){return d.flex?d.days:d.weekdays.length}
function syncDays(){if(!d.flex)d.days=d.weekdays.length}
function homeHeader(items){
 let active=d.active,k=today(),plan=onDate(k)
 let hero=active?esc(active.title):!plan.lift&&!d.flex?(plan.program?cardioNames[plan.program]:'Rest day'):items.length?types[d.goal]+' · '+d.load+'% target':'No lifting due'
 let n=missing(items),scheduled=plan.lift||d.flex
 let startButton=items.length?btn('Start workout →','start(generate(),types[d.goal])','primary full'):btn('Start empty workout →',"start([])",'full')
 return `<div class="between"><h1>Today</h1>${btn('Help','helpCenter()','link')}</div>
 ${dateStrip()}
 <section class="hero feature"><div class="tag">${active?'In progress':plan.lift||d.flex?'Next workout':'Today’s plan'}</div>
 <h2>${hero}</h2>
 ${active?'<p>'+completedCount(active)+' of '+count(active.items)+' sets logged · ~'+remainingTime(active)+' min left</p>'+btn('Resume workout →','go(1)','primary full'):
 `<div class="quick">${btn(esc(gearLabel()),'gearJump()')}${btn(budgetToday()+' min budget','chooseTime()')}</div>
 ${scheduled?'':'<p>'+(plan.program?'Cardio is scheduled. Use the timer above.':'No strength session scheduled. You can still train below.')+'</p>'}
 ${!scheduled?'<details><summary>Optional strength workout</summary>':''}
 <p>${items.length} exercises · ${count(items)} sets · ${switchEstimate(items)}<br>${n?n+' lifts need a weight or unloaded choice.':'Review your loads before starting.'}</p>
 ${sessionMinutes(items)>budgetToday()?'<small>Reserved time exceeds your budget. Adjust the schedule.</small>':''}
 ${startButton}${!scheduled?'</details>':''}`}
 </section>${!active?mixControls(items)+gapTools(items):''}${!active&&items.length?'<details id="rotationPreview"><summary>Review exercises & substitutions</summary>'+timingNote(items)+planNotice(items)+preview(items,!nextTemplate())+'<small>Use Options → Swap exercise after starting.</small></details>':''}
 <div class="row">${btn('Starting weights','starterForm()','link')}${btn('Equipment','gearJump()','link')}</div>`
}
function completedCount(h){return workTotal(h)}
function remainingTime(h){return Math.ceil(schedule(h.items,h).seconds/60)+extraMinutes(h.items)+ptMinutes()+Math.max(0,cardioBudget()-sum(h.cardio.map(c=>c.min)))}
let planDraft={},undoVolume=null
function planBasics(){
 return `<div class="between"><h1>Plan</h1>${btn('Setup','setupForge()','link')}${btn('Help','helpCenter()','link')}</div>
 <section class="corePlan"><div class="between"><h2>Your week</h2><small id="saveState">Saved on device</small></div>
 ${range('Session budget','limit',15,180,5,' min')}
 ${select('Training goal','goal',types,'goal(+this.value)')}
 <small>${weekdayText()} · ${esc(gearLabel())}</small>
 ${btn('Weekly schedule & cardio','cardioPlan()','full')}
 <details><summary>Circuits, setup & switching</summary>${pick('density','Circuit preference',stationLabels,d.stations??3,"change('stations',+this.value)")}
 ${range('Time to change stations','switchSeconds',10,120,5,' sec',stationSeconds())}
 ${range('Warm-up & setup buffer','buffer',0,30,1,' min',bufferMinutes())}
 <small>Estimates include rest and switching. A shorter circuit keeps you near fewer stations. Logged warm-up sets replace some buffer time. Choose straight sets when performance or equipment access matters most.</small></details></section>${rotationControls()}`
}
function saveDraftEvent(e){
 let el=e.target,group=el.closest?.('[data-draft]')?.dataset.draft
 if(!group||!el.id)return
 planDraft[group]??={}
 planDraft[group][el.id]=el.type==='checkbox'?el.checked:el.value
 let tip=$('saveState');if(tip)tip.textContent='Unsaved edits'
 if($('pending'+group))$('pending'+group).textContent='Unsaved edits · use Save below'
}
document.addEventListener?.('input',saveDraftEvent)
function restoreDrafts(){
 if(page!==2)return
 for(let [k,fields] of Object.entries(planDraft)){
 for(let [id,v] of Object.entries(fields))if($(id))$(id)[typeof v==='boolean'?'checked':'value']=v
 if($('pending'+k))$('pending'+k).textContent='Unsaved edits · use Save below'
 if($('saveState'))$('saveState').textContent='Unsaved edits'
 }
}
function baseline(v){
 if(planDraft.ranges&&!confirm('Discard unsaved volume edits and reset targets?')){render();return}
 undoVolume={targets:d.targets.slice(),windows:structuredClone(d.windows),base:d.base,goal:d.goal}
 delete planDraft.ranges;d.windows=[];d.targets.fill(v);change('base',v)
}
function revertVolume(){
 if(!undoVolume||undoVolume.goal!==d.goal)return
 Object.assign(d,undoVolume);undoVolume=null;closeSave()
}
function focusPanel(h){
 let blocks=h.items.map(conflictText),n=missing(h.items)
 return `<section class="focusPanel"><div class="between"><span class="tag">Next set</span>${btn('Shorten','shorten()','link')}</div>
 <b id="focusName"></b><button class="link" id="undoLast" hidden onclick="quickUndo()">Undo last set</button><p id="workETA"></p><button class="full" id="rotateNext" hidden></button>
 <small>Green · muscle timers clear. Gray · shared muscles resting. Check your own readiness.</small>
 ${blocks.some(Boolean)?'<p class="warning">'+blocks.map((b,i)=>b?esc(h.items[i].name)+' · '+esc(b):'').filter(Boolean).join('<br>')+'. Swap or skip these exercises.</p>':''}
 ${n?'<small>'+n+' exercises need a weight or an explicit unloaded choice.</small>':''}
 </section>`
}
function setAction(x,s,i,j){
 return `<button class="logAction" aria-label="${s.done?'Undo':'Log'} ${esc(x.name)} set ${j+1}" onclick="logSet(${i},${j})">${s.done?'Undo':'Log'}</button>`
}
function liftTools(x,i){
 return '<small>'+esc(loadInfo(x))+' · '+esc(targetSource(x))+'</small>'+
 (x.sets.some(s=>loadPrompt(x,s))?btn('Mark blanks unloaded',`noLoad(${i})`,'link'):'')+
 '<div class="row">'+btn('Warm-up',`openTool(1,${i})`,'link')+btn('1RM',`openTool(0,${i})`,'link')+
 (['bb','trap','ez'].includes(weightKey(x))?btn('Plates',`openTool(7,${i})`,'link'):btn('Convert',`openTool(2,${i})`,'link'))+'</div>'
}
let libMode=0,libPage=0
function library(){
 return `<div class="between"><h1>Library</h1>${btn('Tools','toolsIndex()')}${btn('+ Custom','custom()')}</div>
 <label>Search exercises, muscles or equipment<input id="find" type="search" oninput="filterLib()" placeholder="Try kettlebell or chest"></label>
 <label><input type="checkbox" id="showAvailable" onchange="filterLib()" checked> Only available at ${esc(gearLabel())}</label>
 ${pick('libGroup','Browse',['All exercises','Recent','Favorites',...muscles],libMode,'libMode=+this.value;filterLib()')}
 ${btn('Muscle coverage','openAtlas()','full')}<section id="lib">${listLib('',true)}</section>${btn('Help & glossary','helpCenter()','full link')}`
}
function listLib(q,only=false){
 let a=db().map((x,i)=>({x,i})).filter(({x})=>(!only||manualAllowed(x))&&searchLift(x,q))
 if(libMode===1){
 let names=[...new Set(d.history.flatMap(h=>h.items.map(x=>x.name)))]
 a=a.filter(o=>names.includes(o.x.name)).sort((x,y)=>names.indexOf(x.x.name)-names.indexOf(y.x.name))
 }else if(libMode===2)a=a.filter(o=>rule(o.x).favorite)
 else if(libMode>2)a=a.filter(o=>o.x.m===libMode-3)
 libPage=Math.max(0,Math.min(libPage,Math.ceil(a.length/12)-1))
 let first=libPage*12
 return '<div class="between">'+(libPage?btn('Previous','filterLib(-1)'):'')+'<b>'+(a.length?(first+1)+'–'+Math.min(a.length,first+12)+' of '+a.length:'No matches')+'</b>'+(first+12<a.length?btn('Next','filterLib(1)'):'')+'</div>'+
 (a.slice(first,first+12).map(({x,i})=>`<div class="liftEntry"><button class="libEntry" aria-label="Details for ${esc(x.name)}" onclick="detail(${i})"><b>${rule(x).pinned?'Pinned · ':rule(x).favorite?'★ ':''}${esc(x.name)}</b><small>${muscleLabel(x)} · ${esc(gearText(x))}${d.excluded.includes(x.name)?' · Excluded':''}</small></button><button class="link" aria-label="How to do ${esc(x.name)}" onclick="showForm(${i})">How to</button></div>`).join('')||'<p>Try all exercises or clear the gym filter. Mark favorites in exercise details.</p>')
}
function filterLib(delta=0){libPage=delta?libPage+delta:0;$('lib').innerHTML=listLib(value('find').toLowerCase(),checked('showAvailable'))}
const toolNames=['1RM & percentages','Warm-up sets','Weight conversion','Body composition','Protein estimate','Training volume','Running pace','Plate calculator']
const toolNotes=[
 'Estimate a maximum from a controlled set of 1–12 reps. Epley and Brzycki can disagree. A training percentage is an estimate, not a tested max.',
 'Build toward your working weight in lighter steps. Include the bar. Forge uses gym limits for this exercise. Add only the steps you need.',
 'Convert the entered weight to kilograms and pounds. Display only. Change recording units in Plan.',
 'Enter body weight and body fat percentages. The projection assumes unchanged lean mass. Actual weight can vary.',
 'Optional estimate of total daily protein from all foods. The 1.6 g/kg reference comes from Morton et al. (2018) in healthy adults lifting weights. Individual needs vary.',
 'Multiply total external load by reps and sets. Use both dumbbells combined. This manual estimate excludes bodyweight and assistance.',
 'Enter elapsed minutes and distance. Pace includes time stopped. Results show time per mile and kilometer.',
 'Enter total load including the bar. 45x2 means two pairs of 45s. Results list one side. Save a separate plate inventory for each gym. Configured bars use the saved gym inventory. Edit it in Equipment. Without a configured bar the calculator remembers the most recent pair list.'
]
function toolsIndex(){
 popup('Tools & timers',btn('Interval timer & stopwatch','intervals()','full')+btn('Screen wake lock','wake()','full')+toolNames.map((t,i)=>btn(t,`openTool(${i})`,'full')).join('')+btn('Help & glossary','helpCenter()','full link'))
}
let toolLift=-1,toolKind=0
function openTool(i,j=-1){
 toolLift=j;toolKind=i
 let x=d.active?.items[j],s=x?.sets.find(s=>!s.done&&!s.warm),w=s?.w||'',gym=locationProfile(),stock=(gym||d).plates?.[d.unit]||(!gym&&d.stock&&d.unit==='lb'&&d.stock)||(d.unit==='lb'?'45x4,35x1,25x1,10x2,5x1,2.5x1':'25x2,20x3,15x1,10x2,5x1,2.5x1,1.25x1')
 let config=toolBar()
 if(config.rig)stock=config.rig.stock
 let content=i===7?fields([['target','Target total '+d.unit,w],['bar','Bar '+d.unit,config.empty??((gym||d).emptyBars?.[config.k]?.unit===d.unit?(gym||d).emptyBars[config.k].w:d.unit==='lb'?45:20)],['stock','Pairs · '+(config.rig?.unit||d.unit)+' · '+gearLabel().replace(/[<>&]/g,''),stock,'text']])+btn(config.single?'Calculate free end':'Calculate per side','inventory()','full primary')+'<p role="status" id="platesOut"></p>':
 '<div id="operands">'+operands(i)+'</div>'+(i===6?pick('paceUnit','Distance unit',['Miles','Kilometers']):'')+btn('Calculate','calculate()','full primary')+'<p id="resultCalc" role="status"></p>'
 popup(toolNames[i],'<p>'+toolNotes[i]+'</p><small>Current unit · '+d.unit+' · '+esc(x?.name||gearLabel())+'</small>'+content+btn('All tools','toolsIndex()','full link'))
 if([0,1,2,5,7].includes(i)&&w)$(i===7?'target':'v1').value=w
 if(i===7&&config.rig){
 $('bar').readOnly=true;$('stock').readOnly=true
 if(w)inventory()
 }
 if(i===1&&config.rig)$('v2').value=config.empty
 if(i===0&&s)$('v2').value=s.r
 if([3,4].includes(i)&&d.body.length)$('v1').value=d.body[0].w
 if(i===1&&x&&!['bb','ez','trap'].includes(weightKey(x)))$('v2').value=0
 if(i===6){let last=[...(d.active?.cardio||[]).slice().reverse(),...d.history.flatMap(h=>h.cardio.slice().reverse())].find(c=>c.mi>0)
 if(last){$('v1').value=last.min;$('v2').value=last.mi}}
}

const helpTopics=[
 ['Workout summary and exercise mix','Progress → Training history shows your last 12 sessions. Tap a bar to see that workout. Height shows load × reps, while color shows exercise goals. Three strength sets of bench press and one growth set of rows give a 50/50 mix. Separate PT and cardio do not change the percentages. Weekly muscle targets can differ because they apply your filters and credit secondary muscles.'],
 ['Why these rep targets?','Auto uses 3–6 reps for strength, 8–12 for muscle growth and 2–5 for power. These are adjustable coaching ranges. The 2026 ACSM review of healthy adults favors heavier loads for strength, more weekly sets for growth and fast, moderate loads for power. Forge cannot measure movement speed. End power work when speed drops. Fractional muscle credits are estimates. See PubMed 41843416 and 41343037.'],
 ['Coverage workout','Choose Coverage on Today or Train to target muscles without direct work in the last 14 days. Gaps in recently trained regions come first. Logged lifts are skipped today, including single sides and pinned lifts. Warm-ups alone do not block a lift. Use Shuffle today for alternatives or Use usual rotation to return. Finish my week still uses the full weekly plan.'],
 ['Exercise variety and anchors','Plan → Exercise variety sets the rotation. Balanced keeps main lifts more often and rotates accessories. Pin bench press in Library or the Today preview to keep it when chest work is due. Shuffle before starting. Reset restores the usual plan. Check Progress → Trends for repeats. Custom routines and PT stay in their own rotation.'],
 ['First workout','Use Plan → Setup to choose equipment, days and time. Preview Today, start a workout and tap Log after each set. Tap Undo to correct it. Finish → Save workout adds it to Progress. In-progress sessions resume from Today.'],
 ['Equipment and sharing','Plan → Choose equipment saves a location. Include benches, racks and attachments. Use Share gym for an equipment snapshot. A partner can import an updated link. Changes do not sync automatically.'],
 ['Time, circuits and readiness','Tap the budget on Today for a one-day change. The range compares your selected transition time with slower changes. PT, cardio, setup and shared-muscle rests consume time. Shorten keeps completed sets and trims pending work. Green means the programmed wait is over. Gray means muscles overlap. Manual groups can change the estimate.'],
 ['Load, RIR and RPE','1RM means a one-repetition maximum. RIR is the number of additional clean reps you think you could do. Two left corresponds to about 8 out of 10 RPE (effort). Leave unknown RIR blank. Tap a set number for assistance, implements, timing and bodyweight percentage. W denotes warm-up.'],
 ['Weights and volume','For presses with two dumbbells enter one weight. Use set details for one or two implements. Existing logs without a count retain one. A push-up at zero uses roughly 70% of your last recorded weight. Added weight on bodyweight exercises increases the estimate. Assistance reduces it. Work-set volume sums estimated load × reps. This cannot measure force or compare different movements precisely.'],
 ['Starting weights and progression','Trial loads are optional rough estimates. Check each load and reduce or replace it as needed. A tested max can override automatic progression. Open a Library exercise for individual rules. See Plan → Progression for increments. A missed target, changed intensity or missing RIR can affect the next load.'],
 ['Weekly targets and exclusions','The baseline resets individual targets and ranges. Undo is available in Plan. Secondary credit changes the volume tally. Recovery and daily exclusions still consider secondary muscles. A check-in affects today. Library exclusions persist. Warm-ups do not count. Today → Muscle map counts logged work including the active workout. Three push-up sets give three chest sets and, at half credit, 1.5 triceps sets. Enable filters for stricter targets. Details explains exclusions.'],
 ['Schedule and cardio','Tap dates to see history or estimates and to override a date. Weekly schedule sets lifting days and cardio. Flexible mode separates your quota from checked days. Future workouts change as you log. The Norwegian 4×4 timer includes warm-up, four hard intervals with active recovery between them, and cool-down.'],
 ['Sounds and screen','Two short tones signal go. One long tone signals stop. Use Timer sounds to test them with media volume low at first. Check Bluetooth output and mute. Library → Tools has screen wake lock. Keep Forge visible. A locked phone or background tab can delay or silence alerts.'],
 ['Physical therapy and heel raises','Open Plan to choose a routine and review its sources. Record heel-raise rounds, symptoms and next-morning response. Check progression before increasing load. Toe angles are optional variations. Forge rules are estimates and cannot diagnose pain or clear an injury. Use your clinician’s plan where it differs. Closing a PT panel ends its hold timer. The cardio timer continues after closing its panel.'],
 ['Privacy, backup and restore','Each browser and site keeps separate data. Progress → Backups exports private JSON with health data and photos. Store it securely. Restore replaces local data. CSV is for sets. Program sharing includes gym names, weights and scheduling. Use Share gym for equipment alone.'],
 ['Tools and terms','Open Library → Tools for all calculators. Warm-up steps can be added during training. Calculators are estimates. Ghost compares an earlier workout. Deload means a planned reduction in workload. Plan program and range forms need Save. Other sliders apply immediately.']
]
function helpCenter(){
 popup('Help & glossary','<label>Search help<input type="search" oninput="showHelp(this.value)" placeholder="Try RIR, backup or timers"></label><div id="topics"></div>'+btn('Tools & timers','toolsIndex()','full'))
 showHelp('')
}
function showHelp(q){
 $('topics').innerHTML=helpTopics.filter(a=>a.join(' ').toLowerCase().includes(q.trim().toLowerCase())).map(([a,b])=>panel(a,'<p>'+esc(b)+'</p>')).join('')||'<p>No matches. Try a shorter term.</p>'
}
function durationReport(){
 let errors=d.history.filter(h=>h.planned>0&&h.items.length).slice(0,20).map(h=>h.minutes-h.planned)
 if(!errors.length)return ''
 let n=errors.length,a=errors.map(Math.abs).sort((x,y)=>x-y),mid=(a[Math.floor(n/2)]+a[Math.floor((n-1)/2)])/2
 return '<small>Last '+n+' timed workouts · median difference from plan '+(+mid.toFixed(1))+' min (absolute) · '+errors.filter(x=>x>0).length+' over plan. Includes edits and early finishes.</small>'
}
function converted(w,unit=d.unit){
 return w>0?'≈ '+(unit==='lb'?w*.45359237:w/.45359237).toFixed(2)+(unit==='lb'?' kg':' lb')+' · display only':''
}
function focusNext(){
 let row=$('rotateNext')
 if(!row||row.hidden)return
 let card=$('exercise'+row.dataset.next)
 card?.querySelector('.sets:not(.done) input:enabled')?.focus({preventScroll:true})
 card?.scrollIntoView({block:'start'})
}
function announce(t){
 let live=$('announcer')
 if(live)live.textContent=t
}
function quickUndo(){
 let h=d.active,t=h&&timers(h).last
 if(t&&Date.now()-t.id<12000)logSet(t.i,h.items[t.i].sets.indexOf(t.s))
}
