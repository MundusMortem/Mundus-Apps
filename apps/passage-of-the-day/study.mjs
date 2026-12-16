import { closeReading } from './close-readings.mjs';

const DAY = 86_400_000;
const EPOCH = Date.UTC(2026, 0, 1);
const UINT32 = 0x1_0000_0000;
const orders = new Map();

export function utcDate(time = Date.now()) {
  return new Date(time).toISOString().slice(0, 10);
}

export function parseDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && utcDate(time) === value ? time : null;
}

export function shiftDay(day, offset) {
  return utcDate(parseDay(day) + offset * DAY);
}

// A fixed seed and UTC epoch keep links stable. Shuffle each cycle independently.
export function orderForCycle(count, cycle) {
  const key = `${count}:${cycle}`;
  if (orders.has(key)) return orders.get(key);
  let seed = (0x70617373 ^ Math.imul(cycle, 0x9e3779b9)) >>> 0;
  function nextUint() {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let n = Math.imul(seed ^ (seed >>> 15), seed | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return (n ^ (n >>> 14)) >>> 0;
  }
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const bound = i + 1;
    const limit = UINT32 - (UINT32 % bound);
    let value = nextUint();
    while (value >= limit) value = nextUint();
    const other = value % bound;
    [order[i], order[other]] = [order[other], order[i]];
  }
  orders.set(key, order);
  return order;
}

export function verseForDay(books, day) {
  const count = books.reduce((total, book) => total + book[2], 0);
  const offset = Math.floor((parseDay(day) - EPOCH) / DAY);
  const cycle = Math.floor(offset / count);
  let index = orderForCycle(count, cycle)[offset - cycle * count];
  for (const [code, name, length] of books) {
    if (index < length) return { code, name, index, count };
    index -= length;
  }
  throw new Error('The Bible index contains an invalid verse count.');
}

export function findPassage(sections, index) {
  for (const [sectionIndex, [heading, verses]] of sections.entries()) {
    if (index < verses.length) {
      const focus = verses[index];
      // For a one-verse heading, include adjacent verses to retain some context.
      if (verses.length === 1) {
        const before = sections[sectionIndex - 1]?.[1].at(-1);
        const after = sections[sectionIndex + 1]?.[1][0];
        return { heading, verses: [before, focus, after].filter(Boolean), focus };
      }
      return { heading, verses, focus };
    }
    index -= verses.length;
  }
  throw new Error('The selected verse is missing from its book.');
}

export function reference(name, first, last = first) {
  const [chapter, verse] = first;
  const [endChapter, endVerse] = last;
  const start = `${name} ${chapter}:${verse}`;
  if (chapter !== endChapter) return `${start}–${endChapter}:${endVerse}`;
  return verse === endVerse ? start : `${start}–${endVerse}`;
}

const position = (chapter, verse) => chapter * 1000 + verse;

function rankedNotes(notes, passage) {
  const [a, b] = passage.verses[0];
  const [c, d] = passage.verses.at(-1);
  const start = position(a, b);
  const end = position(c, d);
  const [chapter, verse] = passage.focus;
  const focus = position(chapter, verse);
  const candidates = notes.map(note => ({
    note,
    start: position(note[0], note[1]),
    end: position(note[2], note[3]),
  }));
  const overlaps = candidates.filter(note => note.start <= end && note.end >= start);
  const tyndale = overlaps.filter(({ note }) => note[5] !== 'henry');
  const matching = tyndale.length ? tyndale : overlaps;
  const score = note => {
    const overlap = Math.min(end, note.end) - Math.max(start, note.start);
    const focusMatch = note.start <= focus && note.end >= focus;
    return (focusMatch ? 4_000_000 : 0) + overlap * 2 - (note.end - note.start);
  };
  return matching.sort((left, right) => score(right) - score(left));
}

export function commentaryFor(notes, passage) {
  const ordered = rankedNotes(notes, passage);
  const best = ordered[0];
  if (!best) return [];
  // Prefer a second note with a different range and a narrower, local reading.
  const second = ordered.find(note => (
    (note.start !== best.start || note.end !== best.end) && note.end - note.start <= 1000
  ));
  return [best.note, ...(second ? [second.note] : [])];
}

