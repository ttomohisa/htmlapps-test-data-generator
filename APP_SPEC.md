# APP_SPEC.md — Test Data Generator

## 1. Product identity

- **Name:** Test Data Generator / テストデータ生成
- **Repository:** `ttomohisa/htmlapps-test-data-generator`
- **Current version:** `1.3.5`
- **Purpose:** Generate reproducible test data locally in the browser, including normal, missing, boundary, and invalid values.
- **Release artifacts:** `dist/index.html` and `dist/index.self-extract.html`

## v1.3.0 generation and export contract

- The app reads settings v1 and v2. Legacy-only settings use v1. Extended settings store stable column IDs, optional `parquetType`, `relation`, date/time sequence settings and a `testPlan` with mode and ordered cases. Old seeded data retains its five file representations. Configuration replacement is validated before it reaches the editor.
- Date/time sequences use the zero-based row index, start and a nonzero signed integer interval. Local wall times retain their time fields. UTC instants subtract the explicit input offset (±840 minutes). Days are 24 hours. Supported input years are 0001–9999. The final timestamp is validated before generation, including when individual rows receive test overrides.
- Nullable Parquet supports explicit INT32, INT64, DOUBLE, BOOLEAN, STRING, DATE and millisecond TIMESTAMP. DATE uses signed days from the epoch. TIMESTAMP stores signed INT64 milliseconds, including the local/UTC logical flag. Automatic inference follows legacy behavior for existing settings. A nonrepresentable value aborts only that export with its row and column.
- Exact-case mode assigns disjoint trailing rows in list order. Baseline cells are generated in dependency order; applying one case changes only its target cell. Percentage mode retains the old allocation. Reports include every matching cell in data row and displayed column order, with columns `row_number,column_name,category,case_code,value_json,reason`. Report downloads are named `<base>-cases.csv` and use UTF-8 BOM and CRLF. Zero cases produces the header only.
- In percentage mode, an unavailable source causes a derived null unless the derived cell has its own test override. The two supported relations are start plus bounded nonnegative delay, and quantity times unit price with decimal half-away-from-zero rounding. Circular, missing or incompatible references prevent generation.
- CSV header/sample import reads bounded local data, including BOMs, quoted commas, quoted line breaks and escaped quotes. The first 100 complete data records within 1 MiB drive type suggestions. UTF-8, Windows-31J and UTF-16 LE inputs are supported. Leading-zero identifiers stay text. The user confirms column replacement after reviewing names and types. Sample contents never enter settings storage.
- Derived end times inherit their source clock through chains and across a settings-file round trip. A zero-delay end time agrees with the displayed start and its typed Parquet value, including negative epoch values. Legacy random date/times displayed with a space have second precision.
- Switching between percentage and exact-case modes validates counts or rates for the active mode. A column type or relationship change removes its unsupported cases with feedback. A stale settings-file read cannot supersede a later selection or edit.
- Regression coverage includes the original v1.2.0 byte hashes for data covering all 23 types, a midnight crossing, pre-epoch milliseconds, exact-case export and schema reload, monetary rounding, and independent decoding of Parquet logical metadata.

## 2. v1.0.0 scope

v1.0.0 is the first stable release. It formalizes the feature set validated in the v0.9.0 release candidate: all 23 data types, seven templates, deterministic Seed output, test-value mixes, settings-file portability, large-data generation / cancellation, CSV / TSV / JSON / JSONL export, bilingual UI, responsive layout, CSP, and standalone / self-extract artifacts. No generated-data semantics are intentionally changed from v0.9.0.

### Included

- All 23 existing basic and Japanese data types.
- Deterministic Seed generation using `xmur3-mulberry32-v1`.
- Normal / Light test / Stricter test presets and per-column Missing %, Boundary %, and Invalid % controls.
- Seven built-in dataset templates: User, Customer, Employee, Product, Order, Inquiry, and Access log.
- Add, duplicate, delete with Undo, and reorder column actions.
- Existing CSV / TSV / JSON / JSONL export and `test-data-schema.json` settings portability.
- Web Worker generation and export with progress and cancellation.
- 1–1,000,000 rows with the existing 10,000,000-cell (`rows × columns`) guardrail.
- Preview of the first 20 rows while full export is deterministically regenerated from the same snapshot.
- The v0.8.2 desktop control alignment, compact Template Apply button, and Save-panel alignment fixes.
- Japanese / English desktop and smartphone UI.

### Explicitly not in v1.0.0

- Cross-column relationships such as matching name and email or prefecture and city.
- Relational multi-table generation or foreign-key consistency.
- User-defined templates or template persistence separate from the existing settings-file feature.
- JSON Schema, OpenAPI, SQL schema, regular-expression, or expression-based generation.

