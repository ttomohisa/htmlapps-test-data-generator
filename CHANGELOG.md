# Changelog

## v1.3.5 - 2027-01-01

- Keep percentage presets out of exact-case mode and preserve the previous mix.
- Restore unfinished cases and relationships with the latest Seed, row count and column edits. Show the save warning and retry action even during incomplete edits.
- Classify nulls caused by unusable sources as Invalid in preview counts, badges, examples and the case CSV.
- Keep the applied template name in the desktop header, update notifications on language changes and move keyboard focus to the preview after generation.
- Explain browser save failures and recovery in the settings note and Help in both languages.

## v1.3.4 - 2026-12-28

- If the browser cannot save column settings or the Seed, the app offers a retry and a reminder to save a settings file. Generated rows are still excluded from automatic storage.

## v1.3.3 - 2026-12-27

- Press Tab to focus the preview table and scroll with the keyboard.

## 1.3.2 - 2026-12-26

- Show the applied template name in the desktop header. Keep the GitHub link and encoding selector clear of the confirmation when the window changes size or rotates.

## 1.3.1 - 2026-12-26

- Tab reaches the visible file picker once per action. Status messages stay clear of controls and allow clicks and taps through the message text.

## v1.3.0 - 2026-12-08

- Place the version and app license in the desktop footer. Make version details, source and the license available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.

- Generate fixed-interval date/time columns with millisecond resolution, local or UTC semantics and explicit input offsets.
- Choose nullable Parquet column types, including DATE and local/UTC TIMESTAMP, with row-specific feedback for unrepresentable values.
- Place exact missing, boundary, invalid and relationship cases on designated trailing rows. Download the complete case list separately as CSV.
- Create editable column settings from a local CSV or pasted sample, and derive end times and order subtotals from source columns.
- Read v1 settings and export portable v2 settings for the new features.
- Align linked timestamps across preview, Parquet and saved settings. Preserve the correct final integer when a valid sequence spans a large negative and positive range.
- Keep column type changes and inactive test settings from blocking generation. Ignore late settings-file reads after the user edits or selects another file.

## v1.2.0

- Match Planner Refill Maker’s app information and footer: remove the header version, show version/license/UTC build date with the full MIT license in Help, and add footer version and repository link.

- Fix unreadable Parquet exports by preserving the footer metadata length before transferring its buffer from the Worker. Regression tests now reproduce transferred-buffer detachment.

- Inspect up to five missing, boundary, or invalid cells per category, including examples beyond the first 20 rows.
- Show column validation messages beside the affected inputs and focus the first field to correct when generation is requested.
- Generate directly from an applied template, with its current dimensions shown beside the action.
- Optionally link a kana column to a Japanese name column across previews, exports and saved settings.

## Earlier changes

- Remove unnecessary default filename explanations in the Japanese and English save controls and Help, without changing filename fallback behavior.
- Keep a visually hidden, localized main heading for assistive technology after simplifying the hero.
- Add independent Parquet interoperability tests for all 23 types and malformed samples, expanded Shift_JIS/UTF-16 encoding checks, and mobile Firefox/WebKit offline smoke tests.

- Remove the redundant hero title and preview subtitle in Japanese and English while keeping the concise introduction and preview row-count indicator.
- After successful generation or same-Seed regeneration, move the viewport to the preview, with a sticky-header offset and reduced-motion support. Validation errors, failed workers and cancellations do not navigate.


- v1.1.0: Restore the original translucent header and rounded version badge.
- Add local Parquet export with typed nullable columns and deterministic row-group output (currently uncompressed).
- Add Shift_JIS / Windows-31J and UTF-16 LE with BOM to CSV and TSV exports; reject unrepresentable Shift_JIS characters rather than silently replacing them. JSON / JSONL remain UTF-8.
- Add independent Parquet interoperability checks and format/encoding regression tests across standalone builds.


