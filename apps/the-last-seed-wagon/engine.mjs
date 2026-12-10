import {newCommerce,freightLoad,freightActions,freightDiscards,loseFreight,gainFreight} from './trail-trade.mjs';
import {newStories,beginStory,storyActions,storyFollow} from './trail-stories.mjs';
import {regions, posts, routes, weather, seasons, contracts, traits, professions, gear, labels, stock, paceInfo, starter, threats, postPrices, peddlerPrices} from './data.mjs';
export {regions, posts, routes, seasons, contracts, traits, professions, gear, labels};

export const storyDeadline=25;
export const deadline=s=>s.stories&&s.season==='Standard'?storyDeadline:seasons[s.season][0];
const supplies = ['food','water'];
const pick = (n, rng) => 1 + Math.floor(rng()*n);
export const usable = s => s.wagon !== null && s.wagon < 3 && s.team > 0;
export const able = s => s.crew.map((p,i) => p.harm < 4 ? i : -1).filter(i => i >= 0);
export const branch = s => routes[s.region][s.branch];
export const place = s => s.post ? posts[s.region] : branch(s)[0];
export const capacity = s => s.wagon !== null ? 24 : Math.max(0,4*able(s).length - (s.crew.length-able(s).length) + (s.mule && s.team ? 4 : 0));
export const load = s => Math.ceil(s.food/4)+Math.ceil(s.water/4)+2*s.seed.filter(x=>x!=='gone').length+s.items.reduce((a,x)=>a+gear[x.id][1],0)+freightLoad(s);
const priorChores = {Stay:2,Cautious:2,Steady:1,Push:0};
export function upgradeSave(s) {
  if (s.survivalRules === 2) return s;
  const pendingFood = s.phase === 'upkeep' && s.campQueue.includes('Food shortage');
  const activeChores = ['scoutResult','incident','advance','gate','crossed','haulCost','screeCost','arrival','camp','fight','fightEscape','cellar','cellarShelf','cellarCache','cellarVisitor','cellarDemand','bell','bellGift','bellNews'];
  if (activeChores.includes(s.phase) && s.pace) s.chores += paceInfo[s.pace][2] - priorChores[s.pace];
  if (pendingFood) {
    s.campQueue = s.campQueue.filter(effect => effect !== 'Food shortage');
    const {coldSafe,dry}=nightly(s);
    s.campHealthy = coldSafe && dry && !s.campQueue.includes('Water shortage');
  }
  s.hunger = pendingFood ? 1 : 0;
  s.survivalRules = 2;
  return s;
}