## 3. Built-in templates

Templates replace only the column schema. Current row count and Seed are preserved.

| Template | Columns |
| --- | --- |
| User | `id`, `name`, `email`, `phone`, `prefecture`, `created_at` |
| Customer | `customer_id`, `name`, `email`, `phone`, `postal_code`, `address`, `registered_at` |
| Employee | `employee_id`, `name`, `email`, `department`, `joined_at`, `status` |
| Product | `product_id`, `name`, `price`, `stock`, `category`, `created_at` |
| Order | `order_id`, `customer_id`, `product_id`, `quantity`, `price`, `status`, `ordered_at` |
| Inquiry | `id`, `name`, `email`, `category`, `message`, `created_at` |
| Access log | `timestamp`, `ip`, `method`, `path`, `status` |

Template choice-list values are embedded test fixtures. They do not represent external or current production data.

When current columns exist, template application uses the standard confirmation dialog and states that the current columns and generated preview will be replaced / cleared. No template silently overwrites existing work.

## 4. Column operations

Each column supports:

- move up,
- move down,
- duplicate,
- delete.

Delete remains undoable through the standard toast action. Duplicate creates a unique name such as `email_copy`, `email_copy_2`, and keeps the source type, type settings, and test-value rates.

A maximum of 200 imported / interactive columns is retained as the practical schema guardrail.

## 5. Empty and completion states

- With zero columns, the regular column list is replaced by an explicit empty state explaining what to do next and an Add column button.
- Before generation, preview states explain that Generate data is the next action.
- After generation, preview count, test-value aggregate counts, Seed used, and format-aware save status remain visible.
- Generated data is invalidated when schema, Seed, test mix, or template changes.

## 6. Test-value behavior

Presets remain unchanged from v0.6.0:

| Preset | Missing | Boundary | Invalid |
| --- | ---: | ---: | ---: |
| Normal | 0% | 0% | 0% |
| Light test | 2% | 5% | 1% |
| Stricter test | 10% | 15% | 10% |

Boundary percentage is automatically 0 for types without a meaningful boundary definition. Missing values serialize as `null` in JSON / JSONL and as empty cells in CSV / TSV. Preview-only Missing / Boundary / Invalid badges are never added to exported schemas.

## 7. Seed and reproducibility

- Seed is a text value up to 128 characters.
- The Seed input placeholder is `42`.
- Blank Seed values are replaced with a locally generated Seed at generation time.
- Dataset randomness uses only `xmur3-mulberry32-v1` after Seed selection.
- Identical row count, columns, type settings, test settings, and Seed reproduce byte-equivalent serialized data.
- Template application does not change Seed or row count.

## 8. Settings-file compatibility

The generator identifier is `xmur3-mulberry32-v1` in both settings versions. Basic schemas use `version: 1`. The v1.3.0 extensions described above use `version: 2`. Both readers accept a settings file of up to 1 MiB.

v1.0.0 does not introduce a new schema-file field for templates: after a template is applied, the resulting ordinary column settings are saved. This keeps the file self-contained and compatible with the v0.6.0 reader behavior.

## 9. Large-data processing

- Rows are limited to 1,000,000.
- `rows × columns` is limited to 10,000,000 cells to avoid unsafe schemas such as 1,000,000 rows × 200 columns.
- Generation runs in a Blob-backed Web Worker allowed by the existing `worker-src 'self' blob:` CSP.
- The worker traverses every requested row and returns the first 20 rows, aggregate test-value counts and up to five representative cells per test category.
- The page stores an immutable generation snapshot (row count, Seed, columns, settings, and test rates).
- Export starts a new Worker and regenerates from that snapshot, preserving deterministic output while avoiding a full in-page row array.
- CSV / TSV / JSON / JSONL text is posted back in bounded chunks and assembled as a Blob for download.
- Generation and export each expose progress and a cancel action. Cancellation terminates the active Worker and discards incomplete output.

## 10. Security and privacy

- Generation, template application, preview, serialization, and file creation remain local to the browser.
- No runtime CDN, analytics, telemetry, geocoding, postal API, or generation API is used.
- Generated HTML-like strings are inserted through text APIs, never executable markup.
- Browser local storage may contain language, schema settings, Seed, test rates, and export preferences.
- Generated rows are not persisted automatically.
- CSP keeps `connect-src 'none'`.

## 11. Acceptance criteria

