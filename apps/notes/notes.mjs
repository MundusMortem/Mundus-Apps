import { setupInstallButton } from '../../install.mjs';
import { states, noteName, newBlock, convertBlocks, noteText, calendarEvent, calendarFile } from './model.mjs';
import { openNotebook, loadNotes, writeNote, preparePhoto } from './storage.mjs';

const byId = id => document.getElementById(id);
const view = Object.fromEntries([...document.querySelectorAll('[id]')].map(node => [node.id, node]));
const notes = new Map();
const savedRevisions = new Map();
const pending = new Map();
const staged = new Map();
const failures = new Map();
const deleting = new Set();
let db;
let selected;
let tab = 'notes';
let queue = Promise.resolve();
let photoUrls = [];
let sharedNote;
let eventDetails = '';

function node(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content != null) element.textContent = content;
  return element;
}

function button(text, action, className, label) {
  const element = node('button', className, text);
  element.type = 'button';
  if (label) element.setAttribute('aria-label', label);
  element.addEventListener('click', action);
  return element;
}

function message(element, text = '') {
  element.hidden = !text;
  element.textContent = text;
}

function saveIndicator() {
  const text = failures.has(selected) ? 'Unsaved changes' : pending.get(selected) ? 'Saving…' : 'Saved on this device';
  view.saveStatus.textContent = text;
  message(view.saveError, failures.get(selected) || failures.values().next().value || '');
}

function persist(note) {
  note.updated = Date.now();
  const { id } = note;
  if (staged.has(id)) return;
  staged.set(id, note);
  pending.set(id, (pending.get(id) || 0) + 1);
  saveIndicator();
  queue = queue.then(async () => {
    const snapshot = structuredClone(staged.get(id));
    staged.delete(id);
    snapshot.revision = crypto.randomUUID();
    try {
      await writeNote(db, id, savedRevisions.get(id), snapshot);
      savedRevisions.set(id, snapshot.revision);
      failures.delete(id);
    } catch (error) {
      failures.set(id, error.message);
    } finally {
      pending.set(id, pending.get(id) - 1);
      saveIndicator();
    }
  });
}

function orderedNotes() {
  return [...notes.values()].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated - a.updated);
}

function renderLibrary() {
  const query = view.search.value.trim().toLowerCase();
  const matches = orderedNotes().filter(note => noteText(note).toLowerCase().includes(query));
  view.noteList.replaceChildren(...matches.map(note => {
    const card = button('', () => openEditor(note.id), 'note-card', noteName(note));
    if (note.id === selected) card.setAttribute('aria-current', 'true');
    card.append(node('span', 'note-name', noteName(note)));
    const preview = note.body.trim() || note.blocks.find(block => block.text.trim())?.text;
    if (preview) card.append(node('span', 'note-preview', preview));
    const tasks = note.blocks.filter(block => block.kind === 'task' && block.text.trim());
    const info = [
      note.pinned && 'Pinned',
      tasks.length && `${tasks.filter(task => task.status === 'complete').length}/${tasks.length} tasks complete`,
      note.photos.length && `${note.photos.length} ${note.photos.length === 1 ? 'photo' : 'photos'}`,
    ].filter(Boolean);
    if (info.length) card.append(node('span', 'note-info', info.join(' · ')));
    return card;
  }));
  message(view.emptyNotes, matches.length ? '' : query ? 'No matching notes.' : 'No notes yet.');
}

function changeTab(nextTab) {
  tab = nextTab;
  view.notesView.setAttribute('aria-pressed', String(tab === 'notes'));
  view.tasksView.setAttribute('aria-pressed', String(tab === 'tasks'));
  view.notebook.hidden = tab === 'tasks';
  view.taskPanel.hidden = tab === 'notes';
  if (tab === 'tasks') renderTasks();
}

function showPin(note) {
  view.pin.textContent = note.pinned ? 'Unpin note' : 'Pin note';
  view.pin.setAttribute('aria-pressed', String(note.pinned));
}

