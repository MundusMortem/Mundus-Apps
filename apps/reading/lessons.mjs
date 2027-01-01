// A lesson is a sequence of letters, blends and one-letter changes, followed
// by a short story. The pipe separates the focus word from the sentence.
const lessons = [
  ['s a t at sat m ma mat Sam o on', 'Sam|Sam sat.', 'mat|A mat!', 'sat|Sam sat on a mat.'],
  ['p i n in pin pan pat sat sit sip tip tap map tin', 'map|A map is in a tin.', 'Sam|Sam taps it.', 'tin|The tin tips.', 'mat|The map is on a mat.'],
  ['d g on Don dog dot pot pop top', 'pot|Dad has a pot.', 'top|A top is in it.', 'spins|Dad spins it.', 'stops|It stops.'],
  ['c k r cat cap can man mat sat', 'cat|A cat sat on a mat.', 'dog|A dog ran in.', 'ran|The cat ran.', 'mat|The dog sat on the mat.'],
  ['e u r red run sun fun fan fin pin pen', 'pen|Sam has a red pen.', 'sun|Sam can draw a sun.', 'red|Is the sun red?', 'is|It is!'],
  ['b h f l lip lap tap top hop hot hat bat', 'hat|A hat fell in a box.', 'bat|A bat hid in it.', 'up|Sam held the hat up.', 'out|Out came the bat!'],
  ['j v w x y z qu quit quiz', 'van|Dad has a van.', 'box|A box is in the van.', 'fox|Is a fox in the box?', 'toy|It is a toy fox.'],
  ['sh ship shop ch chop chip chin th thin', 'shop|Sam went to the shop.', 'ship|He got a little ship.', 'tub|He put it in the tub.', 'floats|It floats!'],
  ['st stop step stem spin spot', 'step|A pup sat on a step.', 'spot|It had a spot on its nose.', 'stick|I held up a stick.', 'ran|The pup ran to me.'],
  ['ck back sack sock rock lock', 'rock|I sat on a rock.', 'duck|A duck came up to me.', 'back|It went back to the pond.', 'six|Six little ducks went with it.'],
  ['cap cape tap tape kit kite', 'kite|I made a kite.', 'wind|There was no wind.', 'hill|We ran up the hill.', 'high|The kite went up high!'],
  ['ee see seed need feed feet meet', 'seed|We put a seed in a pot.', 'water|We gave it water.', 'green|A green stem came up.', 'bean|It was a bean!'],
  ['ai rain train trail sail mail tail', 'rain|The rain came down.', 'boat|I made a paper boat.', 'sail|Will it sail?', 'away|It sailed away down the stream.'],
  ['oo moon soon noon food pool cool', 'moon|We saw the moon in the pool.', 'stone|I dropped a stone in the water.', 'go|Where did the moon go?', 'back|When the water was still, it came back.'],
  ['ar car cart part park bark dark', 'park|We took our dog to the park.', 'ball|I threw a ball as far as I could.', 'bark|I heard a bark.', 'two|He came back with two balls!'],
  ['ow snow slow grow show', 'snow|The first snow fell at night.', 'morning|In the morning we saw tiny tracks.', 'tree|We followed them to a tree.', 'rabbit|A rabbit sat under it.'],
  ['play plays played playing', 'play|We went out to play.', 'hid|I hid behind a tree.', 'seen|How had she seen me?', 'feet|My feet were sticking out!'],
  ['look looks looked looking', 'look|Look at the little bird!', 'nest|It is making a nest.', 'grass|It brings grass and sticks.', 'eggs|Soon there will be eggs in the nest.']
];
const matches = {
  tin:'A tin.',s:'sat',a:'at',t:'sat',at:'sat',m:'mat',ma:'mat',p:'pin',i:'in',n:'in',g:'dog',u:'sun',d:'dot',o:'on',
  c:'cat',k:'kit',e:'pen',r:'red',b:'bat',h:'hat',f:'fin',l:'lip',j:'jam',v:'van',w:'win',x:'box',y:'yes',z:'zip',
  ch:'chip',th:'thin',qu:'quit',sh:'ship',st:'stop',ck:'back',ee:'seed',ai:'rain',oo:'moon',ar:'park',ow:'snow'
};
const practice={
  sat:'Sam sat.',mat:'A mat.',Sam:'Sam sat.',in:'In a tin.',pin:'A pin.',pan:'A pan.',pat:'Pat the mat.',sit:'Sit, Sam.',
  sip:'A sip.',tip:'Tip it.',tap:'Tap it.',map:'A map.',on:'It is on.',Don:'Don sat.',dog:'A dog.',dot:'A dot.',pot:'A pot.',
  pop:'Pop!',top:'A top.',cat:'A cat sat.',cap:'A cap.',can:'I can.',man:'A man.',red:'It is red.',run:'Run!',sun:'The sun is up.',
  fun:'It is fun.',fan:'A fan.',fin:'A fin.',pen:'A red pen.',lip:'A lip.',lap:'A lap.',hop:'Hop!',hot:'It is hot.',hat:'A hat.',bat:'A bat.',
  quit:'I quit.',quiz:'A quiz.',ship:'A ship.',shop:'A shop.',chop:'Chop it.',chip:'A chip.',chin:'My chin.',thin:'It is thin.',
  stop:'Stop!',step:'A step.',stem:'A stem.',spin:'Spin it.',spot:'A spot.',back:'Come back.',sack:'A sack.',sock:'A sock.',rock:'A rock.',
  lock:'Lock it.',cape:'A red cape.',tape:'Some tape.',kit:'A kit.',kite:'A kite.',see:'I see it.',seed:'A seed.',need:'I need it.',
  feed:'Feed the cat.',feet:'Two feet.',meet:'We meet.',rain:'It may rain.',train:'A train.',trail:'A long trail.',sail:'We sail.',
  mail:'The mail came.',tail:'A long tail.',moon:'The moon is up.',soon:'See you soon.',noon:'It is noon.',food:'We need food.',
  pool:'A pool.',cool:'It is cool.',car:'A red car.',cart:'A cart.',part:'A small part.',park:'The park is near.',bark:'Dogs bark.',
  dark:'It is dark.',snow:'We like snow.',slow:'Go slow.',grow:'Plants grow.',show:'Show me.',
  play:'We play.',plays:'He plays.',played:'We played.',playing:'We are playing.',look:'Look up.',looks:'He looks up.',
  looked:'I looked up.',looking:'What are you looking at?'
};
export const tracks={25:[0,7],50:[3,11],100:[7,18]};
export function lesson(index,repeat=false){
  const [chain,...story]=lessons[index];
  const tokens=chain.split(' ');
  const drill=tokens.map(word=>({word,example:matches[word]||practice[word],kind:'drill'}));
  const lines=story.map((s,i)=>{
    const [word,example]=s.split('|');
    return {word,example,kind:'story',line:i};
  });
  return {drill:repeat?drill.slice(-3):drill,lines};
}

// Bridges for words whose normal examples still require later vocabulary.
// The first few use names and short words taught in the opening exercises.
export const bridges={
  the:'the mat',of:'A mat of moss',and:'Sam and a mat',a:'a mat',to:'Tap the tin to tip it.',
  in:'a pin in a tin',is:'Sam is in.',you:'You and Sam',that:'That is a mat.',
  it:'It is a map.',he:'He is in.',for:'a map for you',
  by:'one by one',but:'I have but one.',what:'What is that?',we:'We are in.',
  when:'When was that?',can:'Can we have it?',
  up:'The water is up.',other:'The other one is for you.',then:'That was then.',
  them:'We have them.',her:'It is for her.',him:'She is with him.',into:'Into the water!',
  two:'We have two.',
  over:'Come over this way.',new:'I like my new one.',take:'Take one.',
  only:'I have only one.',work:'We work all day.',very:'We have very little time.',
  after:'Come after me.',things:'I can make things.',our:'This is our place.',
  good:'What a good day!',sentence:'Write a sentence.',man:'Who is that man?',where:'Where is it?',
  something:'I can see something.',center:'The center is dark.',love:'We love the sea.',
  insects:'Some insects can fly.',board:'Write your name on the board.',industry:'The food industry is large.'
};
