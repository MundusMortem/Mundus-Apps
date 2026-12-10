import {newCommerce,freight,freightLoad,freightActions,freightDiscards,loseFreight} from './trail-trade.mjs';
import {newStories,beginStory,storyActions,storyFollow} from './trail-stories.mjs';
import {goods,gear,terrain,towns,roads,adjacent,otherEnd,nextToward,contracts,professions,incidents,trouble,variations} from './frontier-world.mjs';

export const seasons=['Thaw','High Summer','Harvest','Winter'];
export const pace={Careful:[1,3,1],Steady:[2,2,2],Push:[3,0,3],Stay:[0,3,1]};
export const normalLimit=120;
export const normalDelivery=2;
export const deliveryMinimum=s=>s.stories&&s.mode==='Crossing'&&s.job.type==='seed'?5:normalRules(s)?normalDelivery:1;
const normalRules=s=>s.normalRules===1;
const limits={Crossing:normalLimit,Challenge:75,Career:null};
export const challengeSeed='Highbank-75';
const cargoLimit=s=>s.cart?32:Math.max(4,4*able(s).length)+s.packAnimals*6;
export const able=s=>s.crew.filter(member=>member.harm<4);
const has=(s,id)=>s.gear.includes(id);
const seasonIndex=s=>Math.floor((s.day-1)/24)%4;
export const season=s=>seasons[seasonIndex(s)];
export const location=s=>s.road===null?towns[s.town].name:terrain[roads[s.road].land][0];
const addLog=(s,text)=>{s.log.push({day:s.day,text});if(s.log.length>400)s.log.shift();};
const die=(s,n)=>{
  let x=s.rng|0;
  x^=x<<13;x^=x>>>17;x^=x<<5;
  s.rng=x>>>0;
  return 1+s.rng%n;
};
function hash(text){
  let value=2166136261;
  for(const char of text)value=Math.imul(value^char.charCodeAt(0),16777619);
  return (value>>>0)||1;
}
function stock(s,id,amount){
  const n=Math.max(0,s.cargo[id]+amount);
  const difference=n-s.cargo[id];
  s.cargo[id]=n;
  if(difference)addLog(s,`${difference>0?'+':''}${difference} ${goods[id].name}.`);
}
function harm(s,member,amount=1,why=''){
  if(!member||member.harm>=4)return;
  member.harm=Math.min(4,member.harm+amount);
  addLog(s,`${member.name} takes ${amount} Harm${why?' from '+why:''}${member.harm===4?' and goes down':''}.`);
}
function check(s,member,trait,{adv=false,dis=false}={}){
  const first=die(s,20);
  const second=adv!==dis?die(s,20):first;
  const n=(adv?Math.max(first,second):Math.min(first,second))+member.stats[trait]+Number(member.roleLevel>=3&&professions[member.role][0]===trait);
  const result=n>=12?2:n>=8?1:0;
  addLog(s,`${member.name} • ${trait} ${n}: ${['setback','success at a cost','success'][result]}.`);
  return result;
}
function advanceRole(s,id,role){
  const member=able(s).find(p=>p.id===id&&p.role===role);
  if(!member)return;
  member.roleLevel++;
  if(member.roleLevel===3)addLog(s,`${member.name} fulfilled their ${role.toLowerCase()} goal. Their specialty checks gain +1.`);
}
function takeLoss(s,why){
  if(s.job.remaining>0){s.job.remaining--;addLog(s,`Lost 1 contract unit: ${why}.`);}
}
function makeJob(s,type,dest){
  const [name,description,count,reward]=contracts[type];
  const days=s.mode==='Career'?(type==='medicine'?23:30):
    type==='medicine'?(normalRules(s)?s.limit-12:74):
    type==='seed'&&s.stories&&s.mode==='Crossing'?96:s.limit;
  return {type,name,description,dest,origin:s.town,total:count,remaining:type==='salvage'?0:count,count,reward,
    due:s.mode==='Career'?s.day+days-1:days,openMargin:s.margin+(s.commerce?.margin??0),picked:type!=='salvage',start:s.day,diverted:false,
    milestones:s.mode==='Career'?[]:[{stage:4,done:false},{stage:7,done:false}],
  };
}
const roster=[
  ['Ada Flint','Scout','Sense'],['Bram Pike','Cook','Sense'],
  ['Lena Vale','Wheelwright','Grit'],['Oren Reed','Drover','Heart'],
  ['Tess Fen','Broker','Heart'],['Kit Moss','Healer','Sense'],
];
function traveler(id){
  const [name,role,trait]=roster[id];
  return {id,name,role,harm:0,roleLevel:0,stats:{Grit:1,Sense:1,Heart:1,[trait]:3}};
}
export function newFrontier(mode,type,seed,config={}){
  if(!Object.hasOwn(limits,mode)||!Object.hasOwn(contracts,type))throw Error('Choose a campaign and contract.');
  const startingSeed=mode==='Challenge'?challengeSeed:String(seed??'').trim().slice(0,60)||Math.random().toString(36).slice(2,10);
  if(mode==='Challenge')type='seed';
  const from=type==='evacuation'?7:0;
  const dest=mode==='Career'?(from===7?11:5):type==='herd'||type==='salvage'?19:18;
  const rosterIds=(mode==='Challenge'?null:config.roster)??[0,1,2,3];
  if(rosterIds.length<1||rosterIds.length>4||new Set(rosterIds).size!==rosterIds.length||rosterIds.some(i=>!roster[i]))throw Error('Choose one to four different travelers.');
  const s={v:1,mode,seed:startingSeed,rng:hash(startingSeed),phase:'town',day:1,limit:limits[mode],normalRules:mode==='Crossing'?1:0,
    town:from,road:null,to:null,distance:0,weather:'',pace:'Steady',chores:0,hunger:0,cart:true,damage:0,
    team:3,spare:0,packAnimals:0,crowns:48,cargo:Object.fromEntries(Object.keys(goods).map(id=>[id,0])),
    gear:['pot','tarp','wheel','tools'],fresh:0,forecast:{},favors:[],leads:{},caches:{},visits:[from],markets:{},
    crew:rosterIds.map(traveler),log:[],delivered:0,renown:0,records:[],awards:[],margin:0,notes:{},endReason:'',
  };
  if(mode!=='Challenge'&&config.tradeStories!==false){s.commerce=newCommerce();s.stories=newStories();}
  Object.assign(s.cargo,{food:10,water:8,parts:2,fuel:2,salt:2});
  s.job=makeJob(s,type,dest);
  markArrival(s,from);
  addLog(s,`${s.job.name} accepted in ${towns[from].name}.`);
  return s;
}
function cargoSize(s){
  let water=s.cargo.water;
  let bonus=0;
  if(has(s,'barrel')&&s.cart){bonus+=Math.min(8,water);water-=Math.min(8,water);}
  if(has(s,'bladder')){bonus+=Math.min(6,water);water-=Math.min(6,water);}
  const used=Object.entries(s.cargo).reduce((total,[id,n])=>total+Math.ceil((id==='water'?water:n)/goods[id].pack),0);
  return {used:used+s.gear.reduce((n,id)=>n+gear[id][2],0)+Math.ceil(s.job.remaining/2)+Math.ceil(s.fresh/4)+freightLoad(s),bonus};
}
export const load=s=>cargoSize(s).used;
export const capacity=cargoLimit;
export function waterSpace(s){
  const {used,bonus}=cargoSize(s);
  const packed=s.cargo.water-bonus;
  const dedicated=(has(s,'barrel')&&s.cart?8:0)+(has(s,'bladder')?6:0);
  return Math.max(0,dedicated+4*(cargoLimit(s)-used+Math.ceil(packed/4))-s.cargo.water);
}
function priceKey(s){return `${s.town}:${Math.floor((s.day-1)/24)}`;}
export function quote(s,id){
  const t=towns[s.town];
  const base=goods[id].price;
  const seasonal=id==='food'||id==='grain'?(seasonIndex(s)===2?-1:seasonIndex(s)===3?2:0):0;
  const supply=id===t.cheap?-2:id===t.wanted?2:0;
  const outbreak=id==='remedies'&&s.job.type==='medicine'&&t.stage>=6?2:0;
  return {buy:Math.max(1,base+seasonal+supply+outbreak-(s.notes['trust:'+s.town]?1:0)),sell:Math.max(1,base-2+seasonal+(id===t.wanted?3:0)),stock:s.markets[priceKey(s)]?.[id]??(id===t.cheap?18:10)};
}
function weatherFor(s){
  const r=roads[s.road];
  const d=die(s,6);
  const winter=seasonIndex(s)===3;
  if(winter&&d<=2 || r.land==='alpine'&&d<=2)return 'Snow';
  if((r.land==='salt'||r.land==='prairie'||seasonIndex(s)===1)&&d<=2)return 'Heat';
  return d===3?'Rain':d===4?'Wind':'Clear';
}
export const nextWeather=s=>s.phase==='trail'?weatherFor({...s}):'';
function costs(s){
  const hot=s.weather==='Heat';
  const pushed=s.pace==='Push';
  const extra=s.job.remaining>0&&['families','evacuation','herd'].includes(s.job.type);
  return {food:1+Number(extra)+Number(s.spare>0),water:1+Number(hot)+Number(pushed)+Number(extra),
    hot,pushed,extra,shelter:s.warm||has(s,'blankets')||s.campTown!==null&&s.campTown!==undefined};
}
export const upkeep=costs;
function waterType(s){
  if(s.phase==='town'||s.campTown!==null&&s.campTown!==undefined)return 'Fresh';
  return terrain[roads[s.road].land][1];
}
function suitableWater(s){
  const type=waterType(s);
  return type==='Fresh'||has(s,'pot')&&['Thin','Tainted'].includes(type)||s.spring;
}
function stop(s,why){s.phase='end';s.endReason=why;addLog(s,why);}
function note(s,text){addLog(s,text);}
function markArrival(s,town){
  if(!s.visits.includes(town))s.visits.push(town);
  if(s.visits.includes(8)&&s.visits.includes(9)&&!s.awards.includes('Both ridge roads'))s.awards.push('Both ridge roads');
  if(s.visits.includes(16)&&s.visits.includes(17)&&!s.awards.includes('River and coast'))s.awards.push('River and coast');
  if(s.visits.length>=10&&!s.awards.includes('Road veteran'))s.awards.push('Road veteran');
  const region=towns[town];
  for(const milestone of s.job.milestones)if(region.stage===milestone.stage&&!milestone.done){
    milestone.done=true;s.crowns+=3;
    note(s,`Regional checkpoint at ${region.name}. Local sponsors paid 3 crowns.`);
  }
}
function deliver(s){
  const recovered=s.job.picked?s.job.remaining:0;
  const days=s.day-s.job.start+1;
  const onTime=s.day<=s.job.due;
  const won=onTime&&recovered>=deliveryMinimum(s);
  const payment=recovered?Math.floor(s.job.reward*recovered/s.job.total*(onTime?1:0.55)):0;
  const intact=able(s).length===s.crew.length;
  const score=recovered*4+(onTime?10:0)+(intact?6:0)+Math.max(0,Math.min(8,s.job.due-s.day))+
    Number(s.damage===0&&s.team===3)*3+Math.min(4,Math.floor(s.cargo.food/2),Math.floor(s.cargo.water/2));
  s.crowns+=payment;s.renown+=score;s.delivered+=recovered;
  if(recovered){s.notes['trust:'+s.town]=true;note(s,'The settlement grants a standing 1-crown discount on supplies.');}
  if(intact&&!s.awards.includes('Crew intact'))s.awards.push('Crew intact');
  if(onTime&&recovered===s.job.total&&!s.awards.includes('Full delivery'))s.awards.push('Full delivery');
  if(s.margin>=15&&!s.awards.includes('Freight trader'))s.awards.push('Freight trader');
  s.records.push({name:s.job.name,seed:s.seed,days,score,payment,recovered,total:s.job.total,survivors:able(s).length,onTime,won,freight:s.margin+(s.commerce?.margin??0)-(s.job.openMargin??0)});
  note(s,`${recovered}/${s.job.total} contract units delivered for ${payment} crowns and ${score} points.`);
  s.job.remaining=0;s.job.finished=true;
  if(s.mode!=='Career'){
    const outcome=!recovered?'The caravan arrived, but no contract cargo survived.':
      normalRules(s)&&!won?(onTime?`Partial delivery: a Normal win requires at least ${deliveryMinimum(s)} contract units.`:'The caravan arrived after the contract deadline.'):
      `Crossing complete: ${score} points.`;
    stop(s,outcome);
  }
}
function beginTravel(s,id){
  if(s.stories)s.stories.aftermath=null;
  const road=roads[id];
  s.road=id;s.to=otherEnd(road,s.town);s.distance=0;s.phase='trail';s.guide=false;s.prepared=false;
  note(s,`Set out toward ${towns[s.to].name}.`);
}
function finishCrossing(s){
  s.campTown=s.to;
  s.phase='camp';
  addLog(s,`Reached shelter at ${towns[s.to].name}.`);
}
function travelRisk(s,id){
  return pace[id][2]+Number(normalRules(s)&&id==='Push'&&(s.pushStreak??0)>0);
}
function beginDay(s,id){
  if(s.stories)s.stories.aftermath=null;
  const risk=travelRisk(s,id);
  s.weather=weatherFor(s);s.pace=id;s.chores=pace[id][1];s.warm=false;s.spring=false;s.campTown=null;
  const snow=Number(s.weather==='Snow'&&!s.guide);
  s.today=Math.max(0,Math.min(s.cart?3:2,pace[id][0])-snow);
  if(s.damage>=3&&s.cart||s.team===0&&s.cart)s.today=0;
  if(normalRules(s)){
    s.pushStreak=id==='Push'?(s.pushStreak??0)+1:0;
    if(s.pushStreak>=2&&s.cart&&die(s,6)<=4){
      const loss=Math.min(s.team,s.pushStreak>=3?2:1);
      s.team-=loss;
      s.today=Math.max(0,s.today-1);
      if(loss)note(s,`Repeated pushing cost ${loss} Team and 1 progress.`);
    }
  }
  note(s,`${s.weather}. ${id}: ${s.today} progress before incidents, ${s.chores} chores.`);
  const road=roads[s.road];
  const district=Math.min(towns[s.town].stage,towns[s.to].stage);
  const index=Math.min(5,Math.floor(district*2/3));
  if(s.distance+s.today>=Math.ceil(road.distance/3)&&s.distance<road.distance&&beginStory(s,index,'story-travel',s.to))return;
  const thread=s.leads[s.road];
  if(thread&&s.day>=thread.due){s.event={...thread,type:'follow'};delete s.leads[s.road];s.phase='incident';return;}
  if(s.favors.length&&die(s,6)===1){
    const favor=s.favors.shift();
    s.event={type:'favor',text:`A caravan from ${favor} catches up and offers help.`};s.phase='incident';return;
  }
  if(die(s,6)<=risk){
    const event=die(s,3)-1;
    const variation=die(s,5)-1;
    s.event={type:'regional',event,variation,land:road.land};s.phase='incident';return;
  }
  moveAhead(s);
}
function moveAhead(s){
  const road=roads[s.road];
  const advance=s.cart&&(s.damage>=3||s.team===0)?0:s.today;
  s.distance=Math.max(0,Math.min(road.distance,s.distance+advance));s.today=0;
  if(s.distance===road.distance){
    if(!s.cart||s.damage<3&&s.team>0){s.phase='obstacle';return;}
    addLog(s,'The wagon must be repaired, towed, or unloaded before the crossing.');
  }
  s.phase='camp';
}
function parkNight(s){
  if(normalRules(s))s.pushStreak=0;
  s.weather=seasonIndex(s)===3?'Snow':'Clear';s.pace='Stay';s.warm=false;s.spring=false;
  s.chores=3;s.campTown=s.town;s.phase='camp';
}
function endNight(s,member){
  const {food,water,shelter}=costs(s);
  const warm=s.weather!=='Snow'||shelter;
  const dry=s.weather!=='Rain'||has(s,'tarp')||s.campTown!==null;
  const meal=s.cargo.food>=food;
  const drink=s.cargo.water>=water;
  stock(s,'food',-food);stock(s,'water',-water);
  s.hunger=meal?0:s.hunger+1;
  if(!meal)note(s,`Missed meal ${s.hunger}. Harm begins at six consecutive missed meals.`);
  if(!drink)harm(s,member,1,'dehydration');
  if(!warm)harm(s,member,1,'cold exposure');
  if(s.hunger>=6)harm(s,member,1,'hunger');
  if(normalRules(s))s.thirst=drink?0:(s.thirst??0)+1;
  const passengersAtRisk=normalRules(s)?s.thirst>=2||s.hunger>=5:!drink||!meal&&s.hunger>=3;
  if(passengersAtRisk&&['families','evacuation','herd'].includes(s.job.type))takeLoss(s,'passengers or livestock went without essentials');
  if(s.weather==='Rain'&&!dry&&['seed','medicine','salvage'].includes(s.job.type))takeLoss(s,'uncovered cargo got wet');
  if(warm&&dry&&drink&&s.hunger<3){
    const survivor=able(s).find(p=>p.harm>0);
    if(survivor){survivor.harm--;note(s,`${survivor.name} healed 1 Harm in camp.`);}
  }
  if(s.fresh>0){s.fresh--;note(s,'1 fresh game spoiled.');}
  if(!able(s).length){stop(s,'The crew can no longer travel.');return;}
  if(s.campTown!==null){
    s.town=s.campTown;s.road=null;s.to=null;s.distance=0;s.phase='town';markArrival(s,s.town);
    if(storyFollow(s,s.town,'town')){
      s.campTown=null;
      return;
    }
    if(reachContractTown(s))return;
  }else s.phase='trail';
  s.campTown=null;
  if(s.phase==='end')return;
  advanceDate(s);
}
function reachContractTown(s){
  if(s.town!==s.job.dest||s.job.finished)return false;
  if(s.commerce){
    s.phase='delivery';
    return true;
  }
  deliver(s);
  return false;
}
function advanceDate(s){
  if(s.phase==='end')return;
  if(s.limit&&s.day>=s.limit){stop(s,'The crossing season ended before delivery.');return;}
  s.day++;
}
function forecastFor(s,id){
  if(!s.forecast[id]){
    s.forecast[id]=true;
    note(s,`Surveyed ${terrain[roads[id].land][0]}. The next regional check there has advantage.`);
  }
}
function reward(s,type){
  if(type==='wheel')stock(s,'parts',1);
  else if(type==='water'){
    if(waterSpace(s)>0)stock(s,'water',Math.min(waterSpace(s),4));
    s.spring=true;
  }else if(type==='people'||type==='deal'){s.crowns+=3;note(s,'Earned 3 crowns.');}
  else if(type==='injury')stock(s,'remedies',1);
  else if(type==='animal')s.team=Math.min(3,s.team+1);
  else if(type==='find'||type==='supply')stock(s,'food',3);
  else {s.today++;note(s,'The find saved 1 progress.');}
}
function setback(s,type,member){
  if(type==='wheel'){if(s.cart)s.damage=Math.min(3,s.damage+1);else harm(s,member,1,'loose gear');}
  else if(type==='animal'){s.team=Math.max(0,s.team-1);note(s,'The draft team lost 1 condition.');}
  else if(type==='supply'){stock(s,'food',-2);takeLoss(s,'a damaged load');}
  else if(type==='water')stock(s,'water',-Math.min(3,s.cargo.water));
  else if(type==='injury'||type==='camp')harm(s,member,1,'the trail incident');
  else{s.today=Math.max(0,s.today-1);note(s,'Lost 1 progress.');}
}
function resolveEvent(s,member,useGear){
  const {event,variation,land}=s.event;
  const [,type]=incidents[land][event];
  const trait=trouble[type][2];
  const scouted=s.forecast[s.road];
  const matched={animal:'Drover',injury:'Healer',wheel:'Wheelwright',deal:'Broker',path:'Scout'}[type];
  const x=useGear?2:check(s,member,trait,{adv:scouted||member.role===matched});
  delete s.forecast[s.road];
  if(x){
    reward(s,type);
    if(variation===0&&x===2)reward(s,type);
    if(x===1){s.today=Math.max(0,s.today-1);note(s,'The check cost 1 progress.');}
    if(variation===2)s.favors.push(towns[s.town].name);
    if(variation===3)forecastFor(s,s.road);
    if(type==='people'&&s.job.type==='salvage'&&!s.job.picked){
      s.job.picked=true;s.job.remaining=s.job.count;note(s,'Recovered the missing caravan’s freight.');
    }else if(type==='animal'||type==='people')s.leads[s.road]={type:'follow',due:s.day+1,
      text:type==='animal'?'The animal tracks lead to a tethered pack beast.':'The people you helped leave a message and a supply cache.',
      animal:type==='animal'};
  }else{
    setback(s,type,member);
    if(variation===1)s.today=Math.max(0,s.today-1);
  }
  if(variation===4&&s.chores>0)s.chores--;
  s.event=null;
  moveAhead(s);
}
function obstacle(s){
  return terrain[roads[s.road].land][3];
}
export function scene(s){
  if(s.phase==='incident'){
    if(s.event.type!=='regional')return s.event.text;
    const v=variations[s.event.variation];
    return incidents[s.event.land][s.event.event][0]+' '+v[1];
  }
  if(s.phase==='obstacle')return {
    bridge:'The bridge needs shoring before a loaded wagon can cross.',
    ferry:'The ferry carries wagons for a fee. A folding boat carries a portable crew and cargo.',
    herd:'Ash rams are moving across the road. Their herd will clear after a day.',
    pass:'The winter pass closes in a snowstorm. A guide or waiting for clear weather can get you through.',
    toll:'The gatekeeper charges for road maintenance. Pay, trade, or bargain.',
    ford:'Water is high. Rope, a folding boat, or time will get the crew across.',
    storm:'The exposed flats are blocked by a storm front. Rig shelter or wait.',
  }[obstacle(s)];
  if(s.phase==='town')return towns[s.town].description;
  return '';
}

