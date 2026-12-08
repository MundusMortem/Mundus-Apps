export const regions = ['Coppergrass', 'Drowned Road', 'Cinderback'];
export const posts = ['Reedmarket', 'Lugpost', 'Eelstairs', 'Highbank'];
export const routes = [
  [['Dry Ruts',13,'Dry',true,false,'Chalk Bank'], ['Willow Reach',15,'Fresh',true,true,'Split Culvert']],
  [['Flood Causeway',13,'Tainted',false,false,'Broken Span'], ['Reed Levee',15,'Thin',true,true,'Eel Chain']],
  [['High Notch',13,'Thin',false,false,'Chain Stair'], ['Kiln Road',16,'Fresh',true,true,'Cold Kiln']],
];
export const weather = [
  ['Hot','Hot','Clear','Clear','Wind','Rain'],
  ['Rain','Rain','Fog','Clear','Clear','Clear'],
  ['Snow','Cold','Cold','Wind','Clear','Clear'],
];
export const seasons = {Learning:[33,-3],Standard:[28,0],Hard:[24,5]};
export const contracts = {'Standard outfit':'No handicap','Lean Purse':'15 starting crowns (+5 VP)',
  'Broken Outfit':'2 wagon damage and Team 2 (+4 VP with usable wagon)',
  'Hungry Start':'1 starting Food and Water (+4 VP)',
  'Pack Road':'Travel on foot with a pack mule (+6 VP with sound seed)'};
export const traits = ['Grit','Sense','Heart'];
export const professions = ['Teamster','Trail Cook','Carpenter','Hedge Doctor','Drover','Peddler'];
export const names = ['Ada Flint','Bram Pike','Kit Moss','Lena Vale','Oren Reed','Tess Fen'];
// Each gear row is price, slots, and starting charges (if applicable).
export const gear = {
  rope:[2,1], tarp:[2,1], cookpot:[2,1], tools:[3,1], repair:[2,1,2], wheel:[3,2],
  medicine:[3,1,2], rolls:[3,2], bow:[3,1,3], spear:[2,1], salt:[1,1,2], chart:[2,1], snow:[3,2],
};
export const labels = {
  rope:'Rope',tarp:'Tarp',cookpot:'Cookpot and Flint',tools:'Carpenter’s Tools',repair:'Repair Bundle',
  wheel:'Spare Wheel',medicine:'Medicine Roll',rolls:'Insulated Rolls',bow:'Bow Kit',spear:'Spear',
  salt:'Salt Pouch',chart:'Trail Chart',snow:'Snow Shoes',food:'Food',water:'Water',crowns:'Crowns',
};
export const starter = ['rope','tarp','cookpot','tools','repair','medicine','rolls','bow'];
export const stock = [
  Object.keys(gear),
  ['rope','tools','repair','wheel','bow','chart','salt'],
  ['tarp','cookpot','medicine','rolls','rope','repair','wheel','snow','salt'],
];
export const paceInfo = {Stay:[0,1,3],Cautious:[1,1,2],Steady:[2,2,2],Push:[3,3,0]};
// Local prices override the Reedmarket price list. Posts have clean water.
export const postPrices = [
  {},
  {food:2, rope:1, tools:2, repair:1, wheel:4, bow:4, chart:3, ammo:2},
  {food:3, tarp:3, cookpot:3, medicine:4, rolls:4, rope:1, repair:3, wheel:4, snow:2},
];
export const peddlerPrices = {rope:3, salt:1, medicine:4, food:2};
export const threats = {
  jackals:['Glassjackals',2,'Far','food',2,0], reedback:['Reedback',2,'Near','water',2,0],
  toll:['Toll crew',2,'Far','crowns',2,1], ram:['Ash ram',3,'Near','team',1,0],
};
