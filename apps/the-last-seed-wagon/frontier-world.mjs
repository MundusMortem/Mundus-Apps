export const goods = {
  food:{name:'Food',pack:4,price:2}, water:{name:'Water',pack:4},
  grain:{name:'Grain',pack:2,price:4}, timber:{name:'Timber',pack:2,price:5},
  salt:{name:'Salt',pack:3,price:5}, remedies:{name:'Remedies',pack:2,price:7},
  parts:{name:'Repair parts',pack:3,price:5}, fuel:{name:'Fuel',pack:3,price:3},
};
export const gear = {
  pot:['Cookpot and Flint',4,1,'Boil water at unsafe sources.'],
  wheel:['Spare wheel',6,1,'Replace a damaged wheel without spending a day.'],
  boat:['Folding boat',12,2,'Cross flooded ferries and rivers with a portable load.'],
  rope:['Tow rope',4,1,'Secure a wagon or rig a safer crossing.'],
  tarp:['Tarp',4,1,'Keep the load dry and protect outdoor recovery.'],
  blankets:['Insulated rolls',6,2,'Prevent exposure in cold weather.'],
  barrel:['Water barrel',6,1,'Pack 8 water into the slot occupied by this barrel.'],
  bladder:['Pack bladders',5,1,'Pack 6 water into this slot, including on foot.'],
  smokehouse:['Portable smoking rack',8,2,'Spend fuel to turn fresh game into preserved Food.'],
  chart:['Trail chart',5,1,'Helps scouts uncover the next complication without spending a chore.'],
  tools:['Carpenter’s tools',6,1,'Spend one part to clear two wagon damage.'],
};

// Terrain entries describe water, game, and the route obstacle.
export const terrain = {
  prairie:['Coppergrass','Dry',true,'storm'], willow:['Willow Reach','Fresh',true,'ford'],
  salt:['Salt Flats','Dry',false,'storm'], fen:['Drowned Road','Tainted',true,'ferry'],
  orchard:['Orchard Vale','Fresh',true,'toll'], coal:['Coal March','Tainted',false,'toll'],
  pine:['Blackpine','Thin',true,'bridge'], stone:['Stoneback','Thin',false,'bridge'],
  ash:['Cinderback','Dry',true,'herd'], alpine:['Frostspine','Thin',false,'pass'],
  river:['Longwater','Fresh',true,'ferry'], coast:['Hightide','Tainted',true,'ford'],
};
// Two towns per map column. Specialty goods cost less. Wanted goods sell for more.
const townRows = [
  ['Reedmarket','A granary town at the head of the road.','grain','timber'],
  ['Tiller’s Ford','Road builders trade new axles for grain.','parts','grain'],
  ['Lugpost','Teamsters gather around a broad, shallow well.','food','parts'],
  ['Briar Ferry','The ferryman keeps salt under the landing.','salt','remedies'],
  ['Orchard Rest','Cider makers buy wood for their winter presses.','food','timber'],
  ['Eelstairs','River guides sell remedies for fever.','remedies','salt'],
  ['Hearthridge','A winter market below old charcoal kilns.','fuel','grain'],
  ['Coalwatch','Miners pay for sound timber and dry food.','parts','timber'],
  ['Pineglass','Sawyers repair wagons in a roofed clearing.','timber','remedies'],
  ['Quarry End','Masons sell fittings for the northern bridges.','parts','food'],
  ['Three Springs','A clinic serves the settlements on both roads.','remedies','food'],
  ['Bellmouth','A river spirit collects ford dues at dusk.','salt','grain'],
  ['Ashcroft','Herders move their stock before the ash-rams arrive.','food','salt'],
  ['Kiln House','The firekeeper sells charcoal to travelers.','fuel','parts'],
  ['Snowline','Pack hands ferry letters over the pass.','remedies','fuel'],
  ['White Ferry','The ferry crew buys wood before the ice comes in.','salt','timber'],
  ['Eastbank','Flatboats carry produce from the far shore.','grain','parts'],
  ['Tide Gate','Fishers barter salt and take on cargo.','salt','timber'],
  ['Highbank','The flood displaced families into winter sheds.','food','remedies'],
  ['Lantern Port','A lighthouse keeps watch over the winter harbor.','timber','grain'],
];
export const towns = townRows.map(([name,description,cheap,wanted],id)=>({id,name,description,cheap,wanted,stage:Math.floor(id/2)}));