function openEditor(id, focusTitle = false) {
  const note = notes.get(id);
  if (!note) return;
  selected = id;
  view.title.value = note.title;
  view.body.value = note.body;
  showPin(note);
  renderBlocks(note);
  renderPhotos(note);
  view.editor.hidden = false;
  view.editorBlank.hidden = true;
  view.notebook.classList.add('editing');
  changeTab('notes');
  renderLibrary();
  saveIndicator();
  (focusTitle ? view.title : view.editor).focus({ preventScroll: true });
  view.editor.scrollIntoView({ block: 'nearest' });
}

function closeEditor() {
  selected = undefined;
  view.editor.hidden = true;
  view.editorBlank.hidden = false;
  view.notebook.classList.remove('editing');
  renderPhotos();
  renderLibrary();
  saveIndicator();
  if (matchMedia('(max-width: 680px)').matches) view.search.focus();
}

function edit(note) {
  if (!note || deleting.has(note.id)) return;
  persist(note);
  renderLibrary();
}

function statusSelect(block, update) {
  const select = node('select', 'task-status');
  for (const [value, label] of states) select.add(new Option(label, value));
  select.value = block.status;
  select.dataset.state = block.status;
  select.setAttribute('aria-label', 'Task status');
  select.addEventListener('change', () => {
    block.status = select.value;
    select.dataset.state = block.status;
    update();
  });
  return select;
}

function renderBlocks(note, focusId) {
  view.blocks.replaceChildren();
  let focusInput;
  for (const block of note.blocks) {
    const isTask = block.kind === 'task';
    const row = node('div', isTask ? 'block-row task-row' : 'block-row');
    row.dataset.state = block.status;
    const text = node('input', 'block-text');
    text.value = block.text;
    text.placeholder = isTask ? 'Task description' : 'Bullet point';
    text.setAttribute('aria-label', text.placeholder);
    text.addEventListener('input', () => {
      block.text = text.value;
      edit(note);
    });
    if (isTask) {
      row.append(text, statusSelect(block, () => {
        row.dataset.state = block.status;
        edit(note);
      }));
    } else {
      const marker = node('span', '', '•');
      marker.setAttribute('aria-hidden', 'true');
      row.append(marker, text);
    }
    row.append(button('×', () => {
      const index = note.blocks.indexOf(block);
      note.blocks.splice(index, 1);
      edit(note);
      renderBlocks(note, note.blocks[index]?.id ?? note.blocks[index - 1]?.id);
      if (!note.blocks.length) (isTask ? view.addTask : view.addBullet).focus();
    }, 'block-action', isTask ? 'Remove task' : 'Remove bullet'));
    view.blocks.append(row);
    if (block.id === focusId) focusInput = text;
  }
  focusInput?.focus();
}

function renderTasks() {
  const rows = [];
  const filter = view.taskFilter.value;
  for (const note of orderedNotes()) {
    for (const task of note.blocks) {
      if (task.kind !== 'task' || !task.text.trim() || (filter && filter !== task.status)) continue;
      const row = node('div', 'task-item');
      row.dataset.state = task.status;
      const details = node('div', 'task-details');
      details.append(node('strong', 'task-name', task.text), button(noteName(note), () => openEditor(note.id), 'source-note'));
      const status = statusSelect(task, () => {
        row.dataset.state = task.status;
        edit(note);
        if (filter) {
          renderTasks();
          view.taskFilter.focus();
        }
      });
      status.setAttribute('aria-label', `Status for ${task.text}`);
      row.append(details, status, button('Calendar', () => openCalendar(note, task), '', `Add ${task.text} to calendar`));
      rows.push(row);
    }
  }
  view.taskList.replaceChildren(...(rows.length ? rows : [
    node('p', 'muted', filter ? 'No tasks with this status.' : 'Add a task to any note to see it here.'),
  ]));
}

