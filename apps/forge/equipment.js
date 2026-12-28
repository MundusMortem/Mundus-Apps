// Equipment IDs are stable across location names, backups and unit changes.
const gearGroups=[
 ['Free weights & bodyweight',{kb:'Kettlebell',db:'Dumbbells',bb:'Barbell / Olympic bar',bw:'Bodyweight / floor',band:'Resistance bands',ez:'EZ curl bar',trap:'Trap bar',ball:'Medicine ball',bag:'Sandbag',vest:'Weighted vest'}],
 ['Benches, racks & supports',{bench:'Flat bench',incline:'Adjustable incline bench',decline:'Decline bench',preacher:'Preacher pad',rack:'Squat rack / stands',pins:'Safety pins',land:'Landmine attachment',blocks:'Pull blocks',step:'Box / step',wedge:'Heel wedge',chair:'Chair',seal:'Seal row bench'}],
 ['Bars & accessories',{pull:'Pull-up bar',neutral:'Neutral-grip handles',dip:'Dip bars',lowbar:'Low bar / inverted row station',anchor:'Band anchor',nordic:'Nordic anchor',slide:'Sliders',seat:'Captain’s chair',ab:'Ab wheel',rings:'Gymnastic rings',straps:'Suspension trainer',stability:'Stability ball'}],
 ['Cable stations & attachments',{high:'High pulley',low:'Low pulley',mid:'Mid pulley',dual:'Dual cables',handle:'Single handle',rope:'Rope',straight:'Straight bar',wide:'Lat bar',vbar:'V handle',ankle:'Ankle strap'}],
 ['Upper-body machines',{chest:'Chest press',pec:'Pec deck',rear:'Reverse pec deck',lat:'Lat pulldown station',row:'Seated row station',hrow:'High row',lrow:'Low row',tbar:'T-bar row',assist:'Assisted pull-up / dip',shoulder:'Shoulder press',lateral:'Lateral raise',biceps:'Curl machine',triceps:'Dip machine'}],
 ['Legs & core machines',{smith:'Smith machine',leg:'Leg press',horizontal:'Horizontal leg press',hack:'Hack squat',belt:'Belt squat',pend:'Pendulum squat',vs:'V-squat',ext:'Leg extension',curl:'Seated leg curl',prone:'Lying leg curl',standing:'Standing leg curl',ghr:'Glute-ham developer',abd:'Hip abduction',drive:'Glute drive',hyper:'Reverse hyper',back:'Back extension',calf:'Standing calf raise',scalf:'Seated calf raise',donkey:'Donkey calf raise',crunch:'Ab crunch'}]
]
const gearNames=Object.assign({},...gearGroups.map(g=>g[1])),gearIds=Object.keys(gearNames)
const loadIds=['kb','db','bb','ez','trap','ball','bag','vest','cable','machine']
const loadNames={...gearNames,cable:'Cable stack',machine:'Machine stack'}
const needs=new Map()
function requireGear(ids,list){for(let name of list.split('|'))needs.set(name,ids.split(' '))}
function extraMoves(m,other,id,names){
 for(let name of names.split('|')){
 if(catalog.some(x=>x.name===name))continue
 catalog.push({name,m,other,e:gearNames[id]});requireGear(id,name)
 }}
