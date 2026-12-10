import {marketNotice} from './trail-trade.mjs';
// Each arc has an opening and a consequence at the next settlement.
export const stories = [
  {
    title:'The seam in the canvas', actor:'Iona Pell',
    opening:'A woman with a bent needle stops you at a runoff ditch. “I stitched the wagons that went through yesterday. Their covers held. Their crate seams didn’t.” She presses a thumb into the darkening wood beneath your load.',
    follow:'At the well, Iona is showing the postmaster an opened crate. Water has climbed the grain to its lid. She asks whether your load made it through and offers to introduce you to the growers.',
    helped:'Iona points out your dry seams to the growers. They put you first in line for the next wagon repair.',
    declined:'The growers have opened two ruined loads this morning. When you name Iona, the postmaster sends a runner back for her.',
    options:[
      {label:'Seal the crate seams with oilcloth', detail:'Use 1 Oilcloth. Keep the shipment dry and earn Iona’s trust.', cost:['cloth',1], friend:true},
      {label:'Unload and lash the seams above the runoff', detail:'Lose 1 progress and spend 1 Water on the crew. Iona helps.', cost:['water',1], delay:1, friend:true},
      {label:'Take the washout before the water rises', detail:'Sense check. On a setback, one shipment unit gets wet.', skill:'Sense', risk:'cargo'},
    ],
    demand:['cloth',2,'Word of the wet crates has driven up demand for oilcloth.'], reward:['crowns',2],
  },
  {
    title:'The empty lunch bell', actor:'Oren Vale',
    opening:'Someone is ringing a brass bell along the fence. It’s Oren, the keeper of a roadside school. Three children are waiting for a bread wagon that hasn’t come. One insists their father will be on it.',
    follow:'Oren finds you beside the flour sacks at the post. The children’s father is here, and the miller has cracked his last grinding stone. “We’re eating,” Oren says. “Just slower than we’d like.”',
    helped:'Oren kept your name on the meal list. He brings you bread before the next departure.',
    declined:'Oren recognizes your wagon. He offers a nod, then returns to measuring out the flour.',
    options:[
      {label:'Share two days of provisions', detail:'Give 2 Food. Oren promises to meet you at the post.', cost:['food',2], friend:true},
      {label:'Trade a brick of tea for their place in the bread queue', detail:'Use 1 Brick tea. Oren runs ahead to secure a place.', cost:['tea',1], friend:true},
      {label:'Question the teamsters up the road', detail:'Heart check. A setback costs 1 progress.', skill:'Heart', risk:'delay'},
    ],
    demand:['tea',1,'The flour queue has started trading in brick tea.'], reward:['food',3],
  },
  {
    title:'A bridge with two owners', actor:'Mara Tern',
    opening:'Mara stands on the near side of a bridge with a hammer. Her brother has pulled three planks from the far end. Both claim the other has been pocketing tolls. Your axle is too wide for the walking beam.',
    follow:'Mara has brought both toll ledgers to the clerk. One of them lists your wagon by name. “They can collect from me or from you,” she says, “depending on who tells this first.”',
    helped:'The clerk records that you repaired the bridge. Mara pays you from the toll chest.',
    declined:'The clerk takes your statement. Mara has a copy of the bridge bill for every wagon on the road.',
    options:[
      {label:'Drive new nails and offer to witness the count', detail:'Use 2 Iron nails. Avoid a check and earn Mara’s support.', cost:['nails',2], friend:true},
      {label:'Pay both tolls and keep them talking', detail:'Spend 4 crowns. Mara agrees to meet you at the post.', cost:['crowns',4], friend:true},
      {label:'Walk the load over in relays', detail:'Lose 1 progress. Grit check. On a setback, take wagon damage or Harm on foot.', delay:1, skill:'Grit', risk:'wagon'},
    ],
    demand:['nails',2,'Bridge repairs have made the post short on iron nails.'], reward:['crowns',4],
  },
  {
    title:'The lost registry', actor:'Sel Fen',
    opening:'A clerk named Sel has tied a bundle of papers to a fishing line. The rest of the crossing registry floats just under the ferry. Without the book, the keeper is charging every returning driver a second fare.',
    follow:'A line of wet pages hangs over the postmaster’s stove. Sel compares the names on your crate tags with the recovered receipts and calls the ferry keeper over.',
    helped:'Sel puts your sworn statement on the recovered page. The keeper refunds your witnesses from his own purse.',
    declined:'Sel has managed to dry half the registry. Your crew is waved through, but the quay merchants are still arguing over what they owe.',
    options:[
      {label:'Rewrite the ruined entries', detail:'Use 1 Ink bottle. Sel vouches for your wagon.', cost:['ink',1], friend:true},
      {label:'Buy back the ferry receipts', detail:'Spend 3 crowns to settle the dispute.', cost:['crowns',3], friend:true},
      {label:'Reach under the deck for the book', detail:'Grit check. A setback injures the lead traveler.', skill:'Grit', risk:'harm'},
    ],
    demand:['ink',2,'The clerk is buying ink to rebuild the ferry ledger.'], reward:['crowns',3],
  },
  {
    title:'The firekeeper’s bell', actor:'Nessa Rook',
    opening:'Nessa is hauling a cold iron bell up the grade by herself. A signal fire is burning where it shouldn’t. She says the bell tells Highbank to open the night gate, but its clapper snapped on the last alarm.',
    follow:'You hear Nessa before you see her. The bell is ringing a little flat. There’s a clean patch at the gate where the runners have started laying out covers for arriving loads.',
    helped:'Nessa brings you a receipt from the watch and talks the quartermaster into paying your crew.',
    declined:'Nessa has managed to borrow a bell from the drovers. She tells you to keep clear of the west tower when it rings.',
    options:[
      {label:'Fit a brass bell as a temporary signal', detail:'Use 1 Brass bell to get the warning out now.', cost:['bells',1], friend:true},
      {label:'Walk the signal up the ridge with Nessa', detail:'Lose 2 progress. The watch gets its warning.', delay:2, friend:true},
      {label:'Speak to the watch through the old horn line', detail:'Heart check. On a setback, lose 1 progress.', skill:'Heart', risk:'delay'},
    ],
    demand:['bells',2,'The watch is replacing damaged bells after the false alarm.'], reward:['crowns',3],
  },
  {
    title:'A child’s mark on the crate', actor:'Tamsin Holt',
    opening:'A boy with one mitten is searching a damaged wagon for a carved horse. Tamsin, his aunt, is trying to sort salvage from a broken load. She can keep him warm or finish covering the goods, but her hands are shaking.',
    follow:'Tamsin has laid the salvage on a blanket by the gate. The boy is putting a chalk horse on every crate whose owner he knows. One of them has your wagon mark underneath.',
    helped:'Tamsin recognizes the care you took on the ridge. She gives you her spare provisions and asks the child to walk you to the gate.',
    declined:'The boy still finds your wagon mark. Tamsin sends him back inside before the next squall reaches the gate.',
    options:[
      {label:'Give him a carved toy and help cover the load', detail:'Use 1 Carved toy. Tamsin remembers your help.', cost:['toys',1], friend:true},
      {label:'Make room for a short ride and a meal', detail:'Give 2 Food and lose 1 progress.', cost:['food',2], delay:1, friend:true},
      {label:'Sort the freight before the squall arrives', detail:'Sense check. On a setback, water spoils part of your shipment.', skill:'Sense', risk:'cargo'},
    ],
    demand:['toys',2,'Families at the shelter are trading for small carved toys.'], reward:['food',3],
  },
];

