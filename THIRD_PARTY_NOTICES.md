# Third-Party Notices

The distributed Test Data Generator HTML files contain no bundled third-party library code. Playwright and hyparquet are development tools used for browser and Parquet verification.

Browser APIs and system fonts are used directly. The GitHub Actions workflows reference their respective GitHub-maintained actions under the terms published by those projects.

When adding a package to `dependencies.json`:

1. Add its name, exact version, license, and homepage to this file.
2. Sync and commit the corresponding `dependencies.lock.json` entry.
3. Include every copyright notice and license text required for redistribution.
4. Update both README files when the dependency materially affects privacy, size, or capability.
5. Commit the regenerated `dist/dependency-manifest.json` only if the repository policy chooses to track generated artifacts.

Do not assume that a package being available from npm makes it compatible with MIT redistribution.
