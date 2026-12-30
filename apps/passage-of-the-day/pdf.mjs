const RED = [161, 37, 61];
const DARK = [39, 28, 34];
const MARGIN = 19;
const WIDTH = 210 - MARGIN * 2;
let assets;

function library() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('./vendor/jspdf.umd.min.js', import.meta.url);
    script.onload = () => resolve(window.jspdf);
    script.onerror = () => { script.remove(); reject(new Error('PDF library could not load.')); };
    document.head.append(script);
  });
}

async function pdfFont() {
  const response = await fetch(new URL('./vendor/DejaVuSerif.ttf', import.meta.url));
  if (!response.ok) throw new Error('PDF font could not load.');
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return binary;
}

export async function downloadStudyPdf(model) {
  assets ??= Promise.all([library(), pdfFont()]).catch(error => { assets = undefined; throw error; });
  const [{ jsPDF }, font] = await assets;
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true, putOnlyUsedFonts: true });
  pdf.addFileToVFS('DejaVuSerif.ttf', font);
  pdf.addFont('DejaVuSerif.ttf', 'DejaVuSerif', 'normal');
  pdf.setProperties({ title: `${model.ref} · Passage of the Day`, author: 'Mundus Apps' });

  let y = 16;
  function newPage() {
    pdf.addPage();
    y = 18;
  }

  function paragraph(text, { size = 10.5, color = DARK, fontName = 'DejaVuSerif', style = 'normal',
    height = 4.75, indent = 0, after = 1.5, link } = {}) {
    pdf.setFont(fontName, style);
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(text, WIDTH - indent);
    for (const line of lines) {
      if (y + height > 278) newPage();
      const x = MARGIN + indent;
      if (link) pdf.textWithLink(line, x, y, { url: link });
      else pdf.text(line, x, y);
      y += height;
    }
    y += after;
  }

  function heading(label) {
    if (y > 257) newPage();
    y += 2;
    pdf.setDrawColor(224, 207, 214);
    pdf.setLineWidth(.25);
    pdf.line(MARGIN, y, 210 - MARGIN, y);
    y += 6;
    paragraph(label, { size: 13, color: RED, fontName: 'helvetica', style: 'bold', height: 5, after: 1.8 });
  }

  pdf.setFillColor(43, 24, 34);
  pdf.roundedRect(MARGIN, y, WIDTH, 36, 3, 3, 'F');
  y += 9;
  paragraph('MUNDUS APPS  /  PASSAGE OF THE DAY', { size: 8, fontName: 'helvetica', style: 'bold',
    color: [255, 180, 191], indent: 5, height: 5, after: 2 });
  paragraph(model.ref, { size: model.ref.length > 38 ? 18 : 23, fontName: 'helvetica', style: 'bold',
    color: [255, 247, 247], indent: 5, height: 8, after: 1 });
  paragraph(model.dateLabel + ' (UTC)', { size: 9, fontName: 'helvetica', color: [234, 207, 217], indent: 5, height: 4, after: 9 });

  paragraph(model.passage.heading || model.ref, { size: 14, color: DARK, height: 6, after: 2 });
  paragraph(`Berean Standard Bible  ·  Selected verse ${model.focusRef}`, { size: 9, color: RED, height: 4.2, after: 3 });
  for (const verse of model.passage.verses) {
    const [chapter, number, text] = verse;
    const label = model.passage.verses[0][0] === model.passage.verses.at(-1)[0] ? number : `${chapter}:${number}`;
    paragraph(`${label}  ${text}`, { color: verse === model.passage.focus ? RED : DARK, after: .85 });
  }

  for (const [title, source, notes] of [
    ['Commentary', model.source.name, model.notes],
    ['Second perspective', model.perspective.name, model.perspective.notes],
    ['Through the passage', model.third.ref, [...model.third.readings, ...model.third.notes]],
  ]) {
    heading(title);
    paragraph(source, { size: 9, fontName: 'helvetica', style: 'bold', height: 4.4 });
    for (const note of notes) {
      if (y > 258) newPage();
      paragraph(note.author ? note.author + ' · ' + note.ref : note.ref, { size: 9.5, color: RED, height: 4.4 });
      for (const text of note.paragraphs) paragraph(text);
    }

  }

  if (model.third.incomplete) paragraph('Some commentary was unavailable when this PDF was created.');
  heading('Sources and reading link');
  paragraph('Scripture: Berean Standard Bible, public domain.', { size: 8.5, height: 4, link: 'https://berean.bible/downloads.htm' });
  const writers = new Set([...model.third.readings, ...model.third.notes].map(n => n.author));
  for (const [author, work, link] of [
    ['Alexander Maclaren', 'Expositions of Holy Scripture', 'https://www.gutenberg.org/ebooks/author/2330'],
    ['Charles Spurgeon', 'The Treasury of David', 'https://www.gutenberg.org/ebooks/author/41725'],
    ['John Calvin', 'Commentaries, via HelloAO', 'https://bible.helloao.org/docs/reference/commentaries/'],
    ['John Gill', 'Exposition of the Old and New Testaments, via HelloAO', 'https://bible.helloao.org/docs/reference/commentaries/'],
  ]) if (writers.has(author)) paragraph(author + ', ' + work + ' (public domain).', { size: 8.5, height: 4, link });
  if (model.source.publicDomain || model.perspective.name.startsWith('Matthew Henry')) {
    paragraph('Commentary: Matthew Henry’s Concise Commentary on the Whole Bible, public domain.', { size: 8.5, height: 4, link: 'https://github.com/lyteword/mhenry-concise' });
  }
  if (!model.source.publicDomain) {
    paragraph('Adapted from Tyndale Open Study Notes © 2022 Tyndale House Publishers, CC BY-SA 4.0. The original work is available free at tyndaleopenresources.com. Reference labels and text formatting have been adapted.', { size: 8.5, height: 4, link: model.source.url });
    paragraph('Creative Commons Attribution-ShareAlike 4.0', { size: 8.5, color: RED, height: 4, link: 'https://creativecommons.org/licenses/by-sa/4.0/' });
  }
  paragraph(model.url, { size: 8.5, color: RED, height: 4, link: model.url });

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setDrawColor(224, 207, 214);
    pdf.line(MARGIN, 283, 210 - MARGIN, 283);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(108, 76, 90);
    pdf.text('Passage of the Day', MARGIN, 288);
    pdf.text(`${page} / ${pages}`, 210 - MARGIN, 288, { align: 'right' });
  }
  pdf.save(`passage-of-the-day-${model.day}.pdf`);
}
