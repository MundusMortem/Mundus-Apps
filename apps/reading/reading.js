import {levels,slot,layout,initial,course} from './course.mjs';
import {setupInstallButton} from '../../install.mjs';
const $=id=>document.getElementById(id);
setupInstallButton($('installButton'),{name:'Reading'});
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
levels.forEach(n=>$('level').add(new Option('First '+n.toLocaleString('en-US'),n)));
$('level').add(new Option('Custom range',0));
for(let i=1;i<=15;i++) $('speed').add(new Option(i+' sec',i));

const key='mundus-reading-v3';
const defaults={level:25,lo:1,hi:25,speed:0,caps:0,limit:0,grow:false};
let config={...defaults},db,s,engine,mode=0,side=0,timer,hold,press,playing=false,storageOK=true;
const memory=new Map();
function read(name){
  if(!storageOK&&memory.has(name))return memory.get(name);
  try{return JSON.parse(localStorage.getItem(name))}catch{return memory.get(name)}
}
function write(name,value){
  memory.set(name,value);
  try{localStorage.setItem(name,JSON.stringify(value))}catch{storageOK=false}
}
function save(){
  if(!engine)return;
  write(key+'.'+slot(config),s);
}
function restore(reset=false){
  const stored=read(key+'.'+slot(config));
  if(stored)config.grow=stored.grow;
  s=reset||!stored?initial(config):stored;
  engine=course(config,db,s);
}
function migrate(legacy){
  if(!legacy?.deck?.length)return;
  for(const id of Object.keys(defaults))config[id]=legacy[id]??defaults[id];
  restore(true);
  s.pos=s.clock=legacy.pos;s.count=legacy.count||0;
  const {first,end,baseline}=layout(config);
  s.cap=legacy.grow?legacy.last:end;
  if(legacy.pos||legacy.face){
    s.known=Math.min(s.cap,Math.max(baseline,first+Math.ceil(legacy.pos/8)));
    const convert=([id,p])=>({id,p});
    if(legacy.edition===2)s.history=legacy.deck.slice(Math.max(0,legacy.pos-40),legacy.pos).map(convert);
    if(legacy.deck[legacy.pos]&&legacy.edition===2){
      s.ahead=[convert(legacy.deck[legacy.pos])];s.face=legacy.face;
    }
    s.later=(legacy.later||[]).map(id=>({id}));
    s.due=(legacy.pending||[]).map(d=>({at:d.at,ref:{id:d.id},manual:true})).sort((a,b)=>a.at-b.at);
  }
  save();
}
function menu(message=''){
  playing=false;press=null;clearTimeout(hold);clearTimeout(timer);
  $('reader').hidden=true;$('menu').hidden=false;
  document.body.classList.remove('active');
  document.querySelector('meta[name=theme-color]').content='#0b0b0e';
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});

  const {end,ceiling,first}=layout(config);
  $('heading').firstChild.nodeValue=message==='Session complete'?message:'Reading';
  $('range').hidden=!!config.level;
  $('more').hidden=!s.grow||s.cap>=end;
  $('more').textContent='Add '+Math.min(5,end-s.cap)+' words';
  $('hint').textContent=[!config.level?'Phrases use the first '+ceiling+' words.':'',s.grow?'Focus ranks '+(first+1)+'–'+s.cap+'.':''].join(' ').trim();
  $('words').disabled=$('phrases').disabled=false;
  write(key,config);save();
  $('status').textContent=!storageOK?'Storage unavailable. Changes last only while open.':
    (message&&message!=='Session complete'?message+' · ':'')+(s.pos?'Resume at card '+(s.pos+1):'Choose a deck');
  for(const id of ['lo','hi','level','speed','caps','limit'])$(id).value=config[id];
  $('grow').checked=s.grow;
}
function schedule(){
  clearTimeout(timer);
  if(playing&&config.speed&&!document.hidden)timer=setTimeout(()=>step(1),1000*config.speed);
}
function fit(){
  if(!playing)return;
  const c=$('card'),r=$('reader');
  // Leave room above multi-line text for the inset reading dots.
  const ink=$('ink');
  const maxHeight=Math.min(r.clientHeight*.88,r.clientHeight-2*(ink.offsetTop+ink.offsetHeight+4));
  let low=8,high=Math.floor(r.clientHeight*(side ? .39 : .64));
  while(low<high){
    const mid=Math.ceil((low+high)/2);
    c.style.fontSize=mid+'px';
    if(c.scrollWidth>c.clientWidth||c.offsetHeight>maxHeight)high=mid-1;
    else low=mid;
  }
  c.style.fontSize=low+'px';
}