export const has = (s,id) => s.items.some(x=>x.id===id);
const ready = (s,id) => s.items.some(x=>x.id===id && x.charges>0);
const report = (s,r,i) => s.reports[r]===i;
export function log(s,message) { s.log.push({day:s.day,message}); }
function loss(s,id,count) {
  const actual = Math.min(s[id],count);
  s[id]-=actual;
  if(actual) log(s,`−${actual} ${labels[id] ?? 'Team'}`);
}
function gain(s,id,count){s[id]+=count;log(s,`+${count} ${labels[id]}`);}
export const waterRoom = s => Math.max(0,4*(capacity(s)-load(s)+Math.ceil(s.water/4))-s.water);
export function waterSource(s) {
  if (s.destination || s.region === 3) return 'No refill before scoring';
  if (s.post) return 'Free well water';
  const type = branch(s)[2];
  if (type === 'Fresh' && !(s.region === 0 && report(s,0,1))) return 'Free fresh water';
  if (type === 'Thin' || type === 'Fresh') return has(s,'cookpot') && type === 'Thin' ? 'Free water with boiling' : 'Limited source';
  if (!has(s,'cookpot')) return 'Cookpot and Flint required';
  return type === 'Tainted' ? 'Free water with boiling' : 'Search for water, then boil it';
}
function refillChoices(s) {
  const source = waterSource(s);
  const room = waterRoom(s);
  const max = source.startsWith('Free') ? room : source === 'Limited source' ? Math.min(room,3) : 0;
  if (!max || (source === 'Limited source' && s.refilledAt === place(s))) return [];
  const options = [];
  const refill = n => {gain(s,'water',n);if(source === 'Limited source')s.refilledAt=place(s);};
  if (max > 4) options.push(choice('refill-small','Refill 4 Water · free',()=>refill(4)));
  options.push(choice('refill',`Refill ${max} Water · free${source.endsWith('boiling')?' · boil first':''}`,()=>refill(max)));
  return options;
}
export function nightly(s) {
  const heat = s.weather === 'Hot';
  const push = s.pace === 'Push';
  const cold = s.snowDay || s.weather === 'Cold';
  const coldSafe = !cold || s.post || s.warm || has(s,'rolls');
  const dry = s.weather !== 'Rain' || s.post || s.shelter || has(s,'tarp');
  return {water:1+Number(heat)+Number(push),heat,push,cold,coldSafe,dry};
}
function add(s,id,charges=gear[id][2]??0){s.items.push({id,charges});}
function drop(s,id){
  const at=s.items.findIndex(x=>x.id===id);
  if(at>=0){s.items.splice(at,1);log(s,`Lost ${labels[id]}`);}
}
function charge(s,id){
  const at=s.items.findIndex(x=>x.id===id && x.charges>0);
  if(at<0) return false;
  if(--s.items[at].charges===0 && id!=='bow') s.items.splice(at,1);
  return true;
}
function sound(s){return s.seed.includes('sound');}
function spoil(s){
  const i=s.seed.indexOf('sound');
  if(i>=0){s.seed[i]='spoiled'; log(s,'One seed crate spoiled.');}
}
function trick(s,name){return able(s).find(i=>s.crew[i].profession===name&&!s.crew[i].used);}
function use(s,i){s.crew[i].used=true; log(s,`${s.crew[i].name} used ${s.crew[i].profession}.`);}
function teamDamage(s){
  if(!s.team)return;
  const i=trick(s,'Teamster');
  if(i!==undefined){s.interrupt={kind:'team',i};return;}
  applyTeamDamage(s);
}
function applyTeamDamage(s){
  loss(s,'team',1);
  if(s.team===1 && s.region===0 && report(s,0,2)){
    if(s.food)loss(s,'food',1);else loss(s,'team',1);
  }
}
function wagonDamage(s,w=false){
  if(s.wagon===null)return;
  if(w&&has(s,'wheel')){s.interrupt={kind:'wheel'};return;}
  applyDamage(s,w);
}
function applyDamage(s,w){if(s.wagon!==null&&s.wagon<3){s.wagon++;if(w)s.w++;log(s,`Wagon damage is now ${s.wagon}/3.`);}}
function mend(s,fromW=false){
  if(!s.wagon)return;
  if(s.w && (fromW||s.w===s.wagon))s.w--;
  s.wagon--;
  log(s,`Wagon damage is now ${s.wagon}/3.`);
}
function hurt(s,i,n=1){
  if(n<=0||!s.crew[i]||s.crew[i].harm>=4)return;
  const p=s.crew[i];
  if(p.harm+n>=4&&s.crew.length===1&&!s.safety){
    p.harm=3;s.interrupt={kind:'solo'};log(s,`${p.name} would go down.`);return;
  }
  p.harm=Math.min(4,p.harm+n);
  log(s,`${p.name} took ${n} Harm${p.harm===4?' and went down.':'.'}`);
}
function heal(s,i,n=1){const p=s.crew[i];if(p)p.harm=Math.max(0,p.harm-n);}
function condition(s,i,id){if(s.crew[i]){s.crew[i][id]=true;log(s,`${s.crew[i].name} gained ${id==='fever'?'Fever':'Exhaustion'}.`);}}
function failed(s,reason){s.phase='end';s.won=false;s.end=reason;s.interrupt=null;s.revisionReason=null;log(s,reason);}
function validateEnding(s){if(!s.interrupt && s.phase!=='end' && !able(s).length)failed(s,'Every traveler is down.');}
export function newGame({season='Standard',contract='Standard outfit',crew, reports=false, tradeStories=true},rng=Math.random){
  if(!Object.hasOwn(seasons,season)||!Object.hasOwn(contracts,contract)||!Array.isArray(crew)||crew.length<1||crew.length>4)throw new Error('Choose one to four travelers.');
  if(crew.some(x=>!x.name?.trim()||!professions.includes(x.profession)||![...Object.values(x.stats??{})].sort().every((v,i)=>v===[0,1,3][i])||traits.some(t=>!Object.hasOwn(x.stats??{},t))))throw new Error('Give every traveler a name and assign all three traits.');
  return {v:1, survivalRules:2, hunger:0, day:1,season,contract,region:0,branch:0,post:true,phase:'outfit',weather:'',progress:0,step:0,
    crew:crew.map(p=>({...p,name:p.name.trim().slice(0,40),original:true,harm:0,fever:false,exhaustion:false,used:false})),
    ...(tradeStories?{commerce:newCommerce(),stories:newStories()}:{}),
    food:contract==='Hungry Start'?1:4,water:contract==='Hungry Start'?1:4,
    crowns:(contract==='Lean Purse'?15:22)+(season==='Learning'?3:0),
    wagon:contract==='Pack Road'?null:contract==='Broken Outfit'?2:0,w:contract==='Broken Outfit'?1:0,
    team:contract==='Pack Road'?1:contract==='Broken Outfit'?2:3,mule:contract==='Pack Road',
    items:[],seed:['sound','sound'],safety:false,scout:false,log:[],claims:{},prep:{},retreat:0,tow:0,
    supplies:[[null,null],[8,8],[10,8]],jobs:[false,false,false],trades:[true,false,false],sold:[false,false,false],
    reports:[reports?pick(6,rng):0,0,0], useReports:reports, reportUsed:{}, oracle:{}, histories:[]};
}
export function rollCheck(s,who,trait,{adv=false,dis=false,nav=false,bonus=0}={},rng=Math.random){
  const p=s.crew[who];
  if(!p||p.harm>=4)throw new Error('Choose an able traveler.');
  dis=Boolean(dis||(p.exhaustion&&trait!=='Heart')||(nav&&s.weather==='Fog'));
  const dice=[pick(20,rng)];
  if(adv!==dis)dice.push(pick(20,rng));
  const total=(adv?Math.max(...dice):Math.min(...dice))+p.stats[trait]+bonus;
  const result=total>=12?2:total>=8?1:0;
  log(s,`${p.name} • ${trait} ${dice.join('/')} + ${p.stats[trait]}${bonus?` + ${bonus} for foraging`:''} = ${total} • ${['Setback','Success at a cost','Success'][result]}`);
  return result;
}
export function askOracle(s,question,odds,rng=Math.random){
  const q=question.trim().replace(/\s+/g,' ').slice(0,180);
  const key=q.toLowerCase().replace(/[?!.]+$/,'');
  if(!key)throw new Error('Enter a yes/no question.');
  if(!Object.hasOwn({unlikely:16,even:11,likely:6},odds))throw new Error('Choose the likelihood.');
  if(key==='__proto__')throw new Error('Use a question in plain language.');
  if(!Object.hasOwn(s.oracle,key)){
    const roll=pick(20,rng);
    const yes=roll>={unlikely:16,even:11,likely:6}[odds];
    s.oracle[key]={roll,yes};
    log(s,`Oracle • ${q} • ${yes?'Yes':'No'} (${roll})`);
  }
  return s.oracle[key];
}
export function score(s){
  if(!s.won)return [];
  const crew=s.crew.filter(p=>p.original&&p.harm<4);
  const intact=crew.length===s.crew.length&&crew.every(p=>!p.fever);
  const crates=s.seed.filter(x=>x==='sound').length;
  return [
    ['Arrival',10],['Time saved',Math.max(0,Math.min(8,28-s.day))],['Sound seed',4*crates],
    ['Original crew',intact?6:crew.length>=Math.ceil(s.crew.length/2)?3:0],
    ['Wagon and team',usable(s)?(s.wagon===0&&s.team===3?3:1):0],
    ['Supply sets',Math.min(4,Math.floor(s.food/2),Math.floor(s.water/2))],
    ['Crowns',Math.min(2,Math.floor(s.crowns/3))],['Season',seasons[s.season][1]],
    ['Starting contract',{'Lean Purse':5,'Hungry Start':4,'Broken Outfit':usable(s)?4:0,'Pack Road':crates?6:0}[s.contract]??0],
  ];
}
const choice=(id,label,run,ok=true)=>({id,label,run,ok});
function purchase(s,id,i){
  const cost=postPrices[s.region][id]??gear[id]?.[0]??1;
  const lead=i===undefined?undefined:s.crew[i];
  const discount=lead?.profession==='Peddler'&&!lead.used&&lead.harm<4 && cost>0;
  const price=discount?Math.max(0,cost-2):cost;
  if(s.crowns<price)return;
  loss(s,'crowns',price);
  if(discount)use(s,i);
  if(supplies.includes(id)){
    gain(s,id,2);
    const n=supplies.indexOf(id);
    if(s.supplies[s.region][n]!==null)s.supplies[s.region][n]-=2;
  }else if(id==='ammo'){
    const bow=s.items.find(x=>x.id==='bow'&&x.charges<6);
    bow.charges=Math.min(6,bow.charges+3);
  } else add(s,id);
}
function shop(s){
  const result=[];
  for(const id of [...stock[s.region],'food',...(s.region<2?['ammo']:[])]){
    const n=supplies.indexOf(id);
    const available=n<0||s.supplies[s.region][n]===null||s.supplies[s.region][n]>=2;
    const price=postPrices[s.region][id]??gear[id]?.[0]??1;
    const label=id==='ammo'?'3 Ammo':(n<0?labels[id]:`2 ${labels[id]}`);
    const canBuy=available&&(id!=='ammo'||s.items.some(x=>x.id==='bow'&&x.charges<6));
    result.push(choice('buy:'+id,`${label} · ${price} crown${price===1?'':'s'}`,()=>purchase(s,id),canBuy&&s.crowns>=price));
    const i=trick(s,'Peddler');
    if(i!==undefined)result.push(choice('discount:'+id,`Peddler: ${label} · ${Math.max(0,price-2)} crowns`,()=>purchase(s,id,i),canBuy&&s.crowns>=Math.max(0,price-2)));
  }
  {
    const pay=(id,label,cost,fn,ok)=>{
      result.push(choice(id,`${label} · ${cost} crowns`,()=>{loss(s,'crowns',cost);fn();},ok&&s.crowns>=cost));
      const i=trick(s,'Peddler');
      if(i!==undefined)result.push(choice('peddler:'+id,`Peddler: ${label} · ${cost-2} crowns`,()=>{
        use(s,i);loss(s,'crowns',cost-2);fn();
      },ok&&s.crowns>=cost-2));
    };
    pay('repair-post','Repair 1 wagon damage',2,()=>mend(s),s.wagon>0);
    pay('replace-team','Replace team',6,()=>{s.team=3;},s.wagon!==null&&s.team<3);
    pay('replace-wagon','Buy a wagon and team',12,()=>{s.wagon=0;s.w=0;s.team=3;},s.wagon===null&&s.contract!=='Pack Road');
    s.crew.forEach((p,i)=>{
      pay('heal:'+i,`Infirmary: ${p.name}`,2,()=>{p.harm=0;p.fever=false;p.exhaustion=false;},p.harm>0||p.fever||p.exhaustion);
      pay('relief:'+i,`Relief driver for ${p.name}`,2,()=>{s.crew[i]={...p,name:`Relief driver ${i+1}`,original:false,harm:0,exhaustion:false,fever:false,used:false};},p.harm===4);
    });
  }
  if(!s.sold[s.region])s.items.forEach((item,i)=>{
    if(gear[item.id][2]===undefined||item.id==='bow')result.push(choice('sell:'+i,`Sell ${labels[item.id]} · +1 crown`,()=>{s.sold[s.region]=true;s.items.splice(i,1);gain(s,'crowns',1);}));
  });
  return [...result,...asClassic(freightActions(s,s.region,s.region,text=>log(s,text)))];
}
const asClassic = options=>options.map(({id,label,detail,apply,enabled})=>({...choice(id,label,apply,enabled),detail}));
function begin(s,rng){
  if(s.stories)s.stories.aftermath=null;
  s.weather=weather[s.region][pick(6,rng)-1];
  s.phase='pace';
  s.step=0;s.refilledAt=null;s.chores=0;s.shelter=false;s.warm=false;s.fuel=false;s.arrived=false;s.destination=false;s.waitKind='';
  s.snowDay=s.weather==='Snow';
  if(s.weather==='Cold'&&report(s,2,1)&&!s.reportUsed.freeze){s.snowDay=true;s.reportUsed.freeze=true;}
  log(s,`${s.weather} in ${regions[s.region]}.`);
}
function enterPost(s,rng){
  s.progress=0;s.scout=false;s.prep={};s.passed=false;s.post=true;s.arrived=true;s.retreat=0;s.tow=0;
  s.region++;
  if(s.region===3){
    s.destination=true;s.phase='camp';log(s,'Reached Highbank. Survive the final camp.');
    storyFollow(s,s.region,'camp');return;
  }
  if(s.useReports&&!s.reports[s.region])s.reports[s.region]=pick(6,rng);
  s.phase='arrival';s.trades[s.region]=true;
  log(s,`Reached ${posts[s.region]}.`);
  storyFollow(s,s.region,'arrival');
}
function walk(s){if(s.wagon!==null){s.wagon=null;s.team=0;s.w=0;s.step=Math.min(2,s.step);log(s,'The crew abandoned the wagon and draft team.');}}
function progress(s,n){
  if(s.pace==='Stay')return;
  s.step=Math.max(0,s.step+n);
  if(n)log(s,`${n>0?'+':''}${n} progress today.`);
}
function trailDone(s){s.phase='advance';}
function markGate(s){s.phase='gate';}
function startTrail(s,rng){
  const die=pick(6,rng);
  log(s,`Incident die: ${die} (triggers on ${paceInfo[s.pace][1]} or less).`);
  if(s.scout && !s.scoutRolled){s.scoutRolled=true;s.firstIncident=die;s.phase='scoutResult';return;}
  resolveIncident(s,die,rng);
}
function resolveIncident(s,die,rng){
  if(die<=paceInfo[s.pace][1]){
    s.incident=2*(pick(6,rng)-1)+(pick(20,rng)%2===0?1:0);
    s.phase='incident';
  }else trailDone(s);
}
function advance(s,rng){
  if(s.waitKind==='retreat'){
    s.retreat++;
    if(s.retreat>=2&&(usable(s)||s.wagon===null)){
      s.post=true;s.progress=0;s.prep={};s.scout=false;s.passed=false;s.phase='arrival';s.trades[s.region]=true;
      log(s,`Returned to ${posts[s.region]}.`);return;
    }
  }else s.retreat=0;
  if(s.waitKind==='tow')s.tow++;
  else s.tow=0;
  if(s.pace==='Stay'||(s.wagon!==null&&!usable(s))){s.phase='camp';return;}
  s.progress=Math.min(branch(s)[1],s.progress+Math.min(s.step,s.wagon===null?2:Infinity));
  if(s.progress===branch(s)[1]){
    if(s.passed)enterPost(s,rng);
    else markGate(s);
  }else s.phase='camp';
}
function startPace(s,id,rng,route){
  if(route!==undefined){s.branch=route;s.post=false;}
  s.pace=id;
  s.chores=paceInfo[id][2];
  s.step=paceInfo[id][0];
  if(s.snowDay && !(s.wagon===null&&has(s,'snow')))progress(s,-1);
  if(s.weather==='Wind'){
    const ridge=report(s,2,3)&&s.region===2&&!s.reportUsed.wind;
    if(ridge)s.reportUsed.wind=true;
    if((id==='Push'||ridge)&&!has(s,'rope'))progress(s,-1);
  }
  if(s.region===1&&report(s,1,2)&&s.weather==='Rain'&&id==='Push'&&!has(s,'tarp'))loss(s,'food',1);
  if(s.post){s.phase='camp';return;}
  if(s.progress+s.step>=5&&s.progress<branch(s)[1]&&beginStory(s,s.region*2+s.branch,'advance',s.region+1))return;
  s.scoutRolled=false;
  startTrail(s,rng);
}
function nextDay(s){
  if(s.destination){
    if(s.stories&&!sound(s)){failed(s,'The crew reached Highbank, but no sound seed survived.');return;}
    s.phase='end';s.won=true;s.end='Highbank reached alive and on time.';log(s,s.end);return;
  }
  if(s.day>=deadline(s)){failed(s,'The pass closed before the crew reached Highbank.');return;}
  s.day++;s.phase='dawn';
}