- The desktop footer and the Help dialog report the current version from `app.config.json`.
- Header language switching shows the target language as `EN` in Japanese and `JA` in English, with localized aria-label/title (`英語に切り替え` / `Switch to Japanese`). The header has no version badge; the footer version matches `app.config.json`; privacy remains `完全ローカル処理` / `Fully local processing`.
- Seed placeholder remains `42`.
- All 23 data types generate successfully in one schema.
- Normal / Light test / Stricter test mixes remain deterministic and strict mix produces missing / boundary / invalid data.
- All seven templates apply the documented column names and generate successfully with a fixed Seed.
- Template cancellation leaves the current schema untouched.
- Duplicate, delete Undo, reorder, reset, and empty-state Add column have no regression.
- Same settings and Seed produce byte-identical output; changing Seed changes generated output.
- Settings-file save / load restores row count, Seed, and column schema.
- CSV / TSV / JSON / JSONL files are created and parse / escape as appropriate.
- CSV UTF-8 BOM and LF / CRLF options behave as selected.
- 100,000-row generation and CSV export complete.
- 1,000,000-row generation completes for a schema under the cell guardrail.
- 10,000,000-cell guardrail rejects oversized generation requests.
- Generation and export cancellation both complete cleanly.
- Desktop column controls keep a common first-control baseline; Save fields remain aligned; Template Apply remains compact.
- 320 / 360 / 390 px smartphone layouts have no page-level horizontal scroll.
- Japanese / English UI and help dialog remain usable.
- Runtime CSP contains `connect-src 'none'`; no runtime external HTTP / HTTPS request is introduced.
- `dist/index.html` contains no unresolved template placeholders or runtime external dependency tags.
- Self-extract payload restores byte-for-byte to the readable standalone HTML.

## 12. Post-1.0 candidates

The following remain future candidates rather than v1.0.0 requirements:

- Cross-column relationships such as name → email and prefecture → city.
- JSON Schema / OpenAPI / SQL schema import.
- SQL INSERT and additional output formats.
- Multi-table generation and foreign-key consistency.
- User-defined templates and advanced expression / pattern generators.

## 13. Editing and save reliability

- Required numeric type settings reject blank or whitespace-only values before numeric conversion. Explicit zero remains valid wherever the existing range permits it. Invalid values stay editable and corrected values generate normally.
- Column name and type controls have localized accessible names at desktop and narrow widths. Re-rendering preserves the focused column/control and text selection. Moving to an edge focuses the reverse move action; deletion focuses the next column name, or the previous one at the end. Deleting the last column focuses Add column. Undo focuses the restored name.
- Editing schema, row count or Seed cancels pending generation/export and invalidates the previous result. Reset, settings-file replacement and templates reject late completions from the replaced worker.
- Export names remove path separators/control characters, replace any trailing known CSV/TSV/JSON/JSONL extensions with the selected extension, and use `test-data` when no base remains. Other meaningful suffixes such as `.v2` are retained.
- The normal build regenerates the root `test-data-generator.html` from exactly the readable artifact bytes. A custom output build does not rewrite this release alias.
- Dependency-free Node.js tests exercise the actual inline application and worker on source, readable, self-extract and root artifacts using only tiny synthetic datasets. Browser verification remains necessary for rendering, native keyboard and real downloads.

## 14. Bounded JSON preview copy and literal column names

- A localized **Copy preview as JSON** action sits beside the preview. Its visible scope is **First N of M rows only (JSON)**. It is disabled until generation completes and during generation, export, or an existing copy request.
- Copy serializes only the existing first 20 preview rows, preserving exact keys, full values, JSON numbers and `null`. Preview badges/metadata are excluded. It does not regenerate data, start a worker, save generated rows, change export options, or create a download.
- The complete UTF-8 JSON payload, including punctuation and indentation, must be at most 1 MiB (1,048,576 bytes). The boundary is inclusive. Over-limit data is not copied or truncated; the user is directed to save a JSON file.
- Only an explicit click calls the modern clipboard write API. Unavailable/rejected clipboard access opens a native dialog with complete read-only, selected JSON and keyboard/device-copy instructions. No legacy `execCommand` fallback is used. Close, Escape and backdrop dismissal clear the text and restore the enabled Copy action's focus. Late rejections cannot cover a newer open dialog.
- Schema/Seed/row edits, reset, template/settings replacement, regeneration, export start and pagehide invalidate pending copy feedback and clear manual-copy text. A stale clipboard promise cannot reopen a dialog or report success for a newer generation; an already-dispatched operating-system write cannot be cancelled by the page.
- Copy does not upload data, but the user-requested write leaves the page for the system clipboard, which other apps or device syncing may access.
- Column names such as `__proto__`, `constructor`, `toString` and `hasOwnProperty` are literal own data keys in worker rows and metadata. Preview badge lookup requires an own property after structured clone restores a normal object prototype. No columns are omitted, no `[object Object]` values are invented, and normal values have no false Invalid badge.
- Ordinary seeded outputs keep byte parity across all 23 types and all four export formats. Existing generation/export cancellation, immutable snapshots, first-20 retention and filename behavior remain unchanged.

