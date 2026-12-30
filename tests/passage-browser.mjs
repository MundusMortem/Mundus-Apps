import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
const base = 'http://127.0.0.1:8000/apps/passage-of-the-day/';
const dated = base + '?date=2026-01-01';
const fixed = 'Exodus 25:10–16';

try {
  for (const width of [390, 1280]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'],
      acceptDownloads: true, serviceWorkers: 'allow',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.locator('#selected-verse').waitFor();
    const today = await page.locator('#readingDate').getAttribute('datetime');
    await page.getByRole('button', { name: 'Previous day' }).click();
    await page.waitForURL(/date=/);
    await page.locator('#selected-verse').waitFor();
    assert.ok((await page.locator('#readingDate').getAttribute('datetime')) < today);
    await page.getByRole('button', { name: 'Today', exact: true }).click();
    await page.waitForURL(base);
    await page.getByRole('button', { name: /Choose a reading date/ }).click();
    await page.getByLabel('Reading date (UTC)').fill('2026-01-01');
    await page.getByRole('button', { name: 'Open reading', exact: true }).click();
    await page.waitForURL(dated);
    await page.getByRole('heading', { name: fixed, exact: true }).waitFor();
    assert.match(await page.locator('#selected-verse').textContent(), /acacia wood/i);
    assert.equal(await page.locator('#questions').count(), 0);
    assert.equal(await page.locator('#thirdRange').textContent(), fixed);
    assert.deepEqual(await page.locator('#gill .note-range').allTextContents(),
      Array.from({length:7}, (_,i) => 'Exodus 25:' + (10+i)));
    assert.ok((await page.locator('#gill .note-content').first().textContent()).length > 100);
    assert.match(await page.locator('#perspectiveLabel').textContent(), /Matthew Henry/);
    assert.ok((await page.locator('#perspective').textContent()).length > 300);
    assert.equal(await page.locator('.commentary .note-content:not(:visible)').count(), 0);
    assert.ok((await page.locator('#notes .note-content').first().textContent()).length > 30);
    assert.ok((await page.getByRole('link', { name: 'Read in ESV' }).getAttribute('href')).startsWith('https://www.esv.org/'));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(11, 11, 14)');
    await page.screenshot({ path: `/tmp/passage-${width}.png`, fullPage: true });
    await page.getByRole('button', { name: 'Share reading', exact: true }).click();
    await page.getByRole('button', { name: 'Copy link' }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), dated);
    assert.equal(await page.locator('#shareStatus').textContent(), 'Reading link copied.');

    if (width === 1280) {
      const downloaded = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Download PDF' }).click();
      const pdf = await downloaded;
      assert.equal(pdf.suggestedFilename(), 'passage-of-the-day-2026-01-01.pdf');
      const bytes = await readFile(await pdf.path());
      assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
      assert.ok(bytes.length > 12_000);
      await pdf.saveAs('/tmp/mundus-passage-test.pdf');
      await page.waitForFunction(async () => {
        const cache = await caches.open('mundus-passage-of-the-day-v5');
        return !!await cache.match('data/readings-0.json.gz') && !!await cache.match('data/EXO-gill.json.gz') && !!await cache.match('data/EXO.json') && !!await cache.match('data/EXO-notes.json') && !!await cache.match('data/EXO-henry.json');
      });
      await context.setOffline(true);
      await page.reload();
      await page.getByRole('heading', { name: fixed, exact: true }).waitFor();
      await page.locator('#gill .note-content').last().waitFor();
      await context.setOffline(false);
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log('Passed: daily navigation, deep link, scripture, study, mobile layout, copy, PDF download and revisiting a reading offline.');
} finally {
  await browser.close();
}
