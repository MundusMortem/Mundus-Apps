import test from 'node:test';
import assert from 'node:assert/strict';
import { act, choices, newGame, score, capacity, load, decide, upgradeSave, waterRoom } from '../apps/the-last-seed-wagon/engine.mjs';

const player = {name:'Ada',profession:'Teamster',stats:{Grit:1,Sense:3,Heart:0}};
const start = (contract='Standard outfit') => newGame({crew:[player],contract}, ()=>0.5);
const clear = ()=>0.98;
const doIt = (s,id,rng=clear)=>act(s,id,{rng});
function camp(state, food) {
  if(state.water<4 && choices(state).some(c=>c.id==='refill-small'&&c.ok))state=doIt(state,'refill-small');
  const chore = food?'food':'water';
  if(choices(state).some(c=>c.id===chore&&c.ok))state=doIt(state,chore);
  state=doIt(state,'upkeep');
  while(state.phase==='upkeep' && state.campQueue.length)state=doIt(state,'suffer');
  if(state.phase!=='upkeep')return state;
  state=doIt(state,'night');
  return state.phase==='end'?state:doIt(state,'done');
}
test('finish a complete expedition across all three regions',()=>{
  let s=doIt(start(),'starter');
  assert.equal(load(s),17);
  s=doIt(s,'embark');
  while(s.phase!=='end'){
    s=doIt(s,'weather');
    s=doIt(s,s.post?'Steady:1':'Steady');
    if(s.phase==='story')s=doIt(s,'story:2');
    s=doIt(s,'move');
    if(s.phase==='gate'){
      const action=['clear','food','offer-food'][s.region];
      s=doIt(s,action);
      s=doIt(s,'cross');
      if(s.phase==='story')s=doIt(s,'story-follow');
    }
    if(s.phase==='arrival'){
      if(s.chores && s.region!==3 && s.crowns===0 && !s.jobs[s.region]){
        s=doIt(s,'camp');s=doIt(s,'job');
      }else s=doIt(s,'camp');
    }
    s=camp(s,s.food<5&&!s.post);
    s=JSON.parse(JSON.stringify(s));
  }
  assert.equal(s.day,24);
  assert.equal(s.won,true);
  assert.deepEqual(s.seed,['sound','sound']);
  assert.equal(score(s).find(x=>x[0]==='Time saved')[1],4);
});
test('holds exact settings, pending choices, and oracle results through serialization',()=>{
  let s=doIt(doIt(start(),'starter'),'embark');
  s=doIt(s,'weather',()=>0);
  s=doIt(s,'Steady:0',()=>0);
  assert.equal(s.phase,'incident');
  assert.equal(s.incident,0);
  const result=decide(s,{question:'Is there clean rainwater?',odds:'even'},()=>0.7);
  s=JSON.parse(JSON.stringify(result.next));
  assert.match(result.answer,/Yes/);
  assert.equal(decide(s,{question:'Is there clean rainwater?',odds:'even'},()=>0).answer,result.answer);
  const skill=decide(s,{question:'Hold the wagon',trait:'Grit',who:0,edge:'none',help:null,cost:'water',setback:'harm'},()=>0);
  assert.match(skill.answer,/Setback/);
  assert.equal(skill.next.crew[0].harm,1);
  assert.equal(skill.next.phase,'incident');
});
test('constraints cover broken wagons, the mule contract, and the deadline',()=>{
  const p=start('Pack Road');
  assert.equal(capacity(p),8);
  assert.equal(p.wagon,null);
  assert.equal(start('Broken Outfit').wagon,2);
  let s=doIt(doIt(start(),'starter'),'embark');
  s.day=28;
  s=doIt(s,'weather');
  s=camp(doIt(s,'Stay'));
  assert.equal(s.won,false);
  assert.equal(s.phase,'end');
  assert.deepEqual(score(s),[]);
});
test('Teamster cancellation and solo safety are explicit, resumable decisions',()=>{
  let s=doIt(doIt(start(),'embark'),'weather');
  s=doIt(s,'Steady:0',()=>0);
  s.incident=5;
  s=doIt(s,'team',()=>0);
  assert.equal(s.interrupt.kind,'team');
  assert.equal(doIt(s,'trick').team,3);
  s=doIt(s,'take');
  assert.equal(s.team,2);
  assert.equal(s.phase,'advance');
  s.crew[0].harm=3;
  s=decide(s,{question:'Hold the wagon',trait:'Grit',who:0,help:null,cost:'water',setback:'harm'},()=>0).next;
  assert.equal(s.interrupt.kind,'solo');
  assert.equal(doIt(s,'save:food').crew[0].harm,3);
  assert.equal(doIt(s,'give-up').phase,'end');
});

