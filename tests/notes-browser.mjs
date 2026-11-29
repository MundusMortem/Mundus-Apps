import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
const base = 'http://127.0.0.1:8000';
try {
  for (const width of [320, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, timezoneId: 'America/Chicago' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'canShare', { value: () => true });
      Object.defineProperty(navigator, 'share', { value: async data => { window.sharedData = data; } });
      window.open = url => { window.openedUrl = String(url); };
    });
    await page.goto(base);
    await page.getByRole('link', { name: 'Notes', exact: true }).click();
    await page.getByRole('button', { name: '+ New note' }).click();
    await page.getByLabel('Title', { exact: true }).fill('Terrain checklist');
    await page.getByLabel('Note', { exact: true }).fill('• Prime ruins\n1. Paint tiles\nPrime ruins');
    await page.getByRole('button', { name: '+ Bullet' }).click();
    await page.getByLabel('Bullet point').fill('Pack scatter');
    await page.getByRole('button', { name: 'Convert to tasks' }).click();
    await page.getByRole('button', { name: 'Convert to tasks' }).click();
    assert.equal(await page.getByLabel('Task description').count(), 3);
    await page.getByRole('button', { name: '+ Task' }).click();
    await page.getByLabel('Task description').last().fill('Photograph board');
    await page.getByLabel('Task status').first().selectOption('doing');
    await page.getByRole('button', { name: 'Pin note' }).click();
    await page.locator('#photoInput').setInputFiles('apps/notes/icon-192.png');
    await page.getByRole('img', { name: 'icon-192.jpg' }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.equal(await page.locator('body').evaluate(element => getComputedStyle(element).backgroundColor), 'rgb(11, 11, 14)');

    await page.getByRole('button', { name: 'Share', exact: true }).click();
    const preview = await page.getByLabel('Text preview').inputValue();
    assert.match(preview, /Terrain checklist/);
    assert.match(preview, /\[Doing\] Pack scatter/);
    await page.getByRole('button', { name: 'Share with an app' }).click();
    assert.equal(await page.evaluate(() => window.sharedData.files[0].name), 'icon-192.jpg');
    const textDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download text' }).click();
    assert.equal(await readFile(await (await textDownload).path(), 'utf8'), preview);
    await page.getByRole('button', { name: 'Close', exact: true }).click();

    await page.getByRole('button', { name: 'Add to calendar', exact: true }).click();
    await page.getByLabel('Date', { exact: true }).fill('2026-12-31');
    await page.getByRole('button', { name: 'Open Google Calendar' }).click();
    const googleDraft = new URL(await page.evaluate(() => window.openedUrl));
    assert.equal(googleDraft.hostname, 'calendar.google.com');
    assert.equal(googleDraft.searchParams.get('dates'), '20261231/20270101');
    const allDayDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download .ics' }).click();
    const calendar = await readFile(await (await allDayDownload).path(), 'utf8');
    assert.match(calendar, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
    assert.match(calendar, /SUMMARY:Terrain checklist/);
    await page.getByLabel('All day').uncheck();
    await page.getByLabel('Start time').fill('09:00');
    const timedDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download .ics' }).click();
    const timedEvent = await readFile(await (await timedDownload).path(), 'utf8');
    assert.match(timedEvent, /DTSTART:20261231T150000Z\r\nDTEND:20261231T153000Z/);
    await page.getByRole('button', { name: 'Close', exact: true }).click();

    await page.getByRole('button', { name: 'Tasks', exact: true }).click();
    await page.getByLabel('Status for Prime ruins').selectOption('blocked');
    await page.getByLabel('Status for Paint tiles').selectOption('complete');
    await page.getByLabel('Status', { exact: true }).selectOption('blocked');
    assert.equal(await page.locator('.task-item').count(), 1);
    await page.getByRole('button', { name: 'Terrain checklist', exact: true }).click();
    await page.getByText('Saved on this device', { exact: true }).waitFor();
    await page.waitForFunction(() => navigator.serviceWorker.controller?.scriptURL.endsWith('/apps/notes/sw.js'));
    await context.setOffline(true);
    await page.reload();
    await page.getByLabel('Find a note').fill('photograph');
    await page.getByRole('button', { name: 'Terrain checklist', exact: true }).click();
    assert.equal(await page.getByLabel('Title', { exact: true }).inputValue(), 'Terrain checklist');
    assert.equal(await page.getByLabel('Task status').nth(1).inputValue(), 'blocked');
    assert.equal(await page.getByLabel('Task status').nth(2).inputValue(), 'complete');
    assert.equal(await page.getByRole('button', { name: 'Unpin note' }).isVisible(), true);
    await page.getByRole('img', { name: 'icon-192.jpg' }).waitFor();
    page.once('dialog', dialog => dialog.accept());
    await page.getByRole('button', { name: 'Delete note' }).click();
    await page.getByText('No matching notes.').waitFor();
    await page.reload();
    await page.getByText('No notes yet.').waitFor();
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log('Notes passed on phone and desktop: launcher, editing, conversion, task statuses, photos, sharing, calendar, offline persistence and deletion.');
} finally {
  await browser.close();
}
