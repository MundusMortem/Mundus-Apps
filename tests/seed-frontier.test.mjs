import test from 'node:test';
import assert from 'node:assert/strict';
import {adjacent,roads,towns,terrain,contracts,incidents,variations} from '../apps/the-last-seed-wagon/frontier-world.mjs';
import {newFrontier,getOptions,step,plan,load,capacity,quote,rule,nextWeather} from '../apps/the-last-seed-wagon/frontier-engine.mjs';

const available=(s,id)=>getOptions(s).some(a=>a.id===id&&a.enabled);
test('frontier content is connected and all six contracts have a destination',()=>{
  assert.equal(towns.length,20);
  assert.equal(Object.keys(terrain).length,12);
  assert.equal(Object.values(incidents).reduce((n,table)=>n+table.length,0)*variations.length,180);
  for(const type of Object.keys(contracts)){
    const s=newFrontier('Crossing',type,'test');
    assert.ok(plan(s).next.length>0);
    assert.ok(adjacent(s.town).length>1);
  }
  const s=newFrontier('Crossing','seed','test');
  assert.ok(plan(s).days>=60&&plan(s).days<=90);
});
test('route rolls, incidents and oracle results resume deterministically from a save',()=>{
  const play=s=>step(step(s,'road:0'),'pace:Steady');
  const approaching=step(newFrontier('Challenge','seed','repeatable'),'road:0');
  const forecast=nextWeather(approaching);
  assert.equal(step(approaching,'pace:Steady').weather,forecast);
  const x=play(newFrontier('Challenge','seed','repeatable'));
  const y=play(newFrontier('Challenge','seed','repeatable'));
  assert.deepEqual(x,y);
  const first=rule(x,{question:'Someone ahead?',odds:'Likely'});
  const repeated=rule(JSON.parse(JSON.stringify(first.next)),{question:'Someone ahead?',odds:'Unlikely'});
  assert.equal(first.answer,repeated.answer);
});
test('carry water in a barrel, buy local freight and earn a margin elsewhere',()=>{
  let s=newFrontier('Career','seed','freight',{roster:[4]});
  s=step(s,'gear:barrel');
  s=step(s,'buy:grain');
  s=step(s,'water:max');
  assert.equal(load(s),capacity(s));
  const home=quote(s,'grain').buy;
  // Inspect the downstream price and exercise a sale in that market.
  s.town=1;
  assert.ok(quote(s,'grain').sell>home);
  s=step(s,'sell:grain',4);
  assert.ok(s.margin>0);
  assert.equal(s.crew[0].roleLevel,1);
});
test('cold, shortages, and two repeated chores affect a camp as advertised',()=>{
  let s=step(newFrontier('Crossing','seed','survive'),'road:2');
  Object.assign(s,{phase:'camp',campTown:null,weather:'Snow',chores:2});
  s.cargo.food=0;
  s.cargo.water=0;
  s=step(s,'forage');
  s=step(s,'forage');
  assert.equal(s.chores,0);
  assert.ok(s.cargo.food>=2);
  s=step(s,'water:small');
  assert.equal(s.cargo.water,6);
  const harm=s.crew[0].harm;
  s=step(s,'night');
  assert.equal(s.crew[0].harm,harm+1);
  assert.equal(s.hunger,0);
});
test('careers can finish a local job, accept another, and overwinter into Thaw',()=>{
  let s=newFrontier('Career','salvage','career');
  assert.ok(plan(s).days<s.job.due);
  s=step(s,'road:'+plan(s).next[0].road.id);
  s=step(s,'salvage');
  assert.equal(s.job.remaining,s.job.total);
  const dest=s.job.dest;
  Object.assign(s,{phase:'camp',campTown:dest,weather:'Clear',chores:0});
  s=step(s,'night');
  assert.equal(s.phase,'delivery');
  s=step(s,'deliver');
  assert.equal(s.phase,'town');
  assert.equal(s.records.length,1);
  assert.equal(s.job.finished,true);
  assert.ok(s.notes['trust:'+dest]);
  s.crew[0].harm=4;
  s=step(s,'hire:4');
  assert.equal(s.crew[0].role,'Broker');
  s=step(s,'contract:families');
  assert.equal(s.job.type,'families');
  s.day=74;
  assert.ok(available(s,'winter'));
  s=step(s,'winter');
  assert.equal(s.day,97);
  assert.equal(s.hunger,0);
});
test('a stocked long crossing reaches Highbank using normal travel actions',()=>{
  let s=newFrontier('Crossing','seed','long-test');
  for(let n=0;n<1200&&s.phase!=='end';n++){
    const legal=getOptions(s).filter(a=>a.enabled);
    assert.ok(legal.length);
    const ids=new Set(legal.map(a=>a.id));
    const choose=(...args)=>args.find(id=>ids.has(id));
    let id;
    if(load(s)>capacity(s))id=choose('discard:water','discard:timber','discard:food')??legal[0].id;
    else if(s.phase==='town'){
      if(s.day===1&&!s.commerce.cargo.cloth&&ids.has('freight-buy:cloth'))id='freight-buy:cloth';
      else if(s.day===1&&!s.commerce.cargo.toys&&ids.has('freight-buy:toys'))id='freight-buy:toys';
      else if(s.cargo.water<14&&ids.has('water:small'))id='water:small';
      else if(s.cargo.food<8&&ids.has('buy:food'))id='buy:food';
      else if(s.day>40&&!s.gear.includes('blankets')&&ids.has('gear:blankets'))id='gear:blankets';
      else if(s.crew.some(p=>p.harm>=2)&&ids.has('inn'))id='inn';
      else if(s.damage>0&&ids.has('repair-town'))id='repair-town';
      else if(s.team<3&&ids.has('buy-team'))id='buy-team';
      else id='road:'+plan(s).next[0].road.id;
    }else if(s.phase==='trail')id='pace:Steady';
    else if(s.phase==='story')id=[0,5].includes(s.stories.pending.index)?choose('story-follow','story:0','story:2'):choose('story-follow','story:2');
    else if(s.phase==='delivery')id='deliver';
    else if(s.phase==='incident')id=choose('tool','accept','follow','avoid');
    else if(s.phase==='obstacle')id=choose('pass','shelter','parts','ferry','tribute','toll','waited','wait');
    else if(s.phase==='camp'){
      if(s.cargo.water<5)id=choose('water:small','water:max','search-water');
      id??=choose('fire','repair','wheel','tend');
      if(!id&&s.cargo.food<10)id=choose('forage');
      id??='night';
    }
    assert.ok(ids.has(id),`${s.phase}, Day ${s.day}: ${id}`);
    s=step(s,id);
    if(n%9===0)s=JSON.parse(JSON.stringify(s));
  }
  assert.equal(s.phase,'end');
  assert.equal(s.records.length,1,s.endReason);
  assert.ok(s.day>=60&&s.day<=90);
  assert.equal(s.records[0].recovered,contracts.seed[2]);
});