function display(){
  const card=engine.current();
  side=s.face?.mode===mode?s.face.side:card.kind==='story'?1:mode;
  show();
}
function show(){
  const text=engine.view(engine.current(),side);
  $('ink').dataset.stage=engine.stage();
  $('ink').classList.toggle('pair',!!side);
  $('card').textContent=config.caps?text.toUpperCase():text;
  s.face={mode,side};save();fit();schedule();
}
async function fullscreen(){
  try{
    await document.documentElement.requestFullscreen({navigationUI:'hide'});
    if(playing)await screen.orientation.lock('landscape');
  }catch{} // Portrait browsers use the rotated CSS layout.
}

function start(choice){
  engine.beginDay();
  if(s.newSession){engine.nextSession();s.newSession=false}
  playing=true;mode=choice;
  $('menu').hidden=true;$('reader').hidden=false;
  document.body.classList.add('active');
  document.querySelector('meta[name=theme-color]').content='#fff9e9';
  window.scrollTo(0,0);display();fullscreen();
}
function step(delta,review=false){
  if(!playing)return;
  if(!engine.step(delta,review))return schedule();
  if(config.limit&&s.count>=config.limit){
    s.count=0;s.newSession=true;menu('Session complete');return;
  }
  display();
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

document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&playing&&engine.beginDay())display();
  else schedule();
});
window.addEventListener('resize',fit);
new ResizeObserver(fit).observe(reader);
$('words').onclick=()=>start(0);
$('phrases').onclick=()=>start(1);

$('shuffle').onclick=()=>{engine.shuffle();menu('Shuffled')};
$('reset').onclick=()=>{restore(true);menu('Restarted')};
$('more').onclick=()=>{engine.add();menu('Words added')};
for(const id of ['level','lo','hi','grow','caps','speed','limit'])$(id).onchange=()=>{
  if(!engine)return;
  const value=id==='grow'?$(id).checked:Number($(id).value);
  if(id==='lo'||id==='hi'){
    if(!Number.isInteger(value)||value<1||value>10000){$(id).value=config[id];return}
    if(id==='lo'&&value>config.hi)config.hi=value;
    if(id==='hi'&&value<config.lo)config.lo=value;
  }
  config[id]=value;
  if(['level','lo','hi'].includes(id)){
    config.grow=false;
    restore();
  }
  if(id==='grow'){
    s.grow=value;
    if(!s.pos&&!s.ahead.length){s=initial(config);engine=course(config,db,s)}
    else s.cap=value?Math.min(layout(config).end,Math.max(s.known,layout(config).first)+5):layout(config).end;
  }
  if(id==='limit')s.count=0;
  menu();
};
async function init(){
  const response=await fetch('./reading.bin');
  if(!response.ok)throw Error('Reading data unavailable');
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'));

  db=await new Response(stream).json();
  const pref=read(key);
  if(pref)Object.assign(config,pref);
  else migrate(read('mundus-reading-v1'));
  restore();
  if(s.later.length)s.newSession=true;
  document.querySelectorAll('#settings input,#settings select,.actions button').forEach(el=>el.disabled=false);
  menu();
}
document.querySelectorAll('#settings input,#settings select,.actions button').forEach(el=>el.disabled=true);
init().catch(()=>{$('status').textContent='Could not open the deck. Reconnect and reload.'});
