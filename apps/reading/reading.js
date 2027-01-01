import {setupInstallButton} from '../../install.mjs';
const $=id=>document.getElementById(id);
setupInstallButton($('installButton'),{name:'Reading'});
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
const levels=[25,50,100,200,300,500,800,1000,2000,3000,4000,5000,6000,7000,8000,9000,10000], weights=[12,10,8,6,5,4,3];
levels.forEach(n=>$('level').add(new Option('First '+n.toLocaleString('en-US'),n)));
$('level').add(new Option('Custom range',0));
for(let i=1;i<=15;i++) $('speed').add(new Option(i+' sec',i));
const key='mundus-reading-v1';
let words,phrases,decks,options,s,mode=0,side=0,timer,hold,press,storageOK=true;
let nextSession=true,playing=false,phraseBags=[];
const pick=n=>Math.floor(Math.random()*n);
function save(){
  try{localStorage.setItem(key,JSON.stringify(s))}catch{storageOK=false}
}
function range(){
  return s.level?[1,s.level]:[s.lo,s.hi];
}
function ceiling(){return levels.find(n=>n>=range()[1])}
function copies(rank){
  return weights[levels.findIndex(n=>rank<=n)]??2;
}
// The examples for each ceiling are preassigned in rank order. A sentence
// belongs to a single card even when it contains several possible focus words.
function indexPhrases(){
  const n=ceiling(), ids=decks[n];
  let offset=0;
  options=Array.from({length:n},(_,id)=>{
    const end=offset+copies(id+1);
    const row=ids.slice(offset,end);
    offset=end;
    return row;
  });
  phraseBags=[];
}
function migrate(){
  if(s.edition===2)return;
  // Retain the saved ranks, review positions, session and deck order.
  // Starter vocabulary swaps apply at their new ranks.
  for(const card of s.deck)if(!card[2])card[1]=pair(card[0])[1];
  for(const card of s.deck)if(card[2])card[1]=pair(card[0],true)[1];
  s.edition=2;
}
function pair(id,review=false){
  if(!phraseBags[id]?.length)phraseBags[id]=options[id].slice();
  const bag=phraseBags[id];
  return [id,bag.splice(pick(bag.length),1)[0],review];
}
function cards(first,last){
  const result=[];
  for(let rank=first;rank<=last;rank++){
    const count=copies(rank);
    for(let k=0;k<count;k++)result.push(pair(rank-1));
  }
  return result;
}
// Put each copy in a different interval with a random offset.
// This spreads rare words throughout the deck, even in short sessions.
function mix(start){
  const groups=new Map();
  for(const c of s.deck.splice(start)){
    if(!groups.has(c[0]))groups.set(c[0],[]);
    groups.get(c[0]).push(c);
  }
  const queue=[];
  for(const group of groups.values()){
    const count=group.length;
    for(let i=0;i<count;i++){
      queue.push({card:group.splice(pick(group.length),1)[0],at:(i+Math.random())/count});
    }
  }
  queue.sort((a,b)=>a.at-b.at);
  const recent=s.deck.slice(-5).map(c=>c[0]);
  while(queue.length){
    let index=0,oldest=6;
    for(let j=0;j<queue.length;j++){
      const age=recent.lastIndexOf(queue[j].card[0]);
      if(age<oldest){index=j;oldest=age}
      if(age<0)break;
    }
    const c=queue.splice(index,1)[0].card;
    s.deck.push(c);recent.push(c[0]);
    if(recent.length>5)recent.shift();
  }
  // Repair avoidable adjacent duplicates left at the end.
  const d=s.deck;
  for(let i=Math.max(1,start);i<d.length;i++){
    if(d[i][0]!==d[i-1][0])continue;
    for(let j=start;j<i-1;j++){
      if(d[j][0]===d[i][0]||d[j][0]===d[i+1]?.[0]||d[j-1]?.[0]===d[i][0]||d[j+1]?.[0]===d[i][0])continue;
      [d[j],d[i]]=[d[i],d[j]];break;
    }
  }
}
function fresh(){
  s.edition=2;
  const [a,b]=range();
  indexPhrases();
  s.last=s.grow?Math.min(a+4,b):b;
  s.deck=cards(a,s.last);
  s.pos=s.count=0;s.pending=[];s.later=[];s.face=null;
  mix(0);save();
}
function more(){
  const last=Math.min(s.last+5,range()[1]);
  if(last<=s.last)return;
  s.deck.push(...cards(s.last+1,last));s.last=last;
  mix(s.pos);s.face=null;menu('Words added');
}
function menu(message=''){
  playing=false;press=null;clearTimeout(hold);clearTimeout(timer);
  $('reader').hidden=true;$('menu').hidden=false;
  document.body.classList.remove('active');
  document.querySelector('meta[name=theme-color]').content='#0b0b0e';
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  const [a,b]=range(),done=s.pos>=s.deck.length;
  $('heading').firstChild.nodeValue=done?'Deck complete':message==='Session complete'?message:'Reading';
  $('range').hidden=!!s.level;
  $('more').hidden=!s.grow||s.last>=b;
  $('more').textContent='Add '+Math.min(5,b-s.last)+' words';
  $('hint').textContent=[!s.level?'Phrases use the first '+ceiling()+' words.':'',s.grow?'Focus ranks '+a+'–'+s.last+'.':''].join(' ').trim();
  $('words').disabled=$('phrases').disabled=false;
  $('shuffle').disabled=done;
  save();
  $('status').textContent=!storageOK?'Storage unavailable. Changes last only while open.':
    done?'Choose a deck to begin again.':(message&&message!=='Session complete'?message+' · ':'')+(s.pos?'Resume at card '+(s.pos+1):'Choose a deck');
  for(const id of ['lo','hi','level','speed','caps','limit'])$(id).value=s[id];
  $('grow').checked=s.grow;
}
function schedule(){
  clearTimeout(timer);
  if(playing&&s.speed&&!document.hidden)timer=setTimeout(()=>step(1),1000*s.speed);
}
function fit(){
  if(!playing)return;
  const c=$('card'),r=$('reader');
  let low=8,high=Math.floor(r.clientHeight*(side ? .39 : .64));
  while(low<high){
    const mid=Math.ceil((low+high)/2);
    c.style.fontSize=mid+'px';
    if(c.scrollWidth>c.clientWidth||c.offsetHeight>r.clientHeight*.88)high=mid-1;
    else low=mid;
  }
  c.style.fontSize=low+'px';
}
function show(){
  const [id,p]=s.deck[s.pos];
  const text=side?phrases[p]:words[id].replace(/^i(?='|$)/,'I');
  $('card').textContent=s.caps?text.toUpperCase():text;
  s.face={mode,side};save();fit();schedule();
}
async function fullscreen(){
  try{
    await document.documentElement.requestFullscreen({navigationUI:'hide'});
    if(playing)await screen.orientation.lock('landscape');
  }catch{} // Portrait browsers use the rotated CSS layout.
}
function start(choice){
  if(s.pos>=s.deck.length){
    const later=s.later;
    fresh();s.later=later;nextSession=true;
  }
  if(nextSession&&s.later.length){
    s.later.forEach((id,i)=>s.deck.splice(Math.min(s.deck.length,s.pos+2+i*4),0,pair(id,true)));
    s.later=[];
  }
  nextSession=false;
  playing=true;mode=choice;side=s.face?.mode===mode?s.face.side:mode;
  $('menu').hidden=true;$('reader').hidden=false;
  document.body.classList.add('active');
  document.querySelector('meta[name=theme-color]').content='#fff9e9';
  window.scrollTo(0,0);show();fullscreen();
}
function step(delta,review=false){
  if(!playing)return;
  if(delta<0){
    if(s.pos===0)return schedule();
    s.pos--;s.count=Math.max(0,s.count-1);
  }else{
    if(review){
      const id=s.deck[s.pos][0];
      if(!s.later.includes(id))s.later.push(id);
      s.pending=s.pending.filter(x=>x.id!==id);
      for(const gap of [5,15,40])s.pending.push({id,at:s.pos+gap+1});
    }
    s.pos++;s.count++;
    // At the end, serve outstanding reviews before declaring completion.
    const due=s.pending.findIndex(x=>x.at<=s.pos||s.pos===s.deck.length);
    if(due>=0){
      const [{id}]=s.pending.splice(due,1);
      if(s.deck[s.pos]?.[0]!==id)s.deck.splice(s.pos,0,pair(id,true));
    }
  }
  s.face=null;side=mode;
  if(s.pos>=s.deck.length||(s.limit&&s.count>=s.limit)){
    s.count=0;nextSession=true;menu('Session complete');return;
  }
  show();
}
function flip(){side=1-side;show()}
const reader=$('reader');
function coords(e){
  return matchMedia('(orientation:portrait)').matches?
    [e.clientY,reader.clientHeight-e.clientX]:[e.clientX,e.clientY];
}
reader.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
reader.oncontextmenu=e=>e.preventDefault();
reader.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  reader.setPointerCapture(e.pointerId);
  press=coords(e);clearTimeout(timer);
  hold=setTimeout(()=>menu(),550);
};
reader.onpointermove=e=>{
  if(!press||!e.isPrimary)return;
  const [x,y]=coords(e);
  if(Math.hypot(x-press[0],y-press[1])>12)clearTimeout(hold);
};
reader.onpointercancel=()=>{clearTimeout(hold);press=null;schedule()};
reader.onpointerup=e=>{
  if(!press||!e.isPrimary)return;
  clearTimeout(hold);
  const [x,y]=coords(e),dx=x-press[0],dy=y-press[1];press=null;
  if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>32)return dy<0?step(1,true):schedule();
  if(Math.abs(dx)>32)return step(dx<0?1:-1);
  const f=x/reader.clientWidth;
  if(f<.3)step(-1);else if(f>.7)step(1);else flip();
};
document.addEventListener('keydown',e=>{
  if(!playing)return;
  const action={ArrowRight:()=>step(1),ArrowLeft:()=>step(-1),ArrowUp:()=>step(1,true),' ':flip,Enter:flip,Escape:()=>menu()}[e.key];
  if(action){e.preventDefault();action()}
});
document.addEventListener('visibilitychange',schedule);
window.addEventListener('resize',fit);
new ResizeObserver(fit).observe(reader);
$('words').onclick=()=>start(0);
$('phrases').onclick=()=>start(1);
$('shuffle').onclick=()=>{mix(s.pos);s.face=null;menu('Shuffled')};
$('reset').onclick=()=>{
  s.deck=s.deck.filter(c=>!c[2]);s.pos=s.count=0;s.face=null;s.later=[];s.pending=[];menu('Restarted');
};
$('more').onclick=more;
for(const id of ['level','lo','hi','grow','caps','speed','limit'])$(id).onchange=()=>{
  const value=id==='grow'?$(id).checked:Number($(id).value);
  if(id==='lo'||id==='hi'){
    if(!Number.isInteger(value)||value<1||value>10000){$(id).value=s[id];return}
    if(id==='lo'&&value>s.hi)s.hi=value;
    if(id==='hi'&&value<s.lo)s.lo=value;
  }
  s[id]=value;
  if(['level','lo','hi','grow'].includes(id))fresh();
  if(id==='limit')s.count=0;
  menu();
};
async function init(){
  const response=await fetch('./reading.bin');
  if(!response.ok)throw Error('Reading data unavailable');
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
  ({words,phrases,decks}=await new Response(stream).json());
  try{s=JSON.parse(localStorage.getItem(key))}catch{}
  if(!s?.deck?.length){
    s={level:25,lo:1,hi:25,speed:0,caps:0,limit:0,grow:false};
    fresh();
  }else{indexPhrases();migrate()}
  menu();
}
init().catch(()=>{$('status').textContent='Could not open the deck. Reconnect and reload.'});
