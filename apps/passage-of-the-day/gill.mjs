import { reference } from './study.mjs';

async function compressed(path) {
  const response = await fetch(new URL('./data/' + path + '.json.gz', import.meta.url));
  if (!response.ok) throw new Error('Commentary unavailable');
  const bytes = new Uint8Array(await response.arrayBuffer());
  // Some hosts serve .gz files with Content-Encoding already set.
  if (bytes[0] !== 31 || bytes[1] !== 139) return JSON.parse(new TextDecoder().decode(bytes));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).json();
}

export async function loadReadings(code, books) {
  const volume = Math.floor(books.findIndex(book => book[0] === code) / 6);
  const [gill, anthology] = await Promise.all([
    compressed(code + '-gill').catch(() => null),
    compressed('readings-' + volume).catch(() => null),
  ]);
  return { gill, selections: anthology?.[code] };
}

const authors = { M: 'Alexander Maclaren', S: 'Charles Spurgeon', C: 'John Calvin', G: 'John Gill' };
const paragraphs = text => text.split(/\n+/).map(s => s.trim()).filter(Boolean);
const pair = verse => verse.slice(0, 2);
const position = ([c,v]) => c * 1000 + v;

// Boundary keys are independent of the daily highlight, including single-verse
// headings for which findPassage supplies a verse on either side.
export function thirdPerspective(name, { verses }, { gill, selections }) {
  const first = pair(verses[0]), last = pair(verses.at(-1));
  const key = [...first, ...last].join('-');
  const readings = [], notes = [];
  for (const [c, v, end, author, text, source] of selections?.[key] ?? []) {
    const parallel = author === 'G';
    const ref = reference(parallel ? source : name, [c,v], [c,end]);
    const note = {
      ref: (parallel ? 'Parallel account · ' : '') + ref,
      author: authors[author], paragraphs: paragraphs(text),
      url: typeof source === 'number' && source ? 'https://www.gutenberg.org/ebooks/' + source : null,
    };
    (parallel ? notes : readings).push(note);
  }
  if (!notes.length && gill) {
    const positions = new Set(verses.map(position));
    const entries = gill.filter(row => positions.has(position(row)));
    // A group of verses can share an entry keyed to its opening verse.
    for (const chapter of new Set(verses.map(v => v[0]))) {
      const start = verses.find(v => v[0] === chapter)[1];
      if (!entries.some(([c,v]) => c === chapter && v === start)) {
        const prior = gill.findLast(([c,v]) => c === chapter && v < start);
        if (prior) entries.push(prior);
      }
    }
    entries.sort((a,b) => position(a) - position(b));
    for (const [c,v,text] of entries) {
      const label = positions.has(position([c,v])) ? '' : 'Grouped note starting at ';
      notes.push({ ref: label + reference(name, [c,v]), author: authors.G, paragraphs: paragraphs(text) });
    }
  }
  return { ref: reference(name, first, last), readings, notes,
    incomplete: !gill || selections == null || !notes.length };
}