extraMoves(0,[5,7],'kb','Kettlebell floor press|Single-arm kettlebell floor press|Kettlebell squeeze press')
extraMoves(1,[6],'kb','Kettlebell row|Single-arm kettlebell row|Kettlebell high pull')
extraMoves(2,[4],'kb','Kettlebell goblet squat|Kettlebell front squat|Kettlebell reverse lunge|Kettlebell split squat|Kettlebell lateral lunge')
extraMoves(3,[4],'kb','Kettlebell Romanian deadlift|Kettlebell single-leg deadlift|Kettlebell good morning')
extraMoves(4,[3],'kb','Kettlebell swing|Kettlebell deadlift|Kettlebell sumo deadlift|Single-arm kettlebell swing|Kettlebell glute bridge')
extraMoves(5,[7],'kb','Kettlebell overhead press|Kettlebell push press|Kettlebell clean|Kettlebell clean and press|Kettlebell snatch|Half-kneeling kettlebell press')
extraMoves(6,[],'kb','Kettlebell horn curl|Kettlebell hammer curl')
extraMoves(7,[],'kb','Kettlebell triceps extension|Kettlebell skull crusher')
extraMoves(8,[],'kb','Kettlebell calf raise|Kettlebell single-leg calf raise')
extraMoves(9,[],'kb','Kettlebell suitcase march|Kettlebell halo|Kettlebell side bend|Kettlebell Turkish get-up|Kettlebell windmill')
extraMoves(4,[2,3],'trap','Trap bar deadlift')
extraMoves(0,[7],'rings','Ring push-up|Ring dip')
extraMoves(1,[6],'rings','Ring row')
extraMoves(1,[6],'straps','Suspension row')
extraMoves(2,[4],'bag','Sandbag squat')
extraMoves(9,[],'ball','Medicine ball twist')
extraMoves(3,[4],'stability','Stability ball leg curl')
extraMoves(0,[7],'vest','Weighted vest push-up')
extraMoves(9,[],'ab','Ab wheel rollout')
const baseGear={Barbell:'bb',Dumbbell:'db',Band:'band',Bodyweight:'bw'}
for(let x of catalog)if(baseGear[x.e])requireGear(baseGear[x.e],x.name)
requireGear('bb bench rack','Bench press|Close-grip bench press|Paused bench press|Spoto press|Wide-grip bench press|Larsen press')
requireGear('bb incline rack','Incline bench press')
requireGear('bb decline rack','Decline bench press')
requireGear('bb bench rack pins','Pin bench press')
requireGear('bb rack','Back squat|Front squat|Good morning|Overhead press|Paused squat|High-bar squat|Low-bar squat|Zercher squat|Barbell split squat|Barbell reverse lunge|Barbell walking lunge|Tempo squat|Barbell calf raise|Push press')
requireGear('bb rack pins','Pin squat|Rack pull|Strict press from pins')
requireGear('bb rack step','Box squat')
requireGear('bb rack bench','Seated overhead press|Seated good morning')
requireGear('bb bench','Hip thrust|Paused hip thrust|B-stance hip thrust|Skull crusher')
requireGear('bb land','Landmine row|Single-arm landmine press|Kneeling landmine press|Meadows row')
requireGear('bb blocks','Block pull')
requireGear('bb step','Deficit deadlift')
requireGear('bb seal','Seal row')
requireGear('ez','EZ-bar curl')
requireGear('bb preacher','Barbell preacher curl')
requireGear('db bench','Dumbbell press|Dumbbell fly|Pullover|Dumbbell hip thrust|Neutral-grip press|Alternating bench press|Squeeze press|Single-arm chest press|Bulgarian split squat|Seated neutral press|Seated lateral raise|Concentration curl|Seated hammer curl|Seated dumbbell calf raise')
requireGear('db incline','Incline dumbbell press|Chest-supported row|Incline neutral press|Incline wide row|Incline rear fly|Prone Y raise|Incline curl|Spider curl')
requireGear('db decline','Decline dumbbell press')
requireGear('db step','Dumbbell step-up|Dumbbell box squat')
requireGear('db wedge','Heel-elevated goblet squat')
requireGear('db preacher','Dumbbell preacher curl')
requireGear('pull','Pull-up|Chin-up|Hanging knee raise|Wide pull-up|Commando pull-up|Paused chin-up|Scapular pull-up|Hanging leg raise')
requireGear('pull neutral','Neutral pull-up')
requireGear('dip','Dip')
requireGear('lowbar','Inverted row|Underhand inverted row|Bodyweight triceps extension|Assisted pistol squat|Sissy squat')
requireGear('step','Step-up|Step-down|Deficit calf raise|Incline push-up|Decline push-up')
requireGear('bench','Bench dip|Single-leg hip thrust')
requireGear('chair','Chair squat')
requireGear('wedge','Heel-elevated squat')
requireGear('nordic','Nordic curl')
requireGear('slide','Sliding curl|Single-leg sliding curl')
requireGear('band anchor','Band row|Band leg curl|Band pushdown|Band chest press|Band incline press|Band pulldown|Low band row|High band row|Single-arm band row|Standing band curl|Band kickback|Band face pull|Band external rotation|Band Pallof press|Band wood chop|Band crunch')
const machines={
 chest:'Chest press',pec:'Pec deck|Incline pec deck',rear:'Reverse pec deck',lat:'Lat pulldown|Underhand pulldown|Wide pulldown',row:'Seated cable row',hrow:'High row',lrow:'Machine low row',tbar:'T-bar row',assist:'Assisted pull-up|Assisted chin-up',shoulder:'Machine shoulder press',lateral:'Machine lateral raise',biceps:'Machine curl|Preacher curl',triceps:'Machine dip',smith:'Smith squat|Smith split squat|Smith lunge|Smith calf raise',leg:'Leg press|Single-leg press|Leg press calf raise',horizontal:'Horizontal leg press',hack:'Hack squat|Hack squat calf raise',belt:'Belt squat',pend:'Pendulum squat',vs:'V-squat',ext:'Leg extension',curl:'Leg curl|Seated leg curl|Single-leg seated curl',prone:'Lying leg curl|Single-leg lying curl',standing:'Standing leg curl',ghr:'Glute-ham raise',abd:'Hip abduction',drive:'Glute drive',hyper:'Reverse hyperextension',back:'Back extension',calf:'Standing calf raise',scalf:'Seated calf raise|Single-leg seated calf raise',donkey:'Donkey calf raise',crunch:'Machine crunch',decline:'Decline crunch',seat:'Captain chair knee raise'}
