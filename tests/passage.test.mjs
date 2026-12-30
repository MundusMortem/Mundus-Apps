import { gunzipSync } from 'node:zlib';
import { thirdPerspective } from '../apps/passage-of-the-day/gill.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commentaryFor, findPassage, parseDay, reference, secondPerspective, shiftDay, utcDate, verseForDay } from '../apps/passage-of-the-day/study.mjs';

function data(name) {
  return JSON.parse(readFileSync(new URL(`../apps/passage-of-the-day/data/${name}.json`, import.meta.url)));
}

const books = data('index');

test('every published numbered verse is drawn once per full UTC cycle', () => {
  const total = books.reduce((sum, [, , count]) => sum + count, 0);
  assert.equal(books.length, 66);
  assert.equal(total, 31_086);
  for (const cycle of [-1, 0, 1]) {
    const seen = new Set();
    for (let i = 0; i < total; i++) {
      const day = utcDate(Date.UTC(2026, 0, 1) + (cycle * total + i) * 86_400_000);
      const { code, index } = verseForDay(books, day);
      seen.add(`${code}:${index}`);
    }
    assert.equal(seen.size, total);
  }
  assert.deepEqual(verseForDay(books, '2026-11-21'), { code: 'NEH', name: 'Nehemiah', index: 402, count: total });
  assert.equal(shiftDay('2026-01-01', total), '2111-02-11');
  assert.notDeepEqual(verseForDay(books, '2026-01-01'), verseForDay(books, '2111-02-11'));
  assert.equal(parseDay('2026-02-29'), null);
  assert.notEqual(parseDay('2028-02-29'), null);
});

test('each reading contains its selected verse and commentary with an overlapping reference', () => {
  let henryReadings = 0;
  for (const [code, name, count] of books) {
    const sections = data(code);
    const notes = data(`${code}-notes`);
    const henry = data(`${code}-henry`);
    const all = sections.flatMap(([, verses]) => verses);
    assert.equal(all.length, count);
    assert.equal(new Set(all.map(verse => reference(name, verse))).size, count);
    for (const [index, verse] of all.entries()) {
      const passage = findPassage(sections, index);
      assert.equal(passage.focus, verse);
      assert.ok(passage.verses.includes(verse));
      assert.ok(passage.verses.length > 1);
      const selected = commentaryFor(notes, passage);
      assert.ok(selected.length >= 1 && selected.length <= 2, reference(name, verse));
      const perspective = secondPerspective(code, name, passage, henry);
      assert.ok(perspective.notes.length && perspective.notes.flatMap(n => n.paragraphs).join('').trim().length >= 200, reference(name, verse));
      if (selected[0][5] === 'henry') {
        henryReadings++;
        assert.equal(perspective.name, 'A close reading');
      }
    }
  }
  assert.equal(henryReadings, 32);
});

test('the same complete commentary follows each section regardless of highlight', () => {
  const writers = new Set();
  let total = 0;
  const unpack = file => JSON.parse(gunzipSync(readFileSync(new URL(
    '../apps/passage-of-the-day/data/' + file + '.json.gz', import.meta.url))));
  for (const [i, [code, name]] of books.entries()) {
    const gill = unpack(code + '-gill');
    const selections = unpack('readings-' + Math.floor(i/6))[code];
    total += gill.length;
    const sections = data(code);
    let index = 0;
    for (const [, verses] of sections) {
      const passage = findPassage(sections, index);
      index += verses.length;
      const group = thirdPerspective(name, passage, { gill, selections });
      assert.equal(group.incomplete, false, group.ref);
      assert.deepEqual(group, thirdPerspective(name, { ...passage, focus: passage.verses.at(-1) }, { gill, selections }));
      for (const note of [...group.readings, ...group.notes]) {
        assert.ok(note.paragraphs.join('').trim(), note.ref);
        writers.add(note.author);
      }
      if (group.ref === '2 Samuel 9:1–13') {
        assert.equal(group.readings[0].author, 'Alexander Maclaren');
        assert.equal(group.notes.length, 13);
      }
    }
  }
  assert.equal(total, 29707);
  assert.equal(writers.size, 4);
  assert.equal(reference('Genesis', [1, 28], [2, 3]), 'Genesis 1:28–2:3');
});