## 15. Help viewport and app icon

- Help opens near the top of the viewport with safe-area-aware margins, a fixed title/Close row, and one independently scrolling reading area. Its last paragraph remains reachable at desktop, narrow phone, and short landscape heights.
- Opening Help after scrolling locks the background page without changing settings. Button, Escape, backdrop, and native close release the lock, restore the previous page position without smooth scrolling, and return focus to Help. A late close event cannot unlock a reopened dialog.
- Each opening starts at the first instruction. Tab reaches the labeled reading area; Page Down scrolls it while the Close button stays visible. Resizing an open dialog preserves viewport bounds.
- The header embeds the complete `assets/favicon.svg` artwork at the same aspect ratio. The embedded favicon and self-extract loader use the same SVG; no independently redrawn header glyph is retained.

## Shared mobile footer and Help build information

- Hide the informational footer and the hero's local-processing badge at the smartphone breakpoint (820px); preserve functional controls, accessibility, and Help.
- The final disclosure inside the scrollable Help body is “アプリ情報” / “About this app”, matching Planner Refill Maker: SVG information/chevron icons, rows for version, MIT License and UTC build date, and a nested disclosure containing the complete app LICENSE. Omit embedded dependency count. The desktop footer shows version, MIT License and a GitHub link to this app; the header has no version badge.

## 16. v1.0.3 validity and resource limits

- Whole-number types accept only JavaScript safe integers. Sequence generation validates the final row using integer arithmetic before starting the Worker, so it cannot silently emit repeated or non-finite JSON values.
- Decimal columns must contain at least one value expressible with the chosen decimal places inside the selected inclusive interval. Binary floating-point rounding of exact decimal endpoints must not accidentally exclude them.
- Date-only and local date/time inputs must represent real calendar dates; imported settings containing impossible calendar dates or unsupported choice values are rejected instead of silently normalized.
- Money steps include grid-aligned upper endpoints despite floating-point division rounding (for example, 0 through 0.3 by 0.1). Values and steps with more than 12 decimal places are rejected rather than silently rounded by the export formatter.
- A single generated file is limited to 128 MiB in its selected encoding or binary format, checked in the Worker before posting and checked again when assembling chunks in the page. Exceeding the limit terminates export, clears incomplete chunks, and shows a localized message; generation, settings and preview remain available. This limit does not affect the separate 1 MiB preview-copy cap.
- Medium-width desktop layouts switch to the existing two-column editor at 1180 px, preventing the five-column editor from overflowing around 1024 px. New-column suggestions avoid collisions with existing names.
- Every release variant must pass the numeric, date, imported-settings and export-size regression suite. Chromium checks include 1024 px and 1180 px editor widths in Japanese and English.

## 17. Minimal editor presentation and release automation

- Keep the core four-section workflow (generation settings, columns, preview, save) while retaining a clear rounded border around each of the four major sections. Remove gradients and nested shadows. Use thin separators, text-like secondary actions and one solid brand-green primary action per workflow step. Column editors have simple row dividers instead of independent rounded cards.
- Presets are horizontal text tabs with a clear underline for the active choice, including smartphone widths. On narrow phones, generation/save action groups stack vertically to avoid clipping. Focus styles, status communication, error backgrounds, dialogs and Undo remain accessible.
- Use factual, concise hero text in Japanese and English. Remove the Help reading/dismissal instruction and version-specific labels from general usage text; omit device-clipboard sync details from the visible Help copy while keeping the fact that clipboard copying occurs only when requested. The Hero 'Fully local processing' badge is hidden at <=520px but the same CSP and privacy behavior remain.
- On a push to the main branch (including PR merges), the release workflow builds and verifies the current source, reads the stable SemVer from app.config.json, creates the corresponding vX.Y.Z tag if missing, and publishes a GitHub Release with both standalone HTML variants. Existing tags/releases are not overwritten. Unchanged versions do not produce a second release. Workflow dispatch allows manual retry.
- The release workflow itself, responsive visibility, the Help copy and bilingual hero must have automated regression checks. A real merged commit is still required to exercise the privileged tagging and release creation steps.

## 18. v1.1.0 Parquet and text encodings

