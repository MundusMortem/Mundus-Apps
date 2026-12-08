import test from 'node:test';
import assert from 'node:assert/strict';
import { act, choices, newGame, score, capacity, load, decide } from '../apps/the-last-seed-wagon/engine.mjs';

const player = {name:'Ada',profession:'Teamster',stats:{Grit:1,Sense:3,Heart:0}};
const start = (contract='Standard outfit') => newGame({crew:[player],contract}, ()=>0.5);
const clear = ()=>0.98;
const doIt = (s,id,rng=clear)=>act(s,id,{rng});
function camp(state, food) {
  const chore = food?'food':'water';
  if(choices(state).some(c=>c.id===chore&&c.ok))state=doIt(state,chore);
  state=doIt(state,'upkeep');
  while(state.phase==='upkeep' && state.campQueue.length)state=doIt(state,'suffer');
  state=doIt(state,'night');
  return doIt(state,'done');
}
test('finish a complete expedition across all three regions',()=>{
  let s=doIt(start(),'starter');
  assert.equal(load(s),17);
  s=doIt(s,'embark');
  while(s.phase!=='end'){
    s=doIt(s,'weather');
    s=doIt(s,s.post?'Steady:1':'Steady');
    s=doIt(s,'move');
    if(s.phase==='gate'){
      const action=['clear','food','offer-food'][s.region];
      s=doIt(s,action);
      s=doIt(s,'cross');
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
