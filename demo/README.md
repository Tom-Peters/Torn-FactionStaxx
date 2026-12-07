# FactionStaxx demo channel

Install/update URL: https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/demo/FactionStaxx.user.js

Current demo: 0.7.0-beta.37, built from candidate at cd76039b02e2670e33d9a45b2685367bf4548ebc, all automated gates passed (run 47897612556). Includes navigation history and overlap fixes plus reduced redundant search and war prefetch reads. Physical Torn PDA acceptance remains outstanding.

This is an opt-in UI pilot, not a production release. Disable the normal FactionStaxx script before enabling the demo. Never run both simultaneously. The demo uses the existing live faction backend and existing permission checks, not a separate sandbox; do not exercise mutating actions merely to test the interface. The distinct userscript name may require re-entering local userscript-manager preferences, while Torn PDA may inject its own API key. Page-local settings may be shared. No additional privileges.

The demo update and download metadata point to this demo file, never to the live file. Keep the same demo URL for future tested builds; promote only candidates that pass automated tests, preserve the demo name and URLs, and advance both metadata and displayed versions. Normal member installation stays at https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js. To roll back, disable the demo and re-enable the original script.

Actual device acceptance: ../docs/v0.7.0-device-acceptance.md. The public repository means this URL is not access-restricted; faction access remains enforced by the existing backend.