function renderPhotos(note) {
  for (const url of photoUrls) URL.revokeObjectURL(url);
  photoUrls = [];
  view.photos.replaceChildren();
  for (const photo of note?.photos ?? []) {
    const url = URL.createObjectURL(photo.blob);
    photoUrls.push(url);
    const figure = node('figure', 'photo');
    const image = node('img');
    image.src = url;
    image.alt = photo.name;
    const caption = node('figcaption');
    const download = node('a', 'download', 'Save');
    download.href = url;
    download.download = photo.name;
    download.setAttribute('aria-label', `Save ${photo.name}`);
    caption.append(download, button('Remove', () => {
      note.photos = note.photos.filter(item => item.id !== photo.id);
      edit(note);
      renderPhotos(note);
      view.addPhoto.focus();
    }, '', `Remove ${photo.name}`));
    figure.append(image, caption);
    view.photos.append(figure);
  }
}

function downloadFile(blob, name) {
  const link = node('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function openCalendar(note, task) {
  view.eventForm.reset();
  view.eventTitle.value = (task?.text.trim() || noteName(note)).slice(0, 180);
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  view.eventDate.value = date.toISOString().slice(0, 10);
  eventDetails = noteText(note);
  toggleTimeFields();
  message(view.eventStatus);
  view.calendarDialog.showModal();
}

function toggleTimeFields() {
  view.timeFields.hidden = view.allDay.checked;
  view.startTime.disabled = view.allDay.checked;
  view.duration.disabled = view.allDay.checked;
  view.startTime.required = !view.allDay.checked;
  view.duration.required = !view.allDay.checked;
}
view.allDay.addEventListener('change', toggleTimeFields);
view.eventForm.addEventListener('submit', event => {
  event.preventDefault();
  const title = view.eventTitle.value.trim();
  const item = calendarEvent({
    title, date: view.eventDate.value, allDay: view.allDay.checked, time: view.startTime.value,
    minutes: view.duration.valueAsNumber, details: eventDetails,
  });
  if (!title || !item) {
    message(view.eventStatus, 'Enter a title and a valid date and time.');
    return;
  }
  if (event.submitter?.value === 'ics') {
    downloadFile(new Blob([calendarFile(item)], { type: 'text/calendar;charset=utf-8' }), 'mundus-event.ics');
    message(view.eventStatus, 'Open or import the downloaded file in your calendar.');
  } else {
    const link = new URL('https://calendar.google.com/calendar/render');
    link.search = new URLSearchParams({
      action: 'TEMPLATE', text: item.title, dates: `${item.start}/${item.end}`, details: [...item.details].slice(0, 900).join(''),
    });
    window.open(link, '_blank', 'noopener,noreferrer');
    message(view.eventStatus, 'Review the event and save it in Google Calendar.');
  }
});

view.share.addEventListener('click', () => {
  sharedNote = notes.get(selected);
  view.shareText.value = noteText(sharedNote);
  view.sharePhotos.checked = true;
  view.sharePhotosField.hidden = !sharedNote.photos.length || !navigator.canShare || !navigator.share;
  view.deviceShare.hidden = !navigator.share;
  message(view.shareStatus, sharedNote.photos.length
    ? 'You can also save individual photos from the note.' : '');
  view.shareDialog.showModal();
});
view.deviceShare.addEventListener('click', async () => {
  const data = { title: noteName(sharedNote), text: view.shareText.value };
  if (!view.sharePhotosField.hidden && view.sharePhotos.checked) {
    const files = sharedNote.photos.map(photo => new File([photo.blob], photo.name, { type: photo.blob.type }));
    if (!navigator.canShare({ ...data, files })) {
      message(view.shareStatus, 'This device cannot share these photos together. Uncheck photos to share the text.');
      return;
    }
    data.files = files;
  }
  try {
    await navigator.share(data);
  } catch (error) {
    if (error.name !== 'AbortError') message(view.shareStatus, 'Sharing could not open. You can copy or download the text.');
  }
});
view.copyText.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(view.shareText.value);
    message(view.shareStatus, 'Copied to clipboard.');
  } catch {
    view.shareText.focus();
    view.shareText.select();
    message(view.shareStatus, 'Copy the selected text.');
  }
});
view.downloadText.addEventListener('click', () => {
  downloadFile(new Blob([view.shareText.value], { type: 'text/plain;charset=utf-8' }), 'mundus-note.txt');
});

