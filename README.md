# Test Data Generator

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-test-data-generator/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-test-data-generator/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-16624F)](https://ttomohisa.github.io/htmlapps-test-data-generator/)

[日本語版 README](README.ja.md)

A local-first browser tool for generating reproducible test data. Along with normal mock data, it can mix missing, boundary, and invalid values for software testing. Generation and file creation stay inside the browser.

## Live app

### [Open Test Data Generator on GitHub Pages](https://ttomohisa.github.io/htmlapps-test-data-generator/)

[![Generated access log with a fixed-interval timestamp and Parquet column types](assets/screenshot-en.png)](https://ttomohisa.github.io/htmlapps-test-data-generator/)

## Features

- Set a row count from 1 to 1,000,000, with a 10,000,000-cell safety limit across rows × columns.
- Data and case-report exports are capped at **128 MiB per file after encoding** to reduce browser memory exhaustion; if the limit is reached, reduce the row count, columns, or value lengths and retry.
- Numeric settings reject out-of-safe-range sequence values, fractional ranges with no representable decimal value, and invalid calendar dates in imported settings.
- Run large generation in a Web Worker so the main UI remains responsive.
- Show progress and allow cancellation for both generation and file creation.
- Validate all rows in the worker while retaining only the first 20 rows in the page, then regenerate from the same Seed and settings when exporting.
- Serialize large exports in chunks instead of retaining every row object on the main thread.
- Apply **Normal / Light test / Stricter test** presets across all columns.
- Configure **Missing % / Boundary % / Invalid %** for each column.
- Export missing values as `null` in JSON / JSONL and empty cells in CSV / TSV.
- Generate boundary values for seven range-oriented types, including configured endpoints and relevant calendar edges.
- Generate type-appropriate invalid values for all 23 data types.
- Show Missing / Boundary / Invalid badges in preview without adding helper columns to exported data.
- Enter a Seed to reproduce the same generated rows from the same settings and row count.
- Leave Seed blank to create one automatically, or use **Change Seed** for a new value.
- Generate again with the previous Seed to reproduce a dataset after comparing results.
- Save and load row count, Seed, column settings and any specified cases in `test-data-schema.json`.
- Start from User, Customer, Employee, Product, Order, Inquiry, or Access log templates.
- Confirm before a template replaces existing columns and inherit the selected Normal / Light / Stricter test mix.
- Add, duplicate, delete with Undo, and reorder columns.
- Generate the 14 existing basic types: sequence, integer, decimal, boolean, UUID, random string, choice, fixed value, date, date/time, money, percent, URL, and IPv4.
- Generate Japanese name, kana name, email, phone, postal code, prefecture, city/ward, Japanese-style address, and company name values.
- Choose full / surname / given name and Hiragana / Katakana output where applicable.
- Configure email domains and mobile / landline phone generation.
- Group Basic and Japanese data separately in the type selector.
- Validate type settings before generation and highlight invalid columns.
- Preview the first 20 rows without rendering the full dataset into the DOM.
- Copy those preview rows as JSON with the first-N-of-M scope shown, up to 1 MiB without truncation. Clipboard restrictions offer a selectable manual-copy dialog.
- Preserve literal column names such as `__proto__` in preview and all exports.
- Save the generated dataset as CSV, TSV, JSON, JSONL, or Parquet.
- Choose UTF-8, UTF-8 BOM, Windows-31J / Shift_JIS, or UTF-16 LE (with BOM) for CSV / TSV and LF / CRLF line endings.
- Set the output filename while the extension follows the selected format automatically.
- Preserve commas, tabs, double quotes, and line breaks correctly in delimited exports.
- Persist column settings locally when browser storage is available.
- Japanese / English UI with responsive desktop and smartphone layouts.
- Fully local processing with runtime network connections blocked by CSP.
- Readable single-HTML build plus optional gzip self-extracting single-HTML build.

To generate matching Japanese names and readings, add a Japanese name column and choose it as the name source in a kana column. You can reorder the two columns and select hiragana or katakana. Other Japanese fields, including email, are generated independently.

## Build a timed order fixture

1. Use **Create columns from CSV** to paste headers or choose a local CSV file and its encoding. Review and edit names and types before applying. Inference samples up to 100 data records and 1 MiB. A code such as `00123` is suggested as text.
2. On a date/time column choose **Fixed interval**, a start and a step in milliseconds, seconds, minutes, hours or days. Negative steps run backwards. A 30-second interval starting at 23:59:30 crosses midnight on row two. Choose local wall time or a UTC instant with an explicit input offset in minutes.
3. Under **Generate from other columns**, build an end time from a start column and a delay range, or a subtotal from quantity and unit price. References follow renamed and reordered columns. End times inherit the source column’s local or UTC clock, including when saved as a Parquet TIMESTAMP.
4. **Specify exact cases** places normal rows first and one requested case per trailing row. In a ten-row dataset with one missing email and one malformed email, those cases occupy rows nine and ten. **Save case list as CSV** exports all matching cells with one-based data row, column, category, stable code, JSON value and localized reason. The report uses UTF-8 BOM and CRLF. Each exact case overrides only its target cell. Changing a column type or relationship removes cases that no longer apply to that column and displays the number removed.

## Usage

1. Enter the number of rows and an optional Seed.
2. Choose a test mix preset in percentage mode if needed. **Specify exact cases** hides the presets and keeps your percentages for when you switch back.
3. Optionally apply a built-in template. On desktop its name stays in the header while column names, types and order match. Check the row and column counts, then choose **Generate with these settings** to go straight to the preview.
4. Adjust column names, data types, and test-value rates, then add, duplicate, delete, or reorder columns as needed.
5. Select **Generate data**. A blank Seed is created automatically. Focus moves to the preview heading on success or to the field to correct if a setting is invalid. For a test mix over 100%, the message shows how many percentage points to remove.
6. Review the first 20 rows. Select a Missing, Boundary, or Invalid count to inspect up to five examples of that kind from the entire dataset, with row numbers, column names, and values. **Copy preview as JSON** copies only these rows, including numbers and missing-value `null`s. Save a JSON file for all rows or previews larger than 1 MiB.
7. Choose an output format and filename, then save the generated file.
8. Use **Save settings file** if you want to keep the row count, Seed, and column schema for later.

In percentage mode, a derived cell is `null` when its source is unavailable and it has no test override of its own. The preview and case CSV count it as **Missing** (`dependency.missing`) for a missing source or **Invalid** (`dependency.invalid`) for an unusable value such as `not-a-datetime`.

The browser saves your edits even if a case count or a column reference is still blank. Complete the draft before generating or saving a settings file. If the header shows **Unsaved**, select it and choose **Retry save**. If saving still fails, correct any input errors and choose **Save settings file** before leaving the page.

Use the header Help button for instructions and notes. Help stays near the top of the screen, scrolls its text independently, and restores your place when closed. You can also close it with Escape or by clicking outside; Tab reaches the reading area for keyboard scrolling.

Numeric settings are required; enter `0` explicitly where allowed. Editing settings or Seed cancels pending work and requires regeneration before saving. Keyboard focus stays with a moved column or changed type; Delete moves to a neighboring name and Undo returns to the restored name.

Known filename extensions are normalized to the selected format (`sample.csv` becomes `sample.json` when saving JSON). Blank names use `test-data`.

## Formats and character encodings

Parquet (`.parquet`) is available alongside CSV, TSV, JSON and JSONL. Open **Parquet column types** to select automatic inference or a compatible INT32, INT64, DOUBLE, BOOLEAN, STRING, DATE or TIMESTAMP (milliseconds, local or UTC). Existing dates and times default to strings under automatic inference. New fixed-interval timestamps default to typed TIMESTAMP. If a value cannot fit an explicit type, the app identifies the data row and column. For a normal value, adjust the range or choose a wider type. To keep malformed test values, save the column as STRING. You can also remove an unwanted invalid case and regenerate. Parquet output is uncompressed.

For CSV and TSV only, choose UTF-8 (default), UTF-8 with BOM, Windows-31J / Shift_JIS, or UTF-16 LE with BOM. Characters that cannot be encoded in Shift_JIS fail the export without silent replacement. JSON and JSONL remain UTF-8; Parquet stores UTF-8 strings. Line endings are not configurable for Parquet.

The existing limits of 1,000,000 rows, 10,000,000 cells and 128 MiB per output file remain, as do cancellable generation and deterministic Seed output.

## Privacy

Generation runs entirely in the browser. The app does not upload column settings or generated rows, and it does not use analytics or telemetry. Japanese dictionaries are embedded in the HTML. Column settings and Seed may be saved in local browser storage so they can be restored after reload. Generated rows are not stored automatically. Settings files contain configuration only and are created locally. Extended schemas use version 2. Version 1 settings remain readable. Settings JSON is limited to 1 MiB. Source CSV files and samples are discarded.

Copy writes only after you select the Copy action. The system clipboard may be accessible to other apps or device clipboard syncing; the app does not upload the copied JSON.

The default Content Security Policy includes `connect-src 'none'`.

## Release

After a PR is merged into `main`, GitHub Actions builds and verifies both standalone HTML variants. If the version in `app.config.json` has no tag yet (for example `1.0.3`), it creates `v1.0.3` and a GitHub Release containing the readable and self-extracting HTML files. An existing tag or Release is not duplicated; bump the version before the next release.

On phones, the informational "Fully local processing" hero label is hidden to reduce clutter. The no-runtime-network behavior is unchanged.

## Development

The repository follows the `htmlapps-template` single-HTML application contract. Read [AGENTS.md](AGENTS.md) and [APP_SPEC.md](APP_SPEC.md) before changing the application.

The editable application source is:

```text
src/index.template.html
```

Do not edit generated files in `dist/` directly.

## Build

On Windows 10/11:

```bat
build-standalone.bat
```

Generated output:

```text
dist/
├─ index.html
├─ index.self-extract.html
├─ dependency-manifest.json
├─ build-size-report.json
├─ self-extract-manifest.json
└─ .nojekyll
```

To open the already-built readable version directly on Windows:

```bat
start-local.bat
```

## Browser support

Current stable desktop and mobile Chromium, Firefox, and Safari are the target. Direct `file://` opening is part of the template contract.

## License

[MIT License](LICENSE)

Application regression checks require Node.js 22 or newer (CI uses Node.js 24). The repository check tests source and all generated variants; the normal build also refreshes `test-data-generator.html`.

### Help layout regression

The normal repository check includes the dependency-free Help lifecycle and canonical-icon assertions in all release variants. For optional rendering checks, install development-only Python Playwright, then run `CHROMIUM_PATH=/path/to/chromium python scripts/test-data-help-browser.py` after building (use `--source` before building). The isolated loopback fixture checks desktop/phone geometry, page-scroll locking and restoration, keyboard reading, repeated dismissal, resizing, and unexpected runtime HTTP requests. This test dependency is not shipped with the application.

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard.

## v1.3.1

Tab reaches the visible file picker once per action. Status messages stay clear of controls and allow clicks and taps through the message text.

## v1.3.2

Show the applied template name in the desktop header. Keep the GitHub link and encoding selector clear of the confirmation when the window changes size or rotates.

Build the app, then run `node scripts/verify-footer.cjs` with Playwright installed to check the link during feedback and across viewport changes in both languages.

## v1.3.3

Press Tab to focus the preview table and scroll with the keyboard.

## v1.3.4

If the browser cannot save column settings or the Seed, the app offers a retry and a reminder to save a settings file. Generated rows are still excluded from automatic storage.
