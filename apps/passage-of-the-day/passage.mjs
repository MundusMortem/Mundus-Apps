import { loadReadings, thirdPerspective } from './gill.mjs';
import { setupInstallButton } from '../../install.mjs';
import { commentaryFor, secondPerspective, findPassage, parseDay, reference, shiftDay, utcDate, verseForDay } from './study.mjs';

const byId = id => document.getElementById(id);
const view = Object.fromEntries([
  'readingDate', 'openDate', 'previousDay', 'today', 'nextDay', 'loading', 'reading', 'failed', 'retry',
  'passageReference', 'passageHeading', 'focusReference', 'verseText', 'esvLink', 'notes', 'sourceLabel', 'sourceLink', 'gill', 'excerpts', 'thirdRange', 'missingNotes', 'perspectiveLabel', 'perspective',
  'dateDialog', 'dateForm', 'dateInput', 'shareButton', 'shareDialog', 'sharePassage', 'shareHeading',
  'shareDate', 'nativeShare', 'copyLink', 'downloadPdf', 'shareAddress', 'shareStatus',
].map(id => [id, byId(id)]));

const fullDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const urlFor = day => {
  const url = new URL('./', location.href);
  if (day) url.searchParams.set('date', day);
  return url.href;
};

let books;
let lastBook;
let requestedDay;
let explicitDay;
let current;
let shared;

