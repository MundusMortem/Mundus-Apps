import {freightManifest,marketNews,marketDevelopment} from './trail-trade.mjs';
import {storyScene} from './trail-stories.mjs';
import {setupInstallButton} from '../../install.mjs';
import {deadline,storyDeadline,act, newGame, decide, choices, upgradeSave, nightly, waterRoom, waterSource, has, score, place, branch, routes, capacity, load, able, labels, traits, contracts, seasons, professions, regions, posts, gear} from './engine.mjs';
import {names, threats, paceInfo} from './data.mjs';

const SAVE='mundus.seed-wagon.v1';
const $=id=>document.getElementById(id);
const screen=$('screen');
const modal=$('modal');
const fields=$('modal-body');
const node=(tag,text,cls)=>{
  const result=document.createElement(tag);
  if(text!==undefined)result.textContent=text;
  if(cls)result.className=cls;
  return result;
};
const button=(text,fn,cls)=>{
  const b=node('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;
};
const field=(label,input)=>{
  const wrapper=node('label');wrapper.append(node('span',label),input);return wrapper;
};
function select(values,selected){
  const control=node('select');
  for(const item of values){
    const [value,label]=Array.isArray(item)?item:[item,item];
    const opt=node('option',label);opt.value=value;control.append(opt);
  }
  control.value=String(selected??control.options[0]?.value??'');
  return control;
}
const template=i=>({name:names[i],profession:professions[i],stats:{Grit:i%3===0?3:i%3===1?1:0,Sense:i%3===1?3:i%3===2?1:0,Heart:i%3===2?3:i%3===0?1:0}});
let draft={season:'Standard',contract:'Standard outfit',crew:[template(0),template(1)],reports:false,mode:'Solo'};
let game=null;
let leader=0;
let scout=false;
let freightOpen=false;
let book;
function note(text){
  const n=$('notice');n.textContent=text;n.hidden=!text;
}
function readSave(){
  try{
    const raw=localStorage.getItem(SAVE);
    if(raw){
      const saved=JSON.parse(raw);
      if(saved?.v!==1||!saved.crew?.length||!Array.isArray(saved.items)||!saved.phase)throw Error();
      game=upgradeSave(saved);
    }
  }catch{note('The local save could not be opened. Start a new expedition only if you want to replace it.');}
}
function save(next){
  game=next;
  try {localStorage.setItem(SAVE,JSON.stringify(game));note('');}
  catch{note('This browser could not save progress. Keep this page open until storage is available.');}
}
function lead(){
  return game&&able(game).includes(leader)?leader:game?able(game)[0]:undefined;
}
function move(id){
  try{
    const was=game.phase;
    save(act(game,id,{who:lead(),scout}));
    if(game.phase!==was)freightOpen=false;
    scout=false;
    render(game.phase!==was);
  }catch(err){note(err.message);}
}
function open(title,content){
  $('modal-title').textContent=title;
  fields.replaceChildren(content);
  if(!modal.open)modal.showModal();
}
function renderSetup(){
  const form=node('form',undefined,'panel stack');
  form.append(node('h2','New expedition'),node('p','Deliver at least one sound seed crate to Highbank and survive the last camp before the pass closes.','muted'));
  const grid=node('div',undefined,'traits');
  for(const [label,key,values] of [
    ['Play mode','mode',['Solo','Co-op','Guided']],
    ['Season','season',Object.entries(seasons).map(([k,[d]])=>[k,`${k} · Day ${k==='Standard'?storyDeadline:d}`])],
    ['Travelers','size',[1,2,3,4]],
  ]){
    const input=select(values,key==='size'?draft.crew.length:draft[key]);
    input.onchange=()=>{
      if(key==='size'){const count=Number(input.value);draft.crew=Array.from({length:count},(_,i)=>draft.crew[i]??template(i));render();}
      else {draft[key]=input.value;if(key==='mode'&&input.value==='Solo'&&draft.crew.length>2){draft.crew=draft.crew.slice(0,2);render();}}
    };
    if(key==='size'&&draft.mode==='Solo')for(const o of input.options)o.disabled=Number(o.value)>2;
    grid.append(field(label,input));
  }
  const contract=select(Object.keys(contracts),draft.contract);
  const hint=node('p',contracts[draft.contract],'muted');
  contract.onchange=()=>{draft.contract=contract.value;hint.textContent=contracts[draft.contract];};
  const report=node('input');report.type='checkbox';report.checked=draft.reports;
  report.onchange=()=>{draft.reports=report.checked;};
  const toggle=node('label',undefined,'checkbox');toggle.append(report,document.createTextNode('Use optional regional trail reports'));
  form.append(grid,field('Starting contract',contract),hint,toggle);
  draft.crew.forEach((p,i)=>{
    const fs=node('fieldset',undefined,'stack');
    fs.append(node('legend',`Traveler ${i+1}`));
    const input=node('input');input.value=p.name;input.required=true;input.maxLength=40;
    input.oninput=()=>p.name=input.value;
    const job=select(professions,p.profession);job.onchange=()=>p.profession=job.value;
    const stat=node('div',undefined,'traits');
    const controls={};
    for(const t of traits){
      const values=[3,1,0].map(n=>[n,`+${n}`]);
      const attr=select(values,p.stats[t]);controls[t]=attr;
      attr.onchange=()=>{
        const other=traits.find(k=>k!==t&&p.stats[k]===Number(attr.value));
        if(other){p.stats[other]=p.stats[t];controls[other].value=p.stats[other];}
        p.stats[t]=Number(attr.value);
      };
      stat.append(field(t,attr));
    }
    fs.append(field('Name',input),field('Profession',job),stat);
    form.append(fs);
  });
  const submit=node('button','Outfit the expedition','primary');submit.type='submit';form.append(submit);
  form.onsubmit=e=>{
    e.preventDefault();
    try {const next=newGame(draft);next.mode=draft.mode;save(next);render(true);}catch(err){note(err.message);}
  };
  screen.replaceChildren(form);
}
const title={
  outfit:'Outfit the expedition',dawn:'Break camp',pace:'Choose your pace',scoutResult:'Scout the trail',
  incident:'Trail incident',advance:'Move along the route',gate:'Trail gate',crossed:'Finish the crossing',
  arrival:'Trade at the post',camp:'Make camp',upkeep:'Pay the night’s costs',recovery:'Recover at camp',
  nightEnd:'Finish camp',fight:'Fight',fightEscape:'Withdraw',cellar:'Tollhouse Cellar',
  cellarShelf:'Reach the shelf',cellarCache:'Choose the cache',cellarVisitor:'Check for the owner',
  cellarDemand:'The owner’s demand',bell:'Tide Bell',bellGift:'Choose a reward',bellNews:'The keeper’s news',
  haulCost:'Pay the crossing cost',screeCost:'Choose what takes the damage',end:'Expedition complete',
};
const interruptTitle={team:'Protect the team',wheel:'A marked axle or wheel problem',solo:'Use solo safety?',cook:'Use the Trail Cook’s trick?',drover:'Use the Drover’s trick?'};
const stat=(name,value)=>{const a=node('div');a.append(node('span',name),node('strong',value));return a;};
function summary(s){
  const outer=node('section',undefined,'panel route');
  const current=node('div',undefined,'row');
  current.append(node('strong',`Day ${s.day} / ${deadline(s)}`),node('span',place(s),'pill'));
  if(s.weather)current.append(node('span',s.weather,'pill'));
  if(s.scout)current.append(node('span','Scout token','pill'));
  const way=node('div',undefined,'route-list');
  posts.forEach((p,i)=>{const mark=node('span',p);if(i===s.region)mark.setAttribute('aria-current','location');way.append(mark);});
  const quick=node('div',undefined,'stats quick');
  quick.append(stat('Food',s.food),stat('Water',s.water),stat('Crowns',s.crowns));
  outer.append(current,quick,way);
  if(s.hunger)outer.append(node('p',`Hunger: ${s.hunger} missed ${s.hunger===1?'meal':'meals'} in a row. A meal resets the count.`,'muted'));
  if(!s.post&&s.region<3){
    const bar=node('progress');bar.max=branch(s)[1];bar.value=s.progress;
    bar.setAttribute('aria-label','Branch progress');
    outer.append(bar,node('small',`${s.progress} / ${branch(s)[1]} progress to ${branch(s)[5]}`));
  }
  return outer;
}
function inventory(s){
  const panel=node('aside',undefined,'second stack');
  const supplies=node('section',undefined,'panel');
  supplies.append(node('h2','Wagon & supplies'));
  const grid=node('div',undefined,'stats');
  grid.append(stat('Wagon',s.wagon===null?'On foot':`${s.wagon}/3 damage`),
    stat(s.mule?'Mule':'Team',s.mule?`${s.team}/1`:`${s.team}/3`),stat('Load',`${load(s)} / ${capacity(s)}`));
  supplies.append(grid,node('p',`Seed: ${s.seed.join(' · ')}`,'muted'));
  supplies.append(node('small','4 Food or Water use 1 slot. At 3 wagon damage or 0 Team, the wagon stops.'));
  const bag=node('details');
  bag.append(node('summary',`Gear (${s.items.length})`));
  for(const item of s.items)bag.append(node('span',labels[item.id]+(gear[item.id].length===3?` · ${item.charges}`:''),'pill'));
  supplies.append(bag);
  const cargo=freightManifest(s);
  if(cargo.length)supplies.append(node('p',cargo.join(' · '),'muted'));
  const group=node('section',undefined,'panel');
  group.append(node('h2','Travelers'));
  for(const p of s.crew){
    const states=[`${p.harm}/4 Harm`,...(p.harm===4?['Down']:[]),...(p.fever?['Fever']:[]),...(p.exhaustion?['Exhausted']:[])];
    const line=node('p');
    line.append(node('strong',p.name),node('br'),node('small',p.profession+(p.used?' · trick used':'')+' · '+states.join(' · ')));
    group.append(line);
  }
  group.append(node('small','At 4 Harm a traveler goes down. Exhaustion makes Grit and Sense checks harder. Fever deals 1 Harm each night until treated.'));
  panel.append(supplies,group);
  return panel;
}
function sceneText(s){
  if(s.interrupt)return '';
  if(s.phase==='story')return storyScene(s)?.text;
  if(s.phase==='incident')return book.incidents[s.region][Math.floor(s.incident/2)][s.incident%2];
  if(s.phase==='gate'){
    const page=[11,13,15][s.region];
    const data=book.rules[page];
    const at=data.findIndex(line=>line.startsWith('# ')&&line.includes(branch(s)[5]));
    return data[at+1];
  }
  if(s.phase==='fight')return `${threats[s.fight.id][0]} • Round ${s.fight.round}/3 • ${s.fight.range} • ${s.fight.guard} Guard`;
  if(s.phase==='camp'){
    const night=nightly(s);
    const reasons=['1 base',...(night.heat?['1 for heat']:[]),...(night.push?['1 for pushing']:[])];
    return `${s.chores} chore${s.chores===1?'':'s'} left. Tonight: 1 Food and ${night.water} Water (${reasons.join(' + ')}).`;
  }
  if(s.phase==='upkeep'&&s.campQueue.length)return {
    'Water shortage':'Water ran short. Choose who takes 1 Harm and Exhaustion.',
    'Prolonged hunger':'Six or more nights without food. Choose who takes 1 Harm.',
    'Cold exposure':'The camp lacked protection from the cold. Choose who takes 1 Harm.',
  }[s.campQueue[0]];
  if(s.phase==='nightEnd'&&s.hunger>=3)return 'Hunger blocks natural healing. Eat a meal to reset the hunger count.';
  if(s.phase==='pace'&&s.post&&s.region<3)return 'Choose a branch and a pace, or stay at the post.';
  if(s.phase==='cellar')return 'Floodwater reached the bottom shelf of an abandoned tollhouse. Spend time or progress to look inside.';
  if(s.phase==='bell')return 'A river spirit offers payment for clearing a drain.';
  if(s.phase==='end')return s.end;
  return '';
}
const gearEffects={
  rope:'Secures loads in wind and opens safer crossings.',
  tarp:'Keeps the camp dry in rain and protects cargo in some incidents.',
  cookpot:'Boils unsafe water, lets you search on dry routes, and warms camp where fuel is available.',
  tools:'Enables repairs with a Repair Bundle and opens some crossing shortcuts.',
  repair:'Two repair charges. Keep Carpenter’s Tools to use them.',
  wheel:'Prevents or clears one marked wheel or axle damage.',
  medicine:'Two treatments. Each clears Fever or heals 2 Harm, including a down traveler.',
  rolls:'Prevents nightly cold exposure.',
  bow:'Three shots. Spend one for advantage when hunting or to make a ranged attack.',
  spear:'Removes the unarmed penalty and can turn aside an ash ram.',
  salt:'Two charges for bargaining with spirits and some gatekeepers.',
  chart:'Helps with navigation and Survey checks.',
  snow:'Prevents the snow progress penalty on foot.',
};
function actionNote(s,id){
  if(s.interrupt||s.phase==='end')return '';
  if(id==='refill')return 'Refillable containers come with your outfit. Refilling uses no chore. Every 4 Water takes one cargo slot.';
  if(s.phase==='pace'&&!s.interrupt){
    const [pace,route]=id.split(':');
    const info=paceInfo[pace];
    if(info){
      const [distance,risk,chores]=info;
      const riskLabel=risk===1?'1':`1–${risk}`;
      const extras=pace==='Push'?'. +1 Water tonight':pace==='Stay'&&s.post?'. No trail incident while staying at a post':'';
      const branchNotes=route===undefined?'':routes[s.region][Number(route)][3]?' · Game to hunt':' · No game';
      return `${distance} base progress · Incident on d6 ${riskLabel} · ${chores} chores${branchNotes}${extras}.`;
    }
  }
  if(s.phase==='camp')return {
    food:'Costs 1 chore. 4 Food on success, 3 and 1 Harm at cost, or 1 on a setback. Scant forage limits success to 3.',
    hunt:'Costs 1 chore and 1 Ammo. Roll with advantage. Uses the same rewards and risks as Gather Food.',
    water:'Costs 1 chore. Find a small source and boil it. The amount is limited by room in your load.',
    warm:'Costs 1 chore. Requires fuel and a cookpot. Protects everyone from cold tonight.',
    survey:'Costs 1 chore. A Scout token helps with navigation or lets you reroll the incident die.',
    upkeep:'A Water shortage causes 1 Harm and Exhaustion tonight.',
  }[id]??'';
  if(id.startsWith('buy:')||id.startsWith('discount:')){
    const item=id.split(':')[1];
    return gearEffects[item]??(item==='food'?'Covers two nights of meals for the whole crew.':'Adds three arrows, up to six total.');
  }
  return '';
}
function phaseNotes(s){
  if(s.interrupt)return [];
  if(s.phase==='pace'){
    const weather={Hot:'Heat adds 1 Water to tonight’s cost.',Rain:'Rain blocks recovery without a tarp, roof, or dry shelter.',
      Fog:'Fog gives disadvantage on navigation checks.',Wind:has(s,'rope')?'Rope holds the load in wind.':'Without Rope, pushing in wind costs 1 progress.',
      Cold:'Cold deals 1 Harm unless you have insulated rolls, a roof, or a warm camp.',
      Snow:'Snow reduces travel by 1 progress unless you’re on foot with snow shoes. It also applies cold exposure.'};
    return [weather[s.weather]].filter(Boolean);
  }
  if(s.phase==='camp'){
    const {water,cold,coldSafe,dry}=nightly(s);
    const values=[];
    if(!s.destination)values.push(`${waterSource(s)} · Room for ${waterRoom(s)} more Water.${s.chores>0?' You can repeat chores while time remains.':''}`);
    if(s.food===0)values.push(s.hunger>=5?'Without Food tonight, someone takes 1 Harm.':s.hunger>=2?'Without Food tonight, hunger blocks natural healing.':'Missing this meal causes no immediate Harm. After 3 missed meals, healing stops. Harm starts on the sixth night.');
    if(s.water<water)values.push('You are short of Water. Refill or search before paying upkeep to avoid 1 Harm and Exhaustion.');
    if(!dry)values.push('Rain will block recovery. A tarp or a roof keeps camp dry.');
    if(cold&&!coldSafe)values.push('Cold will deal 1 Harm. Warm Camp, a roof, or insulated rolls prevents it.');
    if(s.crew.some(p=>p.fever&&p.harm<4))values.push('Fever deals 1 Harm tonight unless treated.');
    return values;
  }
  if(['outfit','arrival'].includes(s.phase))return [`Prices vary by post. Well water is free, and there’s room for ${waterRoom(s)} more Water.`];
  if(s.phase==='gate')return ['An equipment option can bypass the check. A blocked crossing can cost a day.'];
  return [];
}
function actions(s,panel){
  const leadId=lead();
  if(s.crew.length>1&&['story','incident','gate','camp','upkeep','fight','cellarShelf','bell','bellNews','cellarDemand'].includes(s.phase)&&!s.interrupt){
    const input=select(able(s).map(i=>[i,`${s.crew[i].name} · ${traits.map(t=>s.crew[i].stats[t]).join('/')}`]),leadId);
    input.onchange=()=>{leader=Number(input.value);render();screen.querySelector('.stage select')?.focus();};
    panel.append(field('Lead traveler (Grit / Sense / Heart)',input));
  }
  if(s.scout&&['incident','gate','camp'].includes(s.phase)&&!s.interrupt){
    const input=node('input');input.type='checkbox';input.checked=scout;input.onchange=()=>scout=input.checked;
    const row=node('label',undefined,'checkbox');row.append(input,document.createTextNode('Spend Scout on this navigation check'));panel.append(row);
  }
  const all=choices(s,{who:leadId});
  const add=(parent,list)=>{
    for(const x of list){
      const b=button(x.label,()=>move(x.id),'wide'+(['weather','embark','move','cross','camp','upkeep','night','done','keep'].includes(x.id)?' primary':''));
      b.disabled=!x.ok;b.dataset.action=x.id;
      const explanation=x.detail||actionNote(s,x.id);
      if(explanation){
        const row=node('div',undefined,'action-note');
        const detail=node('small',explanation);
        detail.id='effect-'+x.id.replace(/[^a-z0-9_-]/gi,'-');
        b.setAttribute('aria-describedby',detail.id);
        row.append(b,detail);parent.append(row);
      }else parent.append(b);
    }
  };
  const main=node('div',undefined,'actions');
  if(['outfit','arrival'].includes(s.phase)&&!s.interrupt){
    add(main,all.filter(x=>/^(samples|starter|offer|embark|camp|refill|refill-small)$/.test(x.id)&&(x.ok||['embark','camp'].includes(x.id))));
    const trade=node('details');
    trade.open=s.phase==='arrival'||s.items.length===0;
    trade.append(node('summary',`Post trade · ${s.crowns} crowns`));
    const list=node('div',undefined,'actions');
    add(list,all.filter(x=>!(/^(samples|starter|offer|embark|camp|refill|refill-small|drop:|lose:|seed:|freight-)/.test(x.id))&&x.ok));
    if(!list.children.length)list.append(node('p','No affordable trades.','muted'));
    trade.append(list);main.append(trade);
    if(s.commerce){
      const market=node('details');
      market.open=freightOpen;
      market.ontoggle=()=>{freightOpen=market.open;};
      market.append(node('summary',`Freight market · ${s.commerce.margin} crowns net on sales`));
      const news=marketNews(s,s.region);
      if(news)market.append(node('p',news,'muted'));
      if(marketDevelopment(s,s.region)>=12)market.append(node('p','A second stall is open. Larger lots are available.','muted'));
      const goods=node('div',undefined,'actions');
      add(goods,all.filter(x=>/^freight-(buy|sell):/.test(x.id)));
      market.append(goods);main.append(market);
    }
    const pack=node('details');pack.open=load(s)>capacity(s);
    pack.append(node('summary','Repack or leave cargo'));
    const packList=node('div',undefined,'actions');
    add(packList,all.filter(x=>/^(drop:|lose:|seed:|freight-drop:)/.test(x.id)&&x.ok));pack.append(packList);main.append(pack);
  }else add(main,all.filter(x=>x.ok||s.phase==='story'));
  panel.append(main);
}
function render(focus=false){
  if(!game){renderSetup();return;}
  const s=game;
  const status=summary(s);
  const toolbar=node('nav',undefined,'toolbar');
  toolbar.setAttribute('aria-label','Expedition tools');
  toolbar.append(button('Oracle / skill check',()=>rulings('oracle')),button('Trail journal',journal),button('Save & reset',savePanel));
  toolbar.firstChild.disabled=['end','outfit'].includes(s.phase)||!!s.interrupt;
  const panel=node('section',undefined,'panel stack stage');panel.tabIndex=-1;
  const overloaded=load(s)>capacity(s);
  const titleText=s.interrupt?interruptTitle[s.interrupt.kind]:overloaded&&s.phase!=='end'?'Repack the load':s.phase==='story'?storyScene(s)?.title:title[s.phase];
  panel.append(node('h2',titleText));
  if(overloaded&&s.phase!=='end')panel.append(node('p',`Leave ${load(s)-capacity(s)} slot(s) of cargo before proceeding.`));
  const details=sceneText(s);
  if(details)panel.append(node('p',details));
  for(const explanation of phaseNotes(s))panel.append(node('p',explanation,'muted'));
  const region=Math.min(2,s.region);
  if(s.reports[region]&&['outfit','arrival','pace'].includes(s.phase)){
    panel.append(node('p',`Trail report · ${regions[region]}: ${book.reports[region][s.reports[region]-1]}`,'muted'));
  }
  if(s.phase==='end'){
    const rows=score(s);
    if(rows.length){
      panel.append(node('h3',`${rows.reduce((a,x)=>a+x[1],0)} victory points`));
      const totals=node('table');
      for(const [label,value] of rows){const row=node('tr');row.append(node('td',label),node('td',String(value)));totals.append(row);}
      panel.append(totals);
    }
    panel.append(button('New expedition',reset,'primary'));
  }else actions(s,panel);
  const recent=s.log.at(-1);
  if(s.stories?.aftermath&&!['outfit','dawn','story'].includes(s.phase))panel.append(node('p',s.stories.aftermath,'muted'));
  else if(recent&&!['outfit','dawn'].includes(s.phase))panel.append(node('small',recent.message));
  const grid=node('div',undefined,'grid');grid.append(panel,inventory(s));
  screen.replaceChildren(status,toolbar,grid);
  if(focus)panel.focus({preventScroll:true});
}
function journal(){
  const body=node('div',undefined,'stack');
  const list=node('ol',undefined,'journal');
  for(const item of [...game.log].reverse())list.append(node('li',`Day ${item.day} · ${item.message}`));
  if(!list.children.length)body.append(node('p','No trail events recorded.'));
  body.append(list);open('Trail journal',body);
}
const consequences=[['objective','Objective or narrative consequence'],['food','Lose 1 Food'],['water','Lose 1 Water'],
  ['harm','Lead takes 1 Harm'],['exhaustion','Lead takes Exhaustion'],['progress','Lose 1 progress']];
function rulings(mode){
  const body=node('div',undefined,'stack');
  const tabs=node('div',undefined,'dialog-tabs');
  for(const [id,label] of [['oracle','Yes / no'],['skill','Party skill'],['prompts','Prompts']]){
    const b=button(label,()=>rulings(id),id===mode?'primary':'');b.setAttribute('aria-pressed',String(id===mode));tabs.append(b);
  }
  body.append(tabs);
  if(mode==='prompts'){
    const tableRows=book.rules[9].filter(x=>/^\| [1-6] \|/.test(x)).map(x=>x.replace(/^\| /,'').split(' | '));
    const roll=button('Roll a person, place, and trouble',()=>{
      const dice=Array.from({length:3},()=>Math.floor(Math.random()*6));
      const answer=dice.map((d,i)=>tableRows[d]?.[i+1]).join(' • ');
      const next=structuredClone(game);next.log.push({day:game.day,message:'Oracle prompts • '+answer});save(next);result.textContent=answer;
    },'primary');
    const result=node('p',undefined,'check-result');result.setAttribute('role','status');
    const reaction=button('Roll a reaction',()=>{
      const d=1+Math.floor(Math.random()*6);
      const row=book.rules[14].find(line=>line.startsWith('| '+d+' |')&&line.split(' | ').length===2);
      const answer=row?.split(' | ')[1]??'Ask the oracle about their intentions.';
      const next=structuredClone(game);next.log.push({day:game.day,message:'Reaction • '+answer});save(next);result.textContent=answer;
    });
    body.append(roll,reaction,result);open('Oracle / skill check',body);return;
  }
  const form=node('form',undefined,'stack');
  const question=node('input');question.required=true;question.maxLength=180;
  form.append(field(mode==='oracle'?'Yes/no question':'Task or risk',question));
  let odds,who,trait,edge,help,cost,setback;
  if(mode==='oracle'){
    odds=select([['unlikely','Unlikely · 16+'],['even','Even · 11+'],['likely','Likely · 6+']],'even');
    form.append(field('Odds of yes',odds),node('small','Use established facts first. Repeating a question returns the same answer.'));
  }else{
    const option=()=>select(consequences,'objective');
    who=select(able(game).map(i=>[i,game.crew[i].name]),lead());
    trait=select(traits,'Sense');edge=select([['none','Normal'],['adv','Advantage'],['dis','Disadvantage']]);
    help=select([['none','No helper'],...able(game).map(i=>[i,game.crew[i].name])]);
    cost=option();setback=option();
    form.append(field('Lead traveler',who),field('Trait',trait),field('Situation',edge),field('Helper',help),field('Cost on 8–11',cost),field('Setback on 7 or less',setback),
      node('small','Describe the objective before rolling. A helper shares personal harm or exhaustion on a setback.'));
  }
  const submit=node('button',mode==='oracle'?'Ask the oracle':'Roll the check','primary');submit.type='submit';
  const result=node('p',undefined,'check-result');result.setAttribute('role','status');result.hidden=true;
  form.append(submit,result);
  form.onsubmit=e=>{
    e.preventDefault();
    try{
      const params={question:question.value};
      if(mode==='oracle')params.odds=odds.value;
      else Object.assign(params,{who:Number(who.value),trait:trait.value,edge:edge.value,help:help.value==='none'?null:Number(help.value),cost:cost.value,setback:setback.value});
      const {next,answer}=decide(game,params);
      save(next);result.textContent=answer;render();
      if(mode==='skill')submit.disabled=true;
    }catch(err){result.textContent=err.message;}
    result.hidden=false;
  };
  body.append(form);open('Oracle / skill check',body);
}
function savePanel(){
  const panel=node('div',undefined,'stack');
  panel.append(node('p','Each action is saved on this device in the current browser. An offline copy is available after the first successful online load.'));
  panel.append(button('Download save backup',()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(game)],{type:'application/json'}));
    const a=node('a');a.href=url;a.download='seed-wagon-save.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }));
  panel.append(button('Start over…',reset));open('Save & reset',panel);
}
function reset(){
  const panel=node('div',undefined,'stack');
  panel.append(node('p','Starting over removes the current expedition from this browser.'));
  panel.append(button('Remove current expedition and start over',()=>{
    try{localStorage.removeItem(SAVE);}catch{note('The browser could not remove its saved data.');}
    game=null;modal.close();render();
  },'primary'));
  open('Start a new expedition?',panel);
}
function rulebook(){
  const body=node('div');
  const appRules=node('details');
  appRules.append(node('summary','Current campaign rules'),node('p','New Standard expeditions have 25 days and need at least one sound seed crate. Roadside stories can change post prices and demand. A full freight lot uses one cargo slot. Selling to a post increases its trade over time.'));
  body.append(appRules);
  for(const [page,lines] of book.rules.entries()){
    const sub=node('details',undefined,'rule-page');
    sub.append(node('summary',`${page+2}. ${lines[0]}`));
    let table=null, columns=0;
    for(const line of lines.slice(1)){
      if(!line)continue;
      if(line.startsWith('| ')){
        const values=line.slice(2).split(' | ');
        const start=!table||columns!==values.length||/^(Weather|Pace|Region|Post|d6|Remember|Look up|Gear or help|d20 \+ trait) \|/.test(line.slice(2));
        if(start){table=node('table');columns=values.length;const scroll=node('div',undefined,'table-scroll');scroll.append(table);sub.append(scroll);}
        const row=node('tr');for(const v of values)row.append(node(start?'th':'td',v));table.append(row);
      }else{
        table=null;
        if(line.startsWith('> ')){
          const [label,href]=line.slice(2).split(' | ');
          const a=node('a',label,'source');a.href=href;a.target='_blank';a.rel='noopener noreferrer';const p=node('p');p.append(a);sub.append(p);
        }else sub.append(node(line.startsWith('# ')?'h3':'p',line.replace(/^[!#$] /,'')));
      }
    }
    if(page===22)sub.append(node('p','The app uses the same Delapouite wagon illustration for its icons, recolored and placed on a dark background.'));
    body.append(sub);
  }
  open('Rulebook',body);
}

$('close').addEventListener('click',()=>modal.close());
$('rules').addEventListener('click',rulebook);
setupInstallButton($('install'),{name:'The Last Seed Wagon'});
try{
  const response=await fetch('./book.json');
  if(!response.ok)throw new Error('Rulebook unavailable. Reload while online to finish setup.');
  book=await response.json();
  readSave();
  render();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}catch(err){screen.replaceChildren(node('p',err.message));}