for(let [id,names] of Object.entries(machines))requireGear(id,names)
requireGear('smith bench','Smith hip thrust')
requireGear('high wide','Kneeling pulldown')
requireGear('lat vbar','Neutral pulldown')
requireGear('high handle','Single-arm pulldown|High cable curl|Single-arm pushdown|Cable kickback extension|Cross-body extension|Cable chop')
requireGear('low ankle','Cable kickback|Cable leg curl|Cable hip abduction')
requireGear('dual handle mid','Cable fly|Standing cable fly')
requireGear('dual handle low','Low cable fly')
requireGear('dual handle high','High cable fly')
requireGear('dual handle low incline','Incline cable fly')
requireGear('mid handle','Single-arm cable fly|Cable rear fly|Cable external rotation|Pallof press')
requireGear('low handle','Cable lateral raise|Cable front raise|Cable Y raise|Bayesian curl|Single-arm cable curl|Cable lift|Cable side bend')
requireGear('high rope','Face pull|Cable crunch|Rope pushdown|Cable overhead extension')
requireGear('low rope','Rope hammer curl|Cable pull-through|Rope row')
requireGear('high straight','Straight-arm pulldown|Reverse-grip pushdown|Straight-bar pushdown|Triceps pushdown')
requireGear('low straight','Cable curl|Cable upright row|Cable reverse curl')
requireGear('low straight bench','Cable skull crusher')
requireGear('low straight preacher','Cable preacher curl')
requireGear('low wide','Wide cable row')
requireGear('mid vbar','Kneeling cable row')
const presets=[gearIds,['bw'],['db','bw'],['bb','bw'],['band','bw']]
function itemsFor(p){
 if(p.itemsGear)return p.itemsGear
 return gearIds.filter(id=>p.gears.some(g=>g==='Gym'?gearGroups.slice(3).some(([,o])=>id in o):baseGear[g]===id))
}
function locationProfile(){return d.gear>=5?d.profiles[d.gear-5]:null}
function equipped(){return d.gear===-1?['kb']:locationProfile()?itemsFor(locationProfile()):presets[d.gear]||[]}
function required(x){
 let legacy=baseGear[x.e]
 return x.requiresGear||needs.get(x.name)||(legacy?[legacy]:[])
}
function gearText(x){return required(x).map(k=>gearNames[k]||k).join(' + ')||x.e}
function fits(x,ids){let req=required(x);return req.length>0&&req.every(id=>ids.includes(id)||id==='bench'&&ids.includes('incline'))}
function equipmentMatch(x){
 if(d.excluded.includes(x.name))return false
 let p=locationProfile()
 if(p&&noKit(x))return true
 if(p&&!p.itemsGear)return p.gears.includes(x.e)
 return d.gear===0||fits(x,equipped())
}
function weightKey(x){
 let req=required(x)
 return loadIds.find(id=>req.includes(id))||(['low','high','mid','dual'].some(id=>req.includes(id))?'cable':req.some(id=>id in machines&&!['seat','back','ghr','decline','assist'].includes(id))?'machine':'')
}
function capWeight(x,w){
 let fitted=plateFit(x,w);if(fitted!==null)return fitted
 let profile=locationProfile(),key=weightKey(x),values=profile?.loads?.[key]
 if(!values?.length||!w)return w
 let conversion=profile.unit===d.unit?1:profile.unit==='kg'?2.20462262:1/2.20462262
 let choices=values.map(n=>+(n*conversion).toFixed(2))
 return choices.filter(n=>n<=w+.001).at(-1)??0
}
function adaptLoads(x){
 for(let s of x.sets){
 let w=capWeight(x,s.w)
 if(w!==s.w){x.reason=w?'Adjusted to available weight · '+w+' '+d.unit:'No listed weight at or below target. Enter a suitable load.';s.w=w;s.chooseLoad=!w}
 }
 return x
}
function kbNote(x){
 let k=weightKey(x),p=locationProfile(),a=p?.loads?.[k]
 return a?.length?'<small>Available · '+a.slice(0,12).join(', ')+(a.length>12?' …':'')+' '+p.unit+'</small>':''
}