view.search.addEventListener('input', renderLibrary);
view.notesView.addEventListener('click', () => {
  changeTab('notes');
  closeEditor();
});
view.tasksView.addEventListener('click', () => changeTab('tasks'));
view.back.addEventListener('click', closeEditor);
view.newNote.addEventListener('click', () => {
  const note = { id: crypto.randomUUID(), title: '', body: '', pinned: false, blocks: [], photos: [] };
  notes.set(note.id, note);
  view.search.value = '';
  persist(note);
  openEditor(note.id, true);
});
for (const key of ['title', 'body']) {
  byId(key).addEventListener('input', event => {
    const note = notes.get(selected);
    if (!note || deleting.has(note.id)) return;
    note[key] = event.target.value;
    edit(note);
  });
}
view.pin.addEventListener('click', () => {
  const note = notes.get(selected);
  note.pinned = !note.pinned;
  showPin(note);
  edit(note);
});
for (const [control, kind] of [['addBullet', 'bullet'], ['addTask', 'task']]) {
  view[control].addEventListener('click', () => {
    const note = notes.get(selected);
    const block = newBlock(kind);
    note.blocks.push(block);
    edit(note);
    renderBlocks(note, block.id);
  });
}
view.convert.addEventListener('click', () => {
  const note = notes.get(selected);
  const before = note.blocks.filter(block => block.kind === 'task').length;
  note.blocks = convertBlocks(note);
  const count = note.blocks.filter(block => block.kind === 'task').length - before;
  if (count) {
    edit(note);
    renderBlocks(note);
  }
  message(view.notice, count ? `${count} ${count === 1 ? 'task' : 'tasks'} added.` : 'Nothing new to convert.');
});
view.addPhoto.addEventListener('click', () => view.photoInput.click());
view.photoInput.addEventListener('change', async () => {
  const note = notes.get(selected);
  const files = [...view.photoInput.files];
  view.photoInput.value = '';
  let skipped = 0;
  const photos = [];
  for (const file of files) {
    try {
      photos.push(await preparePhoto(file));
    } catch {
      skipped += 1;
    }
  }
  if (!note || notes.get(note.id) !== note || deleting.has(note.id)) return;
  if (photos.length) {
    note.photos.push(...photos);
    edit(note);
    if (selected === note.id) renderPhotos(note);
  }
  if (skipped) message(view.notice, 'Some photos could not be opened. Try a JPEG or PNG.');
});
view.calendar.addEventListener('click', () => openCalendar(notes.get(selected)));
view.deleteNote.addEventListener('click', async () => {
  const note = notes.get(selected);
  if (!note || deleting.has(note.id) || !confirm(`Delete “${noteName(note)}” and its tasks and photos?`)) return;
  deleting.add(note.id);
  view.editor.inert = true;
  const deletion = queue.then(async () => {
    await writeNote(db, note.id, savedRevisions.get(note.id), null);
    notes.delete(note.id);
    failures.delete(note.id);
    savedRevisions.delete(note.id);
    pending.delete(note.id);
    if (selected === note.id) closeEditor();
    else renderLibrary();
    if (tab === 'tasks') renderTasks();
  });
  queue = deletion.catch(error => {
    failures.set(note.id, error.message);
    saveIndicator();
  });
  await queue;
  deleting.delete(note.id);
  view.editor.inert = false;
});
for (const close of document.querySelectorAll('[data-close]')) {
  close.addEventListener('click', () => close.closest('dialog').close());
}
view.taskFilter.add(new Option('All statuses', ''));
for (const [value, label] of states) view.taskFilter.add(new Option(label, value));
view.taskFilter.addEventListener('change', renderTasks);

setupInstallButton(view.installButton, { name: 'Notes' });
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup failed.', error));
}
try {
  db = await openNotebook();
  for (const note of await loadNotes(db)) {
    notes.set(note.id, note);
    savedRevisions.set(note.id, note.revision);
  }
  view.newNote.disabled = false;
  renderLibrary();
} catch {
  message(view.saveError, 'Notebook storage is unavailable. Enable site storage, then reload.');
}
