import {freightManifest,marketNews,marketDevelopment} from './trail-trade.mjs';
import {storyScene} from './trail-stories.mjs';
import {setupInstallButton} from '../../install.mjs';
import {newFrontier,scene,getOptions,step,plan,recommendations,location,season,nextWeather,load,capacity,upkeep,waterSpace,able,rule,challengeSeed,normalLimit,deliveryMinimum} from './frontier-engine.mjs';
import {goods,gear,towns,roads,terrain,adjacent,otherEnd,contracts,professions} from './frontier-world.mjs';

const storage='mundus.seed-wagon.frontier.v1';
const $=id=>document.getElementById(id);
const screen=$('screen');
const modal=$('modal');
const el=(name,text,cls)=>{
  const node=document.createElement(name);
  if(text!==undefined)node.textContent=text;
  if(cls)node.className=cls;
  return node;
};
const btn=(label,fn,cls)=>{
  const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;
};
const field=(label,input)=>{
  const wrap=el('label');wrap.append(el('span',label),input);return wrap;
};
const select=(values,selected)=>{
  const input=el('select');
  for(const entry of values){
    const [value,label]=Array.isArray(entry)?entry:[entry,entry];
    const choice=el('option',label);choice.value=value;input.append(choice);
  }
  if(selected!==undefined)input.value=selected;
  return input;
};
const stat=(title,value)=>{
  const group=el('div');group.append(el('span',title),el('strong',value));return group;
};
let data={active:0,slots:[null,null,null]};
let lead;
const openGroups=new Set();
function notice(text){
  $('notice').textContent=text;
  $('notice').hidden=!text;
}
try {
  const stored=JSON.parse(localStorage.getItem(storage)??'null');
  if(stored?.slots?.length===3&&[0,1,2].includes(stored.active))data=stored;
}catch{notice('Frontier saves could not be read.');}
const state=()=>data.slots[data.active];
function commit(next){
  try{localStorage.setItem(storage,JSON.stringify(next));data=next;notice('');return true;}
  catch{notice('This browser could not save the action. Free up storage and try again.');return false;}
}
function save(s){
  const next={...data,slots:[...data.slots]};
  next.slots[next.active]=s;
  return commit(next);
}
function open(title,body){
  $('modal-title').textContent=title;
  $('modal-body').replaceChildren(body);
  if(!modal.open)modal.showModal();
}
function section(title,content){
  const p=el('section',undefined,'panel stack');p.append(el('h2',title),content);return p;
}
const setupModes=[
  ['Crossing',`Long crossing · Normal · ${normalLimit} days`],
  ['Career','Caravan career · open-ended'],
  ['Challenge','Seeded challenge · 75 days'],
];
function setup(){
  const form=el('form',undefined,'panel stack frontier-card frontier-setup');
  form.append(el('h2',`New campaign in Slot ${data.active+1}`));
  const mode=select(setupModes,'Crossing');
  const contract=select(Object.entries(contracts).map(([id,[name]])=>[id,name]));
  const desc=el('p',contracts[contract.value][1],'muted');
  contract.onchange=()=>desc.textContent=contracts[contract.value][1];
  const seed=el('input');seed.maxLength=60;
  seed.placeholder='Leave blank for a random route seed';
  const custom=el('fieldset',undefined,'stack');
  custom.append(el('legend','Travelers (choose one to four)'));
  const roster=['Ada Flint · Scout','Bram Pike · Cook','Lena Vale · Wheelwright','Oren Reed · Drover','Tess Fen · Broker','Kit Moss · Healer'];
  const inputs=roster.map((label,i)=>{
    const checkbox=el('input');checkbox.type='checkbox';checkbox.checked=i<4;
    const row=el('label',undefined,'checkbox');row.append(checkbox,document.createTextNode(label));custom.append(row);
    return checkbox;
  });
  mode.onchange=()=>{
    if(mode.value==='Challenge'){seed.value=challengeSeed;contract.value='seed';desc.textContent=contracts.seed[1];}
    else if(seed.value===challengeSeed)seed.value='';
    for(const [i,input] of inputs.entries()){
      if(mode.value==='Challenge')input.checked=i<4;
      input.disabled=mode.value==='Challenge';
    }
    seed.readOnly=mode.value==='Challenge';
    contract.disabled=mode.value==='Challenge';
  };
  const submit=el('button','Start campaign','primary');submit.type='submit';
  form.append(field('Campaign',mode),field('Contract',contract),desc,field('Seed',seed),custom,submit);
  form.onsubmit=event=>{
    event.preventDefault();
    try{
      if(save(newFrontier(mode.value,contract.value,seed.value,{roster:inputs.flatMap((a,i)=>a.checked?[i]:[])})))render();
    }catch(err){notice(err.message);}
  };
  screen.replaceChildren(form);
}
function slots(){
  const container=el('div',undefined,'stack');
  for(const [i,s] of data.slots.entries()){
    const title=s?`Slot ${i+1}: ${s.mode} · Day ${s.day} · ${location(s)}`:`Slot ${i+1}: empty`;
    const row=el('div',undefined,'panel stack');
    row.append(btn(title,()=>{
      if(commit({...data,active:i})){lead=undefined;openGroups.clear();modal.close();render();}
    },i===data.active?'primary':''));
    if(s)row.append(btn('Clear this slot…',()=>{
      const warning=el('div',undefined,'stack');
      warning.append(el('p',`Delete the expedition and records in Slot ${i+1}?`),btn('Delete campaign',()=>{
        const next={...data,slots:[...data.slots]};next.slots[i]=null;
        if(commit(next)){modal.close();render();}
      },'primary'));
      open('Delete campaign?',warning);
    }));
    container.append(row);
  }
  open('Save slots',container);
}
function perform(id){
  try{
    const s=state();
    if(save(step(s,id,lead))){
      if(id.startsWith('road:')||id.startsWith('guide:'))openGroups.clear();
      render();
    }
  }catch(err){notice(err.message);}
}
function bulkOptions(options,phase){
  const panel=el('div',undefined,'stack');
  const action=(option)=>{
    const line=el('div',undefined,'action-line');
    const b=btn(option.label,()=>perform(option.id),`wide${/^(road:|pace:Steady$|night$|water:max$)/.test(option.id)?' primary':''}`);
    b.disabled=!option.enabled;
    b.dataset.action=option.id;
    line.append(b,el('small',option.detail));
    return line;
  };
  if(!['town','delivery'].includes(phase)||load(state())>capacity(state())){
    const form=el('div',undefined,'actions');for(const option of options)form.append(action(option));panel.append(form);return panel;
  }
  const main=el('div',undefined,'actions');
  const groups=[
    ['Trade',/^(buy|sell):/],['Freight market',/^freight-(buy|sell):/],['Outfitting and team',/^(gear:|buy-team|pack-team|spare-team|wagon|repair-town)/],
    ['Guide and scout',/^(guide|survey):/],['Cache cargo',/^(stash|retrieve):/],
    ['Caravan contracts',/^contract:/],['Recruit travelers',/^hire:/],
  ];
  for(const option of options.filter(item=>!groups.some(([,pattern])=>pattern.test(item.id))))main.append(action(option));
  panel.append(main);
  for(const [name,pattern] of groups){
    const match=options.filter(item=>pattern.test(item.id));
    if(!match.length)continue;
    const details=el('details');details.open=openGroups.has(name);
    details.ontoggle=()=>{if(details.open)openGroups.add(name);else openGroups.delete(name);};
    const form=el('div',undefined,'actions');
    for(const item of match)form.append(action(item));
    details.append(el('summary',name));
    if(name==='Freight market'){
      const s=state(),news=marketNews(s,s.town);
      if(news)details.append(el('p',news,'muted'));
      details.append(el('p',marketDevelopment(s,s.town)>=12?
        'A second stall is open. Larger lots are available.':'Sell freight here to help open a second stall.','muted'));
    }
    details.append(form);panel.append(details);
  }
  return panel;
}
function overview(s){
  const content=el('div',undefined,'stack');
  const grid=el('div',undefined,'stats');
  grid.append(stat('Food',s.cargo.food),stat('Water',s.cargo.water),stat('Crowns',s.crowns),stat('Wagon',s.cart?s.damage+'/3 damage':'On foot'),
    stat('Team',s.team+(s.spare?' + spare':'')),stat('Load',load(s)+' / '+capacity(s)));
  content.append(grid);
  const heading=`${s.job.name} → ${towns[s.job.dest].name}`;
  content.append(el('h3',heading),el('p',`${s.job.remaining}/${s.job.total} contract units · Due Day ${s.job.due}${s.job.finished?' · Delivered':''}`, 'muted'));
  if(s.normalRules&&!s.job.finished)content.append(el('small',`Win: deliver at least ${deliveryMinimum(s)} units by the contract deadline.`));
  if(!s.job.picked)content.append(el('small','Look for the missing caravan’s marker on the travel screen.'));
  if(s.hunger)content.append(el('small',`Hunger ${s.hunger}. Natural healing stops at 3. Harm begins at 6.`));
  const pack=el('details');
  pack.append(el('summary','Other cargo and equipment'));
  const description=el('div');
  for(const [id,n] of Object.entries(s.cargo))if(n>0&&!['food','water'].includes(id))description.append(el('span',`${goods[id].name} × ${n}`,'pill'));
  for(const freight of freightManifest(s))description.append(el('span',freight,'pill'));
  if(s.fresh)description.append(el('span',`Fresh game × ${s.fresh}`,'pill'));
  for(const item of s.gear)description.append(el('span',gear[item][0],'pill'));
  pack.append(description);content.append(pack);
  return content;
}
function crew(s){
  const list=el('div',undefined,'frontier-crew');
  for(const p of s.crew){
    const row=el('div');
    row.append(el('strong',p.name),el('p',`${p.role} · ${p.harm}/4 Harm${p.harm===4?' · Down':''}`,'muted'));
    const [skill,effect,aim]=professions[p.role];
    row.append(el('small',p.roleLevel>=3?`${effect} +1 to ${skill} specialty checks.`:`${effect} Goal: ${aim} (${p.roleLevel}/3).`));
    list.append(row);
  }
  return list;
}
function campNote(s){
  const {food,water,hot,pushed,extra}=upkeep(s);
  const foodParts=['1 crew',...(extra?['1 passengers or herd']:[]),...(s.spare?['1 spare-team feed']:[])];
  const waterParts=['1 crew',...(hot?['1 heat']:[]),...(pushed?['1 Push']:[]),...(extra?['1 passengers or herd']:[])];
  const list=el('ul',undefined,'camp-breakdown');
  list.append(el('li',`${food} Food = ${foodParts.join(' + ')}`),el('li',`${water} Water = ${waterParts.join(' + ')}`));
  if(s.cargo.water<water)list.append(el('li','Water shortage will cause 1 Harm tonight.'));
  if(s.cargo.food<food)list.append(el('li',s.hunger>=5?'Hunger will cause 1 Harm tonight.':'Eating resets consecutive missed meals.'));
  if(s.normalRules&&extra&&((s.cargo.water<water&&(s.thirst??0)>=1)||(s.cargo.food<food&&s.hunger>=4)))list.append(el('li','The prolonged shortage will cost one passenger or herd unit tonight.'));
  if(s.weather==='Snow'&&!upkeep(s).shelter)list.append(el('li','Cold will cause 1 Harm. Make a fire or use insulated rolls.'));
  return list;
}
function map(){
  const s=state();
  const layout=el('div',undefined,'stack');
  const trip=plan(s);
  layout.append(el('p',`${trip.days} days at Steady pace on the route shown, before delays.`));
  if(trip.dry)layout.append(el('small',`Dry stretch ahead: ${terrain[trip.dry][0]}. Carry water in advance or bring a cookpot to search.`));
  const chain=el('ol');
  for(const {road,to,distance} of trip.next)chain.append(el('li',`${towns[to].name} · ${distance} progress · ${recommendations(road)}`));
  layout.append(chain);
  const grid=el('div',undefined,'frontier-map');
  const details=el('div',towns[s.town].description,'panel stack');
  for(const town of towns){
    const b=btn(town.name,()=>{
      const lines=el('ul');
      for(const road of adjacent(town.id)){
        const land=terrain[road.land];
        const target=towns[otherEnd(road,town.id)].name;
        lines.append(el('li',`${target} · ${road.distance} progress · ${land[0]} · ${land[1]} water. ${recommendations(road)}.`));
      }
      details.replaceChildren(el('h3',town.name),el('p',town.description),
        el('p',`Local supply: ${goods[town.cheap].name}. Local demand: ${goods[town.wanted].name}.`),lines);
      details.scrollIntoView({block:'nearest'});
    });
    if(town.id===s.town)b.setAttribute('aria-current','location');
    if(town.id===s.job.dest)b.dataset.destination='';
    if(trip.next.some(item=>item.to===town.id))b.dataset.hint='';
    grid.append(b);
  }
  layout.append(el('h3','Town map'),grid,details);
  open('Route planner',layout);
}
function journal(){
  const entries=el('ol',undefined,'journal');
  for(const event of [...state().log].reverse())entries.append(el('li',`Day ${event.day} · ${event.text}`));
  open('Travel journal',entries);
}
function records(){
  const slot=state();
  const panel=el('div',undefined,'stack');
  panel.append(el('p',`Seed: ${slot.seed} · Renown: ${slot.renown} · Freight margin: ${slot.margin+(slot.commerce?.margin??0)} crowns`));
  for(const award of slot.awards)panel.append(el('span',award,'pill'));
  const all=data.slots.flatMap((s,i)=>(s?.records??[]).map(r=>({...r,slot:i+1,mode:s.mode})));
  const list=el('ul',undefined,'journal');
  for(const r of all.sort((a,b)=>b.score-a.score||a.days-b.days)){
    list.append(el('li',`${r.name} · ${r.score} points · ${r.days} days · ${r.recovered}/${r.total} delivered · ${r.survivors} crew · ${r.freight} crowns freight · ${r.mode}, Slot ${r.slot}`));
  }
  if(!all.length)list.append(el('li','No deliveries recorded yet.'));
  panel.append(list);
  open('Expedition records',panel);
}
function oracle(){
  const s=state();
  const form=el('form',undefined,'stack');
  const question=el('input');question.required=true;question.maxLength=160;
  const type=select(['Oracle','Party check']);
  const odds=select(['Unlikely','Even','Likely'],'Even');
  const trait=select(['Grit','Sense','Heart']);
  const oddsRow=field('Odds of yes',odds);
  const traitRow=field('Trait',trait);traitRow.hidden=true;
  const result=el('p');result.setAttribute('role','status');
  type.onchange=()=>{oddsRow.hidden=type.value!=='Oracle';traitRow.hidden=type.value!=='Party check';};
  const submit=el('button','Roll','primary');submit.type='submit';
  form.append(field('Method',type),field('Question or task',question),oddsRow,traitRow,submit,result,
    el('small','Choose the odds before rolling. Use the result to rule on the situation at the table.'));
  form.onsubmit=event=>{
    event.preventDefault();
    try{
      const answer=rule(state(),{question:question.value,odds:type.value==='Oracle'?odds.value:null,trait:trait.value,lead});
      if(save(answer.next)){result.textContent=answer.answer;render();}
    }catch(err){result.textContent=err.message;}
  };
  if(s.phase==='end')return;
  open('Oracle and party checks',form);
}
function help(){
  const p=el('div',undefined,'stack');
  for(const [heading,body] of [
    ['Travel','Choose a road in town. On the road, select a pace, handle any incident, and use camp chores before paying for the night. Use the planner to prepare for water and crossings.'],
    ['Survival','Refill free where water is safe or can be boiled. Dry roads require a search. Pay 1 Food and 1 Water for the crew, plus any weather, pace, or contract costs. At six consecutive missed meals, hunger starts dealing Harm.'],
    ['Normal difficulty',`Deliver at least ${normalDelivery} contract units on time. A second Push in a row raises incident risk and can strain the team. Use a slower pace to break the streak. Passengers and herds lose units after two consecutive water shortages or five consecutive missed meals.`],
    ['Checks','Roll d20 plus the leading traveler’s trait. 12+ succeeds, 8–11 succeeds at a cost, and 7 or lower is a setback. Advantage keeps the higher die, and disadvantage keeps the lower.'],
    ['Seed relief','New Normal seed crossings need five sound units by Day 96. Roadside stories can put cargo at risk, so consider buying freight that helps you make safer choices.'],
    ['Freight','Buy where a product is plentiful and sell where it is wanted. Recent purchases raise prices and recent sales lower them. Sell twelve freight units at a post to open a second stall.'],
    ['Contracts and career','Delivery pays for what arrives. Late delivery earns less. A one-way Crossing has a season deadline. In Career, complete shorter jobs, trade, and overwinter. All save slots are local to this browser.'],
    ['Shared challenge','The seeded challenge fixes the starting crew, contract, and scenario seed. Compare time, score, survivors, and freight margin with another run of the same challenge. Different choices can change subsequent rolls.'],
  ])p.append(el('h3',heading),el('p',body));
  p.append(el('small','Rules references and illustration credits are in the original game’s Rulebook.'));
  open('Frontier rules',p);
}
function render(){
  const s=state();
  if(!s){setup();return;}
  const header=el('div',undefined,'panel stack frontier-card');
  header.append(el('strong',`Day ${s.day}${s.limit?' / '+s.limit:''} · ${season(s)} · ${location(s)}`));
  if(s.road!==null){
    const r=roads[s.road];
    const progress=el('progress');progress.value=s.distance;progress.max=r.distance;
    progress.setAttribute('aria-label','Current road progress');
    header.append(progress,el('small',`${towns[s.town].name} → ${towns[s.to].name} · ${s.distance}/${r.distance} progress`,'frontier-segment'));
  }
  const bar=el('nav',undefined,'toolbar tool-row');
  bar.setAttribute('aria-label','Campaign tools');
  bar.append(btn('Route planner',map),btn('Journal',journal),btn('Records',records),btn('Oracle',oracle),btn('Rules',help));
  bar.children[3].disabled=s.phase==='end';
  const statuses={town:'In town',trail:'Choose a pace',incident:'Trail incident',obstacle:'Crossing ahead',camp:'Make camp',delivery:'Final delivery',end:'Campaign result'};
  const panel=el('div',undefined,'stack');
  const narrative=storyScene(s);
  const text=narrative?.text??scene(s);
  if(text)panel.append(el('p',text));
  if(s.phase==='end'){
    panel.append(el('p',s.endReason),btn('Open save slots',slots));
  }else{
    if(able(s).length>1){
      if(!able(s).some(p=>p.id===lead))lead=able(s)[0].id;
      const picker=select(able(s).map(p=>[p.id,`${p.name} · ${p.role} · ${p.stats.Grit}/${p.stats.Sense}/${p.stats.Heart}`]),lead);
      picker.onchange=()=>{lead=Number(picker.value);render();screen.querySelector('.lead-select select')?.focus();};
      const control=field('Lead traveler (Grit / Sense / Heart)',picker);control.className='lead-select';panel.append(control);
    }
    if(s.phase==='trail'){
      const weather=nextWeather(s);
      const reason={Heat:' Adds 1 Water to camp upkeep.',Snow:' Costs 1 progress without a guide. Protect camp against cold.',Rain:' A roof or tarp protects the load and allows recovery.'}[weather]??'';
      panel.append(el('p',`Today’s weather: ${weather}.${reason}`,'muted'));
    }
    if(s.phase==='camp')panel.append(el('small',`${s.weather} · ${s.chores} chores · Room for ${waterSpace(s)} Water`),campNote(s));
    if(load(s)>capacity(s))panel.append(el('p',`Repack ${load(s)-capacity(s)} slots before continuing.`));
    panel.append(bulkOptions(getOptions(s,lead),s.phase));
  }
  if(s.stories?.aftermath&&s.phase!=='story')panel.append(el('p',s.stories.aftermath,'muted'));
  else if(s.log.length)panel.append(el('small',s.log.at(-1).text));
  const sidebar=el('aside',undefined,'stack');
  sidebar.append(section('Supplies and contract',overview(s)),section('Crew',crew(s)));
  const quick=el('div',undefined,'stats');
  quick.append(stat('Food',s.cargo.food),stat('Water',s.cargo.water),stat('Crowns',s.crowns));
  header.append(quick);
  const grid=el('div',undefined,'frontier-grid');
  grid.append(section(narrative?.title??statuses[s.phase],panel),sidebar);
  screen.replaceChildren(header,bar,grid);
}

$('slots').onclick=slots;
$('close').onclick=()=>modal.close();
setupInstallButton($('install'),{name:'The Last Seed Wagon'});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();
