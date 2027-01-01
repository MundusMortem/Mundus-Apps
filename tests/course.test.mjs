import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {initial,slot,today,levels,course,layout} from '../apps/reading/course.mjs';
import {lesson} from '../apps/reading/lessons.mjs';
const db=JSON.parse(gunzipSync(readFileSync(new URL('../apps/reading/reading.bin',import.meta.url))));
const create=(level,extra={})=>{
  const cfg={level,...extra},s=initial(cfg),c=course(cfg,db,s);
  c.beginDay('2027-1-1');return {s,c,cfg};
};
const advance=(c,n)=>{for(let i=0;i<n;i++)c.step(1)};
test('Local dates and independent level and custom addresses',()=>{
 assert.equal(today(new Date(2027,0,1,0,1)),'2027-1-1');
 assert.equal(new Set(levels.map(level=>slot({level}))).size,17);
 assert.notEqual(slot({lo:1,hi:25}),slot({level:25}));
});
test('Beginner lessons have real flip pairs and stories stay together through shuffle and review',()=>{
 for(let i=0;i<18;i++){
   const {drill,lines}=lesson(i);
   for(const c of [...drill,...lines]){
     assert(c.example,c.word);
     assert(c.example.toLowerCase().includes(c.word.toLowerCase()),c.word);
   }
   for(const c of lines)assert.match(c.example,/[.!?]$/);
 }
 for(const level of [25,50,100]){
  const {s,c}=create(level);
  assert.equal(c.current().kind,'drill');
  const {lines,drill}=lesson(layout({level}).track[0]);
  advance(c,drill.length);
  for(const line of lines){
    assert.deepEqual(c.current(),line);
    c.shuffle();c.step(1,true);
  }
  assert(s.due.length>=lines.length);
 }
});
test('Daily review survives a reload, runs once, and resumes the interrupted story and flip',()=>{
 const {s,c,cfg}=create(25);
 advance(c,lesson(0).drill.length+1);
 const interrupted=c.current(),clock=s.clock;
 s.face={mode:0,side:0};
 assert.equal(c.beginDay('2027-1-1'),false);
 assert(c.beginDay('2027-1-2'));
 const size=s.warm.length;
 assert(size>=10&&size<=20);
 advance(c,3);
 const restored=JSON.parse(JSON.stringify(s)),after=course(cfg,db,restored);
 assert(!after.beginDay('2027-1-2'));
 assert.equal(restored.warm.length,size-3);
 advance(after,size-3);
 assert.equal(restored.clock,clock);
 assert.deepEqual(after.current(),interrupted);
 assert.deepEqual(restored.face,{mode:0,side:0});
 assert(!after.beginDay('2027-1-2'));
 after.step(1);
 assert.equal(after.current().line,2);
});
test('Introductory repetitions, swipe-up reviews and manual groups',()=>{
 const {s,c}=create(200);
 const first=c.current();assert.equal(first.id,100);
 assert.deepEqual(s.due.map(d=>d.at),[4,9,21,51,101]);
 c.step(1,true);
 assert.deepEqual(s.due.filter(x=>x.manual).map(d=>d.at),[6,16,41]);
 assert.equal(s.later.length,1);
 c.nextSession();assert.equal(s.later.length,0);
 const m=create(50,{grow:true});advance(m.c,250);assert.equal(m.s.known,5);
 m.c.add();advance(m.c,200);assert.equal(m.s.known,10);
});
test('All ceilings progress indefinitely without leaking a focus word above the selected level',()=>{
 for(const level of levels){
  const {s,c}=create(level);
  const n=15*(level-layout({level}).baseline)+600;
  for(let i=0;i<n;i++){
    const card=c.current();
    if(card.id!==undefined){
      assert(card.id>=0&&card.id<level);
      assert(c.view(card,1).toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g).includes(c.view(card,0).toLowerCase()));
    }else assert(level<=100);
    c.step(1);
  }
  assert.equal(s.known,level);
  assert.equal(s.pos,n);
  assert(s.history.length<=120);
  assert(s.due.length<40);
 }
});
test('One-word range stays readable, can go back and uses every assigned example',()=>{
 const {c}=create(0,{lo:20,hi:20});
 const a=new Set();
 for(let i=0;i<12;i++){assert.equal(c.view(c.current(),0),'I');a.add(c.view(c.current(),1));c.step(1)}
 assert.equal(a.size,12);
 const card=c.current();
 c.step(1);c.step(-1);assert.deepEqual(c.current(),card);
});
test('Ink marks introductions, preserves flips, and makes warm-ups practice',()=>{
 const {s,c,cfg}=create(25);
 let card=c.current();
 assert.equal(c.stage(),'new');
 c.view(card,1);assert.equal(c.stage(),'new');
 advance(c,3);
 card=c.current();
 assert.equal(c.stage(),'new');
 const restored=course(cfg,db,JSON.parse(JSON.stringify(s)));
 assert.equal(restored.stage(),'new');
 restored.beginDay('2027-1-2');
 assert.equal(restored.stage(),'practice');
 c.step(-1);assert.equal(c.stage(),'practice');
});
test('Green waits for all beginner lessons and survives repeating stories and daily reviews',()=>{
 const {s,c,cfg}=create(100);
 s.known=100;
 c.current();assert.equal(c.stage(),'new');
 const length=layout(cfg).track[1]-layout(cfg).track[0];
 for(let n=0;n<500;n++){
   const card=c.current();
   assert.notEqual(c.stage(),'complete');
   if(s.unit===length&&card.kind==='story'&&!s.story.length)break;
   c.step(1);
 }
 assert.equal(c.stage(),'new');
 c.step(1);
 advance(c,120);
 const saved=course(cfg,db,JSON.parse(JSON.stringify(s)));
 saved.beginDay('2027-1-2');saved.current();
 assert.equal(saved.stage(),'complete');
 assert.equal(create(100).s.complete,false);
});
test('Custom ranges require exposure, and a manual five-word cap is not completion',()=>{
 const {s,c}=create(0,{lo:12,hi:16});
 const seen=new Set();
 for(let i=0;i<100&&seen.size<5;i++){
   const {id}=c.current();
   assert.equal(c.stage(),seen.has(id)?'practice':'new');
   seen.add(id);c.step(1);
 }
 assert.equal(seen.size,5);
 assert.equal(s.complete,true);
 c.beginDay('2027-1-2');assert.equal(c.stage(),'complete');
 const manual=create(200,{grow:true});advance(manual.c,180);
 assert.equal(manual.s.known,5);assert.equal(manual.s.complete,false);
});
test('Previously completed preset saves upgrade without a restart',()=>{
 const cfg={level:200},s=initial(cfg);
 s.known=200;s.pos=777;
 const c=course(cfg,db,s);assert.equal(c.stage(),'complete');assert.equal(s.pos,777);
});