function textElement(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

async function json(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error(`Could not load ${path}.`);
  return response.json();
}

function displayScripture(passage) {
  const fragment = document.createDocumentFragment();
  let paragraph;
  let previousChapter;
  for (const verse of passage.verses) {
    const [chapter, number, text, startsBlock] = verse;
    const lines = text.split('\n');
    if (!paragraph || startsBlock || chapter !== previousChapter) {
      paragraph = document.createElement('p');
      fragment.append(paragraph);
    } else {
      paragraph.append(' ');
    }
    const shownNumber = chapter !== previousChapter && previousChapter ? `${chapter}:${number}` : number;
    const content = document.createElement('span');
    content.append(textElement('sup', shownNumber), lines[0]);
    for (const line of lines.slice(1)) {
      content.append(document.createElement('br'), textElement('span', line, 'poetry-line'));
    }
    if (verse === passage.focus) {
      content.className = 'verse-focus';
      content.id = 'selected-verse';
    }
    paragraph.append(content);
    previousChapter = chapter;
  }
  view.verseText.replaceChildren(fragment);
}

function displayNotes(container, notes) {
  container.replaceChildren(...notes.map(({ ref, paragraphs }) => {
    const entry = document.createElement('div');
    entry.className = 'note';
    const content = document.createElement('div');
    content.className = 'note-content';
    content.append(...paragraphs.map(paragraph => textElement('p', paragraph)));
    entry.append(textElement('p', ref, 'note-range'), content);
    return entry;
  }));
}

function displayThird(study) {
  view.thirdRange.textContent = study.ref;
  view.missingNotes.hidden = !study.incomplete;
  view.excerpts.replaceChildren();
  for (const note of study.readings) {
    const block = document.createElement('div');
    displayNotes(block, [{ ...note, ref: note.author + ' · ' + note.ref }]);
    if (note.url) {
      const link = textElement('a', 'Open source volume', 'source-link');
      link.href = note.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      block.append(link);
    }
    view.excerpts.append(block);
  }
  view.gill.replaceChildren();
  if (!study.notes.length) return;
  view.gill.append(textElement('h3', 'John Gill · Exposition of the Old and New Testaments', 'source-label'));
  const [first, ...rest] = study.notes;
  const opening = document.createElement('div');
  displayNotes(opening, [first]);
  view.gill.append(opening);
  if (!rest.length) return;
  const more = document.createElement('details');
  const range = rest.length === 1 ? rest[0].ref : rest[0].ref + ' – ' + rest.at(-1).ref;
  more.append(textElement('summary', range));
  const body = document.createElement('div');
  displayNotes(body, rest);
  more.append(body);
  more.open = true;
  view.gill.append(more);
}

function render(model) {
  view.passageReference.textContent = model.ref;
  view.passageHeading.textContent = model.passage.heading;
  view.passageHeading.hidden = !model.passage.heading;
  view.focusReference.textContent = model.focusRef;
  const esvReference = model.ref.replace('–', '-').split(' ').map(encodeURIComponent).join('+');
  view.esvLink.href = `https://www.esv.org/${esvReference}/`;
  displayScripture(model.passage);
  view.sourceLabel.textContent = model.source.name;
  view.sourceLink.href = model.source.url;
  displayNotes(view.notes, model.notes);
  view.perspectiveLabel.textContent = model.perspective.name;
  displayNotes(view.perspective, model.perspective.notes);
  displayThird(model.third);
}

async function loadDay(day) {
  requestedDay = day;
  current = null;
  const today = utcDate();
  const time = parseDay(day);
  view.readingDate.dateTime = day;
  view.readingDate.textContent = shortDate.format(time);
  view.openDate.setAttribute('aria-label', `Choose a reading date, ${fullDate.format(time)}`);
  view.previousDay.disabled = day <= '0001-01-01';
  view.nextDay.disabled = day >= today;
  view.today.disabled = day === today && !explicitDay;
  view.shareButton.disabled = true;
  view.loading.hidden = false;
  view.failed.hidden = true;
  view.reading.hidden = true;

  try {
    books ??= await json('./data/index.json');
    const { code, name, index } = verseForDay(books, day);
    const data = lastBook?.code === code ? lastBook.data : await Promise.all([
      json(`./data/${code}.json`),
      json(`./data/${code}-notes.json`),
      json(`./data/${code}-henry.json`),
      loadReadings(code, books),
    ]);
    if (requestedDay !== day) return;
    lastBook = data[3].gill && data[3].selections ? { code, data } : null;
    navigator.serviceWorker?.ready.then(registration => {
      registration.active?.postMessage({ type: 'cache-book', code, volume: Math.floor(books.findIndex(b => b[0] === code) / 6) });
    });
    const [sections, allNotes, henry] = data;
    const passage = findPassage(sections, index);
    const focusRef = reference(name, passage.focus);
    const ref = reference(name, passage.verses[0], passage.verses.at(-1));
    const matchedNotes = commentaryFor(allNotes, passage);
    const source = matchedNotes[0]?.[5] === 'henry'
      ? { name: 'Matthew Henry’s Concise Commentary', url: 'https://github.com/lyteword/mhenry-concise', publicDomain: true }
      : { name: 'Tyndale Open Study Notes', url: 'https://tyndaleopenresources.com/' };
    const notes = matchedNotes.map(([a, b, c, d, paragraphs]) => ({
      ref: reference(name, [a, b], [c, d]),
      paragraphs,
    }));
    const third = thirdPerspective(name, passage, data[3]);
    current = { day, dateLabel: fullDate.format(time), ref, focusRef, passage, notes, source, url: urlFor(day),
      perspective: secondPerspective(code, name, passage, henry),
      third };
    render(current);
    view.loading.hidden = true;
    view.reading.hidden = false;
    view.shareButton.disabled = false;
  } catch (error) {
    if (requestedDay !== day) return;
    console.error(error);
    view.loading.hidden = true;
    view.failed.hidden = false;
  }
}

function fromUrl() {
  const value = new URL(location.href).searchParams.get('date');
  explicitDay = parseDay(value) !== null && value >= '0001-01-01' && value <= utcDate() ? value : null;
  loadDay(explicitDay ?? utcDate());
}

function selectDay(day) {
  if (day === explicitDay) return;
  history.pushState(null, '', urlFor(day));
  fromUrl();
}

view.previousDay.addEventListener('click', () => selectDay(shiftDay(requestedDay, -1)));
view.nextDay.addEventListener('click', () => selectDay(shiftDay(requestedDay, 1)));
view.today.addEventListener('click', () => selectDay(null));
view.retry.addEventListener('click', () => loadDay(requestedDay));
window.addEventListener('popstate', fromUrl);
function checkUtcDate() {
  const today = utcDate();
  if (!explicitDay && today !== requestedDay) loadDay(today);
  else view.nextDay.disabled = requestedDay >= today;
}
setInterval(checkUtcDate, 30_000);
document.addEventListener('visibilitychange', checkUtcDate);

for (const close of document.querySelectorAll('[data-close]')) {
  close.addEventListener('click', () => byId(close.dataset.close).close());
}

view.openDate.addEventListener('click', () => {
  view.dateInput.max = utcDate();
  view.dateInput.value = requestedDay;
  view.dateDialog.showModal();
  view.dateInput.focus();
});
view.dateForm.addEventListener('submit', event => {
  event.preventDefault();
  const day = view.dateInput.value;
  if (parseDay(day) !== null && day >= '0001-01-01' && day <= utcDate()) {
    view.dateDialog.close();
    selectDay(day);
  }
});

view.shareButton.addEventListener('click', () => {
  if (!current) return;
  shared = current;
  view.sharePassage.textContent = shared.ref;
  view.shareHeading.textContent = shared.passage.heading;
  view.shareDate.textContent = shared.dateLabel + ' · BSB';
  view.shareAddress.value = shared.url;
  view.shareAddress.hidden = true;
  view.shareStatus.textContent = '';
  view.nativeShare.hidden = typeof navigator.share !== 'function';
  view.shareDialog.showModal();
});

view.nativeShare.addEventListener('click', async () => {
  try {
    await navigator.share({
      title: `${shared.ref} · Passage of the Day`,
      text: shared.passage.heading,
      url: shared.url,
    });
  } catch (error) {
    if (error.name !== 'AbortError') view.shareStatus.textContent = 'Use Copy link to share this reading.';
  }
});

view.copyLink.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shared.url);
    view.shareStatus.textContent = 'Reading link copied.';
  } catch {
    view.shareAddress.hidden = false;
    view.shareAddress.select();
    view.shareStatus.textContent = 'Copy the selected reading link.';
  }
});

view.downloadPdf.addEventListener('click', async () => {
  const model = shared;
  view.downloadPdf.disabled = true;
  view.shareStatus.textContent = 'Preparing PDF…';
  try {
    const { downloadStudyPdf } = await import('./pdf.mjs');
    await downloadStudyPdf(model);
    if (shared === model) view.shareStatus.textContent = 'PDF download started.';
  } catch (error) {
    console.error(error);
    if (shared === model) view.shareStatus.textContent = 'The PDF couldn’t be prepared. Try again.';
  } finally {
    view.downloadPdf.disabled = false;
  }
});

setupInstallButton(byId('installButton'), { name: 'Passage of the Day' });
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup failed.', error));
}
fromUrl();