- Keep the translucent warm-gray header, major cards and warm-gray page background. Version is shown in the footer and app information, not the header.
- Add Parquet v1 as a local Worker export using uncompressed PLAIN pages, RLE definition levels, optional flat columns, and UTF-8 strings. Normally integral fields use INT64, decimal fields DOUBLE, plain true/false fields BOOLEAN; formatted date/time columns remain strings. Columns with malformed test cases use representable string/numeric types. Output MIME is `application/vnd.apache.parquet`, extension `.parquet`.
- Process bounded-size row groups and emit column chunks to the page without retaining the full dataset in RAM. Preserve the 128 MiB output guard, generation cancellation, local-only runtime and byte-for-byte Seed determinism.
- For CSV and TSV allow UTF-8, UTF-8 with BOM, Windows-31J (Shift_JIS), and UTF-16 LE with BOM. The Shift_JIS encoder maps native decoder results and rejects unrepresentable Unicode rather than replacing it. Existing quoting/newline settings remain valid across encodings.
- JSON and JSONL remain UTF-8. Hide the encoding selector for JSON, JSONL, and Parquet; hide line-ending selector for Parquet. Parquet string values are UTF-8.
- Preserve the footer metadata length before transferring its buffer from the Worker; regression tests must honor transfer lists and buffer detachment.
- Test every standalone variant for output bytes, MIME/extension, encoded Japanese characters, BOM, no-data-loss failure, deterministic Parquet files and file-size limits. Independently decode Parquet with a pinned, CI-only hyparquet reader prior to release.

## 19. v1.2.0 testing workflow

- The preview counts are measured in cells across the entire dataset. Selecting a category displays its first five matching cells in row and column order, with 1-based data row numbers, literal column names and JSON-formatted values. Editing settings or regenerating clears the old examples. Copy preview still covers the first 20 data rows.
- Invalid column settings have localized messages and identify the field that needs attention. When a valid set of individual percentages exceeds 100% in total, show the actual total and excess. Generating with errors focuses the first relevant input.
- An applied template offers generation next to its selection control, with the template name and current row and column counts. It uses the ordinary validation, cancellation, generation and preview workflow. Choosing another template still requires applying it.
- Kana columns can select a Japanese name source in any position. Normal name and kana values are projections of the same person. Kana part and script are selectable; explicit missing/invalid modes override individual cells. A source rename or reorder preserves its links. Removing or changing the source to a different type yields independent kana. Undoing a deletion restores the link in the editor unless a different source was chosen.
- A version-1 settings file may contain a zero-based `settings.sourceColumn` on a kana column. It must point to a Japanese name column. Independent columns omit the property and reproduce the original seeded output. Preview and all five exports use the same relationship.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and the original license. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## v1.3.1 — Interaction requirements

Tab reaches the visible file picker once per action. Status messages stay clear of controls and allow clicks and taps through the message text.

## v1.3.2 — Interaction requirements

Show the applied template name in the desktop header. Keep the GitHub link and encoding selector clear of the confirmation when the window changes size or rotates.

Use the header for template confirmations starting at 821px. When the width crosses that boundary during feedback, move the same live region and retain its timer. The confirmation must not intersect the GitHub link, header controls, or encoding selector.

## v1.3.3 — Interaction requirements

Press Tab to focus the preview table and scroll with the keyboard.

## v1.3.4 — Interaction requirements

If the browser cannot save column settings or the Seed, the app offers a retry and a reminder to save a settings file. Generated rows are still excluded from automatic storage.

## v1.3.5 — Editing, reporting and keyboard interaction

- Exact-case mode hides the percentage presets and ignores preset actions. Returning to percentage mode restores the previous rates.
- Browser storage restores in-progress edits, including the Seed, row count and column names, even with an incomplete case or relationship. After reload a deleted source stays unselected until a replacement is chosen. Only the local editor can restore an incomplete draft. Generation and settings file import and export still require valid settings. A failed write shows Unsaved and allows retry with the latest edits, including drafts. Help and the settings note explain recovery in both languages.
- In percentage mode, a derived `null` caused by a missing source counts as Missing (`dependency.missing`). An unusable source, including an upstream `dependency.invalid`, counts as Invalid (`dependency.invalid`). Counts, badges, examples and the case CSV agree. A derived cell's own test override still takes precedence.
- Above 820px the header keeps the applied template name after the timed confirmation ends, while the column names, types and order still match. Selecting a different template alone does not apply it. Switching languages updates the name and translates active notifications without resetting their timer or losing Undo.
- Successful generation moves focus to the preview heading. Tab continues through the preview actions and table. Validation errors focus the field to correct. Stopping generation or a worker failure does not navigate to the preview.