export function secondPerspective(code, name, passage, henry) {
  const reading = closeReading(code, passage);
  if (reading) {
    return { name: 'A close reading', notes: [{
      ref: reference(name, passage.verses[0], passage.verses.at(-1)), paragraphs: [reading],
    }] };
  }
  const notes = [];
  let length = 0;
  // Combine short entries (especially proverbs) within the displayed passage.
  for (const { note: [a, b, c, d, paragraphs] } of rankedNotes(henry, passage)) {
    notes.push({ ref: reference(name, [a, b], [c, d]), paragraphs });
    length += paragraphs.join(' ').length;
    if (length >= 600) break;
  }
  return { name: 'Matthew Henry’s Concise Commentary', notes };
}

function lens(book, passage) {
  const heading = passage.heading;
  if (/genealog|descendants|sons of|family of|census|list of/i.test(heading) &&
      !/parable|jesus|kills|rebukes/i.test(heading)) return 'list';
  const instructions = passage.verses.filter(verse => (
    /\b(?:you|they) (?:shall|must|are to|are not to)\b|^(?:Make|Place|Overlay|Build|Insert|Cast) /i.test(verse[2])
  )).length;
  if (book === 'LEV' || /offerings?|laws? (?:of|about|concerning)|regulations|clean and unclean/i.test(heading) ||
      instructions > passage.verses.length / 2) return 'law';
  if (['PSA', 'JOB', 'PRO', 'ECC', 'SNG', 'LAM'].includes(book) || passage.verses.filter(v => v[2].includes('\n')).length > passage.verses.length / 2) return 'poetry';
  if (['DAN', 'REV'].includes(book) || /vision|oracle/i.test(heading)) return 'vision';
  if (/^(?:ISA|JER|EZK|HOS|JOL|AMO|OBA|MIC|NAM|HAB|ZEP|HAG|ZEC|MAL)$/.test(book)) return 'prophecy';
  if (/^(?:ROM|[12]CO|GAL|EPH|PHP|COL|[12]TH|[12]TI|TIT|PHM|HEB|JAS|[12]PE|[123]JN|JUD)$/.test(book)) return 'letter';
  return 'narrative';
}

// Prefer complete clauses. Keep long extracts short enough to read alongside the verse.
function excerpt(text, limit = 14) {
  const words = text.trim().replace(/[“”]/g, '').split(/\s+/);
  const fragment = words.slice(0, limit).join(' ').replace(/[,;:.!?—]+$/, '');
  return `“${fragment}${words.length > limit ? '…' : ''}”`;
}

