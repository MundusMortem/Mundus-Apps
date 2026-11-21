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

export function commentaryFor(notes, passage) {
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
  const ordered = matching.sort((left, right) => score(right) - score(left));
  const best = ordered[0];
  if (!best) return [];
  // Prefer a second note with a different range and a narrower, local reading.
  const second = ordered.find(note => (
    (note.start !== best.start || note.end !== best.end) && note.end - note.start <= 1000
  ));
  return [best.note, ...(second ? [second.note] : [])];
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

const LENSES = {
  list: 'What pattern do you see in who or what is listed? Which detail breaks that pattern, or receives extra attention?',
  law: 'Which detail helps you see why these instructions were given? What purpose can you infer, and where are you less certain?',
  poetry: 'Which image, contrast, or repeated phrase carries the most weight here? What would change if you restated it as plain prose?',
  vision: 'Which details does the passage explain for you, and which does it leave open? How does that distinction affect your reading of its images?',
  prophecy: 'Who is being addressed, and what response does the passage seek from them? Which words help you infer that?',
  letter: 'What concern might have prompted these words? Trace how the author moves from a reason or example to what the readers are asked to believe or do.',
  narrative: 'How does this scene move from its opening to its ending? Which action, statement, or detail most changes how you understand what happened?',
};

export function studyQuestions(book, passage, focusRef, hasNotes) {
  const place = passage.verses.length > 1 ? 'How do the surrounding verses shape what it means?' : 'What clues in the wording help you understand it?';
  return [
    `What word or detail in ${focusRef} would you give extra attention to on a second reading? ${place}`,
    LENSES[lens(book, passage)],
    hasNotes
      ? 'Choose one claim from the commentary. Which words in the passage support that reading, and what question does the note leave open?'
      : 'What would you want to know about the setting, speaker, or audience before drawing a conclusion from this passage?',
  ];
}
