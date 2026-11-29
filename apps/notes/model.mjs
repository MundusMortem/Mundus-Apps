export const states = [
  ['todo', 'To do'], ['doing', 'Doing'], ['blocked', 'Blocked'], ['complete', 'Complete'],
];

export function noteName(note) {
  return note.title.trim() || 'Untitled note';
}

export function newBlock(kind, text = '') {
  return { id: crypto.randomUUID(), kind, text, status: 'todo' };
}

export function convertBlocks(note) {
  const blocks = note.blocks.map(block =>
    block.kind === 'bullet' && block.text.trim() ? { ...block, kind: 'task' } : block);
  const lines = note.body.split(/\r?\n/).map(line => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim()).filter(Boolean);
  if (!lines.length && !blocks.some(block => block.kind === 'task')) lines.push(noteName(note));
  const existing = new Set(blocks.filter(block => block.kind === 'task').map(block => block.text.trim()));
  return [...blocks, ...[...new Set(lines)].filter(line => !existing.has(line)).map(line => newBlock('task', line))];
}

export function noteText(note) {
  const labels = Object.fromEntries(states);
  const items = note.blocks.filter(block => block.text.trim()).map(block =>
    block.kind === 'task' ? `[${labels[block.status]}] ${block.text.trim()}` : `• ${block.text.trim()}`);
  return [noteName(note), note.body.trim(), items.join('\n')].filter(Boolean).join('\n\n');
}

function utcStamp(date) {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, '');
}

export function calendarEvent({ title, date, allDay, time, minutes, details }) {
  const startDay = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(+startDay) || startDay.toISOString().slice(0, 10) !== date) return null;

  let start, end;
  if (allDay) {
    start = utcStamp(startDay).slice(0, 8);
    startDay.setUTCDate(startDay.getUTCDate() + 1);
    end = utcStamp(startDay).slice(0, 8);
  } else {
    const localStart = new Date(`${date}T${time}:00`);
    if (!Number.isFinite(+localStart) || localStart.toTimeString().slice(0, 5) !== time ||
        !Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return null;
    start = utcStamp(localStart);
    end = utcStamp(new Date(+localStart + minutes * 60000));
  }
  return { title, details, start, end, allDay };
}

const escapeIcs = text => text.replace(/[\\;,\r\n]/g, char => {
  if (char === '\r') return '';
  return char === '\n' ? '\\n' : '\\' + char;
});

function foldLine(line) {
  const encoder = new TextEncoder();
  let result = '';
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    result += char;
    bytes += size;
  }
  return result;
}

export function calendarFile(event) {
  const value = event.allDay ? ';VALUE=DATE' : '';
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mundus Apps//Notes//EN', 'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}@mundus-apps`, `DTSTAMP:${utcStamp(new Date())}`,
    `DTSTART${value}:${event.start}`, `DTEND${value}:${event.end}`,
    `SUMMARY:${escapeIcs(event.title)}`, `DESCRIPTION:${escapeIcs(event.details)}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].map(foldLine).join('\r\n');
}