function observation(text, ref, genre) {
  const quote = excerpt(text.replace(/^\.\.\.\s*/, '').split(/(?<=[.!?])\s/)[0], 21);
  if (/cubits?|shekels?|ephahs?|talents?/.test(text)) return `Which details in ${ref} can you reconstruct from the quantities given? What might go wrong if someone had to estimate them?`;
  if (/\b(?:good|bad) fruit\b/i.test(text)) return `What does the fruit in ${ref} tell you about the tree that produced it? How would you apply that test to the people described here?`;
  if (/\b(?:blessed|blessings?)\b/i.test(text)) return `Who gives or receives the blessing in ${ref}? How does ${quote} shape what you understand a blessing to be?`;
  if (/\b(?:how long|why have you)\b/i.test(text)) return `What does the speaker already expect of the listener in ${ref} to be able to ask ${quote}?`;
  if (/it is (?:easier|better|harder|more difficult)\b.*\bthan\b/i.test(text)) return `In ${ref}, which two possibilities are being weighed? What would the listener have expected before hearing the comparison?`;
  if (/\bdid not repent\b/i.test(text)) return `According to ${ref}, what would repentance have required people to give up? Why might they cling to those things even after what they witnessed?`;
  if (/\b(?:sat|fell|knelt) at .{1,24} feet/i.test(text)) return `What does the posture described in ${ref} communicate about the relationship between the two people? How do their actions bear that out?`;
  const question = text.match(/[^.?!“”]*\?/u)?.[0].trim();
  if (question?.length > 12) return `Who is expected to answer ${excerpt(question, 24)} in ${ref}? What would an honest answer reveal?`;
  const contrast = text.match(/^(.{8,}?)[,;.!]?\s+(?:but|yet|rather)\s+(.{6,})/is);
  if (contrast) return `In ${ref}, what changes between ${excerpt(contrast[1], 16)} and ${excerpt(contrast[2], 16)}? Who or what accounts for the difference?`;
  const comparison = text.match(/\blike (?!to\b)([^,.;!?\n]+)/i);
  if (comparison) return `In ${ref}, which qualities of ${excerpt(comparison[1])} carry over in the comparison? Where would you stop pressing the image?`;
  const reason = text.match(/\b(because|so that|in order (?:to|that)|for fear that)\s+(.+)/is);
  if (reason) return `What does ${excerpt(reason[0])} explain in ${ref}? How would you read the preceding words without that explanation?`;
  if (/^(?:Therefore|Thus|For this reason|So then)\b/i.test(text)) return `What earlier event or argument leads to ${excerpt(text)} in ${ref}? Which step in that connection is easiest to miss?`;
  if (/\bif\b/i.test(text)) return `In ${ref}, where does the condition beginning ${excerpt(text.slice(text.search(/\bif\b/i)), 9)} end? What depends on it?`;
  if (/\b(?:do not|must not|shall not|never)\b/i.test(text)) return `What possibility does ${ref} rule out with ${quote}? Who would be affected if it happened?`;
  if (/\b(?:said|replied|answered|asked|cried|declared)\b/i.test(text) && /[“”]/.test(text)) return `In ${ref}, who speaks the words ${excerpt(text.replace(/^\.\.\.\s*/, '').split('“').at(-1))}? What does the listener know at this point?`;
  return {
    list: `Where does ${quote} fit in the sequence in ${ref}? What ties this entry to the ones around it?`,
    law: `Who would have to act on ${quote} in ${ref}? What practical difference would changing one detail make?`,
    poetry: `Read ${ref} aloud. Which words echo or challenge ${quote}, and how does that shape the tone?`,
    letter: `What might a reader have believed before hearing ${quote} in ${ref}? How does the writer address that belief?`,
    vision: `In ${ref}, what could an observer actually see or hear in ${quote}? Which parts require interpretation?`,
    prophecy: `Who has most at stake in ${quote} in ${ref}? What in the surrounding message tells you that?`,
    narrative: [
      `What does ${quote} in ${ref} lead you to expect next? Which detail in the passage confirms or upsets that expectation?`,
      `What would a reader miss about this scene if the words ${quote} in ${ref} were left out?`,
      `In ${ref}, what does ${quote} tell us directly? What might we be tempted to assume about the people involved?`,
    ][text.length % 3],
  }[genre];
}