const presetLabels=['Full gym','Bodyweight only','Dumbbells + floor','Barbell + floor','Bands + floor']
const gearLabel=()=>locationProfile()?.name||(d.gear===-1?'Kettlebell only':presetLabels[d.gear])
function gearCard(){
 let p=locationProfile(),items=equipped(),n=db().filter(allowed).length
 return `<section class="gearCard" id="equipment"><div class="between"><h2>Equipment</h2><b class="tag">${n} exercises</b></div>
 <label>Current equipment<select id="activeGear" onchange="change('gear',+this.value)">${[0,-1,1,2,3,4,...d.profiles.map((_,i)=>5+i)].map(i=>`<option value="${i}" ${i===d.gear?'selected':''}>${esc(i===-1?'Kettlebell only':i>=5?d.profiles[i-5].name:presetLabels[i])}</option>`).join('')}</select></label>
 <small>${p&&!p.itemsGear?'Legacy profile · edit to refine the equipment list':d.gear===0?'All equipment available':esc(items.map(id=>gearNames[id]||id).join(' · '))}</small>
 <div class="row">${btn(p?'Edit equipment':'Choose equipment',p?'gearEditor(true)':'gearEditor(false,true)','primary')}${btn('+ Location','gearEditor(false)')}</div>
 ${p?.rig?'<small>'+esc(rigText(p.rig))+'</small>':''}
 ${btn('Bar & plate setup', "gearEditor(!!locationProfile(),true,'bb')",'full link')}
 <div class="row gymActions">${btn('Share gym','openGymShare()')}${btn('Import gym','openGymImport()')}</div>
 ${btn('View available exercises','openAvailable()','link')}${p?btn('Remove location','removeLocation()','link'):''}
 ${d.active?'<p>Changes apply to suggestions and swaps. Your current sets stay intact.</p>':''}</section>`
}
function gearJump(){go(2);$('equipment').scrollIntoView({block:'start'})}
function gearShortcut(){return btn('Equipment · '+esc(gearLabel())+' ›','gearJump()','full gearJump')}
function newProfile(){gearEditor(false)}
let gearEditIndex=-1
function gearEditor(edit=false,copy=false,bar=null){
 let p=edit?locationProfile():null
 gearEditIndex=p?d.gear-5:-1
 let ids=p?itemsFor(p):copy&&d.gear!==0?equipped():[]
 if(bar)ids=[...new Set([...ids,bar])]
 let currentUnit=p?.unit||d.unit
 popup(p?'Edit equipment':'Choose equipment',`
 ${fields([['profileName','Location name',p?.name||(d.profiles.length?'':'Home'),'text']])}
 <div class="between"><b id="gearCount"></b>${btn('All','toggleGear(true)','link')}${btn('Clear','toggleGear(false)','link')}</div>
 <label>Find equipment<input id="gearQuery" type="search" placeholder="Kettlebell, bench, rope…" oninput="searchGear()"></label>
 <div id="gearGroups" onchange="countGear()">
 ${gearGroups.map(([label,items],i)=>`<details ${i===0?'open':''}><summary>${label}</summary><div class="checks">${Object.entries(items).map(([k,m])=>box('gear_'+k,m,ids.includes(k))).join('')}</div></details>`).join('')}</div>
 ${plateEditor(p)}
 <label>Other equipment, separated by commas<input type="text" id="otherGear" placeholder="e.g. Sled, leg press #2" oninput="countGear()" value="${esc(ids.filter(k=>!gearIds.includes(k)).join(', '))}"></label>
 <details id="gearLimits"><summary>Available weights · optional</summary>
 <p>Enter individual weights like 20, 35, 50 or a range like 5-50/5 for steps of 5. Use one bell or dumbbell, the total loaded bar, or stack values. Suggestions round down. If every weight exceeds the target, enter a load manually.</p>
 ${pick('inventoryUnit','Unit for these weights',['lb','kg'],currentUnit==='kg'?1:0)}
 <label>Quick conversion<input type="number" min="0" oninput="$('unitHint').textContent=converted(+this.value,num('inventoryUnit')?'kg':'lb')"></label><small id="unitHint"></small>
 ${loadIds.map(k=>`<label id="loadRow_${k}">${loadNames[k]}<input type="text" id="load_${k}" value="${esc(p?.loads?.[k]?.join(', ')||'')}" placeholder="e.g. 16, 24, 32"></label>`).join('')}</details>
 <div class="gearSave"><small id="matchCount"></small>${btn('Save & use','saveInventory()','primary full')}</div>`)
 if(bar)$('usePlates').checked=true
 drawPairs(p?.rig?.stock??p?.plates?.[currentUnit]??(!p?d.plates?.[currentUnit]:'')??'')
 countGear()
 if(bar)$('barSetup').scrollIntoView?.({block:'start'})
}
function chosenGear(){return [...new Set([...gearIds.filter(k=>checked('gear_'+k)),...value('otherGear').split(',').map(s=>s.trim()).filter(k=>k&&!(k in Object.prototype))])]}
function countGear(){
 let ids=chosenGear()
 $('gearCount').textContent=ids.length+' selected'
 $('matchCount').textContent=db().filter(x=>fits(x,ids)&&!d.excluded.includes(x.name)).length+' matching exercises'
 let any=false
 for(let k of loadIds){
 let show=k==='machine'?ids.some(id=>id in machines):k==='cable'?ids.some(id=>['high','low','mid','dual'].includes(id)):ids.includes(k)
 $('loadRow_'+k).hidden=!show;any||=show}
 $('gearLimits').hidden=!any
 plateSelection(ids)
}
function toggleGear(on){for(let k of gearIds)$('gear_'+k).checked=on;if(!on)$('otherGear').value='';countGear()}
function searchGear(){
 let q=value('gearQuery').toLowerCase().trim()
 for(let group of $('gearGroups').querySelectorAll('details')){
 let found=false
 for(let label of group.querySelectorAll('label')){
 let match=label.textContent.toLowerCase().includes(q)||group.querySelector('summary').textContent.toLowerCase().includes(q)
 label.hidden=!match;found||=match}
 group.hidden=!found;group.open=q?found:group===$('gearGroups').firstElementChild
 }}
