import { reference } from './study.mjs';

export async function loadGill(code) {
  const response = await fetch(new URL('./data/' + code + '-gill.json.gz', import.meta.url));
  if (!response.ok) throw new Error('Gill commentary unavailable');
  const bytes = new Uint8Array(await response.arrayBuffer());
  // Some hosts serve .gz files with Content-Encoding already set.
  if (bytes[0] !== 31 || bytes[1] !== 139) return JSON.parse(new TextDecoder().decode(bytes));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).json();
}

export function gillNote(name, passage, notes) {
  const [chapter, verse] = passage.focus;
  const inChapter = notes.filter(n => n[0] === chapter);
  const local = inChapter.filter(n => passage.verses.some(([c,v]) => c === chapter && v === n[1]));
  const candidates = local.length ? local : inChapter;
  const entry = candidates.find(n => n[1] === verse)
    ?? candidates.findLast(n => n[1] < verse) ?? candidates[0];
  if (!entry) return null;
  const ref = (local.length ? '' : 'Chapter context · ') + reference(name, entry.slice(0,2));
  return { ref, paragraphs: entry[2].split(/\n+/).map(s => s.trim()).filter(Boolean) };
}

export async function thirdPerspective(code, name, passage, notes) {
  const [chapter, verse] = passage.focus;
  // Gill directs readers of 1 Chronicles 11 to the parallel accounts in 2 Samuel.
  if (code === '1CH' && chapter === 11) {
    const focus = verse <= 3 ? [5, verse] : verse <= 9 ? [5, 6] : [23, 8];
    const note = gillNote('2 Samuel', { focus, verses: [focus] }, await loadGill('2SA'));
    return { ...note, ref: 'Parallel account · ' + note.ref };
  }
  return gillNote(name, passage, notes);
}