function runCheck(s,ctx,who,trait,options,resolve){
  const result=rollCheck(s,who,trait,options,ctx.rng);
  const p=s.crew[who];
  if(options.animal&&p.profession==='Drover'&&!p.used){
    s.interrupt={kind:'drover',id:ctx.id,who,trait,options,result};
  }else resolve(result);
}
function gate(s,ctx){
  const foot=s.wagon===null;
  const r=s.region*2+s.branch;
  const pass=()=>{s.passed=true;s.phase='crossed';};
  const block=()=>{s.phase='camp';log(s,'The gate is still blocked.');};
  const c=(id,label,fn,ok)=>choice(id,label,fn,ok);
  const a=(id,label,fn,ok=true)=>c(id,label,()=>{fn();pass();},ok);
  const check=(id,label,trait,opts,fn)=>c(id,label,()=>runCheck(s,ctx,ctx.who,trait,opts,fn),ctx.who!==undefined);
  const pay=(id,label,resource,count)=>a(id,label,()=>loss(s,resource,count),s[resource]>=count);
  const salt=()=>charge(s,'salt');
  const repair=()=>charge(s,'repair');
  const repairable=has(s,'tools')&&ready(s,'repair');
  const nav={nav:true,adv:has(s,'chart')||ctx.scout};
  const options=[];
  if(r===0){
    if(foot)options.push(a('path','Take the chalk steps',()=>{}));
    else options.push(
      a('rope','Lower the wagon with Rope',()=>{if(s.weather==='Wind')wagonDamage(s,true);},has(s,'rope')),
      a('rope-cut','Cut the Rope to avoid wind damage',()=>drop(s,'rope'),has(s,'rope')&&s.weather==='Wind'),
      check('drive','Drive straight down','Grit',{},x=>{if(x<2)wagonDamage(s,true);if(x)pass();else block();}),
      a('switchbacks','Take the prepared switchbacks',()=>{},s.prep.switchbacks));
  }else if(r===1){
    if(foot)options.push(a('foot-rope','Cross on the trunk with Rope',()=>{},has(s,'rope')));
    options.push(
      a('clear','Clear the culvert · 1 Repair',repair,repairable&&!foot),
      check('winch','Winch the trunk','Grit',{},x=>{if(!has(s,'rope')||foot)throw new Error('A wagon and Rope are needed.');if(x===1)hurt(s,ctx.who);if(!x)wagonDamage(s);if(x)pass();else block();}),
      check('scramble','Scramble through','Grit',{},x=>{if(x===1){if(foot)hurt(s,ctx.who);else wagonDamage(s);}if(!x)hurt(s,ctx.who);if(x)pass();else block();}),
      a('gravel','Cross on the exposed gravel shelf',()=>{},s.prep.waited));
    options.find(x=>x.id==='winch').ok=has(s,'rope')&&!foot&&ctx.who!==undefined;
  }else if(r===2){
    const discount=report(s,1,6)&&!s.reportUsed.punt;
    const fare=foot?(discount?1:2):(discount?2:4);
    if(foot)options.push(a('beam','Cross the surviving beam with Rope',()=>{},has(s,'rope')));
    options.push(
      a('deck','Repair bridge · 1 Repair',repair,repairable&&has(s,'rope')&&!foot),
      c('punt',`Hail the punt · ${fare} crowns`,()=>{s.reportUsed.punt=true;loss(s,'crowns',fare);pass();},s.crowns>=fare),
      check('shelf','Try the downstream shelf','Sense',{...nav,dis:report(s,1,1)},x=>{if(x===1&&!has(s,'tarp'))spoil(s);if(!x){if(foot)hurt(s,ctx.who);else teamDamage(s);}if(x)pass();else block();}));
  }else if(r===3){
    const fare=(foot?1:3)+(report(s,1,3)?1:0);
    options.push(pay('ferry',`Pay the ferry · ${fare} crowns`,'crowns',fare),pay('food','Trade 3 Food','food',3),a('salt','Trade 1 Salt',salt,ready(s,'salt')),
      a('chain','Repair chain post · 1 Repair',repair,repairable),
      c('herd','Help with herding · Heart',()=>runCheck(s,ctx,ctx.who,'Heart',{animal:true},x=>{
        if(x===2)pass();
        else if(x===1&&s.food){loss(s,'food',1);pass();}
        else {if(!x)s.prep.herdBlocked=true;block();}
      }),!s.prep.herdBlocked&&ctx.who!==undefined));
  }else if(r===4){
    options.push(a('line',foot?'Tie a line with Rope':'Tie a line · 1 Repair',()=>{if(!foot)repair();},has(s,'rope')&&(foot||repairable)),
      check('haul','Haul over the lip','Grit',{adv:report(s,2,5)&&has(s,'chart')&&!s.reportUsed.haul},x=>{
        s.reportUsed.haul=true;
        if(x===1){s.riskLead=ctx.who;s.phase='haulCost';return;}
        if(!x){if(foot)hurt(s,ctx.who);else wagonDamage(s,true);block();}else pass();
      }),
      c('backup','Take the surveyed path · Sense',()=>runCheck(s,ctx,ctx.who,'Sense',nav,x=>{if(x===1)hurt(s,ctx.who);if(x)pass();else block();}),s.prep.backup&&ctx.who!==undefined));
  }else{
    options.push(pay('offer-food','Give 2 Food','food',2),pay('offer-coin','Give 3 crowns','crowns',3),
      a('offer-salt','Give 1 Salt',salt,ready(s,'salt')),
      c('restart','Restart the draft · Sense',()=>runCheck(s,ctx,ctx.who,'Sense',{},x=>{if(x<2)hurt(s,ctx.who);if(x)pass();else block();}),has(s,'cookpot')&&ctx.who!==undefined),
      a('chimney','Take the scouted chimney path',()=>wagonDamage(s),s.prep.waited));
    if(report(s,2,6))for(const id of new Set(s.items.map(x=>x.id).filter(id=>gear[id][2]===undefined||id==='bow')))options.push(a('gift:'+id,`Give ${labels[id]}`,()=>drop(s,id)));
  }
  options.push(c('wait','Camp here and retry later',block));
  return options;
}
function incident(s,ctx){
  const k=s.region*12+s.incident;
  const foot=s.wagon===null;
  const c=(id,label,fn=()=>{},ok=true)=>choice(id,label,()=>{trailDone(s);fn();},ok);
  const pass=()=>c('pass','Continue');
  const check=(id,label,trait,opts,fn)=>c(id,`${label} · ${trait}`,()=>runCheck(s,ctx,ctx.who,trait,opts,x=>fn(x)),ctx.who!==undefined);
  const nav={nav:true,adv:ctx.scout};
  const lose=n=>progress(s,-n);
  const harm=()=>hurt(s,ctx.who);
  const simple=(label,n=1)=>c('accept',label,()=>lose(n));
  const routeCheck=()=>check('navigate','Find the route','Sense',nav,x=>{
    if(x===2)return;
    if(s.region===0&&report(s,0,5)&&!s.reportUsed.markers){s.reportUsed.markers=true;return;}
    lose(x===1?1:2);
  });
  const fight=(type)=>c('fight',`Face the ${threats[type][0].toLowerCase()}`,()=>startFight(s,type));
  const pay=(id,label,res,n)=>c(id,label,()=>loss(s,res,n),s[res]>=n);
  const wheel=()=>foot?(k===0?[simple('Walk around')]:[pass()]):[
    c('damage','Take 1 marked wagon damage',()=>wagonDamage(s,true)),
    c('charge','Fix it now · 1 Repair',()=>charge(s,'repair'),has(s,'tools')&&ready(s,'repair')),
  ];
  const buy=(id)=>{
    const price=peddlerPrices[id];
    return c('trade:'+id,`Buy ${id==='food'?'2 ':''}${labels[id]} · ${price} crown${price===1?'':'s'}`,()=>{
      loss(s,'crowns',price);
      if(id==='food')gain(s,id,2);else add(s,id);
    },s.crowns>=price);
  };
  const visit=(site)=>c('site','Investigate',()=>{s.phase=site;if(site==='bell')s.drain=Math.floor((pick(6,ctx.rng)-1)/2);},!s.claims[site]);
  switch(k){
    case 0: case 30: return wheel();
    case 1: {
      const amount=Math.min(5,waterRoom(s));
      return [c('fill',`Collect ${amount} Water · free`,()=>gain(s,'water',amount),amount>0&&(s.branch===1||has(s,'cookpot'))),pass()];
    }
    case 2: return [pay('appease','Give 1 Food','food',1),fight('jackals')];
    case 3: return [check('fruit','Gather thorn fruit','Sense',{},x=>{gain(s,'food',[1,3,4][x]);if(x===1)harm();}),pass()];
    case 4: case 22: return has(s,'chart')?[c('chart','Follow the Trail Chart')]:[routeCheck()];
    case 5: return !s.team?[pass()]:has(s,'rope')?[c('rope','Secure the team with Rope')]:[
      check('team','Calm the team','Heart',{animal:true},x=>{if(x===1)lose(1);if(!x)teamDamage(s);})];
    case 6: return [c('salt','Take 1 Salt',()=>{const pouch=s.items.find(x=>x.id==='salt'&&x.charges<2);if(pouch)pouch.charges++;else add(s,'salt',1);}),pass()];
    case 7: case 31: return [visit('cellar'),pass()];
    case 8: return [pay('water','Give up 2 Water','water',2),s.pace==='Stay'?c('harm','Take 1 Harm',harm):simple('Turn away · −1 progress')];
    case 9: return [...['rope','salt','medicine','food'].map(buy),pass()];
    case 10: return foot?[pass()]:[check('rut','Free the wagon','Grit',{adv:has(s,'rope')},x=>{if(x<2)lose(2-x);})];
    case 11: return [c('trade','Trade 1 Salt for 2 Food',()=>{charge(s,'salt');gain(s,'food',2);},ready(s,'salt')),pass()];
    case 12: return [pay('appease','Give 2 Water','water',2),fight('reedback')];
    case 13: return has(s,'tarp')?[c('tarp','Protect the sacks with Tarp')]:[c('loss','Lose 2 Food',()=>loss(s,'food',2))];
    case 14: return has(s,'rope')?[c('rope','Cross with Rope')]:[check('sink','Cross the sinkhole','Grit',{},x=>{if(x===1)harm();if(!x){lose(1);spoil(s);}})];
    case 15: return [c('food','Trade 2 Water for 2 Food',()=>{loss(s,'water',2);gain(s,'food',2);},s.water>=2),
      c('water','Trade 2 Food for 2 Water',()=>{loss(s,'food',2);gain(s,'water',2);},s.food>=2),pass()];
    case 16: return !s.water||has(s,'cookpot')?[c('pot',s.water?'Treat water with Cookpot and Flint':'Continue with empty containers')]:[
      c('pour','Pour out up to 2 Water',()=>loss(s,'water',2)),c('fever','Accept Fever',()=>condition(s,ctx.who,'fever'))];
    case 17: return [c('salt','Trade 1 Salt for 4 Water',()=>{charge(s,'salt');gain(s,'water',4);},ready(s,'salt')),simple('Decline · −1 progress')];
    case 18: return [pay('pay','Pay 2 crowns','crowns',2),fight('toll')];
    case 19: return [visit('bell'),pass()];
    case 20: return foot?[pass()]:[simple('Free the axle · −1 progress'),c('axle','Take 1 marked wagon damage',()=>wagonDamage(s,true))];
    case 21: return [check('cask','Recover the cask','Grit',{adv:has(s,'rope')},x=>{gain(s,'food',[1,3,4][x]);if(x===1)harm();if(!x)lose(1);}),pass()];
    case 23: {
      const price=report(s,1,5)&&!s.reportUsed.ferry?0:1;
      const trade=res=>c(res,`Trade ${price} crown for 2 ${labels[res]}`,()=>{s.reportUsed.ferry=true;loss(s,'crowns',price);gain(s,res,2);},s.crowns>=price);
      return [trade('food'),trade('water'),c('gift','Ask for a gift · Heart',()=>runCheck(s,ctx,ctx.who,'Heart',{},x=>{if(x)gain(s,'food',1);if(x===1)lose(1);}),!s.crowns),pass()];
    }
    case 24: return has(s,'rope')?[c('rope','Secure the load with Rope')]:[
      check('scree','Hold the load','Grit',{},x=>{if(x===1)lose(1);else if(!x){s.riskLead=ctx.who;s.phase='screeCost';}})];
    case 25: return [c('water',`Fill from the spring · +${waterRoom(s)} Water`,()=>gain(s,'water',waterRoom(s)),waterRoom(s)>0),c('heal','Drink at the spring · clear 1 Harm and carry up to 3 Water',()=>{gain(s,'water',Math.min(3,waterRoom(s)));heal(s,ctx.who);})];
    case 26: return [c('spear','Brace with Spear and let it pass',()=>{},has(s,'spear')),fight('ram')];
    case 27: return [c('deal','Give 2 Food for 3 crowns',()=>{loss(s,'food',2);gain(s,'crowns',3);},s.food>=2),
      c('scout','Listen and gain a Scout token',()=>{s.scout=true;})];
    case 28: return foot&&has(s,'snow')?[c('snow','Cross with Snow Shoes')]:[
      check('ice','Cross the ice','Grit',{adv:has(s,'rope')},x=>{if(x<2)lose(1);if(!x)harm();})];
    case 29: return has(s,'tarp')?[c('tarp','Wait under the Tarp')]:[simple('Wait · −1 progress'),c('exhaust','Press on and take Exhaustion',()=>condition(s,ctx.who,'exhaustion'))];
    case 32: return ready(s,'bow')?[c('hunt','Hunt with 1 Ammo · Sense',()=>{charge(s,'bow');runCheck(s,ctx,ctx.who,'Sense',{adv:true},x=>gain(s,'food',[1,3,5][x]));}),pass()]:[
      c('catch','Catch one · −1 progress',()=>{lose(1);gain(s,'food',1);},s.step>0),pass()];
    case 33: return has(s,'chart')?[c('chart','Avoid the bridge with Trail Chart')]:[
      check('ash','Cross the bridge','Sense',nav,x=>{if(x<2)lose(1);if(!x)loss(s,'water',2);})];
    case 34: return [c('salt','Trade 1 Salt for +1 progress',()=>{charge(s,'salt');progress(s,1);},ready(s,'salt')&&s.pace!=='Stay'),pass()];
    case 35: return [c('fuel','Salvage fuel',()=>{s.fuel=true;if(has(s,'cookpot'))gain(s,'water',1);})];
    default: return [pass()];
  }
}
function startFight(s,id){
  const t=threats[id];
  s.fight={id,guard:Math.max(1,t[1]-(s.crew.length===1?1:0)),range:t[2],round:1,acted:[],cover:null,last:null};
  s.phase='fight';
}
function leaveFight(s){
  const f=s.fight;
  const t=threats[f.id];
  if(f.id==='ram'){
    if(s.wagon!==null||s.mule)teamDamage(s);else progress(s,-1);
  }else loss(s,t[3],t[4]);
  if(t[5])progress(s,-t[5]);
  s.fight=null;trailDone(s);
}
function victory(s){
  const id=s.fight.id;
  if(id==='jackals')gain(s,'food',1);
  if(id==='reedback'&&has(s,'cookpot'))gain(s,'water',2);
  if(id==='toll')gain(s,'crowns',2);
  if(id==='ram')gain(s,'food',2);
  log(s,`${threats[id][0]} driven off.`);
  s.fight=null;trailDone(s);
}
function combat(s,ctx){
  const f=s.fight;
  const p=ctx.who;
  const can=p!==undefined&&!f.acted.includes(p);
  const args=(id,label,fn,ok=true)=>choice(id,label,()=>{f.acted.push(p);f.last=p;fn();if(s.fight&&f.guard<=0) victory(s);},can&&ok);
  return [
    args('strike','Strike · Grit',()=>runCheck(s,ctx,p,'Grit',{dis:!has(s,'spear')&&!has(s,'tools')},x=>{if(x)f.guard--;if(x===1)hurt(s,p);}),f.range==='Near'),
    args('shoot','Shoot · 1 Ammo · Sense',()=>{charge(s,'bow');runCheck(s,ctx,p,'Sense',{},x=>{if(x)f.guard--;if(x===1){if(f.range==='Near')hurt(s,p);else charge(s,'bow');}});},ready(s,'bow')),
    args('close','Close to Near',()=>{f.range='Near';},f.range==='Far'),
    args('cover','Cover another traveler',()=>{f.cover=p;},f.cover===null),
    args('brace','Brace with a Spear and let it pass',()=>{s.fight=null;trailDone(s);},f.id==='ram'&&has(s,'spear')),
    choice('withdraw','Withdraw and pay the escape cost',()=>leaveFight(s)),
    choice('enemy','Resolve enemy turn',()=>{
      const a=able(s);
      if(f.range==='Near'||f.id==='toll'){
        const target=a.includes(f.cover)?f.cover:a.includes(f.last)?f.last:a[0];
        if(target!==f.cover)hurt(s,target);
      }
      if(!able(s).length)return;
      if(f.round===3){if(s.interrupt)s.phase='fightEscape';else leaveFight(s);}
      else{f.round++;f.acted=[];f.last=null;f.cover=null;}
    }),
  ];
}