test('Normal warns about repeated pushing and only new crossings use the extended limit',()=>{
  let s=step(newFrontier('Crossing','seed','strain'),'road:0');
  assert.equal(s.limit,120);
  assert.equal(newFrontier('Crossing','medicine','strain').job.due,108);
  s.pushStreak=2;
  assert.match(getOptions(s).find(x=>x.id==='pace:Push').detail,/lose 2 Team/);
  s=step(s,'pace:Steady');
  assert.equal(s.pushStreak,0);
  assert.equal(newFrontier('Challenge','seed').limit,75);
  assert.equal(newFrontier('Career','seed').limit,null);
  const old=step(newFrontier('Crossing','seed','old'),'road:0');
  delete old.normalRules;
  old.limit=90;
  old.pushStreak=2;
  assert.doesNotMatch(getOptions(old).find(x=>x.id==='pace:Push').detail,/Strain/);
  assert.equal(step(old,'pace:Push').limit,90);
});
test('Normal gives passengers a grace night and distinguishes a partial delivery from a win',()=>{
  let s=step(newFrontier('Crossing','families','grace'),'road:0');
  const camp={phase:'camp',campTown:null,weather:'Clear',chores:0};
  Object.assign(s,camp);
  s.cargo.water=0;
  s=step(s,'night');
  assert.equal(s.job.remaining,s.job.total);
  Object.assign(s,camp);
  s=step(s,'night');
  assert.equal(s.job.remaining,s.job.total-1);
  const final=steps=>({...s,...camp,cargo:{...s.cargo,water:10},campTown:s.job.dest,job:{...s.job,remaining:steps}});
  const partial=step(step(final(1),'night'),'deliver');
  assert.equal(partial.records[0].won,false);
  assert.match(partial.endReason,/Partial delivery/);
  assert.equal(step(step(final(2),'night'),'deliver').records[0].won,true);
});
