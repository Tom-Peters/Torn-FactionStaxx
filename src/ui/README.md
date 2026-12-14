# Component architecture — initial foundation

Source modules are not yet wired into production. Preserve the single-file userscript distribution for Torn PDA.

Next steps:
1. Add deterministic build integration with a byte-stable legacy baseline, no runtime imports or remote dependencies.
2. Add isolated browser tests for components, including native Torn style interference, focus, keyboard, disabled and hidden states.
3. Migrate Combat & FFScouter as the first pilot, preserving existing callbacks, permission gates and key handling.
4. Validate on physical PDA before expanding adoption.
5. Extract other features and core services incrementally; avoid a big-bang rewrite.

Do not ship unused component code in the production userscript until the build and pilot are validated. Existing release and regression checks remain mandatory.