function parseWeights(input){
 if(!input.trim())return []
 let list=[]
 for(let part of input.split(',')){
 let v=part.trim(),m=v.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/)
 if(m){
 let [a,b,step]=m.slice(1).map(Number)
 if(!(a>0&&b>=a&&b<=9999&&step>=.01&&(b-a)/step<=499))throw Error()
 for(let i=0;a+i*step<=b+.00001;i++)list.push(+(a+i*step).toFixed(2))
 }else if(/^\d+(?:\.\d+)?$/.test(v)&&+v>0&&+v<=9999)list.push(+v)
 else throw Error()
 }
 if(list.length>500)throw Error()
 return [...new Set(list)].sort((a,b)=>a-b)
}
function saveInventory(){
 let itemsGear=chosenGear(),name=value('profileName').trim(),loads={}
 if(!name||!itemsGear.length)return alert('Enter a name and select your equipment.')
 if((intro?.profiles||d.profiles).some((p,i)=>i!==gearEditIndex&&p.name.toLowerCase()===name.toLowerCase()))return alert('That location already exists. Pick another name or edit it.')
 for(let k of loadIds)if(!$('loadRow_'+k).hidden){
 try{let a=parseWeights(value('load_'+k));if(a.length)loads[k]=a}
 catch{alert('Check '+loadNames[k]+'. Use 20, 35, 50 or 5-50/5.');$('gearLimits').open=true;$('load_'+k).focus();return}}
 let p={name,itemsGear,loads,unit:num('inventoryUnit')?'kg':'lb'}
 try{let r=readRig(itemsGear);if(r)p.rig=r}catch(e){$('barSetup').scrollIntoView?.();return alert(e.message)}
 if(d.profiles[gearEditIndex]?.emptyBars)p.emptyBars=d.profiles[gearEditIndex].emptyBars
 if(d.profiles[gearEditIndex]?.plates)p.plates=d.profiles[gearEditIndex].plates
 if(d.profiles[gearEditIndex]?.shareId)p.shareId=d.profiles[gearEditIndex].shareId
 if(intro)return stageGym(p,intro.profiles.length)
 if(gearEditIndex<0)gearEditIndex=d.profiles.length
 d.profiles[gearEditIndex]=p;d.gear=gearEditIndex+5
 closeSave();say('Using '+name)
}
function removeLocation(){
 let p=locationProfile();if(!p||!confirm('Remove '+p.name+'? Workout history will stay.'))return
 d.profiles.splice(d.gear-5,1);d.gear=0;closeSave()
}
function openAvailable(){libMode=libPage=0;go(4);$('showAvailable').checked=true;filterLib()}
function customInventory(){
 let keys=[...new Set([...gearIds,...d.profiles.flatMap(itemsFor)])]
 return `<label>Required equipment<select id="eq">${keys.map(k=>`<option value="${esc(k)}">${esc(gearNames[k]||k)}</option>`).join('')}</select></label>
 <details><summary>Also requires</summary><div class="checks" id="customGear">${keys.map((k,i)=>box('customGear'+i,gearNames[k]||k)).join('')}</div></details>`
}
function customMove(name,m){
 let keys=[...new Set([...gearIds,...d.profiles.flatMap(itemsFor)])],req=[...new Set([value('eq'),...keys.filter((k,i)=>checked('customGear'+i))])]
 return {name,m,other:[],e:gearNames[req[0]]||req[0],requiresGear:req}
}
function repeatAvailable(t){
 let items=t.items.filter(manualEligible)
 if(!items.length)return say('No matching exercises. Check Plan → Equipment.')
 if(items.length<t.items.length&&!confirm('Skip '+(t.items.length-items.length)+' unavailable exercises for '+gearLabel()+'?'))return
 start(items.map(x=>{
 let y=exercise(x,x.sets.length);y.group=x.group||0;y.heavy=x.heavy
 y.sets=x.sets.map(freshWork)
 return adaptLoads(y)
 }),t.title)
}