function spendChore(s){s.chores--;}
function choreChoices(s,ctx){
  const p=ctx.who;
  const atPost=s.post;
  const r=s.region;
  const b=atPost?null:branch(s);
  const gatePending=b&&s.progress>=b[1];
  const safeRoof=atPost||s.shelter;
  const c=(id,label,fn,ok=true)=>choice(id,label,()=>{spendChore(s);fn();},s.chores>0&&ok);
  const game=b&&(b[3]||(r===1&&report(s,1,4)&&!s.reportUsed.reedGame));
  const fuel=atPost||b[4]||s.fuel||(r===2&&report(s,2,4)&&!s.reportUsed.fuel);
  const repairable=has(s,'tools')&&ready(s,'repair');
  const options=refillChoices(s);
  if(s.destination)options.push(...asClassic(freightActions(s,s.region,2,text=>log(s,text)).filter(item=>item.id.startsWith('freight-sell:'))));
  if(!s.destination){
    if(!atPost&&b[2]==='Dry'&&has(s,'cookpot')){
      options.push(c('water','Search for water · 2–5 Water',()=>{
        if(r===0&&report(s,0,3)&&!s.reportUsed.well){
          s.reportUsed.well=true;log(s,'The first well was dry. You can search again.');
        } else {
          const die=pick(6,ctx.rng);
          log(s,`Water search • d6 ${die}`);
          gain(s,'water',Math.min(waterRoom(s),[2,3,3,4,4,5][die-1]));
        }
      },waterRoom(s)>0));
    }
    const hunt=withBow=>()=>{
      if(withBow)charge(s,'bow');
      if(r===1&&!b[3])s.reportUsed.reedGame=true;
      runCheck(s,ctx,p,'Sense',{adv:withBow,bonus:1},x=>{
        const amount=[1,3,r===2&&report(s,2,2)?3:4][x];
        gain(s,'food',amount);
        if(x===1)hurt(s,p);
        const cook=trick(s,'Trail Cook');
        if(x&&cook!==undefined)s.interrupt={kind:'cook',i:cook,after:s.interrupt};
      });
    };
    options.push(c('food','Gather Food · Sense + 1',hunt(false),game),c('hunt','Hunt · 1 Ammo · Sense + 1',hunt(true),game&&ready(s,'bow')));
    options.push(c('survey','Survey · Sense',()=>runCheck(s,ctx,p,'Sense',{nav:true,adv:has(s,'chart')||ctx.scout},x=>{
      if(x)s.scout=true;if(x===1)hurt(s,p);
    }),!!b&&!s.scout));
    if(atPost&&r>0&&!s.jobs[r]){
      const trait=r===1?'Grit':'Heart';
      options.push(c('job',r===1?'Shore the storehouse':'Mend the ferry landing',()=>{
        s.jobs[r]=true;
        if(has(s,r===1?'tools':'rope'))gain(s,'crowns',3);
        else runCheck(s,ctx,p,trait,{},x=>{if(x)gain(s,'crowns',x+1);else if(r===1)hurt(s,p);});
      }));
    }
  }
  options.push(c('warm',`Warm camp${safeRoof?' (already sheltered)':''}`,()=>{
    s.warm=true;
    if(!atPost&&!b[4]&&!s.fuel)s.reportUsed.fuel=true;
  },fuel&&has(s,'cookpot')&&!s.warm));
  s.crew.forEach((member,i)=>{
    options.push(c('fever:'+i,`Treat ${member.name}’s Fever · 1 Medicine`,()=>{charge(s,'medicine');member.fever=false;},member.fever&&ready(s,'medicine')));
    options.push(c('treat:'+i,`Treat ${member.name} · clear 2 Harm`,()=>{charge(s,'medicine');heal(s,i,2);},member.harm>0&&ready(s,'medicine')));
    const doctor=trick(s,'Hedge Doctor');
    if(doctor!==undefined)options.push(c('doctor:'+i,`Hedge Doctor: clear ${member.name}’s Fever`,()=>{use(s,doctor);member.fever=false;},member.fever&&ready(s,'medicine')));
  });
  options.push(c('repair','Repair wagon · 1 Repair',()=>{charge(s,'repair');mend(s);},s.wagon>0&&repairable));
  options.push(c('repair-w','Repair marked damage · 1 Repair',()=>{charge(s,'repair');mend(s,true);},s.w>0&&s.w<s.wagon&&repairable));
  options.push(c('wheel','Fit Spare Wheel',()=>{drop(s,'wheel');mend(s,true);},s.w>0&&has(s,'wheel')));
  const carpenter=trick(s,'Carpenter');
  if(carpenter!==undefined)options.push(c('carpenter','Carpenter: repair wagon',()=>{use(s,carpenter);mend(s);},s.wagon>0&&has(s,'tools')));
  const grazing=r===0&&report(s,0,4)&&!s.reportUsed.graze;
  options.push(c('animal',`Care for team · ${grazing?'1 Water':'1 Food and 1 Water'}`,()=>{
    if(!grazing)loss(s,'food',1);else s.reportUsed.graze=true;
    loss(s,'water',1);s.team++;
  },s.pace==='Stay'&&s.wagon!==null&&s.team>0&&s.team<3&&s.water>0&&(grazing||s.food>0)));
  if(gatePending&&s.pace==='Stay'&&!s.waitKind){
    if(r===0&&s.branch===0)options.push(c('switchbacks','Prepare switchbacks · 1 Repair',()=>{charge(s,'repair');s.prep.switchbacks=true;},repairable&&!s.prep.switchbacks));
    if(r===2&&s.branch===0)options.push(c('backup','Survey the backup trail',()=>{s.prep.backup=true;},!s.prep.backup));
  }
  options.push(choice('upkeep','Pay nightly upkeep',()=>{
    if(gatePending&&s.pace==='Stay'&&!s.waitKind){s.prep.waited=true;s.prep.herdBlocked=false;}
    const {water,coldSafe,dry}=nightly(s);
    const hungry=s.food===0;
    const thirsty=s.water<water;
    loss(s,'food',1);loss(s,'water',water);
    s.hunger=hungry?s.hunger+1:0;
    if(hungry)log(s,`No meal • ${s.hunger} ${s.hunger===1?'day':'days'} without food.`);
    s.campQueue=[...(s.hunger>=6?['Prolonged hunger']:[]),...(thirsty?['Water shortage']:[]),...(!coldSafe?['Cold exposure']:[])];
    s.campHealthy=!thirsty&&coldSafe&&dry;
    s.feverIndex=0;s.phase='upkeep';
  }));
  return options;
}
function upkeep(s,ctx){
  if(s.campQueue.length)return [choice('suffer',`Resolve ${s.campQueue[0].toLowerCase()} for ${s.crew[ctx.who]?.name}`,()=>{
    const effect=s.campQueue.shift();log(s,effect+'.');
    if(effect==='Water shortage')condition(s,ctx.who,'exhaustion');
    hurt(s,ctx.who);
  },ctx.who!==undefined)];
  return [choice('night','Resolve the night',()=>{
    while(s.feverIndex<s.crew.length&&!s.interrupt){
      const i=s.feverIndex++;if(s.crew[i].fever){log(s,`${s.crew[i].name} still has Fever.`);hurt(s,i);}
    }
    if(s.interrupt)return;
    if(s.campHealthy){
      for(const i of able(s))s.crew[i].exhaustion=false;
      s.phase=s.hunger<3?'recovery':'nightEnd';
    }else s.phase='nightEnd';
  })];
}
function nightEnd(s){
  if(s.tow>=2&&s.wagon!==null&&!s.team&&s.crowns>=6){
    loss(s,'crowns',6);s.team=3;s.tow=0;log(s,'A relief team reached the wagon.');
  }
  nextDay(s);
}