- Keep one large, restrained card around each major section while simplifying nested column rows, text presets, and button styles; preserve all generation and export controls.
- Simplify the bilingual hero and Help copy, remove version prefixes from general usage limits, hide the local-processing hero label on smartphones, and stack narrow-screen action buttons.
- Add a main-branch release workflow to build/verify, create a SemVer tag, and publish both standalone HTML variants to GitHub Releases after merging a version-bump PR; avoid duplicate releases.


- v1.0.3: Reject unsafe integer sequences, impossible calendar dates, unrepresentable decimal ranges, and unsupported settings-file options.
- Correct the 0.1-step money endpoint rounding and avoid default column-name collisions.
- Bound in-memory UTF-8 exports to 128 MiB with a localized failure state before the Worker generates unbounded output.
- Use the stacked editor at 1180 px and below; add release-variant behavior tests and medium-width Chromium checks.


- Hide the informational page footer at the existing smartphone breakpoint and move the unchanged build information to the end of Help. Preserve native disclosure and dialog dismissal.

- Bump the patch version to v1.0.2.
- Keep Help near the viewport top with safe-area margins, a fixed close header, keyboard-scrollable text, and no clipped final paragraph.
- Lock background scrolling while Help is open, restore the previous page position and focus on dismissal, and reset reading position on reopen.
- Use the canonical asset SVG for the complete header mark and embedded favicon; cover lifecycle and icon parity in every generated variant.

- Fix pre-existing PowerShell parser errors in dependency-maintenance diagnostic strings and parse-check build/maintenance scripts before the repository build.

- Standardize header target-language labels to EN / JA with localized accessible names and tooltips, and synchronize the visible version badge with v1.0.1.

- Add explicit first-N-of-M JSON preview copying, bounded to 20 rows and 1 MiB UTF-8 with complete values and a selectable manual fallback.
- Reject stale clipboard feedback after source changes, regeneration, export and page exit; localize copy help and preserve dialog focus.
- Preserve prototype-shaped column names in preview and every export, and prevent inherited metadata from creating false Invalid badges after worker structured clone.
- Pin ordinary seeded four-format output bytes and exercise copy lifecycle, byte boundaries, literal keys and native-dialog reopening regressions.

- Reject blank required numeric settings instead of treating them as zero; preserve valid explicit zero values.
- Keep keyboard focus during column moves/type changes, and provide predictable deletion/Undo focus and localized desktop control names.
- Normalize export extensions across CSV/TSV/JSON/JSONL and use a valid default for blank filenames.
- Cancel stale generation/export work when Seed changes or settings are reset/replaced.
- Add deterministic small-data behavior regressions to CI and regenerate the root standalone download alongside readable/self-extract builds.

## [1.0.0] - 2026-09-06

### Stable release
- Promoted the v0.9.0 release candidate to the first stable release after final whole-app regression.
- Confirmed all 23 data types, seven built-in templates, deterministic Seed reproduction, test-value mixing, settings-file portability, CSV / TSV / JSON / JSONL export, large-data Worker processing, cancellation, responsive layouts, and fully local runtime behavior.
- Kept the v0.8.2 alignment fixes: consistent first-control baselines in column rows, compact Template Apply action, and aligned Save fields.
- Updated application version, README files, APP_SPEC, screenshots, standalone artifacts, and release metadata to v1.0.0.

### Compatibility
- Generated-data semantics remain unchanged from v0.9.0 for identical supported settings, row count, Seed, and export options.
- Settings files remain `version: 1` with generator `xmur3-mulberry32-v1`.

## [0.9.0] - 2026-09-06