// These are bidirectional. The cross-roads pass between the two main corridors.
const links = [
  [0,2,'prairie',11],[1,3,'willow',14],[0,3,'willow',15],
  [2,4,'salt',12],[3,5,'fen',14],[3,4,'orchard',16],
  [4,6,'orchard',14],[5,7,'coal',13],[4,7,'coal',16],
  [6,8,'pine',14],[7,9,'stone',12],[7,8,'pine',15],
  [8,10,'pine',15],[9,11,'river',17],[8,11,'river',17],
  [10,12,'ash',13],[11,13,'coal',12],[11,12,'ash',15],
  [12,14,'alpine',15],[13,15,'river',16],[13,14,'stone',15],
  [14,16,'alpine',14],[15,17,'coast',16],[14,17,'coast',17],
  [16,18,'prairie',13],[17,19,'coast',15],[16,19,'river',16],[17,18,'willow',15],
];
export const roads = links.map(([a,b,land,distance],id)=>({id,a,b,land,distance}));
export const adjacent = town=>roads.filter(r=>r.a===town||r.b===town);
export const otherEnd = (road,town)=>road.a===town?road.b:road.a;
export function nextToward(from,to) {
  const queue=[[from,null]];
  const seen=new Set([from]);
  for (const [here,first] of queue) {
    if(here===to)return first;
    for(const road of adjacent(here)){
      const next=otherEnd(road,here);
      if(!seen.has(next)){seen.add(next);queue.push([next,first??road.id]);}
    }
  }
  return null;
}

export const contracts = {
  seed:['Seed relief','Keep the seed dry. Deliver it for spring planting.',6,25],
  families:['Escort families','Keep people fed and sheltered. Empty wagons earn no escort payment.',8,32],
  medicine:['Deliver medicine','Keep the remedies covered and beat the outbreak deadline.',4,35],
  evacuation:['Evacuate a mining town','Get displaced miners and their families to a safe town.',8,34],
  salvage:['Recover a lost caravan','Find the missing caravan at its marker and carry its freight onward.',5,30],
  herd:['Drive a breeding herd','Use water and shelter to keep the breeding stock alive.',7,36],
};
export const professions = {
  Scout:['Sense','Plot the next road or turn aside a setback.', 'Chart three roads'],
  Cook:['Sense','Preserve game and find more provisions.','Preserve three batches'],
  Wheelwright:['Grit','Repair the wagon in the field.', 'Repair the wagon three times'],
  Drover:['Heart','Calm animals and tend the draft team.', 'Tend the team three times'],
  Broker:['Heart','Get a better price for goods and bargain with gatekeepers.', 'Make three profitable sales'],
  Healer:['Sense','Treat injuries and care for passengers.', 'Treat three injuries'],
};

