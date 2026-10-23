---
name: branch-review-worktree
description: How to review a non-checked-out branch here without touching the user's working tree; which unit-test failures are environmental
metadata:
  type: project
---

The main checkout is usually on another feature branch with uncommitted work from a
parallel session, so never `git checkout` to review. Use a detached worktree in the
scratchpad plus a junction to the main `node_modules`, and remove the junction with
`(Get-Item <path>).Delete()` in PowerShell (deletes the link only) before
`git worktree remove --force`.

**Why:** checking out would disturb the user's in-progress edits; `cmd rmdir` with the
long temp path failed on quoting.

**How to apply:** in such a worktree, `brand-assets.test.ts` and
`reference-catalog.test.ts` fail because `assets/` is untracked — environmental, not a
branch defect. `tsc`, `eslint` and the other contract tests run fine there.