### Release candidate
- Completed whole-app regression across all 23 data types and all seven built-in templates.
- Verified deterministic Seed reproduction with byte-identical JSON output for the same settings and a changed result for a different Seed.
- Verified Normal / Stricter test-value generation, settings-file save / load, column duplicate / reorder / delete Undo, and empty-state recovery.
- Verified CSV, TSV, JSON, and JSONL downloads, including UTF-8 BOM, CRLF / LF, CSV quoting, type-preserving JSON, and filename sanitization.
- Verified 100,000-row generation and CSV export, 1,000,000-row generation, the 10,000,000-cell guardrail, and both generation / export cancellation.
- Rechecked 320 / 360 / 390 px smartphone layouts, Japanese / English UI, help dialog behavior, and the v0.8.2 alignment fixes.
- Rechecked CSP / runtime network behavior and readable / self-extract standalone artifacts.

### Changed
- Version and release documentation updated for the v0.9.0 release candidate.
- No generated-data semantics or Seed algorithm changes.

## [0.8.2] - 2026-09-06

### Fixed
- Aligned the first row of controls in desktop column cards so column name, type, type-specific settings, test rates, and action buttons no longer appear vertically staggered.
- Restored the Template **Apply** button to a true content-sized grid track (`max-content`) on desktop and mobile so it cannot expand into unused space.
- Preserved the Save panel alignment fix from v0.8.1.

### Changed
- Stabilized compact field-label height and spacing for a cleaner column-editor rhythm without changing the app structure.

## [0.8.1] - 2026-09-06

### Changed
- Refined the overall visual design without changing the app’s structure: softer panels, cleaner controls, tidier buttons, and improved row-card presentation.
- Made desktop column rows align from the top instead of the vertical center, reducing the uneven look when different data types have different control heights.
- Kept the Template **Apply** button compact on both desktop and mobile.
- Simplified the Save panel by moving the filename extension note below the grid so the field row stays visually aligned.
- Updated the visible app version, help text, README files, and screenshots for the UI polish release.

### Fixed
- Reduced layout jitter in the generation and save sections, including the filename row called out during review.
- Made action buttons inside each column row use more consistent sizing and spacing.

All notable changes to this project are documented here.

## [0.8.0] - 2026-09-06

### Added

- Web Worker generation for large datasets with progress reporting and cancellation.
- Worker-based export for CSV, TSV, JSON, and JSONL with chunked serialization and save cancellation.
- Row-count support up to 1,000,000 with a 10,000,000-cell (`rows × columns`) safety limit.
- Generation snapshot behavior that keeps only the first 20 preview rows on the main thread and deterministically regenerates the full dataset during export.

### Changed

- The template Apply action is compact on desktop and smartphone layouts instead of expanding to a full-width mobile button.
- Save-panel fields are top-aligned so Format, Filename, Encoding, and Line endings share a consistent control baseline.
- Large jobs no longer retain every generated row object in the page.
- Bilingual help and README content now document large-data limits, progress, and cancellation.

### Compatibility

- Existing `xmur3-mulberry32-v1` Seed behavior is preserved; v0.7.0 and v0.8.0 produce byte-identical output for matching supported settings and export options.

### Privacy

- Workers are created from in-page Blob URLs and do not add runtime network access; CSP keeps `connect-src 'none'`.

## [0.7.0] - 2026-09-05

### Added

- User, Customer, Employee, Product, Order, Inquiry, and Access log dataset templates.
- Confirmation before a template replaces existing columns and generated preview data.
- Template inheritance of the currently selected Normal / Light test / Stricter test mix.
- Column duplication with preserved settings / test rates and automatic non-conflicting names.
- Direct Add column action in the zero-column empty state.

### Changed

- Bilingual help and README content now describe templates and duplicate-column actions.
- Mobile column action layout now accommodates move up, move down, duplicate, and delete without horizontal overflow.

### Privacy

- Built-in templates are embedded configuration only and introduce no runtime network dependency.

## [0.6.0] - 2026-09-05

### Added

- Normal / Light test / Stricter test presets for applying test-value mixes across all columns.
- Per-column Missing %, Boundary %, and Invalid % controls with total-rate validation.
- Deterministic missing, boundary, and invalid-value allocation through the existing Seeded PRNG.
- Boundary-value generation for sequence, integer, decimal, date, date/time, money, and percent columns.
- Type-specific invalid values for all 23 supported data types.
- Preview badges and aggregate counts for missing, boundary, and invalid cells without modifying exported schemas.
- Test-value settings in saved `test-data-schema.json` files while keeping v0.5.0 files loadable.