export const trouble = {
  supply:['Supply loss','Tie the load down', 'Grit'],
  camp:['Exposure','Find shelter', 'Sense'],
  animal:['Animal trouble','Quiet the animals', 'Heart'],
  path:['Trail blocked','Read the ground', 'Sense'],
  deal:['Demand for tribute','Make a bargain', 'Heart'],
  injury:['Injury','Treat the injury', 'Sense'],
  wheel:['Wagon trouble','Brace the wagon', 'Grit'],
  find:['Possible supplies','Search the area', 'Sense'],
  people:['Travelers need help','Offer help', 'Heart'],
  water:['Water hazard','Find a safe source', 'Sense'],
};
export const incidents = {
  prairie:[['The drover ahead cuts his lead rope and points at a funnel cloud. Two of his mules bolt toward a dry creek. Your crew has about a minute to get the wagon below the bank.', 'camp'],['A lost steer bellows from a sinkhole.', 'animal'],['A survey stake points to a buried cistern.', 'water']],
  willow:[['A storm has brought a willow across the road. A woman in a ferry apron is balancing a crate of eggs on the far side. She knows a way through, but the gap won’t take an axle.', 'path'],['A deer snagged in a fence thrashes near the mules.', 'animal'],['A fisher offers a basket of smoked carp.', 'deal']],
  salt:[['A wheel punches through the white crust. Your driver can hear water moving below the hub. A pair of old ruts bend away from the spot and stop beside a broken axle.', 'wheel'],['A salt spirit asks for its missing measure.', 'deal'],['A skin of hard mud covers a shallow pool.', 'water']],
  fen:[['The ferryman’s daughter has painted the flood marks on the old toll post. This morning’s line is already under water. She tells you her father left the punt tied behind the reeds last night.', 'path'],['A fen fever leaves a passenger shaking.', 'injury'],['A river spirit wants salt for passing its bell.', 'deal']],
  orchard:[['A grower named Ren is knocking the bruised apples from a wagonload before they rot the rest. He’ll let you rake up the windfalls if you can reach the other side of his broken gate.', 'find'],['An orchard worker waves from a collapsed cart.', 'people'],['A branch cracks across the wagon cover.', 'supply']],
  coal:[['A coal wagon leaves a deep rut in the road.', 'wheel'],['A pay clerk is leading a whole shift of miners down the road. Their company wagon left during the night. One of them offers you his pay voucher if you can take him as far as the next post.', 'people'],['Dust gets into the stoppered water cask.', 'water']],
  pine:[['A snapped pine leaves a dry hollow beneath its roots.', 'camp'],['Someone has stacked offcuts in the lee of a fallen pine. One board has a repair-yard stamp and a note scratched in charcoal. A sawyer is offering to trade good timber for news of her apprentice.', 'find'],['A wolf pack shadows the last animal.', 'animal']],
  stone:[['A loose bridge plank begins to tip.', 'wheel'],['The bridge keeper is a giant with a carpenter’s apron made from sailcloth. She lowers a snapped hinge into the road where you can see it. “I can keep it open for the next wagon,” she says, “if this one brings me something better.”', 'deal'],['Old stone steps lead up to a sheltered ledge.', 'camp']],
  ash:[['A herder has tied strips of red cloth to the fence posts. The ash rams are taking their usual path down the valley, but one lamb is on the wrong side. Its mother has stopped the whole herd in the road.', 'animal'],['Ash darkens the sky before sunset.', 'camp'],['A herder lost in the ash calls out from a ditch.', 'people']],
  alpine:[['Your wheel tracks disappear before the rear traveler can reach them. A snowline courier is hammering on a marker buried at his waist. He says the next one ought to have a brass cap. He’s been looking for an hour.', 'path'],['A load strap snaps on the grade.', 'supply'],['A traveler slips on black ice.', 'injury']],
  river:[['A flatboat crew ties up beside your camp with half a rudder. Their youngest hand recognizes the flour stamp on your bags. His sister baked for the convoy that went through before the flood.', 'people'],['A wicker basket washes up on the bank.', 'find'],['A river spirit demands rent for the towpath.', 'deal']],
  coast:[['A fish cart is standing axle-deep in the ford. Its owner is still trying to fetch his scales while the tide comes in. The road stakes beyond him look like they were put in at low tide.', 'path'],['Salt spray gets under a crate lid.', 'supply'],['A tide pool feeds a small freshwater seep.', 'water']],
};

export const variations = [
  ['Early warning','There’s time to prepare. A successful check gains an extra reward.',1,false],
  ['Hard approach','The footing is poor. On a setback, lose 1 extra progress.',0,true],
  ['A witness','Someone is watching. Helping earns a favor that can return later.',0,false],
  ['Useful tracks','There are tracks to follow. On success, mark the road scouted.',0,false],
  ['Late in the day','This takes longer before camp. Acting spends a chore if one remains.',0,false],
];