function siteChoices(s,ctx){
  const finish=()=>trailDone(s);
  const refuse=choice('skip','Leave the site',finish);
  function entry(id,count){if(id==='progress')progress(s,-1);else if(id==='chore')spendChore(s);else charge(s,'salt');}
  if(s.phase==='cellar')return [
    choice('progress','Enter · 1 progress',()=>{entry('progress');s.phase='cellarShelf';},s.step>0&&s.pace!=='Stay'),
    choice('chore','Enter · 1 chore',()=>{entry('chore');s.phase='cellarShelf';},s.chores>0),refuse];
  if(s.phase==='cellarShelf'){
    function contents(){
      s.claims.cellar=true;
      const die=pick(6,ctx.rng);
      log(s,`Cellar cache roll: ${die}.`);
      if(die===6){s.phase='cellarCache';return;}
      if(die===1)gain(s,'food',4);
      if(die===2){gain(s,'water',3);gain(s,'crowns',1);}
      if(die===3)add(s,'wheel');
      if(die===4){add(s,'tarp');add(s,'repair',1);}
      if(die===5){gain(s,'crowns',3);add(s,'medicine',1);}
      s.phase='cellarVisitor';
    }
    return [choice('rope','Use Rope and open the cache',contents,has(s,'rope')),choice('cross','Reach the shelf · Grit',()=>runCheck(s,ctx,ctx.who,'Grit',{},x=>{
      if(x<2)hurt(s,ctx.who);if(x)contents();else finish();
    })),refuse];
  }
  if(s.phase==='cellarCache')return [
    choice('gear','Take Rope and Trail Chart',()=>{add(s,'rope');add(s,'chart');s.phase='cellarVisitor';}),
    choice('supplies','Take 3 Food and 2 Water',()=>{gain(s,'food',3);gain(s,'water',2);s.phase='cellarVisitor';})];
  if(s.phase==='cellarVisitor')return [choice('oracle','Ask the oracle if the owner returns',()=>{
    const answer=askOracle(s,'Does the owner return to the Tollhouse Cellar?','unlikely',ctx.rng);
    if(!answer.yes){finish();return;}
    const die=pick(6,ctx.rng);
    if(die<=2){s.phase='cellarDemand';log(s,'The owner asks you to share.');}
    else {log(s,die<=4?'The owner asks where you are headed and agrees to share.':'The owner asks you to warn Lugpost about the flooded road.');finish();}
  })];
  if(s.phase==='cellarDemand')return [
    ...[...new Set(s.items.map(x=>x.id))].map(id=>choice('give:'+id,`Give ${labels[id]}`,()=>{drop(s,id);finish();})),
    ...supplies.map(id=>choice('gift:'+id,`Give 2 ${labels[id]}`,()=>{loss(s,id,2);finish();},s[id]>=2)),
    choice('coin','Give 1 crown',()=>{loss(s,'crowns',1);finish();},s.crowns>=1),
    choice('refuse','Refuse · take 1 Harm',()=>{hurt(s,ctx.who);finish();})];
  if(s.phase==='bell'){
    const d=s.drain;
    const id=['progress','chore','salt'][d];
    const valid=[s.step>0&&s.pace!=='Stay',s.chores>0,ready(s,'salt')][d];
    return [choice('drain',[`Clear the steps · 1 progress · Grit`,`Clear the grate · 1 chore · Sense`,`Clear the burrow · 1 Salt · Heart`][d],()=>{
      entry(id);
      s.claims.bell=true;
      runCheck(s,ctx,ctx.who,traits[d],{adv:d===0&&has(s,'rope')||d===1&&has(s,'tools')},x=>{
        if(x<2)hurt(s,ctx.who);
        if(!x)finish();
        else if(d===0){gain(s,'water',4);s.phase='bellNews';}
        else if(d===1){gain(s,'food',3);gain(s,'crowns',2);s.phase='bellNews';}
        else s.phase='bellGift';
      });
    },valid),refuse];
  }
  if(s.phase==='bellGift')return [choice('medicine','Take 1 Medicine',()=>{add(s,'medicine',1);s.phase='bellNews';}),
    choice('repair','Take 2 Repair',()=>{add(s,'repair',2);s.phase='bellNews';})];
  return [choice('news','Roll the keeper’s news',()=>{
    const d=pick(6,ctx.rng);
    log(s,`Tide Bell news roll: ${d}.`);
    if(d===1)gain(s,'water',1);if(d===2)gain(s,'crowns',1);if(d===3)s.scout=true;
    if(d===4)heal(s,ctx.who);
    if(d===5)s.shelter=true;
    if(d===6&&s.drain===0)progress(s,1);
    finish();
  })];
}

