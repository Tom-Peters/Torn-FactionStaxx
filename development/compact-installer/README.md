# Compact installer preview

This development-only build tool addresses the size of the distributed script
separately from modular source ownership. It produces a **self-contained**
preview from the parity-checked canonical readable assembly at
`development/FactionStaxx.readable.user.js`. It is not a second
distribution URL, remote module loader, release switch or production deployment.

The pinned Terser dependency is build-only. The compact build removes whitespace
and comments and renames local lexical identifiers. It keeps function/class
names, disables compression/optimizer and property mangling, preserves the
entire userscript header byte-for-byte and emits ASCII-safe JavaScript. No
runtime dependency, fetch, eval wrapper or decompression is introduced.

From the repository root:

```sh
node development/sync-feature-sources.cjs
node development/sync-ui-design-system.cjs
npm --prefix development/compact-installer ci --ignore-scripts
npm --prefix development/compact-installer test
node development/compact-installer/compact-installer.cjs --out /tmp/FactionStaxx.preview.user.js
```

Optionally supply `--source path/to/readable.user.js` to build from a separate\nreadable assembly; omitting it uses the canonical readable assembly. The\nsource is read-only and the preview output cannot replace any existing file.\nOmit `--out` for metrics only. Output must be a new file ending in
`.preview.user.js`; the tool deliberately cannot overwrite the distributed
`FactionStaxx.user.js`. The compact preview workflow requires deterministic
output, exact metadata parity, syntax validation, and offline desktop/mobile
browser checks executing the actual compact artifact. CI also copies the readable
assembly into its temporary directory, temporarily removes the root installer
from the isolated checkout, verifies both source-sync tools against the copy,
and runs the complete regression suite with `FS_READABLE_BUNDLE` pointing to
that copy. It restores the root file on exit and checks exact byte parity before
building the compact preview from the independent readable assembly.

## Manual device qualification artifact

Successful compact preview workflow runs attach a ZIP artifact called
`compact-preview-<run-id>-<attempt>`, containing the exact Chromium-tested
`FactionStaxx.preview.user.js`, a checkout commit/source hash manifest and
SHA-256 checksums. Download from the successful GitHub Actions run's Artifacts
section and verify the files (for example, `sha256sum -c SHA256SUMS` on Linux).
The artifact expires after seven days. No GitHub release or update URL changes.

The preview retains the original userscript identity, version, and update URLs
for metadata parity. Do not install alongside or overwrite the live script in
your normal profile: use a separate disposable test profile with the production
script disabled, and keep automatic updates disabled in that test profile.
Record the artifact checkout commit, checksum, device/PDA version, and observed
results. A successful automated run is not physical PDA acceptance.

## Compact distribution and rollback

The root distribution is generated deterministically from
`development/FactionStaxx.readable.user.js` using the pinned minifier. Following
the owner's explicit release decision, physical PDA acceptance is deferred until
after the first compact production update; CI and automated browser checks remain
mandatory, and no physical acceptance is claimed.

To regenerate after editing canonical modules and both app version markers:

```sh
node development/sync-feature-sources.cjs --write
node development/sync-ui-design-system.cjs --write
npm --prefix development/compact-installer ci --ignore-scripts --no-audit --no-fund
node development/compact-installer/release-compact.cjs --write
node development/compact-installer/release-compact.cjs
```

CI checks that the root is byte-for-byte identical to a freshly generated compact
output and that the readable source is still valid. Keep the permanent installation
and update URL unchanged. The prior known-good readable production checkpoint is
commit `080282f2b377fdd7a4a05845420c0fe8f4562516` (v0.7.158). If device
testing fails, restore that verified readable runtime and the corresponding
readable-mirror build gates in a new patch release with a version higher than
the failed compact version, regenerate the module catalogue, and verify CI before
publishing. A direct downgrade of the metadata version may not auto-update devices.
