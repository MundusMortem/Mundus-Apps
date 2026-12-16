# Mundus Apps

Apps are built and changed through ChatGPT chat. The site lists completed apps;
there is no request form or issue-driven app builder.

Macro Tracker and Reports have been removed, including their scheduled workflows.

`apps.json` contains completed app cards with permanent unique IDs, names,
descriptions and HTTPS or `./apps/<slug>/` URLs. New apps use the shared theme and
installation helpers. Keep UI text to functional labels and basic directions.

## Develop

Serve with `python3 -m http.server 8000` and run:

```
node --test tests/*.test.mjs
node --check app.js
node --check sw.js
node tests/browser.mjs
node tests/install-browser.mjs
node tests/stage.mjs
```

Browser tests require Playwright 1.56.1 and Chromium. The Pages workflow runs these
checks and deploys public runtime files from `_site` on pushes to main.

## Passage of the Day

Serve the repository root and open `/apps/passage-of-the-day/`. The app runs on
GitHub Pages with bundled, book-sized scripture and commentary files. PDFs are
built in the browser, and shareable URLs pin the reading date in UTC.

The schedule assigns every one of the 31,086 numbered Berean Standard Bible
verses a day in a seeded shuffle. The shuffle is repeated with a new seed each
cycle. Keep the pinned book/verse ordering, epoch, and shuffle stable to preserve
the readings that dated links open. A focus verse is expanded to its translation
section. One-verse sections include their immediate neighbors.

### Data and licenses

- [Berean Standard Bible](https://ebible.org/Scriptures/details.php?id=engbsb),
  eBible.org USFX edition dated 2026-10-30, public domain.
- [Tyndale Open Study Notes](https://tyndaleopenresources.com/), release 1.25,
  copyright © 2022 by Tyndale House Publishers, licensed under
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Adapted from
  Tyndale Open Study Notes. The original work by Tyndale House Publishers is
  available for free at https://tyndaleopenresources.com/. The JSON adaptation
  retains note prose, normalizes whitespace, stores reference labels
  separately, and flattens inline links and formatting to plain text.
- [Matthew Henry’s Concise Commentary on the Whole Bible](https://github.com/lyteword/mhenry-concise/tree/a6203191a402166dc3be5286aaf66e4ce3c3f4aa)
  is in the public domain. The app uses this CC0 Markdown edition for passages
  without a matching Tyndale note and for the second perspective elsewhere.
  Original close readings supply the second perspective when Henry is already
  the primary commentary or the entry is brief or absent. Study questions use
  local rules based on verse language, section references and commentary.
- The app vendors jsPDF 4.2.0 and DejaVu Serif for local PDF downloads. Their
  notices are in `apps/passage-of-the-day/vendor/`.

To reproduce the checked-in data, run
`python3 tools/import-passage-data.py engbsb_usfx.zip tyndale_open-studynotes.zip mhenry-concise.zip`
with the archives identified above. An import of a newer Bible edition may
change the schedule and should be treated as a schedule migration.