### Changed

- Seed input placeholder is now `42`.
- JSON / JSONL missing values serialize as `null`; CSV / TSV missing values serialize as empty cells.
- Column layout now includes a dedicated Test values area and switches to card layout earlier on narrower screens.
- Bilingual help and README documentation now describe test-value generation and presets.

### Security

- HTML-like and multiline invalid strings continue to render as plain text in preview and are never interpreted as markup.

### Privacy

- Test-value generation remains fully local and introduces no runtime network dependency.

## [0.5.0] - 2026-09-05

### Added

- Deterministic text Seed support using the versioned `xmur3-mulberry32-v1` generator.
- Automatic Seed creation when the field is blank, plus Change Seed and Generate again with same Seed actions.
- Reproducible UUID generation from the deterministic PRNG.
- `test-data-schema.json` save / load for row count, Seed, and column settings.
- Compatibility and size validation for imported settings files, with replacement confirmation.

### Changed

- All dataset randomness now flows through the seeded PRNG rather than `Math.random()` or random UUID bytes.
- Browser-persisted settings now include Seed.
- Bilingual help and documentation now explain reproducibility and settings-file behavior.

### Privacy

- Automatic Seed creation may use the browser cryptographic RNG locally, but generated data remains fully local and no network request is introduced.

## [0.4.0] - 2026-09-05

### Added

- CSV, TSV, JSON, and JSONL export from the generated dataset.
- UTF-8 / UTF-8 BOM selection for CSV and TSV.
- LF / CRLF line-ending selection.
- Editable output filename with automatic format-specific extension.
- Local persistence for export preferences and format-aware save status.

### Changed

- Completed the first generate → preview → save workflow.
- Updated bilingual help and documentation for local file export.

### Fixed

- Delimited output now safely quotes separators, double quotes, line breaks, and surrounding whitespace.

### Privacy

- Files are assembled with browser Blob APIs; no upload or runtime network request is introduced.

## [0.3.0] - 2026-09-05

### Added

- Japanese name generator with full / surname / given-name modes.
- Hiragana / Katakana name generator.
- Email, Japanese-style phone, postal code, prefecture, city / ward, fictional Japanese-style address, and company-name generators.
- Embedded Japanese dictionaries and grouped Basic / Japanese type options.
- Email-domain validation and phone-kind settings.

### Changed

- New default schema demonstrates Japanese name and email generation.
- Bilingual help now explains that Japanese columns are independently generated in v0.3.0.

### Privacy

- Japanese dictionaries are embedded in the single HTML; no geocoding, postal, or data-generation API is used.

## [0.2.0] - 2026-09-05

### Added

- Decimal, boolean, UUID, choice, date, date/time, money, percent, URL, and IPv4 generators.
- Type-specific settings for ranges, formats, choices, decimal places, and URL base.
- Stronger per-type validation and invalid-column highlighting.
- TEST-NET IPv4 generation for safe example addresses.

### Changed

- Updated bilingual help and documentation for the v0.2.0 type set.
- Extended smartphone form styling to multiline choice input.

### Privacy

- New generators remain fully local and do not make network requests.

## [0.1.0] - 2026-09-05

### Added

- Initial Test Data Generator application based on the current `htmlapps-template`.
- Row-count configuration from 1 to 100,000.
- Column add, delete with Undo, and reorder controls.
- Sequence, integer, random string, and fixed-value generators.
- First-20-row result preview.
- Local persistence for settings.
- Japanese / English UI and responsive smartphone column cards.
- Matching inline SVG app icon and favicon.
- Bilingual in-app help describing v0.1.0 scope and local-processing behavior.

### Privacy

- No runtime dependencies or external data services.
- Runtime CSP retains `connect-src 'none'`.