export function newStories(){return {seen:{},pending:null,follows:{},aftermath:null};}

export function beginStory(s,index,resume,post){
  if(!s.stories||s.stories.seen[index])return false;
  s.stories.seen[index]=true;
  s.stories.pending={index,resume,post};
  s.stories.aftermath=null;
  s.phase='story';
  return true;
}

export function storyScene(s){
  const p=s.stories?.pending;
  if(!p)return null;
  const arc=stories[p.index];
  return {title:arc.title,text:p.follow?arc.follow:arc.opening,actor:arc.actor};
}

export function storyActions(s,ops){
  const pending=s.stories.pending;
  const arc=stories[pending.index];
  function finish(){
    s.stories.pending=null;
    s.phase=pending.resume;
  }
  if(pending.follow){
    const result=pending.friend?arc.helped:arc.declined;
    return [{id:'story-follow',label:'Hear what happened',detail:pending.friend?`Receive ${arc.reward[1]} ${arc.reward[0]}.`:'Learn how the encounter ended.',enabled:true,apply:()=>{
      if(pending.friend)ops.gain(...arc.reward);
      const [id,delta,text]=arc.demand;
      marketNotice(s,pending.post,id,delta,text);
      s.stories.aftermath=result;ops.log(`${arc.actor}: ${result}`);finish();
    }}];
  }
  return arc.options.map((choice,i)=>({id:'story:'+i,label:choice.label,detail:choice.detail,enabled:!choice.cost||ops.canPay(...choice.cost),apply:()=>{
    if(choice.cost)ops.pay(...choice.cost);
    if(choice.delay)ops.delay(choice.delay);
    const result=choice.skill?ops.check(choice.skill):2;
    if(result===0)ops.risk(choice.risk);
    else if(result===1)ops.delay(1);
    const friend=choice.friend||result===2;
    s.stories.follows[pending.post]={index:pending.index,post:pending.post,friend};
    const trouble={
      cargo:'You open the cover just in time to see water spill out of the shipment.',
      delay:'By the time you get back to the wagon, the rest of the traffic has passed.',
      wagon:'The load shifts under you. Something cracks before you can put it down.',
      harm:'You get one hand free, then feel a sharp pain where the beam caught you.',
    };
    const aftermath=result===0?trouble[choice.risk]:result===1?
      `${arc.actor} waits with you until the road is clear. By then you’ve lost time.`:
      `${arc.actor} asks you to look for them at the next post.`;
    s.stories.aftermath=aftermath;
    ops.log(`${arc.title}: ${choice.label}. ${aftermath}`);
    finish();
  }}));
}

export function storyFollow(s,post,resume){
  const follow=s.stories?.follows[post];
  if(!follow)return false;
  s.stories.pending={...follow,resume,follow:true};
  delete s.stories.follows[post];
  s.phase='story';
  return true;
}
