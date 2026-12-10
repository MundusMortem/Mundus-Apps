import {newFrontier,getOptions,plan,load,capacity,upkeep,nextWeather,able} from '../apps/the-last-seed-wagon/frontier-engine.mjs';
import {towns,roads,terrain,otherEnd,contracts} from '../apps/the-last-seed-wagon/frontier-world.mjs';
// Usage: node tools/frontier-balance.mjs [runs per policy] [seed prefix] [optional policy]
// Each policy plays all six contracts in equal rotation. The policy RNG is
// separate from the expedition seed, so travel rolls use the shipping engine.
const count = Number(process.argv[2] ?? 1200);
const seedGroup = process.argv[3] ?? 'holdout';
const only = process.argv[4];
if(!Number.isInteger(count)||count<6||count%6!==0)throw Error('Use a positive run count divisible by six.');
const select=(items,roll)=>items[Math.floor(roll()*items.length)];
// The random policy picks forward roads, random leads and mixed pace, incident and crossing options.
// It handles basic resupply and excludes intentional quitting or discarding contract cargo.
// The poor policy pushes seven days in nine, stocks little and risks checks over equipment.
function random(seed){
 let x=seed;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/2**32;};
}
const choice=(ids,...keys)=>keys.find(x=>ids.includes(x));
function policy(s,ids,style,r){
 const pick=(options)=>select(options.filter(id=>ids.includes(id)),r);
 const good=style==='good', poor=style==='poor';
 const supply=!!s.job.remaining&&['families','evacuation','herd'].includes(s.job.type);
 if(load(s)>capacity(s))return choice(ids,'discard:water','discard:timber','discard:fuel','discard:food')??ids[0];
 if(s.phase==='town'){
   const food=good?(supply?22:15):poor?3:(supply?16:11);
   const water=good?(supply?26:19):poor?2:(supply?20:16);
   if(s.cargo.water<water&&ids.includes('water:small'))return 'water:small';
   if(s.cargo.food<food&&ids.includes('buy:food'))return 'buy:food';
   if(!poor&&s.day>(good?36:45)&&!s.gear.includes('blankets')&&ids.includes('gear:blankets'))return 'gear:blankets';
   if(!poor&&s.crew.some(p=>p.harm>=(good?2:3))&&ids.includes('inn'))return 'inn';
   if(!poor&&s.damage>=(good?1:2)&&ids.includes('repair-town'))return 'repair-town';
   if((!s.team||good&&s.team<3)&&ids.includes('buy-team'))return 'buy-team';
   if(good&&s.cargo.parts===0&&ids.includes('buy:parts'))return 'buy:parts';
   const options=ids.filter(id=>id.startsWith('road:')).filter(id=>{
     const d=otherEnd(roads[Number(id.slice(5))],s.town);
     return d===s.job.dest||Math.abs(towns[d].stage-towns[s.job.dest].stage)<Math.abs(towns[s.town].stage-towns[s.job.dest].stage);
   });
   if(options.includes('road:'+plan(s).next[0]?.road.id)&&good)return 'road:'+plan(s).next[0].road.id;
   return select(options.length?options:ids.filter(id=>id.startsWith('road:')),r);
 }
 if(s.phase==='trail'){
   if(ids.includes('salvage')&&!s.job.picked)return 'salvage';
   if(s.cart&&(s.damage>=3||!s.team))return 'pace:Stay';
   if(good){
     const road=roads[s.road];
     const noGame=!terrain[road.land][2];
     const push=!supply&&s.cargo.water>=10 && (s.cargo.food>=11||noGame&&s.cargo.food>=7) && !['Snow','Heat'].includes(nextWeather(s));
     return push?'pace:Push':'pace:Steady';
   }
   if(poor)return pick(['pace:Push','pace:Push','pace:Push','pace:Push','pace:Push','pace:Push','pace:Push','pace:Steady','pace:Careful']);
   return pick(['pace:Steady','pace:Steady','pace:Push','pace:Careful']);
 }
 if(s.phase==='incident'){
   if(good)return choice(ids,'tool','accept','follow','avoid');
   if(poor)return choice(ids,'check','accept','follow','avoid');
   return pick(['tool','check','avoid','accept','decline','follow','skip']);
 }
 if(s.phase==='obstacle'){
   if(good)return choice(ids,'pass','shelter','parts','rope','ferry','tribute','toll','waited','wait');
   if(poor)return choice(ids,'bargain','waited','wait');
   return pick(['pass','shelter','parts','rope','ferry','tribute','toll','waited','bargain','wait']);
 }
 if(s.phase==='camp'){
   const u=upkeep(s);
   const waterWant=good?(supply?22:16):poor?u.water:(supply?15:11);
   if(s.cargo.water<waterWant && (!poor||s.cargo.water===0||r()<0.65)){
     const water=choice(ids,'water:small','water:max','search-water');
     if(water)return water;
   }
   if(!poor||s.damage===3||s.team===0){
     const fix=choice(ids,'fire','repair','wheel','tend');
     if(fix)return fix;
   }
   if(good){
     const recover=ids.find(i=>i.startsWith('treat:')&&s.crew.some(p=>'treat:'+p.id===i&&p.harm>=2));
     if(recover)return recover;
   }
   if(s.cargo.food<(good?(supply?21:14):poor?1:(supply?13:9))&&ids.includes('forage'))return 'forage';
   return 'night';
 }
 return ids[0];
}
const stats={};
for(const style of ['good','random','poor']){
 if(only&&only!==style)continue;
 stats[style]={win:0,late:0,drained:0,down:0,timeout:0,days:0,by:{}};
 for(let i=0;i<count;i++){
   const contract=Object.keys(contracts)[i%6];
   const s=newFrontier('Crossing',contract,seedGroup+'-'+i,{tradeStories:false});
   const r=random(i+765345);
   for(let j=0;j<1300&&s.phase!=='end';j++){
     const crew=able(s);
     const lead=style==='good'?[...crew].sort((a,b)=>(b.stats.Sense-b.harm/3)-(a.stats.Sense-a.harm/3))[0]?.id:
       style==='poor'?crew[0]?.id:select(crew,r)?.id;
     const options=getOptions(s,lead).filter(a=>a.enabled);
     const next=policy(s,options.map(a=>a.id),style,r);
     const action=options.find(a=>a.id===next);
     if(!action)throw Error(JSON.stringify({style,next,phase:s.phase,day:s.day,legal:options.map(x=>x.id)}));
     // The simulator owns this state exclusively. Run the same option callback
     // in place to avoid serializing the journal on every simulated choice.
     action.apply();
     if(s.phase!=='end'&&!able(s).length){s.phase='end';s.endReason='The crew can no longer travel.';}
     if(s.log.length>4)s.log.splice(0,s.log.length-4);
   }
   const record=s.records.at(-1);
   const key=record?record.won?'win':record.onTime?'drained':'late':s.endReason.includes('crew')?'down':'timeout';
   stats[style][key]++;
   stats[style].days+=s.day;
   const row=stats[style].by[contract]??={win:0,total:0};
   row.total++;
   if(key==='win')row.win++;
 }
}
for(const [style,s] of Object.entries(stats)) console.log(style,JSON.stringify({...s,days:s.days/count,pWin:s.win/count}));