const option=(id,label,detail,apply,enabled=true)=>({id,label,detail,apply,enabled});
const pay=(s,n)=>{s.crowns-=n;};
function refillOptions(s){
  const available=suitableWater(s)?waterSpace(s):0;
  if(!available)return [];
  const fill=n=>stock(s,'water',n);
  return [option('water:max',`Fill to capacity · +${available} Water`,'Free at this source. Uses no chore.',()=>fill(available)),
    option('water:small',`Refill ${Math.min(6,available)} Water`,'Leave room for other cargo.',()=>fill(Math.min(6,available)),available>6)];
}
function sell(s,id,n){
  const rate=quote(s,id).sell;
  const ledger=s.notes.costs?.[id];
  let margin=0;
  if(ledger?.n){
    const freight=Math.min(n,ledger.n);
    const cost=freight===ledger.n?ledger.coins:Math.round(ledger.coins*freight/ledger.n);
    margin=freight*rate-cost;
    ledger.n-=freight;ledger.coins-=cost;
  }
  s.margin+=margin;
  s.crowns+=rate*n;
  stock(s,id,-n);
  note(s,`Sold ${n} for ${rate*n} crowns.${margin?' Freight margin: '+margin+'.':''}`);
  if(margin>0){
    const broker=able(s).find(p=>p.role==='Broker');
    if(broker)advanceRole(s,broker.id,'Broker');
  }
}
function buy(s,id,n){
  const rate=quote(s,id).buy;
  const key=priceKey(s);
  const available=quote(s,id).stock;
  (s.markets[key]??={})[id]=available-n;
  pay(s,rate*n);
  stock(s,id,n);
  const ledger=((s.notes.costs??={})[id]??={n:0,coins:0});
  ledger.n+=n;ledger.coins+=rate*n;
}
function townOptions(s,member){
  const t=towns[s.town];
  const options=[...refillOptions(s)];
  for(const road of adjacent(s.town)){
    const destination=otherEnd(road,s.town);
    const description=terrain[road.land];
    options.push(option('road:'+road.id,`Depart for ${towns[destination].name}`,
      `${road.distance} progress · ${description[0]} · ${description[1]} water.`,()=>beginTravel(s,road.id)));
  }
  for(const id of Object.keys(goods).filter(id=>id!=='water')){
    const {buy:cost,sell:price,stock:available}=quote(s,id);
    const n=Math.min(goods[id].pack,available);
    if(n)options.push(option('buy:'+id,`Buy ${n} ${goods[id].name} · ${cost*n} crowns`,`${cost} each · ${available} in stock.`,()=>buy(s,id,n),s.crowns>=cost*n));
    const qty=Math.min(goods[id].pack,s.cargo[id]);
    if(qty)options.push(option('sell:'+id,`Sell ${qty} ${goods[id].name} · ${price*qty} crowns`,`${price} each.`,()=>sell(s,id,qty)));
  }
  for(const [id,[name,price,slots,detail]] of Object.entries(gear))if(!has(s,id)){
    const cost=Math.max(1,price+(id==='tools'||id==='wheel'?t.cheap==='parts'?-2:1:0));
    options.push(option('gear:'+id,`Buy ${name} · ${cost} crowns`,`${slots} slot${slots>1?'s':''}. ${detail}`,()=>{pay(s,cost);s.gear.push(id);},s.crowns>=cost));
  }
  if(!s.notes['work:'+s.town])options.push(option('work','Take a local job','Spend tonight here. Earn 5 crowns and 2 Food.',()=>{
    s.notes['work:'+s.town]=true;s.crowns+=5;stock(s,'food',2);parkNight(s);
  }));
  if(s.crew.some(p=>p.harm))options.push(option('inn','Use the infirmary · 3 crowns','Heal 2 Harm on each traveler, including downed crew.',()=>{
    pay(s,3);for(const p of s.crew)p.harm=Math.max(0,p.harm-2);
  },s.crowns>=3));
  if(s.damage)options.push(option('repair-town','Repair wagon · 4 crowns','Clear all wagon damage.',()=>{pay(s,4);s.damage=0;},s.crowns>=4));
  if(s.team<3)options.push(option('buy-team','Replace the draft team · 9 crowns','Restore your team to 3.',()=>{pay(s,9);s.team=3;},s.crowns>=9));
  if(!s.spare&&s.cart)options.push(option('spare-team','Buy spare draft animals · 7 crowns','A spare can restore 2 Team once. They eat 1 extra Food each night.',()=>{pay(s,7);s.spare=1;},s.crowns>=7));
  if(!s.packAnimals&&!s.cart)options.push(option('pack-team','Hire pack animals · 6 crowns','Add 6 portable cargo slots.',()=>{pay(s,6);s.packAnimals=1;},s.crowns>=6));
  if(!s.cart)options.push(option('wagon','Buy a wagon and team · 16 crowns','Restore 32 cargo slots and a fresh team.',()=>{pay(s,16);s.cart=true;s.damage=0;s.team=3;},s.crowns>=16));
  if(s.mode==='Career'){
    const down=s.crew.findIndex(p=>p.harm>=4);
    if(s.crew.length<4||down>=0){
      for(const [id,[name,role]] of roster.entries()){
        if(s.crew.some(p=>p.id===id))continue;
        options.push(option('hire:'+id,`Recruit ${name} · 6 crowns`,
          `${role}. ${s.crew.length<4?'Joins the caravan.':`Replaces ${s.crew[down].name}, who stays to recover.`}`,()=>{
            pay(s,6);
            if(s.crew.length<4)s.crew.push(traveler(id));
            else s.crew[down]=traveler(id);
            note(s,`${name} joined the caravan.`);
          },s.crowns>=6));
      }
    }
    options.push(option('stay','Spend a night in town','Rest under a roof, pay upkeep and keep trading tomorrow.',()=>parkNight(s)));
    const untilWinterEnds=96-((s.day-1)%96);
    if(season(s)==='Winter')options.push(option('winter','Overwinter in town','Pay 8 crowns for lodging and meals through winter. Heal the crew. Check active deadlines first.',()=>{
      pay(s,8);s.day+=untilWinterEnds;
      for(const p of s.crew)p.harm=0;
      s.hunger=0;s.fresh=0;note(s,'The crew overwintered and resumed in the thaw.');
    },s.crowns>=8));
    if(s.job.finished||s.day>s.job.due){
      for(const id of Object.keys(contracts)){
        const target=towns[s.town+(s.town%2? -1:1)].id;
        const stage=Math.max(0,Math.min(9,t.stage+(t.stage>=7?-2:2)));
        const dest=2*stage+(target%2);
        options.push(option('contract:'+id,`Take contract: ${contracts[id][0]}`,`Deliver to ${towns[dest].name}. Replaces the current contract.`,
          ()=>{s.job=makeJob(s,id,dest);note(s,`New contract for ${towns[dest].name}.`);}));
      }
    }
  }
  for(const road of adjacent(s.town)){
    if(has(s,'chart')||member.role==='Scout')options.push(option('survey:'+road.id,`Survey toward ${towns[otherEnd(road,s.town)].name}`,'See the next road in advance. Gives advantage on a regional check there.',()=>{
      forecastFor(s,road.id);advanceRole(s,member.id,'Scout');
    },!s.forecast[road.id]));
    if(s.crowns>=3)options.push(option('guide:'+road.id,`Hire a guide to ${towns[otherEnd(road,s.town)].name} · 3 crowns`,'Depart now. The guide ignores snow delays and knows the high pass.',()=>{
      pay(s,3);beginTravel(s,road.id);s.guide=true;
    }));
  }
  return [...options,...freightActions(s,s.town,Math.floor(t.stage/3),text=>note(s,text))];
}
function routeObstacleOptions(s,member){
  const kind=obstacle(s);
  const options=[];
  const open=(id,label,detail,apply,ok=true)=>option(id,label,detail,()=>{apply();finishCrossing(s);},ok);
  const pass=()=>{};
  const water=kind==='ferry'||kind==='ford';
  if(water)options.push(open('ferry','Pay for a ferry · 3 crowns','The ferry can carry the full wagon and load.',()=>pay(s,3),s.crowns>=3));
  if(water&&has(s,'boat')){
    if(!s.cart)options.push(open('boat','Use folding boat','Cross with the portable load.',pass));
    else options.push(option('boat','Unload for the folding boat','Leaves the wagon behind. You must repack to portable capacity before crossing.',()=>{unload(s);s.prepared=true;}));
  }
  if(kind==='toll'){
    options.push(open('toll','Pay the toll · 2 crowns','Take the maintained road.',()=>pay(s,2),s.crowns>=2));
    options.push(open('tribute','Trade 1 Salt','The keeper accepts salt in place of coin.',()=>stock(s,'salt',-1),s.cargo.salt>0));
  }
  if(kind==='bridge')options.push(open('parts','Shore the bridge · 1 Part','Carpenter’s tools make the repair reliable.',()=>stock(s,'parts',-1),has(s,'tools')&&s.cargo.parts>0));
  if(kind==='bridge'||kind==='ford')options.push(open('rope','Rig a tow rope','Use your rope to guide the load across.',pass,has(s,'rope')));
  if(kind==='pass'&&(s.weather!=='Snow'||s.guide))options.push(open('pass','Take the high pass',s.guide?'The guide knows the route.':'The pass is clear.',pass));
  if(kind==='storm'&&has(s,'tarp'))options.push(open('shelter','Rig the tarp','Keep the load covered through the storm.',pass));
  if(s.prepared)options.push(open('waited','Cross after waiting','Use the route you prepared yesterday.',pass));
  options.push(option('bargain',kind==='toll'||kind==='herd'?'Bargain · Heart':'Risk the crossing · Grit',
    '12+ crosses. 8–11 crosses with a cost. A setback sends you back to camp.',()=>{
      const result=check(s,member,kind==='toll'||kind==='herd'?'Heart':'Grit',{adv:s.guide});
      if(result===1){
        if(s.cart&&kind==='bridge')s.damage=Math.min(3,s.damage+1);
        else harm(s,member,1,'the crossing');
      }
      if(result)finishCrossing(s);
      else{harm(s,member,1,'the crossing');s.prepared=true;s.phase='camp';}
    }));
  options.push(option('wait','Wait and prepare a safe crossing','Camp here. The prepared crossing is available tomorrow.',()=>{
    s.prepared=true;s.phase='camp';
  }));
  return options;
}
function incidentOptions(s,member){
  const continueTrail=()=>{s.event=null;moveAhead(s);};
  if(s.event.type==='favor')return [
    option('accept','Accept supplies','Gain 3 Food and 1 Part.',()=>{stock(s,'food',3);stock(s,'parts',1);continueTrail();}),
    option('decline','Offer directions and continue','Keep going.',continueTrail),
  ];
  if(s.event.type==='follow')return [
    option('follow',s.event.animal?'Follow the animal tracks':'Follow the message','Spend 1 progress. Find a pack animal or 4 Food.',()=>{
      s.today=Math.max(0,s.today-1);
      if(s.event.animal)s.packAnimals=1;
      else stock(s,'food',4);
      continueTrail();
    }),
    option('skip','Leave the trail sign','Keep going.',continueTrail),
  ];
  const [,type]=incidents[s.event.land][s.event.event];
  const [,action,trait]=trouble[type];
  const item={supply:'rope',camp:'tarp',path:'chart',water:'pot',wheel:'tools'}[type];
  const barter={deal:'tea',injury:'wax',people:'cups',animal:'bells',wheel:'nails',supply:'cloth'}[type];
  return [
    option('check',`${action} · ${trait}`,'12+ succeeds. 8–11 succeeds at the cost of 1 progress. A setback triggers the incident’s cost.',()=>resolveEvent(s,member,false)),
    ...(item?[option('tool',`Use ${gear[item][0]}`,'Resolve it without a check.',()=>resolveEvent(s,member,true),has(s,item))]:[]),
    ...(barter&&s.commerce?.cargo[barter]>0?[option('barter',`Use 1 ${freight[barter].name}`,'Spend freight to settle the incident without a check.',()=>{
      loseFreight(s,barter,1);resolveEvent(s,member,true);
    })]:[]),
    option('avoid','Avoid the incident','Give up 1 progress to keep your crew and cargo out of it.',()=>{s.today=Math.max(0,s.today-1);continueTrail();}),
  ];
}
function unload(s){
  s.cart=false;s.team=0;s.spare=0;s.damage=0;
  note(s,'Left the wagon and draft team. Repack for foot travel.');
}
function surviveCamp(s,member){
  const inTown=s.campTown!==null;
  const land=s.road===null?null:terrain[roads[s.road].land];
  const canForage=land?.[2]&&!inTown;
  const c=(id,label,detail,fn,ok=true)=>option(id,label,detail,()=>{s.chores--;fn();},s.chores>0&&ok);
  const forms=[...refillOptions(s)];
  if(canForage)forms.push(c('forage','Gather Food · Sense','Success gives 4 Food, success at a cost gives 3 and 1 Harm, setback still gives 1.',()=>{
    const result=check(s,member,'Sense',{adv:member.role==='Cook'});
    stock(s,'food',[1,3,4][result]);
    if(result===1)harm(s,member,1,'foraging');
  }));
  if(canForage)forms.push(c('hunt','Hunt for fresh game · Sense','Bring in 1–5 game. Cook or smoke it before it spoils.',()=>{
    const result=check(s,member,'Sense',{adv:member.role==='Cook'});s.fresh+=[1,3,5][result];
  }));
  if(s.fresh)forms.push(c('cook','Cook fresh game','Turn two fresh game into two Food.',()=>{
    const n=Math.min(2,s.fresh);s.fresh-=n;stock(s,'food',n);
  },has(s,'pot')));
  if(s.fresh)forms.push(c('smoke','Smoke game · 1 Fuel','Preserve up to five fresh game as Food. Trains the Cook if leading.',()=>{
    const amount=Math.min(5,s.fresh);s.fresh-=amount;stock(s,'fuel',-1);stock(s,'food',amount);
    advanceRole(s,member.id,'Cook');
  },has(s,'smokehouse')&&s.cargo.fuel>0));
  if(!suitableWater(s))forms.push(c('search-water','Search for water','Boil 2–5 Water from a trickle or seep. Requires Cookpot and Flint and free capacity.',
    ()=>stock(s,'water',Math.min(waterSpace(s),1+die(s,4))),has(s,'pot')&&waterSpace(s)>0));
  if(s.weather==='Snow'&&!inTown&&!s.warm&&!has(s,'blankets'))forms.push(c('fire','Make a fire · 1 Fuel','Prevents cold Harm tonight.',()=>{
    stock(s,'fuel',-1);s.warm=true;
  },s.cargo.fuel>0));
  if(s.cart&&s.damage){
    forms.push(c('repair','Repair wagon · 1 Part','Carpenter’s tools clear 2 damage. Trains the Wheelwright if leading.',()=>{
      stock(s,'parts',-1);s.damage=Math.max(0,s.damage-2);advanceRole(s,member.id,'Wheelwright');
    },s.cargo.parts>0&&has(s,'tools')));
    forms.push(option('wheel','Fit spare wheel','Clear 1 wagon damage without using a chore.',()=>{
      s.gear=s.gear.filter(id=>id!=='wheel');s.damage--;
    },has(s,'wheel')));
  }
  if(s.cart&&s.team<3)forms.push(c('tend','Tend team · 1 Food and 1 Water','Restore 1 Team. Trains the Drover if leading.',()=>{
    stock(s,'food',-1);stock(s,'water',-1);s.team++;advanceRole(s,member.id,'Drover');
  },s.cargo.food>0&&s.cargo.water>0));
  for(const patient of s.crew.filter(p=>p.harm))forms.push(c('treat:'+patient.id,`Treat ${patient.name} · 1 Remedy`,'Clear 2 Harm. Trains the Healer if leading.',()=>{
    stock(s,'remedies',-1);patient.harm=Math.max(0,patient.harm-2);advanceRole(s,member.id,'Healer');
  },s.cargo.remedies>0));
  if(s.cart&&s.spare&&s.team<3)forms.push(option('swap','Swap in the spare team','Restore up to 2 Team and stop paying extra feed.',()=>{
    s.team=Math.min(3,s.team+2);s.spare=0;
  }));
  forms.push(option('night','End camp and pay upkeep','Supplies, weather, and current hunger determine tonight’s effects.',()=>endNight(s,member)));
  return forms;
}

