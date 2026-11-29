export function openNotebook() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('mundus-notes', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('notes', { keyPath: 'id' });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}

export function loadNotes(db) {
  return new Promise((resolve, reject) => {
    const request = db.transaction('notes').objectStore('notes').getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function writeNote(db, id, expected, note) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('notes', 'readwrite');
    const notes = transaction.objectStore('notes');
    let conflict = false;
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(conflict
      ? new Error('This note changed in another tab. Copy any unsaved text before reloading.')
      : new Error('The note could not be saved. Check available browser storage and try again.'));
    const request = notes.get(id);
    request.onsuccess = () => {
      if (request.result?.revision !== expected) {
        conflict = true;
        transaction.abort();
      } else if (note) {
        notes.put(note);
      } else {
        notes.delete(id);
      }
    };
  });
}

export async function preparePhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('Choose a supported image file.');
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d', { alpha: false });
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob) throw new Error('The photo could not be prepared.');
    const name = (file.name.replace(/\.[^.]+$/, '') || 'Photo') + '.jpg';
    return { id: crypto.randomUUID(), name, blob };
  } finally {
    bitmap.close();
  }
}
