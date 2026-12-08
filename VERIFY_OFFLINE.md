# Offline Verification

1. Run `build-standalone.bat`.
2. Open `dist/index.html` and `dist/index.self-extract.html` directly.
3. Open browser developer tools and clear the Network panel.
4. Enable offline mode or disconnect the device.
5. Reload the local HTML.
6. Exercise every core input, editing, preview, worker, and export flow.
7. Confirm there is no failed external resource request and no console error.
8. Change the suggested output filename, export, and confirm both the filename and file contents are correct.
9. If the app can replace its primary input while processing, change the input mid-process and confirm no stale result from the old input appears.
10. Confirm output files still open correctly.

For GitHub Pages, one initial request downloads the HTML. Clear the Network panel after the page has loaded, then test the complete app flow.


## Self-extracting variant

Open `dist/index.self-extract.html` directly, confirm that the loading screen text is readable, the same favicon as `dist/index.html` is visible, and the loading screen disappears. Repeat the same offline checks and verify that the browser console contains no decompression or CSP errors. `scripts/verify-self-extract.ps1` also enforces an ASCII-only loader and byte-for-byte restoration of the readable HTML.

## Generator and file checks

1. In Japanese and English, import the CSV header `id,start,end`. In the review, choose Sequence for `id` and Date/time for both time columns. Apply the schema, set three rows and enter a fixed Seed.
2. Set `start` to a local fixed interval from `2026-12-08T23:59:30` in steps of 30 seconds. Link `end` to `start` with a zero delay. In the preview, the second row must show midnight in both columns.
3. Set the start clock to UTC with an input offset of 540 minutes. Regenerate and confirm the first timestamp is `2026-12-08T14:59:30.000Z`. Save both columns as UTC TIMESTAMP in Parquet. Check the logical types and values with an independent reader.
4. Add one exact missing case to `end`. The last row must contain a null end time. Its case CSV must identify data row 3 and column `end`. Save the settings, reload them and repeat the JSON and Parquet downloads.
5. Repeat in a narrow viewport. Keep the network log open throughout and confirm that generation, preview and downloads complete offline.
