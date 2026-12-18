# FactionStaxx rollback rehearsal and release gate (#90)

This is a developer/operator-only **offline build procedure**, not a runtime control. It neither deploys a Worker nor writes D1, modifies user preferences, changes flags, creates tags or publishes installers. Do not distribute rehearsals to members: their deliberately preserved update URL still points at main.

## Preconditions

- Record the current main SHA, readable installer blob SHA, current published version, known-good earlier commit and its readable installer blob SHA from GitHub/Git. Confirm the target actually passed release CI, and review API contract/config compatibility with the currently deployed CoreStaxx version.
- Obtain explicit approval and a fresh quiet-period check for any live operation. Keep a separate verified database export and recovery evidence when backend changes are involved. A client-only rollback does not require a database restore.
- Establish the next monotonically increasing release version, newer than any published version (including other release channels in use). Do not reuse a rehearsal version already published elsewhere. Do not downgrade userscript metadata.

## Offline rehearsal

Use a disposable clean checkout (or immutable exported installer files), pinned build dependency from `development/compact-installer/package-lock.json` and a new private output directory. Example using Git:

```sh
git show <known-good-commit>:development/FactionStaxx.readable.user.js > /tmp/fs-target.user.js
git show <current-commit>:development/FactionStaxx.readable.user.js > /tmp/fs-current.user.js
git rev-parse <known-good-commit>:development/FactionStaxx.readable.user.js
git rev-parse <current-commit>:development/FactionStaxx.readable.user.js
npm ci --prefix development/compact-installer
node development/rollback-preview.cjs /tmp/fs-target.user.js <target-blob> /tmp/fs-current.user.js <current-blob> <next-version> <new-private-output-directory>
```

Check manifest hashes and verify that only the three version markers differ from the target readable source. The script validates Git blob identities, exact matching release markers, monotonic numeric versions, syntax and two identical compact builds. It never writes to the checkout or overwrites an existing output directory.

## Actual rollback (separate approval; not automated by the rehearsal)

1. Freeze other publishing; recheck current main and deployed CoreStaxx compatibility. Prefer a narrow forward fix when reverting would lose an accepted feature or make stored data incompatible. Preserve the current source and all user/server data.
2. Reconcile the known-good canonical source tree onto a new branch based on **current** main. Retain release safeguards and current tests where compatible; explain any reverted routes and maintain backward-compatible schema. Bump version consistently, regenerate the source catalog and both installers using the standard production build.
3. Verify independent readable assembly, deterministic compact parity, full exact-head regression, actual compact Chromium, fresh install and upgrade from current version, permission/consent and settings preservation, existing endpoint compatibility, and physical Torn PDA/desktop. Reconfirm version and hashes against the rehearsed recovery artifact where the source is identical.
4. Merge only the exact accepted head after all gates pass, verify published version/hashes and live smoke checks. Stop rather than bypass failing checks. A Worker rollback, flag reversal, or database restoration is a separate controlled operation with its own lease, backups and approval. Never roll back D1 merely to revert a client.

## Diagnostics boundary

Existing API health is leadership/Inner Circle with capabilities, not a developer-only authority. The Attack Assistant developer pilot is module-specific and must not be reused as general developer diagnostics authorization. A dedicated server-verified developer grant, redacted fixed-schema status, version/compatibility state and negative authorization tests remain separate work. Never expose raw provider errors, tokens, credentials or private response bodies.