// Key editorial questions to section boundaries so similar imagery elsewhere
// (e.g. poles for the table and the ark) cannot trigger the wrong question.
const sectionQuestions = {
  '1SA 17:12': 'Jesse sends David to find out how his brothers are doing. How does the question David asks about Goliath change the purpose of that visit?',
  '2CH 35:25': 'Compare the laments for Josiah with the record of his deeds. What could a song preserve about a king that a list of achievements might miss?',
  'GEN 10:6': 'Why might the writer pause a list of descendants to repeat a saying about Nimrod? What kind of reputation survives in those words?',
  'REV 9:13': 'The survivors refuse to repent twice in the closing lines. How does the first list of things they worship relate to the second list of things they do?',
  'JDG 18:14': 'What choices does the priest have when the Danites offer him a larger role? What does his response suggest about his loyalty to Micah?',
  'MRK 10:17': 'Why does Jesus’ image of a camel passing through the eye of a needle lead the disciples to ask who can be saved? How does His answer shift the question?',
  'LUK 13:18': 'Why might Jesus end the story with birds nesting in the branches? What does that detail add to the contrast between the seed and the tree?',
  'ROM 7:13': 'How does Paul distinguish what the law does from what sin does? Why is that distinction necessary for him to call the law good?',
  'LUK 10:38': 'Martha asks Jesus to tell Mary what to do. What concern does Jesus hear beneath that request, and how does His reply address it?',
  'JHN 6:59': 'The disciples call the teaching hard. Does their difficulty seem to be understanding it or accepting it? What in Jesus’ reply helps you decide?',
  '1TH 5:12': 'Why would Paul give different instructions for responding to the idle, the discouraged, and the weak? What might happen if you confused those needs?',
  'EZK 40:47': 'Trace the route from the court to the portico. How do the position of the altar and the steps affect what someone approaching the temple would encounter?',
  '2KI 4:8': 'What does the woman offer Elisha before he asks what he can do for her? Why might her first answer make Gehazi’s observation especially important?',
  '2KI 14:23': 'How does the account hold together Jeroboam’s wrongdoing and the restoration of Israel’s borders? Whose suffering moves the LORD to act?',
  'LUK 11:5': 'Compare the reluctant neighbor with the father who gives good gifts. What does each example contribute to Jesus’ invitation to ask?',
  'DAN 9:1': 'Daniel finds a promise about the length of Jerusalem’s desolation. Why might reading that promise lead him to confess in the first person plural?',
  'GEN 8:6': 'Compare what Noah learns from the raven, the dove’s empty return, the olive leaf, and the final silence. Why might he need more than one sign?',
  'EXO 25:10': 'Why might the poles have to stay in the rings even when the ark is at rest? How does that instruction fit the life of a traveling people?',
  'EXO 25:23': 'The table has fittings for travel, yet the bread must be before God continually. How do those details fit together?',
  'JOS 9:1': 'How do the bread and wineskins become evidence for a false story? What other way of testing the story does the narrator mention?',
  'PSA 1:1': 'How do the water that feeds the tree and the wind that carries the chaff shape the two images of stability and vulnerability?',
  'PSA 23:1': 'As the path leads into the valley, how does the speaker address the shepherd? What difference does that change in address make?',
  'PSA 119:1': 'What does the speaker ask God to do that the speaker also resolves to do? How do those prayers and promises fit together?',
  'PRO 31:10': 'Which parts of the woman’s work are visible at the city gates? Which would only her household be likely to see?',
  'AMO 1:1': 'What effect does the repeated count of three offenses and then four have as the accusations move from nation to nation?',
  'MAT 7:15': 'Why might fruit be a better test of a prophet than outward appearance? How much time would that test require?',
  'MAT 13:1': 'What stays the same as the seed lands in different places? At what stage does each unsuccessful planting fail?',
  'MAT 13:18': 'Which hearers show signs of growth at first? How does Jesus distinguish a quick response from a fruitful one?',
  'MRK 4:1': 'How does the size of the final harvest affect the way you reckon the seed lost along the path, among rocks, and among thorns?',
  'MRK 4:13': 'Where does the pressure on each hearer come from? Which dangers to growth might initially look desirable?',
  'LUK 8:4': 'What difference does perseverance make for the seed in good soil? Compare how long the other hearers hold on to the word.',
  'ROM 4:1': 'Why does it matter to Paul whether Abraham was counted righteous before or after circumcision? Who can now claim him as a father?',
  'ROM 8:1': 'What does Paul say the law could not do, and how does he connect God’s action in Christ with the way people walk?',
  '1CO 15:12': 'Follow Paul’s argument if the dead are never raised. Which consequence affects his own credibility, and which affects those who have died?',
  '1CO 15:20': 'What does the image of firstfruits imply about the timing and certainty of the rest of the harvest?',
  '1CO 15:35': 'What continuity does Paul see between a seed and the plant that grows from it? What changes when he applies the image to the body?',
  'EPH 2:1': 'Why does Paul exclude works as a ground for boasting and then describe good works as the purpose of our creation in Christ?',
  'JAS 2:14': 'What does the example of a neighbor without clothes or food reveal about the difference between speaking a blessing and meeting a need?',
};

