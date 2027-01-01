import {lesson,tracks,bridges} from './lessons.mjs';
export const levels=[25,50,100,200,300,500,800,1000,2000,3000,4000,5000,6000,7000,8000,9000,10000];
const weights=[12,10,8,6,5,4,3];
const gaps=[3,8,20,50,100];
const rand=n=>Math.floor(Math.random()*n);
const seed=()=>rand(2147483646)+1;
export function today(date=new Date()){
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
}
export function slot({level,lo,hi}){return level?String(level):lo+'-'+hi}
export function layout({level,lo,hi}){
  const first=level?0:lo-1, end=level||hi;
  const baseline=level?levels[levels.indexOf(level)-1]||0:first;
  return {first,end,baseline,ceiling:levels.find(n=>n>=end),track:tracks[level]};
}
function shuffled(items,start){
  let state=start;
  for(let i=items.length-1;i>0;i--){
    state=state*16807%2147483647;
    const j=Math.floor(state/2147483647*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
export function initial(config){
  const {first,end,baseline}=layout(config);
  const known=!config.level?(config.grow?Math.min(end,first+5):end):config.grow?first:baseline;
  return {known,cap:config.grow?Math.min(first+5,end):end,grow:config.grow,
    pos:0,count:0,day:null,clock:0,next:0,due:[],later:[],warm:[],recent:[],history:[],ahead:[],
    block:[],story:[],unit:0,lessonAt:0,pass:0,seed:seed(),offset:0,turns:{},face:null};
}
export function course(config,db,s){
  const {first,end,ceiling,track}=layout(config);
  const {words,phrases,decks}=db;
  const ranks=new Map(words.map((w,i)=>[w,i]));
  const options=[],limits=[],order=[];
  let offset=0,cycle=[];
  for(let id=0;id<ceiling;id++){
    const size=weights[levels.findIndex(n=>id<n)]??2;
    options.push(decks[ceiling].slice(offset,offset+size));
    offset+=size;
    if(id>=first&&id<end)for(let i=0;i<size;i++)order.push(id);
  }
  // Preset levels introduce ranks in order. Custom ranges are shuffled from
  // the start, so only those ranges need a separate record of displayed IDs.
  const units=track?track[1]-track[0]:0;
  function exhausted(){
    const vocabulary=config.level?s.known>=end:s.shownCount>=end-first;
    const lessons=!track||s.unit>units||
      (s.unit===units&&!s.block.length&&!s.story.length);
    return vocabulary&&lessons;
  }
  if(!config.level&&!s.shown){
    s.shown=Object.fromEntries(Object.keys(s.turns).map(id=>[id,true]));
    s.shownCount=Object.keys(s.shown).length;
  }
  if(track&&!s.drills){
    s.drills={};
    for(let i=0;i<Math.min(units,s.unit);i++){
      const drill=lesson(track[0]+i).drill;
      const shown=i===s.unit-1?drill.length-s.block.length:drill.length;
      for(const c of drill.slice(0,shown))s.drills[c.word]=true;
    }
  }
  // Migrate existing saves without changing their place or scheduling.
  s.complete??=exhausted();
  function stage(){
    if(s.complete)return 'complete';
    if(s.warm.length||s.ahead.length!==1)return 'practice';
    return s.newAt===s.clock?'new':'practice';
  }
  function mark(card){
    if(s.complete)return;
    if(!config.level&&!s.shown[card.id]){
      s.shown[card.id]=true;
      s.shownCount++;
      s.newAt=s.clock;
    }
  }
  function need(p){
    return limits[p]??=Math.max(...phrases[p].toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g).map(w=>ranks.get(w)+1));
  }
  // Use examples from an easier tier until the richer ones are readable.
  const easy=new Map();
  function example(id){
    let pool=options[id];
    if(s.known<ceiling&&config.level){
      pool=pool.filter(p=>need(p)<=s.known);
      if(!pool.length){
        if(!easy.has(id)){
          const list=[];
          for(const n of levels){
            if(n>ceiling)break;
            if(n<=id)continue;
            const start=options[id].length;
            const at=offsets[id];
            list.push(...decks[n].slice(at,at+start));
          }
          easy.set(id,[...new Set(list)].sort((a,b)=>need(a)-need(b)));
        }
        const list=easy.get(id);
        pool=list.filter(p=>need(p)<=s.known);
        if(!pool.length&&bridges[words[id]])return {id,example:bridges[words[id]]};
        if(!pool.length)pool=list.slice(0,1);
      }
    }
    const turn=s.turns[id]||0;
    s.turns[id]=(turn+1)%options[id].length;
    return {id,p:pool[turn%pool.length]};
  }
  const offsets=[];let total=0;
  for(const row of options){offsets.push(total);total+=row.length}
  function resetMix(){s.seed=seed();s.offset=0;cycle=[]}
  function familiar(){
    const last=s.recent.slice(-Math.min(5,s.known-first-1));
    if(s.known<=first+1)return first;
    // Avoid scanning a large deck to draw from a very small manual subset.
    if(s.known-first<(end-first)/8){
      const subset=order.filter(i=>i<s.known&&!last.includes(i));
      return subset[rand(subset.length)];
    }
    for(let i=0;i<order.length*2;i++){
      if(s.offset>=order.length){s.pass++;resetMix()}
      if(!cycle.length)cycle=shuffled(order.slice(),s.seed);
      const id=cycle[s.offset++];
      if(id<s.known&&!last.includes(id))return id;
    }
    return first;
  }
  function plan(card,intervals,manual=false){
    const ref=card.id===undefined?card:{id:card.id};
    if(manual)s.due=s.due.filter(d=>!(d.manual&&same(d.ref,ref)));
    for(const gap of intervals)s.due.push({at:s.clock+gap+1,ref,manual});
    s.due.sort((a,b)=>a.at-b.at);
  }
  function same(a,b){return a.id!==undefined?a.id===b.id:a.word===b.word}
  function repeat(ref){
    if(ref.id!==undefined)return example(ref.id);
    return {...ref,kind:ref.kind==='story'?'review':'drill'};
  }
  function beginDay(day=today()){
    if(day===s.day)return false;
    const returning=!!s.day&&s.pos>0;
    s.day=day;
    if(!returning)return false;
    s.count=0;
    if(exhausted())s.complete=true;
    // The warm-up has its own cursor. Never consume or lose today's lesson
    // position, saved flip, or the rest of a story during review.
    const old=s.history.slice(-50).reverse();
    const pool=[];
    for(const c of [...s.later,...old]){
      if(!pool.some(x=>same(x,c)))pool.push(c);
      if(pool.length===15)break;
    }
    if(!pool.length&&s.known>first)pool.push({id:first});
    if(!pool.length)return false;
    s.warm=[];s.warmBack=[];s.later=[];s.due=[];
    // A single tap yesterday should not produce ten identical cards today.
    // Draw on assumed prior knowledge where it is available.
    if(pool.length<10&&s.known>first){
      const start=rand(s.known-first);
      for(let i=0;i<s.known-first&&pool.length<10;i++){
        const id=first+(start+i)%(s.known-first);
        if(!pool.some(c=>c.id===id))pool.push({id});
      }
    }
    const length=pool.length===1&&end-first>1?1:Math.max(10,pool.length);
    for(let i=0;i<length;i++)s.warm.push(repeat(pool[i%pool.length]));
    s.resumeFace=s.resumeFace||s.face;s.face=null;
    return true;
  }
  function nextSession(){
    if(!s.later.length)return;
    s.later.forEach((card,i)=>plan(card,[1+4*i]));
    s.later=[];
  }
  function guided(){
    if(!track)return;
    if(s.block.length)return s.block.shift();
    if(s.story.length&&s.clock>=s.storyAt)return s.story.shift();
    if(s.clock<s.lessonAt)return;
    const [a,b]=track;
    const unit=lesson(a+s.unit%(b-a),s.unit>=b-a);
    s.unit++;
    s.block=unit.drill;s.story=unit.lines;
    s.storyAt=s.clock+s.block.length+(s.unit===1?0:6);
    s.lessonAt=s.clock+(s.unit<=b-a?38:68);
    return s.block.shift();
  }
  function generate(){
    const special=guided();
    if(special){
      if(s.unit<=units){
        if(special.kind==='story'||!s.drills[special.word])s.newAt=s.clock;
        if(special.kind==='drill')s.drills[special.word]=true;
      }
      return special;
    }
    if(s.due.length&&s.due[0].at<=s.clock){
      const i=s.due.findIndex(d=>d.at<=s.clock&&!same(d.ref,s.history.at(-1)||{}));
      if(i>=0)return repeat(s.due.splice(i,1)[0].ref);
      if(s.clock<s.next||s.known>=s.cap){
        if(s.known-first>1)return example(familiar());
        if(s.history.at(-1)?.id!==undefined&&track&&s.known-first===1){
          const drills=s.history.filter(c=>c.kind==='drill');
          if(drills.length)return drills[rand(drills.length)];
        }
        return repeat(s.due.shift().ref);
      }
    }
    if(s.known<s.cap&&(s.clock>=s.next||s.known===first)){
      const id=s.known++;
      s.newAt=s.clock;
      const card=example(id);
      plan(card,gaps);
      s.next=s.clock+(track?10:[7,7,6][(id-first)%3]);
      return card;
    }
    // In the first lesson there are too few ranked words to interleave.
    // Review a letter or blend the reader has already encountered instead.
    const prior=s.history.at(-1);
    if(track&&s.known-first<6){
      const avoid=new Set(s.history.slice(-4).map(c=>c.word));
      const pool=s.history.filter(c=>c.kind==='drill'&&!avoid.has(c.word));
      if(pool.length&&(prior?.id!==undefined||s.known-first<3||rand(2)))return pool[rand(pool.length)];
    }
    return example(familiar());
  }
  function current(){
    if(s.warm.length)return s.warm[0];
    if(!s.ahead.length){
      const card=generate();
      mark(card);
      s.ahead.push(card);
    }
    return s.ahead[0];
  }
  function step(delta,extra=false){
    const card=current();
    if(delta<0){
      const from=s.warm.length?s.warmBack:s.history;
      if(!from.length)return false;
      (s.warm.length?s.warm:s.ahead).unshift(from.pop());
      if(!s.warm.length)s.count=Math.max(0,s.count-1);
      s.pos=Math.max(0,s.pos-1);s.face=null;
      return true;
    }
    if(extra){
      plan(card,[5,15,40],true);
      if(!s.later.some(c=>same(c,card)))s.later.push(card);
    }
    s.pos++;s.face=null;
    if(s.warm.length){
      s.warmBack.push(s.warm.shift());
      if(!s.warm.length){s.face=s.resumeFace;s.resumeFace=null;s.warmBack=[]}
      return true;
    }
    // Show the last introduction in red, then latch green across days.
    if(exhausted())s.complete=true;
    s.count++;
    s.history.push(s.ahead.shift());
    if(s.history.length>120)s.history.shift();
    if(!s.ahead.length){
      if(card.id!==undefined){s.recent.push(card.id);s.recent=s.recent.slice(-5)}
      s.clock++;
    }
    return true;
  }
  function add(){
    s.cap=Math.min(end,s.cap+5);s.next=s.clock;
  }
  function shuffle(){
    resetMix();
    if(s.warm.length)shuffled(s.warm,s.seed);
    else if(s.ahead.length===1&&s.ahead[0].id!==undefined&&s.known>first+1){
      const last=s.ahead[0].id;
      if(exhausted())s.complete=true;
      s.newAt=null;
      s.recent=[last];s.ahead[0]=example(familiar());
      mark(s.ahead[0]);
    }
    s.face=null;
  }
  function view(c,side){
    return side?(c.example??phrases[c.p]):(c.word??words[c.id].replace(/^i(?='|$)/,'I'));
  }
  return {current,stage,step,beginDay,view,add,shuffle,nextSession};
}
