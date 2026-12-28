// Region numbers link to the existing ten targets. A dash means detail only.
// Numbers below are planning heuristics, never tissue measurements.
const atlas={},atlasGroups=[]
function region(title,group,entries){
 let keys=Object.keys(entries)
 atlasGroups.push({title,keys})
 for(let key of keys)atlas[key]={name:entries[key],group}
}
region('Chest',0,{pc:'Pectoralis major · clavicular (upper)',ps:'Pectoralis major · sternocostal'})
region('Shoulders',5,{da:'Anterior deltoid',dm:'Middle deltoid',dp:'Posterior deltoid',su:'Supraspinatus',inf:'Infraspinatus',tm:'Teres minor',sc:'Subscapularis'})
region('Shoulder blade',1,{tu:'Upper trapezius',tt:'Middle trapezius',tl:'Lower trapezius',rh:'Rhomboids · major and minor',lev:'Levator scapulae'})
region('Scapular reach',null,{sa:'Serratus anterior'})
region('Back',1,{lat:'Latissimus dorsi',ter:'Teres major',es:'Erector spinae'})
region('Elbow flexors',6,{bi:'Biceps brachii',br:'Brachialis',bra:'Brachioradialis'})
region('Elbow extensors',7,{long:'Triceps · long head',latT:'Triceps · lateral head',med:'Triceps · medial head'})
region('Forearm and grip',null,{wf:'Wrist flexors',we:'Wrist extensors',fg:'Finger flexors (grip)',pro:'Pronator teres',sup:'Supinator'})
region('Trunk',9,{ra:'Rectus abdominis',io:'Internal oblique',eo:'External oblique',ta:'Transversus abdominis',ql:'Quadratus lumborum',mf:'Multifidus'})
region('Hip flexors and inner thigh',null,{ip:'Iliopsoas',am:'Adductor magnus',al:'Adductor longus',ab:'Adductor brevis',gr:'Gracilis',tf:'Tensor fasciae latae'})
region('Glutes',4,{gx:'Gluteus maximus',gm:'Gluteus medius',gn:'Gluteus minimus'})
region('Quadriceps',2,{vl:'Vastus lateralis',vm:'Vastus medialis',vi:'Vastus intermedius',rf:'Rectus femoris'})
region('Hamstrings',3,{bl:'Biceps femoris · long head',bs:'Biceps femoris · short head',st:'Semitendinosus',sm:'Semimembranosus'})
region('Calves',8,{mg:'Gastrocnemius · medial',lg:'Gastrocnemius · lateral',so:'Soleus'})
region('Shin, ankle and foot',null,{ti:'Tibialis anterior',tp:'Tibialis posterior',fl:'Fibularis longus',fb:'Fibularis brevis',foot:'Intrinsic foot muscles'})
const specialLifts=new Map()
function specialty(name,m,e,req,label,cue){
 if(catalog.some(x=>x.name===name)||d.custom.some(x=>x.name===name))return
 specialLifts.set(name,{label,cue})
 catalog.push({name,m,e,other:[],requiresGear:req.split(' ')})
}
// These can be logged without turning shin work into calf sets or wrist curls into biceps sets.
specialty('Dumbbell wrist curl',6,'Dumbbell','db','Wrist flexion','Support your forearms, palms up. Move only your wrists.')
specialty('Dumbbell wrist extension',6,'Dumbbell','db','Wrist extension','Support your forearms, palms down. Lift the backs of your hands.')
specialty('Dumbbell finger curl',6,'Dumbbell','db','Grip','Rest forearms on thighs. Curl fingers around a secure light weight.')
specialty('Band pronation',6,'Band','band anchor','Pronation','Keep the elbow at your side and rotate the palm down.')
specialty('Band supination',6,'Band','band anchor','Supination','Keep the elbow at your side and rotate the palm up.')
specialty('Wall tibialis raise',8,'Bodyweight','bw','Shin','Lean back against a wall. Keep heels down and lift the forefoot.')
specialty('Band ankle eversion',8,'Band','band','Ankle eversion','Hold the shin still and move the forefoot outward against the band.')
specialty('Band ankle inversion',8,'Band','band anchor','Ankle inversion','Hold the shin still and move the forefoot inward against the band.')
specialty('Short foot arch lift',8,'Bodyweight','bw','Foot arch','Draw the ball of the foot toward the heel without curling your toes.')
specialty('Side-lying hip adduction',4,'Bodyweight','bw','Hip adduction','Support the top leg in front and lift the lower leg.')
specialty('Cable hip adduction',4,'Gym','low ankle','Hip adduction','Stand side on, hold a support and draw the working leg toward the midline.')
specialty('Standing band hip flexion',2,'Band','band anchor','Hip flexion','Stand tall with support and raise one knee against the band.')
specialty('Scapular push-up',5,'Bodyweight','bw','Scapular reach','With straight arms, press the floor away and let the shoulder blades glide back.')
specialty('Dumbbell shrug',1,'Dumbbell','db','Scapular elevation','Raise both shoulders toward your ears, then lower under control.')
specialty('Band internal rotation',5,'Band','band anchor','Internal rotation','Keep your elbow near your side and rotate the forearm toward your abdomen.')
const anatomyProfiles=new Map()
function profile(names,main,assist='',minor='',support=''){
 let doses={}
 for(let [keys,n] of [[minor,.25],[assist,.5],[main,1]])for(let k of keys.split(' ').filter(Boolean)){
 if(!atlas[k])throw Error('Unknown muscle '+k)
 doses[k]=n
 }
 for(let name of names.split('|')){
 if(anatomyProfiles.has(name))throw Error('Duplicate profile '+name)
 anatomyProfiles.set(name,{doses,support})
 }
}
profile('Bench press|Dumbbell press|Chest press|Floor press|Paused bench press|Spoto press|Pin bench press|Larsen press|Barbell floor press|Neutral-grip press|Alternating bench press|Squeeze press|Single-arm chest press|Band chest press|Kettlebell floor press|Single-arm kettlebell floor press|Kettlebell squeeze press','ps','pc da long latT med','','Rotator cuff')
profile('Incline bench press|Incline dumbbell press|Incline neutral press|Band incline press','pc','ps da long latT med','','')
profile('Decline bench press|Decline dumbbell press|Dip|Ring dip','ps','da long latT med','pc','')
profile('Wide-grip bench press','ps','pc da','long latT med','')
profile('Close-grip bench press','ps','long latT med da','pc','')
profile('Push-up|Incline push-up|Knee push-up|Archer push-up|Wide push-up|Paused push-up|Staggered push-up|Close-hand push-up|Banded push-up|Ring push-up|Weighted vest push-up','ps','pc da sa long latT med','','Abdominal wall')
profile('Decline push-up','pc','ps da sa long latT med','','Abdominal wall')
profile('Cable fly|Pec deck|Dumbbell fly|High cable fly|Standing cable fly|Single-arm cable fly','ps','pc','da','')
profile('Low cable fly|Incline pec deck|Incline cable fly','pc','ps','da','')
profile('Bent-over row|Single-arm row|T-bar row|Meadows row|Pendlay row|Underhand barbell row|Landmine row|Yates row|Paused barbell row|Two-arm row|Gorilla row|Kettlebell row|Single-arm kettlebell row','lat tt rh','ter bi br','dp bra fg','Spinal erectors')
profile('Seated cable row|Chest-supported row|Inverted row|Band row|Machine low row|Seal row|Kneeling cable row|Rope row|Underhand inverted row|Low band row|Single-arm band row|Ring row|Suspension row','lat tt rh','ter bi br','dp bra','Grip')
profile('High row|Wide cable row|Wide barbell row|Incline wide row|Elbows-out row|High band row','tt rh','dp bi br lat','bra ter','')
profile('Renegade row','lat tt rh','bi br io eo','dp bra','')
profile('Kettlebell high pull','tu','dm dp','bi br fg','')
profile('Lat pulldown|Pull-up|Chin-up|Neutral pulldown|Underhand pulldown|Wide pulldown|Kneeling pulldown|Single-arm pulldown|Assisted pull-up|Assisted chin-up|Neutral pull-up|Wide pull-up|Commando pull-up|Paused chin-up|Band pulldown','lat','bi br ter','bra tl rh fg','')
profile('Scapular pull-up','tl','lat rh','','Grip')
profile('Straight-arm pulldown|Pullover','lat','ter','ps long','')
profile('Back squat|Goblet squat|Front squat|Air squat|Paused squat|Box squat|High-bar squat|Low-bar squat|Zercher squat|Pin squat|Tempo squat|Dumbbell front squat|Heel-elevated goblet squat|Dumbbell box squat|Heel-elevated squat|Chair squat|Smith squat|Band squat|Kettlebell goblet squat|Kettlebell front squat|Sandbag squat','vl vm vi','gx','am','Trunk bracing')
profile('Leg press|Hack squat|Belt squat|Pendulum squat|Horizontal leg press|Single-leg press|V-squat','vl vm vi','gx','am','')
profile('Split squat|Reverse lunge|Step-up|Barbell split squat|Barbell reverse lunge|Barbell walking lunge|Bulgarian split squat|Dumbbell step-up|Walking lunge|Dumbbell split squat|Forward lunge|Step-down|Assisted pistol squat|Pistol squat|Bodyweight reverse lunge|Skater squat|Smith split squat|Smith lunge|Band split squat|Kettlebell reverse lunge|Kettlebell split squat','vl vm vi','gx','am gm','Ankle balance')
profile('Lateral lunge|Cossack squat|Bodyweight lateral lunge|Kettlebell lateral lunge','vl vm vi','gx am','gm al','')
profile('Leg extension|Sissy squat','rf vl vm vi','','','')
profile('Romanian deadlift|Dumbbell RDL|Good morning|Stiff-leg deadlift|B-stance Romanian deadlift|Paused Romanian deadlift|Snatch-grip Romanian deadlift|Seated good morning|Dumbbell stiff-leg deadlift|Dumbbell good morning|Staggered dumbbell hinge|Bodyweight good morning|Band good morning|Band RDL|Kettlebell Romanian deadlift|Kettlebell good morning','bl st sm','gx','am es','Trunk bracing')
profile('Single-leg hinge|Single-leg dumbbell RDL|Kettlebell single-leg deadlift','bl st sm','gx','am es gm','')
profile('Leg curl|Nordic curl|Band leg curl|Lying leg curl|Standing leg curl|Seated leg curl|Single-leg seated curl|Cable leg curl|Single-leg lying curl|Standing band curl','bl st sm bs','','mg lg gr','')
profile('Sliding curl|Glute-ham raise|Hamstring walkout|Single-leg sliding curl|Stability ball leg curl','bl st sm bs','gx','mg lg','')
profile('Long-lever bridge','bl st sm','gx','','')
profile('Deadlift|Sumo deadlift|Deficit deadlift|Kettlebell deadlift|Kettlebell sumo deadlift|Trap bar deadlift','gx','bl st sm es','am vl vm vi fg','Trunk bracing')
profile('Block pull|Rack pull','gx','es','bl sm st fg','')
profile('Hip thrust|Glute bridge|Dumbbell hip thrust|Barbell bridge|Paused hip thrust|B-stance hip thrust|Frog pump|Glute drive|Smith hip thrust|Band bridge|Kettlebell glute bridge','gx','','bl st sm','')
profile('Single-leg bridge|Single-leg hip thrust','gx','','bl st sm gm','')
profile('Cable kickback|Donkey kick|Quadruped hip extension|Band kickback','gx','','bl st sm','')
profile('Band abduction|Fire hydrant|Side-lying hip raise|Hip abduction|Cable hip abduction|Monster walk|Lateral band walk','gm gn','tf','gx','')
profile('Clamshell|Band clamshell','gm','gx','','Deep hip rotators')
profile('Cable pull-through|Reverse hyperextension|Back extension|Kettlebell swing|Single-arm kettlebell swing','gx','bl st sm','es am','')
profile('Overhead press|Shoulder press|Pike push-up|Machine shoulder press|Seated overhead press|Z press|Strict press from pins|Arnold press|Seated neutral press|Single-arm overhead press|Half-kneeling press|Alternating overhead press|Band overhead press|Kettlebell overhead press|Half-kneeling kettlebell press','da','dm long latT med','tu sa','Rotator cuff')
profile('Single-arm landmine press|Kneeling landmine press','da','sa pc long latT med','dm','')
profile('Push press|Dumbbell push press|Kettlebell push press|Kettlebell clean and press|Kettlebell snatch','da','dm tu','gx vl vm vi long latT med','')
profile('Kettlebell clean','tu gx','bl sm st','bi fg','')
profile('Lateral raise|Cable lateral raise|Scaption raise|Leaning lateral raise|Seated lateral raise|Machine lateral raise|Band lateral raise','dm','su','tu','')
profile('Face pull|Band face pull','dp tt rh','inf tm','tl','')
profile('Reverse fly|Band pull-apart|Incline rear fly|Reverse pec deck|Cable rear fly','dp','tt rh','inf tm','')
profile('Front raise|Cable front raise|Band front raise','da','','pc','')
profile('Prone Y raise|Cable Y raise','tl','su dm','tt sa','')
profile('Cuban rotation|Cable external rotation|Band external rotation','inf tm','','dp','')
profile('Cable upright row','dm tu','da','bi br','')
profile('Dumbbell curl|Barbell curl|Cable curl|Preacher curl|Band curl|Self-resisted curl|Incline curl|Concentration curl|Spider curl|Alternating curl|Dumbbell preacher curl|Drag curl|EZ-bar curl|Wide-grip curl|Close-grip curl|Barbell preacher curl|Bayesian curl|High cable curl|Cable preacher curl|Machine curl|Single-arm cable curl|Kettlebell horn curl','bi br','bra','','')
profile('Hammer curl|Cross-body hammer curl|Seated hammer curl|Rope hammer curl|Kettlebell hammer curl','bra br','bi','','')
profile('Zottman curl|Reverse dumbbell curl|Reverse curl|Cable reverse curl','bra br','bi','we','')
profile('Triceps pushdown|Overhead extension|Skull crusher|Band pushdown|Rope pushdown|Cable overhead extension|Reverse-grip pushdown|Single-arm pushdown|Cable skull crusher|Cable kickback extension|Cross-body extension|Straight-bar pushdown|Triceps kickback|Lying dumbbell extension|Tate press|Single-arm overhead extension|Rolling extension|Bodyweight triceps extension|Kneeling triceps extension|Overhead band extension|Band triceps kickback|Kettlebell triceps extension|Kettlebell skull crusher','long latT med','','','')
profile('Diamond push-up|Close-grip knee push-up','long latT med','ps sa','da','')
profile('Machine dip|Bench dip','long latT med','ps','da','')
profile('Standing calf raise|Single-leg calf raise|Dumbbell calf raise|Barbell calf raise|Leg press calf raise|Smith calf raise|Donkey calf raise|Hack squat calf raise|Deficit calf raise|Paused calf raise|Wall calf raise|Pike calf raise|Unilateral dumbbell calf raise|Band plantar flexion|Kettlebell calf raise|Kettlebell single-leg calf raise','mg lg so','','','Foot control')
profile('Seated calf raise|Single-leg seated calf raise|Bent-knee calf raise|Seated dumbbell calf raise|Bent-knee dumbbell calf raise','so','','mg lg','')
profile('Cable crunch|Weighted crunch|Reverse crunch|Crunch|Toe touch|Reverse sit-up|Machine crunch|Decline crunch|Band crunch','ra','','io eo','')
profile('Dead bug|Heel slide|Dumbbell dead bug','ra','io eo','ta','')
profile('Hanging knee raise|Lying leg raise|Hanging leg raise|Knee tuck|Captain chair knee raise','ip','ra','io eo rf','Pelvic position changes abdominal demand')
profile('Ab rollout|Ab wheel rollout','ra','io eo','lat sa','')
profile('Bicycle crunch|Cross crunch','ra io eo','','ip','')
profile('Bird dog','mf','es io eo','gx','')
profile('Sit-up|Hollow rock|V-up|Weighted sit-up','ra','ip','eo io','')
profile('Heel tap|Side plank dip|Cable side bend|Dumbbell side bend|Kettlebell side bend','io eo ql','','ra','')
profile('Plank shoulder tap|Bear crawl step|Dumbbell plank drag','io eo','ra sa','da ta','')
profile('Mountain climber|Flutter kick','ip ra','io eo','rf','')
profile('Pallof press|Cable chop|Cable lift|Band Pallof press|Band wood chop|Medicine ball twist','io eo','ra','ta','')
profile('Kettlebell suitcase march','ql io eo','fg','gm','')
profile('Kettlebell halo','io eo','da','sa','')
profile('Kettlebell Turkish get-up|Kettlebell windmill','io eo ql','gx','sa da','')
profile('Dumbbell wrist curl','wf')
profile('Dumbbell wrist extension','we')
profile('Dumbbell finger curl','fg')
profile('Band pronation','pro')
profile('Band supination','sup','bi')
profile('Wall tibialis raise','ti')
profile('Band ankle inversion','tp','ti')
profile('Band ankle eversion','fl fb')
profile('Short foot arch lift','foot')
profile('Side-lying hip adduction|Cable hip adduction','al ab gr am')
profile('Standing band hip flexion','ip','rf tf')
profile('Scapular push-up','sa','','','Trunk bracing')
profile('Dumbbell shrug','tu','lev','','Grip')
profile('Band internal rotation','sc','','ps')
const anatomyKey=x=>anatomyProfiles.get(x.name)
const special=x=>specialLifts.get(x.name)
const muscleLabel=x=>special(x)?.label||muscles[x.m]
const doseLabel=n=>({1:'1',0.5:'½',0.25:'¼'})[n]??String(n)
function detailsFor(x){
 let profile=anatomyKey(x)
 if(!profile)return []
 return Object.entries(profile.doses).filter(([,v])=>v===1||d.fraction).sort((a,b)=>b[1]-a[1])
}
for(let p of anatomyProfiles.values()){
 p.groups=muscles.map(()=>0)
 for(let [k,v] of Object.entries(p.doses)){
 let g=atlas[k].group
 if(g!==null)p.groups[g]=Math.max(p.groups[g],v)
 }
 p.search=Object.keys(p.doses).map(k=>atlas[k].name).join(' ')
}
function baseDose(x,i){
 if(detailOnly(x))return 0
 if(i===x.m)return 1
 let p=anatomyKey(x)
 if(!p)return x.other.includes(i)?.5:0
 // Other regions can assist without becoming a second primary target.
 return Math.min(.5,p.groups[i])
}
function regionDose(x,i){return rule(x).weights?.[i]??baseDose(x,i)}
function regionsUsed(x){
 return muscles.map((_,i)=>i).filter(i=>i===x.m||x.other.includes(i)||baseDose(x,i)>0||regionDose(x,i)>0)
}
function countedWork(x){return workCount(x,d.filterTargets)}
function atlasLog(days=0){
 let rows=Object.fromEntries(Object.keys(atlas).map(k=>[k,{direct:0,half:0,quarter:0,total:0,entries:[]}]))
 let from=days===-1?0:days?+new Date(shiftDate(today(),1-days)+'T00:00:00'):startWeek()
 let trained=new Set(),lifts=0
 for(let h of (d.active?[d.active,...d.history]:d.history)){
 if(!(h.time>=from&&h.time<=Date.now()))continue
 for(let x of h.items){
 let n=countedWork(x);if(!n)continue
 lifts+=n;if(!detailOnly(x))trained.add(x.m)
 for(let [key,v] of detailsFor(x)){
 let r=rows[key]
 r[v===1?'direct':v===.5?'half':'quarter']+=n*v
 r.total+=n*v;r.entries.push({name:x.name,time:h.time,active:h===d.active,n,v})
 }
 }
 }
 return {rows,trained,lifts}
}
// A side can be trained even if its pair is incomplete or the set filter hides it.
function coverageData(){
 const c=atlasLog(14)
 c.done=new Set()
 c.directToday=new Set()
 for(let h of d.history){
  const same=localDate(h.time)===today()
  for(let x of h.items){
   if(!completed(x).some(s=>same||Number.isFinite(s.id)&&s.id>=h.time&&s.id-h.time<nday&&localDate(s.id)===today()))continue
   c.done.add(x.name.trim().toLowerCase())
   for(let [k,v] of detailsFor(x))if(v===1)c.directToday.add(k)
  }
 }
 return c
}
function gapContext(){
 if(d.gapDate!==today()||plannedDate&&plannedDate!==today()||nextTemplate()||d.active)return null
 return coverageData()
}
function openTargets(x,c,covered){
 if(c.done.has(x.name.trim().toLowerCase())||special(x))return []
 return detailsFor(x).filter(([k,v])=>v===1&&atlas[k].group===x.m&&!c.rows[k].direct&&!c.directToday.has(k)&&!covered.has(k)).map(([k])=>k)
}
function coveragePool(pool,c){
 return pool.filter(x=>openTargets(x,c,new Set()).length&&
  (rule(x).favorite||rule(x).pinned||past(x).length||!/snatch|clean|turkish|get.up|nordic|archer|pistol|push press|high pull|handstand|zercher|ring dip|ab rollout|dragon flag|sissy/i.test(x.name)))
}
function preferCoverage(list,c,covered){
 if(!c)return list
 let options=list.map(x=>({x,keys:openTargets(x,c,covered)})).filter(o=>o.keys.length)
 // For tight budgets, prefer the least indirect work and then more uncovered heads.
 let score=o=>(rule(o.x).pinned?100:0)+Math.max(...o.keys.map(k=>1/(1+c.rows[k].total)))+o.keys.length/100
 let best=Math.max(...options.map(score))
 return options.filter(o=>score(o)===best).map(o=>o.x)
}
function setCoverage(on){
 if(d.active||nextTemplate()||on===(d.gapDate===today()))return
 if(on)d.gapDate=today()
 else delete d.gapDate
 save();render()
 if($('rotationPreview'))$('rotationPreview').open=true
}
function gapTools(items){
 if(d.active||nextTemplate())return ''
 let on=d.gapDate===today(),c=coverageData()
 if(!on&&!c.lifts&&!c.done.size)return ''
 let plan=on?items:buildPlan(false,budgetToday(),totals(),c)
 let keys=[...new Set(plan.flatMap(x=>openTargets(x,c,new Set())))]
 let targets=keys.length?'No direct sets in 14 days · '+keys.slice(0,3).map(k=>atlas[k].name).join(', ')+(keys.length>3?' + '+(keys.length-3)+' more':''):'No new muscle targets fit your split, weekly targets, equipment and time today.'
 return '<div class="gapTools"><b>Coverage workout</b><div class="row">'+
 '<button aria-pressed="'+on+'" '+(on||!keys.length?'disabled':'')+' onclick="setCoverage(true)">'+(on?'Coverage on':'Try coverage workout')+'</button>'+
 '<button aria-pressed="'+!on+'" '+(!on?'disabled':'')+' onclick="setCoverage(false)">Use usual rotation</button></div>'+
 '<small>'+targets+'</small><small>Skips lifts logged today, even pinned ones. Each exercise covers a new target. Resets tomorrow.</small></div>'
}
function anatomyNotes(x){
 let n=x.name
 if(!anatomyKey(x))return ''
 if(x.m===2&&!special(x))return anatomyKey(x).doses.rf===1?'Knee extension directly loads the rectus femoris alongside the three vasti.':'The three vasti get credit together. Squats and leg presses receive no automatic rectus femoris growth credit. Depth and stance change hip demand.'
 if(x.m===3)return anatomyKey(x)?.doses.bs?'Knee flexion includes the short head of biceps femoris. Seated curls lengthen the two-joint hamstrings more than prone curls.':'Hip extension loads the two-joint hamstrings. The short head of biceps femoris does not cross the hip.'
 if(x.m===8&&!special(x))return 'Bent knees shorten the gastrocnemius. Standing raises also train the soleus. Foot angle alone does not change head credit.'
 if(x.m===7&&!special(x))return 'All three heads extend the elbow. Overhead extensions lengthen the long head. Equal accounting does not imply equal growth.'
 if(x.m===0)return 'Bench angle and arm path shift emphasis. The two regions overlap and count once toward chest.'
 if(x.m===1&&!special(x))return 'Elbow path and shoulder blade movement affect back and rear shoulder work. Support and straps can change grip and trunk demand.'
 return ''
}
function doseCard(x){
 let sections=[1,.5,.25].map(v=>{
 let names=detailsFor(x).filter(([,n])=>n===v).map(([k])=>atlas[k].name)
 return names.length?'<p><b>'+doseLabel(v)+' · '+(v===1?'Direct':v===.5?'Assisting':'Minor')+'</b><small>'+names.join(' · ')+'</small></p>':''
 }).join('')
 let support=anatomyKey(x)?.support
 return '<div class="doseCard"><b>Per work set</b><p>'+ (detailOnly(x)?'Tracked in muscle detail only':creditList(x).map(([i,v])=>muscles[i]+' '+doseLabel(v)).join(' · '))+'</p>'+
 (sections||'<small>Custom lift · only group credit is available.</small>')+
 (support?'<small>Unscored · '+esc(support)+'</small>':'')+
 '<small>'+anatomyNotes(x)+'</small><small>Forge estimates · muscles overlap. Group overrides affect targets only.</small></div>'
}
const atlasReferences=[
 ['Fractional weekly volume · Pelland et al.','https://pubmed.ncbi.nlm.nih.gov/41343037/'],
 ['Exercise variation review','https://pubmed.ncbi.nlm.nih.gov/35438660/'],
 ['Leg extension vs. leg press','https://pubmed.ncbi.nlm.nih.gov/41630124/'],
 ['Squat depth and muscle growth','https://pubmed.ncbi.nlm.nih.gov/31230110/'],
 ['Hamstring curls · seated vs. prone','https://pubmed.ncbi.nlm.nih.gov/33009197/'],
 ['Standing vs. seated calf raises','https://pubmed.ncbi.nlm.nih.gov/38156065/'],
 ['Triceps and arm position','https://pubmed.ncbi.nlm.nih.gov/35819335/'],
 ['Why EMG cannot predict growth','https://pubmed.ncbi.nlm.nih.gov/35006527/'],
 ['Upper limb anatomy · OpenStax','https://openstax.org/books/anatomy-and-physiology/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs'],
 ['Lower limb anatomy · OpenStax','https://openstax.org/books/anatomy-and-physiology/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs']
]
function atlasHelp(){
 return panel('How credit works & sources','<p>1 direct · ½ assisting · ¼ minor. Four minor contributions display as 1 estimated set, with zero direct sets. No claim of equivalent muscle growth is implied.</p><p>Research compared 0, ½ and 1 for indirect sets. The quarter and individual assignments are Forge estimates based on typical technique. Stabilizing alone generally earns no credit.</p><p>Regions overlap. Never add heads together to count sets. Weekly targets credit each group once per set. Personal group overrides do not change these anatomy estimates. Direct-only mode hides both smaller contributions. No direct work is a prompt to review, not a diagnosis or a minimum requirement.</p>'+atlasReferences.map(([t,url])=>'<a class="refLink" href="'+url+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>').join(''))
}
let atlasRange=0,atlasView=0
function openAtlas(){
 popup('Muscle coverage',`<div class="row">${pick('atlasPeriod','Period',['This week','Last 14 days','Last 28 days','All history'],[0,14,28,-1].indexOf(atlasRange),'atlasRange=[0,14,28,-1][+this.value];paintAtlas()')}${pick('atlasMode','Show',['All muscles','No direct work','No credit','Direct work'],atlasView,'atlasView=+this.value;paintAtlas()')}</div>
 <label>Find a muscle<input id="atlasFind" type="search" placeholder="Try soleus or deltoid" oninput="paintAtlas()"></label>
 <div id="atlasList"></div>${atlasHelp()}`)
 paintAtlas()
}
function paintAtlas(){
 let {rows,lifts}=atlasLog(atlasRange),q=value('atlasFind').trim().toLowerCase(),out='',shown=0
 for(let {title,keys} of atlasGroups){
 let lines=''
 for(let k of keys){
 let r=rows[k],name=atlas[k].name
 if(!(title+' '+name).toLowerCase().includes(q)||![true,!r.direct,!r.total,!!r.direct][atlasView])continue
 shown++
 lines+=`<button class="muscleRow" onclick="inspectMuscle('${k}')"><span>${name}<small>${r.direct?r.direct+' direct':r.total?'Indirect only':'No credit'}</small></span><b class="${r.direct?'direct':r.total?'minor':''}">${r.total}</b></button>`
 }
 if(lines)out+='<h3>'+title+'</h3>'+lines
 }
 $('atlasList').innerHTML='<p>'+lifts+' work sets · '+shown+' muscles / regions</p><small>'+basis()+' · '+(d.fraction?'Includes indirect work':'Direct only')+' · PT and warm-ups excluded. Tap a row for exercises.</small>'+(out||'<p>No matching muscles.</p>')
}
function inspectMuscle(k,context=''){
 let r=atlasLog(atlasRange).rows[k]
 let options=db().map((x,i)=>({x,i,v:anatomyKey(x)?.doses[k]})).filter(o=>o.v&&(d.fraction||o.v===1)&&manualEligible(o.x)).sort((a,b)=>b.v-a.v||Number(rule(b.x).favorite)-Number(rule(a.x).favorite))
 let cards=list=>list.map(({x,i,v})=>'<article><b>'+esc(x.name)+'</b><small>'+doseLabel(v)+' per set · '+esc(gearText(x))+'</small><details><summary>How to</summary>'+formCard(x)+'</details><div class="row">'+btn('View exercise','detail('+i+')','link')+(d.active?btn('Add to session','addAnatomyLift('+i+')'):'')+'</div></article>').join('')
 let home=options.filter(o=>noKit(o.x)),gear=options.filter(o=>!noKit(o.x))
 let group=(list,title)=>list.length?'<h3>'+title+' · '+list.length+'</h3>'+cards(list.slice(0,3))+(list.length>3?panel('Show '+(list.length-3)+' more · '+title,cards(list.slice(3))):''):''
 popup(atlas[k].name,btn('‹ Muscle coverage','openAtlas()','link')+(context?'<p>'+esc(context)+'</p>':'')+'<h3>'+r.total+' estimated sets · '+(atlasRange===-1?'all history':atlasRange?'last '+atlasRange+' days':'this week')+'</h3><p>'+r.direct+' direct + '+r.half+' assisting + '+r.quarter+' minor</p>'+
 (r.entries.length?panel('See contributing sets',r.entries.map(z=>'<p>'+date(z.time)+(z.active?' · active':'')+' · '+esc(z.name)+'<small>'+z.n+' × '+doseLabel(z.v)+' = '+z.n*z.v+'</small></p>').join('')):'<p>No credited sets for this period. This alone does not mean that you need extra work.</p>')+
 (options.length?group(home,'No equipment')+group(gear,esc(gearLabel())):'<p>No match with current equipment, credit mode, exclusions and PT settings.</p>')+atlasHelp())
}
function addAnatomyLift(i){
 let x=db()[i]
 if(!d.active||!manualEligible(x))return
 if(d.active.items.some(y=>y.name===x.name))return alert('This exercise is already in your workout.')
 let y=exercise(x,1);y.sets=bundles(y.sets)[0]
 let added=Math.ceil((schedule([...d.active.items,y],d.active).seconds-schedule(d.active.items,d.active).seconds)/60)
 if(confirm((y.sets.length===2?'Add a left/right pair of ':'Add one set of ')+x.name+'? About '+Math.max(0,added)+' extra minutes. This can extend your workout.')){d.active.items.push(y);closeSave()}
}