export function choices(s,ctx={}){
  ctx.who=able(s).includes(ctx.who)?ctx.who:able(s)[0];
  ctx.rng??=Math.random;
  const c=choice;
  if(s.phase==='end')return [];
  const discards=()=>[
    ...asClassic(freightDiscards(s,text=>log(s,text))),
    ...s.items.map((x,i)=>c('drop:'+i,`Leave ${labels[x.id]}`,()=>{s.items.splice(i,1);},true)),
    ...supplies.flatMap(id=>[1,2,4].filter(n=>n<=s[id]).map(n=>c(`lose:${id}:${n}`,`Discard ${n} ${labels[id]}`,()=>loss(s,id,n)))),
    ...s.seed.map((x,i)=>c('seed:'+i,`Leave crate ${i+1} (${x})`,()=>{s.seed[i]='gone';},x!=='gone')),
  ];
  if(s.interrupt){
    const {kind,i}=s.interrupt;
    const clear=()=>{s.interrupt=null;};
    if(kind==='team')return [
      c('trick','Use Teamster to save 1 Team',()=>{clear();use(s,i);}),
      c('take','Accept the team loss',()=>{clear();applyTeamDamage(s);})];
    if(kind==='wheel')return [
      c('fit','Discard Spare Wheel to prevent damage',()=>{clear();drop(s,'wheel');}),
      c('take','Accept marked damage',()=>{clear();applyDamage(s,true);})];
    if(kind==='cook')return [
      c('trick','Use Trail Cook for +2 Food',()=>{s.interrupt=s.interrupt.after;use(s,i);gain(s,'food',2);}),c('take','Save the trick',()=>{s.interrupt=s.interrupt.after;})];
    if(kind==='drover'){
      const event=s.interrupt;
      return [c('take','Keep the roll',()=>resumeDrover(s,event,event.result,ctx.rng)),
        c('trick','Use Drover to reroll',()=>{
          use(s,event.who);
          const value=rollCheck(s,event.who,event.trait,event.options,ctx.rng);
          resumeDrover(s,event,value,ctx.rng);
        })];
    }
    if(kind==='solo'){
      const pay=fn=>{fn();clear();s.safety=true;log(s,'Used the expedition’s solo safety.');};
      return [...s.items.filter(x=>gear[x.id][2]===undefined||x.id==='bow')
        .map((x,i)=>c('save:'+i,`Use solo safety · leave ${labels[x.id]}`,()=>pay(()=>drop(s,x.id)))),
        ...supplies.flatMap(id=> s[id]>=2?[c('save:'+id,`Use solo safety · discard 2 ${labels[id]}`,()=>pay(()=>loss(s,id,2)))]:[]),
        c('save:mixed','Use solo safety · discard 1 Food and 1 Water',()=>pay(()=>{loss(s,'food',1);loss(s,'water',1);}),s.food>0&&s.water>0),
        c('save:none','Use solo safety',()=>pay(()=>{}),s.food+s.water<2&&!s.items.some(x=>gear[x.id][2]===undefined||x.id==='bow')),
        c('give-up','Accept going down',()=>{clear();s.crew[0].harm=4;})];
    }
  }
  const overloaded=load(s)>capacity(s);
  if(overloaded&&!['arrival','outfit'].includes(s.phase))return discards();
  switch(s.phase){
    case 'story':return asClassic(storyActions(s,{
      canPay:(id,n)=>((id in s?s[id]:s.commerce.cargo[id])??0)>=n,
      pay:(id,n)=>{if(id in s)loss(s,id,n);else loseFreight(s,id,n);},
      gain:(id,n)=>gain(s,id,n),
      delay:n=>progress(s,-n),
      check:trait=>rollCheck(s,ctx.who,trait,{},ctx.rng),
      log:text=>log(s,text),
      risk:kind=>{
        if(kind==='cargo')spoil(s);
        if(kind==='wagon')s.wagon===null?hurt(s,ctx.who):wagonDamage(s,true);
        if(kind==='harm')hurt(s,ctx.who);
        if(kind==='delay')progress(s,-1);
      },
    }));
    case 'outfit': {
      const standard=s.items.length===0&&s.food===4&&s.water===4&&s.crowns>=22&&s.wagon!==null;
      return [c('samples','Take a sample lot of 2 Brick tea · free',()=>{
        gainFreight(s,'tea',2);s.commerce.sampleClaimed=true;log(s,'Reedmarket supplied 2 Brick tea. Sell or barter it down the road.');
      },s.commerce&&!s.commerce.sampleClaimed),c('starter','Buy starter outfit · 22 crowns',()=>{
        loss(s,'crowns',22);gain(s,'food',4);gain(s,'water',4);starter.forEach(id=>add(s,id));
      },standard),c('offer','Claim Salt Pouch · 0 crowns',()=>{add(s,'salt');s.reportUsed.salt=true;},report(s,0,6)&&!s.reportUsed.salt),
      c('embark','Finish outfitting',()=>{s.phase='dawn';},!overloaded),...refillChoices(s),...shop(s),...discards()];
    }
    case 'dawn':return [c('weather','Roll dawn weather',()=>begin(s,ctx.rng))];
    case 'pace':{
      const canMove=s.wagon===null||usable(s);
      const fromPost=s.post;
      const items=Object.keys(paceInfo).flatMap(id=>{
        const [distance,,chores]=paceInfo[id];
        if(id==='Stay')return [c(id,`Stay · ${chores} chores`,()=>startPace(s,id,ctx.rng))];
        if(fromPost)return routes[s.region].map((b,i)=>c(id+':'+i,`${id} · ${b[0]} (length ${b[1]}, ${b[2]} water)`,()=>startPace(s,id,ctx.rng,i),canMove));
        return [c(id,`${id} · ${distance} progress · ${chores} chores`,()=>startPace(s,id,ctx.rng),canMove)];
      });
      if(!fromPost&&(!canMove||s.progress>=branch(s)[1]||s.retreat>0)){
        items.push(c('retreat','Stay toward retreat · 2 days',()=>{s.waitKind='retreat';startPace(s,'Stay',ctx.rng);}));
      }
      if(!fromPost&&!canMove&&!s.team&&s.crowns>=6)items.push(c('tow','Stay and send for a relief team · 6 crowns after 2 days',()=>{s.waitKind='tow';startPace(s,'Stay',ctx.rng);}));
      if(s.wagon!==null)items.push(c('walk','Abandon wagon and continue on foot',()=>walk(s)));
      if(s.post)items.push(c('quit','End expedition safely here',()=>failed(s,`The crew ended the expedition safely at ${posts[s.region]}.`)));
      return [...items,...(fromPost?refillChoices(s):[])];
    }
    case 'scoutResult':return [c('keep','Keep incident roll',()=>resolveIncident(s,s.firstIncident,ctx.rng)), c('reroll','Spend Scout token to reroll',()=>{s.scout=false;startTrail(s,ctx.rng);})];
    case 'incident':return incident(s,ctx);
    case 'advance':return [
      c('move','Resolve travel progress',()=>advance(s,ctx.rng)),
      c('walk','Unload and keep moving on foot',()=>walk(s),s.wagon!==null&&!usable(s))];
    case 'gate':return gate(s,ctx);
    case 'crossed':return [
      c('cross','Continue to the post',()=>{if(usable(s)||s.wagon===null)enterPost(s,ctx.rng);else s.phase='camp';}),
      c('walk','Unload and finish on foot',()=>walk(s),s.wagon!==null&&!usable(s))];
    case 'haulCost':return [
      c('harm','Take 1 Harm and cross',()=>{hurt(s,s.riskLead);s.passed=true;s.phase='crossed';}),
      c('spoil','Spoil 1 sound crate and cross',()=>{spoil(s);s.passed=true;s.phase='crossed';},sound(s))];
    case 'screeCost':return [
      c('damage',s.wagon===null?'Take 1 Harm':'Take 1 wagon damage',()=>{if(s.wagon===null)hurt(s,s.riskLead);else wagonDamage(s);trailDone(s);}),
      c('spoil','Spoil 1 sound crate',()=>{spoil(s);trailDone(s);},sound(s))];
    case 'arrival':return [c('camp','Finish trading and make camp',()=>{s.phase='camp';},!overloaded),...refillChoices(s),...shop(s),...discards()];
    case 'camp':return choreChoices(s,ctx);
    case 'upkeep':return upkeep(s,ctx);
    case 'recovery':return [
      ...able(s).filter(i=>s.crew[i].harm>0).map(i=>c('heal:'+i,`Clear 1 Harm from ${s.crew[i].name}`,()=>{heal(s,i);nightEnd(s);})),
      c('done','Finish camp',()=>nightEnd(s))];
    case 'nightEnd':return [c('done','Finish camp',()=>nightEnd(s))];
    case 'fight':return combat(s,ctx);
    case 'fightEscape':return [c('withdraw','Resolve the escape cost',()=>leaveFight(s))];
    default:return siteChoices(s,ctx);
  }
}
function resumeDrover(s,event,value){
  s.interrupt=null;
  if(event.id==='team'){
    if(value===1)progress(s,-1);if(!value)teamDamage(s);
  }else if(value===2){s.passed=true;s.phase='crossed';}
  else if(value===1&&s.food){loss(s,'food',1);s.passed=true;s.phase='crossed';}
  else{if(!value)s.prep.herdBlocked=true;s.phase='camp';log(s,'The gate is still blocked.');}
}
export function act(s,id,{who,scout=false,rng=Math.random}={}){
  const next=upgradeSave(structuredClone(s));
  const lead=able(next).includes(who)?who:able(next)[0];
  const action=choices(next,{who:lead,scout:scout&&next.scout,rng,id}).find(x=>x.id===id);
  if(!action?.ok)throw new Error('That option is unavailable.');
  if(scout&&next.scout&&['navigate','shelf','backup','ash','survey'].includes(id)){next.scout=false;log(next,'Used a Scout token.');}
  action.run();
  validateEnding(next);
  return next;
}
export function decide(s,{question,odds,trait,who,edge,help,cost,setback},rng=Math.random){
  if(['end','outfit'].includes(s.phase)||s.interrupt)throw new Error('Resolve the current step first.');
  const next=upgradeSave(structuredClone(s));
  if(odds){
    const answer=askOracle(next,question,odds,rng);
    return {next,answer:`${answer.yes?'Yes':'No'} · d20 ${answer.roll}`};
  }
  if(!traits.includes(trait)||!question?.trim())throw new Error('Enter the task and choose a trait.');
  if(!['food','water','harm','progress','objective','exhaustion'].includes(cost)||!['food','water','harm','progress','objective','exhaustion'].includes(setback))throw new Error('Choose a cost and setback.');
  if((cost==='progress'||setback==='progress')&&(!['incident','gate','cellar','bell','advance'].includes(s.phase)||s.pace==='Stay'))throw new Error('Progress costs require a travel scene.');
  if(help!==null&&help!==undefined&&(!able(next).includes(help)||help===who))throw new Error('Choose a different able traveler to help.');
  const apply=(effect,i)=>{
    if(supplies.includes(effect))loss(next,effect,1);
    if(effect==='harm')hurt(next,i);
    if(effect==='progress'){
      if(next.phase==='gate'){next.progress--;next.phase='camp';next.step=0;}
      else progress(next,-1);
    }
    if(effect==='exhaustion')condition(next,i,'exhaustion');
  };
  log(next,`Uncertain task • ${question.trim().slice(0,180)}`);
  const result=rollCheck(next,who,trait,{adv:edge==='adv'||help!==null&&help!==undefined,dis:edge==='dis'},rng);
  if(result===1)apply(cost,who);
  if(!result){
    apply(setback,who);
    if(help!==null&&help!==undefined&&['harm','exhaustion'].includes(setback))apply(setback,help);
  }
  validateEnding(next);
  return {next,answer:['Setback. Apply the result to your scene.','Success with the chosen cost.','Success. Apply the result to your scene.'][result]};
}
