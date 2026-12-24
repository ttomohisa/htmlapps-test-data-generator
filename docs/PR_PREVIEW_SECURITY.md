# PR preview security

PR builds run with a read-only token, no Cloudflare secrets, and no persisted checkout credentials. A default-branch workflow validates the source run, repository, open PR, current head SHA, and named artifact before deploying static files on a fresh runner. Artifact code, npm settings, and Wrangler configuration are never executed by the deployment job. The selective MT wrapper, where required, comes from the immutable trusted workflow revision.

Public HTTP and browser checks run against the deployed URL on separate runners with read-only repository access and no Cloudflare credentials. Existing browser checks and their evidence uploads are retained. A separate trusted job reports their result on the PR commit. Preview configuration changes take effect after merge into the default branch. A push to `main` reconciles previews after merges. An hourly run also catches PRs closed without merging and retries missed deletions. For immediate recovery, run **Cleanup PR preview** from `main` in Actions. Cleanup lists previews on the shared `bk-previews` Worker, selects only exact names for this repository, and checks that the corresponding same-repository PR against `main` is closed. Each deletion rechecks the PR under the same concurrency group used by deployment. Cleanup runs the workflow revision from `main` and never checks out PR content. Cloudflare secrets must remain scoped to the least privileges required; repository writers can change workflows, so this separation does not replace branch protection or review.

No Codex Security scan or paid scanning workflow is introduced.

## Public browser checks

The header check verifies the language switch followed by Help, their localized names and tooltips, 44 × 44 px targets, a 20 px Help icon and an 8 px gap on narrow screens or coarse pointers (16 px otherwise). It also verifies that Escape closes Help and restores keyboard focus.

The trusted read-only check compares the served HTML with the SHA-256 of the uploaded document. Chromium, Firefox and WebKit use fresh profiles at 320, 390 and 1360 px to check Japanese and English, opening and closing Help, horizontal overflow, browser errors and unexpected network requests. See **PR preview browser tests** on the PR head commit and the linked Actions run. Failed browser cases save available screenshots for seven days. Trusted workflow changes apply to subsequent PRs after landing on the default branch.

In addition to reconciliation, **PR preview closed** now triggers **Cleanup just-closed PR preview** on the default branch. This workflow also accepts an individual closed PR number on main. Both cleanup paths share the deployment queue and recheck the closed PR before deletion.