function connection(book, passage, genre) {
  const { verses, focus } = passage;
  const start = verses[0], end = verses.at(-1);
  const label = verse => `${verse[0]}:${verse[1]}`;
  const editorial = sectionQuestions[book + ' ' + label(start)];
  if (editorial) return editorial;

  // Find a shared word and the most distant verse that uses it.
  const words = focus[2].match(/[\p{L}]{4,}/gu) || [];
  const links = words.filter(word => !/^(?:according|between|himself|themselves|yourselves|another|anything|everything|something|because|without|around|again|away|down|back|even|throughout|until|many|though|while|would|therefore|that|this|these|those|there|their|they|them|what|when|where|which|with|from|have|been|will|shall|your|into|then|also|were|said|about|before|after|would|because|through|among|against|upon|other|every|over|some|more|than|only|must|whom|come|came|went|made|does|each|thus|unto|like)$/i.test(word))
    .map(word => {
      const pattern = new RegExp(`\\b${word}\\b`, 'i');
      const matches = verses.filter(v => v !== focus && pattern.test(v[2]));
      return { word, matches };
    }).filter(link => link.matches.length)
    .sort((a, b) => a.matches.length - b.matches.length || b.word.length - a.word.length);
  if (links.length) {
    const { word, matches } = links[0];
    const distance = v => Math.abs(verses.indexOf(v) - verses.indexOf(focus));
    const other = distance(matches[0]) > distance(matches.at(-1)) ? matches[0] : matches.at(-1);
    const refs = [focus, other].sort((a,b) => a[0]-b[0] || a[1]-b[1]).map(label).join(' and ');
    if (genre === 'poetry') return `Compare “${word}” in ${refs}. How does the image or idea develop between the two lines?`;
    if (genre === 'list') return `Compare the entries in ${refs}. Why does “${word}” appear in both, and what distinguishes them?`;
    if (/^(?:days?|months?|years?|times?|hours?)$/i.test(word)) return `Trace the time markers in ${refs}. What happens in the interval, and why might the length of the wait matter?`;
    if (genre === 'law') return `How do the two instructions involving “${word}” in ${refs} work together? What would be left uncertain if you had only one of them?`;
    if (genre === 'letter') return `Follow the word “${word}” through ${refs}. Does the second use supply a reason, a consequence, or a new part of the argument?`;
    if (genre === 'prophecy') return `Compare the two mentions of “${word}” in ${refs}. What response might the repetition draw from the original audience?`;
    if (/^[A-Z]/.test(word)) return `What does each mention of “${word}” in ${refs} add to the account? How does your understanding change between them?`;
    return `When “${word}” reappears in ${refs.split(' and ')[1]}, what does it bring to mind from ${refs.split(' and ')[0]}? Why might that connection matter?`;
  }
  const other = focus === end ? start : end;
  const detail = excerpt(other[2], 10);
  if (genre === 'law') return `How does ${detail} (${label(other)}) affect the way the instruction in ${label(focus)} would be carried out?`;
  if (genre === 'poetry') return `How does the contrast or echo between ${label(focus)} and ${detail} (${label(other)}) affect the mood of the poem?`;
  if (genre === 'letter') return `How would you explain the link between ${label(focus)} and ${detail} (${label(other)}) to someone hearing this letter for the first time?`;
  return `How does ${detail} (${label(other)}) change the way you understand ${label(focus)}? What connection does the reader have to supply?`;
}

export function studyQuestions(book, passage, focusRef, notes) {
  const genre = lens(book, passage);
  const [chapter, verse, text] = passage.focus;
  const claim = notes.flatMap(note => note.paragraphs).join(' • ').split(/ • |(?<=[.!?])\s+(?=[A-Z“])/)
    .map(line => line.replace(/^[^:.]{1,45}: /, ''))
    .find(line => !/\b(?:NLT|KJV|Hebrew text|Greek text)\b/.test(line) && line.length >= 30 && line.length <= 155 && !/[(:]$/.test(line));
  const subject = claim ? excerpt(claim, 30) : excerpt(text);
  const reflection = claim ? [
    `The commentary says ${subject}. Which detail in the reading best supports this interpretation? What would you qualify?`,
    `How does the commentary’s statement ${subject} affect your reading of ${focusRef}? What would you still want to check?`,
    `Consider the commentary’s observation ${subject}. How much could you infer from the passage alone, and what depends on background knowledge?`,
    `If someone questioned the commentary’s point ${subject}, which verse would you discuss with them first, and why?`,
  ] : [
    `How would you explain ${subject} to someone today? Which detail from the commentary would help you avoid a misunderstanding?`,
    `Where might a reader today misapply ${subject}? How does the commentary help you test that application?`,
  ];
  return [observation(text, focusRef, genre), connection(book, passage, genre), reflection[(chapter + verse) % reflection.length]];
}