function remainingPlan(s) {
  const source=s.road===null?s.town:s.to;
  const chain=[];
  let town=source;
  const target=s.job.dest;
  if(s.road!==null)chain.push({road:roads[s.road],from:s.town,to:s.to,distance:roads[s.road].distance-s.distance});
  while(town!==target){
    const edge=nextToward(town,target);
    if(edge===null)break;
    const road=roads[edge];
    const to=otherEnd(road,town);
    chain.push({road,from:town,to,distance:road.distance});
    town=to;
  }
  return chain;
}
export function plan(s){
  const next=remainingPlan(s);
  return {next,days:next.reduce((n,item)=>n+Math.ceil(item.distance/2),0),
    dry:next.find(({road})=>terrain[road.land][1]==='Dry')?.road.land??null};
}
export function recommendations(road){
  const type=terrain[road.land][3];
  const equipment={bridge:'Carpenter’s tools, a repair part, or Rope',ferry:'3 crowns for a wagon ferry or a folding boat on foot',
    ford:'Rope or a folding boat',pass:'Guide or insulated rolls for the wait',storm:'Tarp',toll:'2 crowns or 1 Salt',herd:'Water and supplies to wait out the herd'};
  return equipment[type];
}
function cacheOptions(s){
  const cache=s.caches[s.town]??{};
  return Object.keys(goods).flatMap(id=>{
    const found=cache[id]??0;
    const qty=Math.min(s.cargo[id],goods[id].pack);
    const take=Math.min(found,goods[id].pack);
    return [
      ...(qty?[option('stash:'+id,`Cache ${qty} ${goods[id].name}`,'Collect this from the same town later.',()=>{stock(s,id,-qty);(s.caches[s.town]??={})[id]=found+qty;})]:[]),
      ...(take?[option('retrieve:'+id,`Retrieve ${take} ${goods[id].name}`,'Return supplies to your load.',()=>{stock(s,id,take);cache[id]=found-take;})]:[]),
    ];
  });
}
function repack(s){
  return [
    ...freightDiscards(s,text=>note(s,text)),
    ...Object.keys(goods).filter(id=>s.cargo[id]>0).map(id=>{
      const n=Math.min(goods[id].pack,s.cargo[id]);
      return option('discard:'+id,`Leave ${n} ${goods[id].name}`,'Frees cargo space.',()=>stock(s,id,-n));
    }),
    ...s.gear.map(id=>option('drop:'+id,`Leave ${gear[id][0]}`,'Frees cargo space.',()=>{s.gear=s.gear.filter(i=>i!==id);})),
    ...(s.job.remaining?[option('cargo','Leave 1 contract unit','Lowers your payment and score.',()=>takeLoss(s,'left behind'))]:[]),
    ...(s.fresh?[option('drop-game','Leave the fresh game','Frees cargo space.',()=>{s.fresh=0;})]:[]),
    ...(s.road===null?cacheOptions(s).filter(x=>x.id.startsWith('stash:')):[]),
  ];
}
const enoughForNight=s=>s.cargo.food>=costs(s).food&&s.cargo.water>=costs(s).water;
function safetyCheck(s){
  if(s.phase!=='camp'||!enoughForNight(s)||s.campTown!==null||s.weather==='Snow'&&!costs(s).shelter||
    s.weather==='Rain'&&!has(s,'tarp')||s.distance===roads[s.road].distance||s.hunger>0)return false;
  return s.cargo.food>costs(s).food&&s.cargo.water>costs(s).water;
}
function travelUntil(s,member){
  for(let i=0;i<7;i++){
    const team=s.team;
    beginDay(s,s.pace==='Stay'?'Steady':s.pace);
    if(s.team<team||s.phase!=='camp'||!safetyCheck(s))return;
    endNight(s,member);
    if(s.phase!=='trail'||s.hunger||s.cargo.food<=2||s.cargo.water<=3||
      s.day===s.job.due||s.damage>=3||s.team===0)return;
  }
  note(s,'Travel paused after seven quiet days.');
}
function retreat(s,member){
  s.today=0;s.campTown=s.town;s.phase='camp';s.pace='Stay';s.chores=2;
  note(s,'Turned back. Camp at the previous town and start the route over.');
  if(s.distance>roads[s.road].distance/2)harm(s,member,1,'the long retreat');
}
function salvageMarker(s){
  const goal=towns[s.job.dest].stage;
  const origin=towns[s.job.origin].stage;
  if(s.job.picked||s.job.type!=='salvage')return false;
  return s.town===s.job.origin||Math.abs(towns[s.town].stage-goal)<Math.abs(origin-goal);
}
export function getOptions(s,leadId) {
  if(s.phase==='end')return [];
  const member=able(s).find(p=>p.id===leadId)??able(s)[0];
  if(!member)return [];
  if(load(s)>capacity(s))return repack(s);
  if(s.phase==='story'){
    const cameFromTrail=s.stories.pending.resume==='story-travel';
    return storyActions(s,{
      canPay:(id,n)=>(id==='crowns'?s.crowns:s.cargo[id]??s.commerce.cargo[id]??0)>=n,
      pay:(id,n)=>{if(id==='crowns')pay(s,n);else if(id in s.cargo)stock(s,id,-n);else loseFreight(s,id,n);},
      gain:(id,n)=>{if(id==='crowns')s.crowns+=n;else stock(s,id,n);},
      check:trait=>check(s,member,trait),
      log:text=>note(s,text),
      delay:n=>{s.today=Math.max(0,s.today-n);},
      risk:kind=>{
        if(kind==='cargo')takeLoss(s,'wet shipment');
        if(kind==='wagon')s.cart?s.damage=Math.min(3,s.damage+1):harm(s,member,1,'moving the load');
        if(kind==='harm')harm(s,member,1,'the roadside incident');
        if(kind==='delay')s.today=Math.max(0,s.today-1);
      },
    }).map(({apply,...entry})=>({...entry,apply:()=>{
      apply();
      if(cameFromTrail)moveAhead(s);
      else {
        if(!reachContractTown(s))advanceDate(s);
      }
    }}));
  }
  if(s.phase==='delivery'){
    const market=freightActions(s,s.town,Math.floor(towns[s.town].stage/3),text=>note(s,text));
    return [option('deliver','Hand over the contract shipment','Record the final delivery for this contract.',()=>{
      s.phase='town';deliver(s);advanceDate(s);
    }),...market.filter(x=>x.id.startsWith('freight-sell:'))];
  }
  if(s.phase==='town'){
    return [...townOptions(s,member),...cacheOptions(s)];
  }
  if(s.phase==='incident')return incidentOptions(s,member);
  if(s.phase==='obstacle')return routeObstacleOptions(s,member);
  if(s.phase==='camp')return surviveCamp(s,member);
  const options=Object.entries(pace).map(([id,[distance,chores]])=>{
    const risk=travelRisk(s,id);
    const strain=normalRules(s)&&id==='Push'&&s.pushStreak&&s.cart?
      ` Strain on d6 1–4: lose ${s.pushStreak>=2?2:1} Team and 1 progress.`:'';
    return option('pace:'+id,id,
      `${distance} base progress · ${chores} chores · incident on d6 1${risk>1?'–'+risk:''}.${strain}`,()=>beginDay(s,id));
  });
  options.push(option('repeat',`Repeat ${s.pace}`,'Use the last pace for one day. Camp is still yours to resolve.',()=>beginDay(s,s.pace)));
  options.push(option('batch','Travel until something changes','Resolves up to seven ordinary days. Stops for incidents, crossings, shortages, or exposure.',()=>travelUntil(s,member),
    s.cargo.food>2&&s.cargo.water>3&&(!s.cart||s.damage<3&&s.team>0)));
  if(s.cart)options.push(option('unload','Abandon the wagon','Continue with a portable load. Repacking may be required.',()=>unload(s)));
  if(s.distance>0)options.push(option('retreat','Return to the previous town','Lose route progress. A long retreat can cause 1 Harm.',()=>retreat(s,member)));
  if(salvageMarker(s))options.push(option('salvage','Search at the missing caravan’s marker','Take a camp day to recover the freight.',()=>{
    s.job.picked=true;s.job.remaining=s.job.count;
    s.weather=weatherFor(s);s.pace='Stay';s.warm=false;s.spring=false;s.campTown=null;
    s.chores=2;s.phase='camp';note(s,'Recovered the missing caravan’s marked freight.');
  }));
  return options;
}
export function step(s,id,lead){
  const next=structuredClone(s);
  const action=getOptions(next,lead).find(x=>x.id===id&&x.enabled);
  if(!action)throw Error('That action is unavailable.');
  action.apply();
  if(next.phase!=='end'&&!able(next).length)stop(next,'The crew can no longer travel.');
  return next;
}
export function rule(s,{question,odds,trait,lead}){
  if(s.phase==='end')throw Error('The expedition is over.');
  const query=question.trim().slice(0,160);
  if(!query)throw Error('Enter a question or task.');
  const next=structuredClone(s);
  let answer;
  if(odds){
    const threshold={Unlikely:16,Even:11,Likely:6}[odds];
    if(!threshold)throw Error('Choose oracle odds.');
    next.notes.oracle??={};
    const key='q:'+query.toLowerCase().replace(/[?.!]$/,'');
    if(!Object.hasOwn(next.notes.oracle,key)){
      const oracle={rng:next.notes.oracleRng??hash(next.seed+'-oracle')};
      const roll=die(oracle,20);
      next.notes.oracleRng=oracle.rng;
      next.notes.oracle[key]={roll,yes:roll>=threshold};
    }
    const {roll,yes}=next.notes.oracle[key];
    answer=`${yes?'Yes':'No'} · d20 ${roll}`;
  }else{
    const member=able(next).find(p=>p.id===lead)??able(next)[0];
    if(!member||!Object.hasOwn(member.stats,trait))throw Error('Choose a party skill.');
    answer=['Setback','Success at a cost','Success'][check(next,member,trait)];
  }
  note(next,`${query} → ${answer}`);
  return {next,answer};
}
