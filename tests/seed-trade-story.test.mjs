import test from 'node:test';
import assert from 'node:assert/strict';
import {newCommerce,freightLoad,freightActions,quoteFreight,marketDevelopment,marketNews,gainFreight} from '../apps/the-last-seed-wagon/trail-trade.mjs';
import {newGame,act,choices,deadline} from '../apps/the-last-seed-wagon/engine.mjs';
import {newFrontier,getOptions,step,deliveryMinimum} from '../apps/the-last-seed-wagon/frontier-engine.mjs';

test('freight ties up slots, can turn a margin and develops its destination market',()=>{
  const s={commerce:newCommerce(),crowns:30,day:1};
  const trade=(id,post,district)=>{
    const action=freightActions(s,post,district,()=>{}).find(a=>a.id===id&&a.enabled);
    assert.ok(action,id);action.apply();
  };
  const origin=quoteFreight(s,'nails',0,0);
  trade('freight-buy:nails',0,0);
  assert.equal(freightLoad(s),1);
  assert.ok(quoteFreight(s,'nails',0,0).buy>origin.buy);
  const destination=quoteFreight(s,'nails',1,1);
  trade('freight-sell:nails',1,1);
  assert.equal(freightLoad(s),0);
  assert.ok(s.commerce.margin>0);
  assert.ok(quoteFreight(s,'nails',1,1).sell<destination.sell);
  gainFreight(s,'nails',8);
  trade('freight-sell:nails',1,1);
  trade('freight-sell:nails',1,1);
  assert.equal(marketDevelopment(s,1),12);
  s.day=9;
  assert.equal(quoteFreight(s,'nails',1,1).stock,8);
});

test('a classic choice survives reload, resolves later, and changes local demand',()=>{
  const crew=[{name:'Ada',profession:'Teamster',stats:{Grit:1,Sense:3,Heart:0}}];
  let s=newGame({crew});
  assert.equal(deadline(s),25);
  s=act(s,'samples');
  assert.equal(s.commerce.cargo.tea,2);
  s=act(s,'embark');
  s=act(s,'weather',{rng:()=>0.99});
  Object.assign(s,{post:false,progress:4,branch:1});
  s=act(s,'Steady');
  assert.equal(s.phase,'story');
  s=act(JSON.parse(JSON.stringify(s)),'story:1');
  assert.equal(s.commerce.cargo.tea,1);
  Object.assign(s,{phase:'crossed',passed:true});
  s=act(s,'cross');
  assert.equal(s.phase,'story');
  s=act(s,'story-follow');
  assert.equal(s.phase,'arrival');
  assert.match(marketNews(s,1),/tea/);
  assert.ok(choices(s).some(a=>a.id==='freight-sell:tea'&&a.ok));
  const old=newGame({crew,tradeStories:false});
  assert.equal(deadline(old),28);
});

test('frontier can sell freight at arrival before the harder seed win is scored',()=>{
  const s=newFrontier('Crossing','seed','freight-final');
  assert.equal(deliveryMinimum(s),5);
  assert.equal(s.job.due,96);
  Object.assign(s,{phase:'delivery',town:s.job.dest});
  gainFreight(s,'cups',3);
  assert.ok(getOptions(s).some(a=>a.id==='freight-sell:cups'));
  const sold=step(s,'freight-sell:cups');
  const result=step(sold,'deliver');
  assert.equal(result.phase,'end');
  assert.equal(result.records[0].won,true);
  assert.ok(result.records[0].freight>0);
  assert.equal(deliveryMinimum(newFrontier('Crossing','seed','old',{tradeStories:false})),2);
});
