# Security Policy

## Supported version

Security fixes target the latest version on the default branch.

## Reporting a vulnerability

Do not publish sensitive vulnerability details in a public issue. Use the repository owner's private security reporting channel when available.

Include:

- Affected commit or version.
- Reproduction steps.
- Expected and actual behavior.
- Security impact.
- A minimal test file when file parsing is involved.

## Trust model

Test Data Generator is a static browser application. Its runtime uses the following controls.

- The runtime blocks network requests with `connect-src 'none'`. Generation and file export run in local Web Workers.
- Explicitly pinned and embedded third-party files.
- Committed `dependencies.lock.json` tarball SHA-256 values verified before embedding.
- SHA-256 records in the generated dependency manifest.
- No analytics, telemetry, remote fonts, or silent update checks.
- User-initiated downloads rather than automatic uploads.

A generated HTML file is executable code. Distribute it through a trusted channel and verify hashes for high-trust workflows.

## Input files

The two file inputs are CSV samples and settings JSON. Settings files are limited to 1 MiB. When changing either reader:

- Validate type, size, and structure before expensive processing.
- Avoid unbounded allocation or recursion.
- Handle malformed data without exposing stack traces to users.
- Release Blob URLs, workers, canvas resources, and large buffers.
- Make destructive transformations reversible where practical.
- Never upload a selected file unless the product explicitly requires it and the user is clearly informed.

CSV schema import samples at most 1 MiB and 100 data records locally. The review displays sample values as text. Only the confirmed column schema is stored. Input sample values are discarded on cancellation or completion. Settings v2 references are checked for missing or cyclic dependencies before generation.

Browser storage can contain an unfinished settings draft. Only local restoration accepts editable validation errors after checking the structure. A draft marker in an imported file cannot bypass validation. Generation and settings file downloads also require valid settings.

## Dependency review

Before adding or upgrading a package:

- Confirm the package identity and exact version.
- Review the scheduled dependency Issue; never treat an available update as an automatic approval to upgrade.
- Review its license and required notices.
- Inspect the browser bundle and package scripts.
- Confirm every runtime support asset is embedded.
- Refresh the selected lock entry with the dependency scripts; never hand-edit a lock hash to bypass a mismatch.
- Rebuild with a clean cache.
- Test with the network disabled.

## Preview clipboard export

Only an explicit Copy preview as JSON action writes the existing first 20 rows to the system clipboard, bounded to 1 MiB UTF-8 without truncation. Clipboard data may be visible to other apps or device synchronization. Denial/unavailability offers selectable read-only text without legacy clipboard commands. No runtime network access or automatic clipboard write is added. Source replacement clears manual-copy text and invalidates late UI feedback, but cannot cancel an operating-system write already dispatched. Column-key maps use literal own properties, and worker-returned preview metadata is checked for own properties before rendering text-only badges.
