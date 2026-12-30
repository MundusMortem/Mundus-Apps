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
