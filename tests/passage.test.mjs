import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commentaryFor, findPassage, parseDay, reference, secondPerspective, shiftDay, studyQuestions, utcDate, verseForDay } from '../apps/passage-of-the-day/study.mjs';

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

test('study questions include the focus reference and respond to the reading genre', () => {
  const passage = findPassage(data('PSA'), 3);
  const notes = commentaryFor(data('PSA-notes'), passage).map(note => ({ paragraphs: note[4] }));
  const questions = studyQuestions('PSA', passage, 'Psalms 1:4', notes);
  assert.equal(questions.length, 3);
  assert.match(questions[0], /Psalms 1:4/);
  assert.match(questions[0], /chaff driven off by the wind/);
  assert.match(questions[1], /tree.*chaff/);
  assert.match(questions[2], /wisdom psalm/);
  assert.match(questions[2], /commentary/);
  assert.equal(reference('Genesis', [1, 28], [2, 3]), 'Genesis 1:28–2:3');
});