function quietCamp(s, region=0, branch=1) {
  return {...s, phase:'camp', post:false, region, branch, pace:'Steady', weather:'Clear', chores:2};
}
test('moving crews can forage twice and refill freely without losing chores',()=>{
  let s=quietCamp(doIt(start(),'starter'));
  s.water=0;
  s=doIt(s,'refill-small');
  assert.deepEqual([s.water,s.chores,s.crowns],[4,2,0]);
  const food=s.food;
  s=doIt(s,'food',()=>0);
  assert.equal(s.food,food+1);
  s=doIt(s,'food');
  assert.deepEqual([s.food,s.chores],[food+5,0]);
  const room=waterRoom(s);
  s=doIt(s,'refill');
  assert.equal(s.water,4+room);
  assert.equal(load(s),capacity(s));
});
test('hunger delays harm and recovers after eating, while water shortages hit immediately',()=>{
  let s=quietCamp(newGame({crew:[player,{...player,name:'Kit'}]}));
  s.food=0;
  for(let day=1;day<=7;day++){
    s=quietCamp({...s,day,water:4});
    s=doIt(s,'upkeep');
    assert.equal(s.hunger,day);
    assert.deepEqual(s.campQueue,day>=6?['Prolonged hunger']:[]);
    if(day>=6){
      s=act(s,'suffer',{who:day%2});
      assert.equal(s.crew[day%2].exhaustion,false);
    }
    s=doIt(s,'night');
    assert.equal(s.phase,day<3?'recovery':'nightEnd');
  }
  assert.deepEqual(s.crew.map(p=>p.harm),[1,1]);
  s=doIt(quietCamp({...s,food:1,water:4}),'upkeep');
  assert.equal(s.hunger,0);
  s=doIt(s,'night');
  assert.equal(s.phase,'recovery');
  s=doIt(quietCamp({...s,food:1,water:0}),'upkeep');
  assert.deepEqual(s.campQueue,['Water shortage']);
  assert.equal(doIt(s,'suffer').crew[0].exhaustion,true);
});
test('water access depends on source and a cookpot, and dry searches can repeat',()=>{
  let s=quietCamp(start(),1,0);
  assert.ok(!choices(s).some(a=>a.id==='refill'));
  s.items=[{id:'cookpot',charges:0}];
  assert.equal(doIt(s,'refill').water,waterRoom(s)+s.water);
  s=quietCamp(s,0,0);
  assert.ok(!choices(s).some(a=>a.id==='refill'));
  s=doIt(s,'water',()=>0);
  s=doIt(s,'water',()=>0.99);
  assert.deepEqual([s.water,s.chores],[11,0]);
  s=quietCamp(start(),1,1);
  s=doIt(s,'refill');
  assert.equal(s.water,7);
  assert.ok(!choices(s).some(a=>a.id==='refill'));
});
test('post food prices vary, remain stable while shopping, and leave refills free',()=>{
  let s=start();
  for(const [region,price] of [[0,1],[1,2],[2,3]]){
    const post={...s,region,phase:region?'arrival':'outfit'};
    const label=choices(post).find(item=>item.id==='buy:food').label;
    assert.match(label,new RegExp(`· ${price} crown`));
    const bought=doIt(post,'buy:food');
    assert.deepEqual([bought.crowns,bought.food],[s.crowns-price,s.food+2]);
    assert.equal(doIt(bought,'refill').crowns,bought.crowns);
  }
});
test('older saves preserve progress and injuries, expand active camp time, and ease pending hunger',()=>{
  const previous=quietCamp(doIt(start(),'starter'));
  delete previous.survivalRules;
  delete previous.hunger;
  Object.assign(previous,{day:7,progress:9,chores:0});
  previous.crew[0].harm=1;
  const upgraded=upgradeSave(JSON.parse(JSON.stringify(previous)));
  assert.deepEqual([upgraded.day,upgraded.progress,upgraded.chores,upgraded.crew[0].harm],[7,9,1,1]);
  assert.equal(upgradeSave(upgraded).chores,1);
  const queued=upgradeSave({...previous,phase:'upkeep',campQueue:['Food shortage','Water shortage'],campHealthy:false});
  assert.equal(queued.hunger,1);
  assert.deepEqual(queued.campQueue,['Water shortage']);
});
