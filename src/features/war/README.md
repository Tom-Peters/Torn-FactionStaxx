# War preparation

Source-only, legacy-inline ownership for existing ranked-war preparation. These files are assembled at their original lexical positions into the single FactionStaxx userscript; no separate installer, runtime activation or new permission is introduced.

| Source | Ownership |
| --- | --- |
| template-model.js | Official template, rules, equipment classification and pan-compliance evidence |
| preparation-service.js | Shared preparation reads/writes, local per-war checklist and equipment monitoring |
| medical-readiness.js | Medical evidence, stock and allocation models, personal medical view |
| medical-workspace.js | Existing permission-gated leadership medical workspace and stock diagnostics |
| preparation-workspace.js | Existing ranked-war preparation UI and readiness access check |

The existing closure supplies verified session/war identity, permissions, Torn/CoreStaxx request adapters, shared UI and cache state. Existing personal and leadership boundaries remain unchanged. The manifest records source ownership, not a complete runtime dependency graph or an independent lifecycle. No requests, polling, cache rules, navigation, consent or game actions have been altered.

## Validation and development

Edit the owning file, then run:

```sh
node development/sync-feature-sources.cjs --write
node development/sync-feature-sources.cjs
node development/sync-ui-design-system.cjs
node --test development/ui-feature-source-sync.test.cjs
node --test tests/*.test.cjs
```

The existing regression suite includes war preparation, equipment/strategy, shared pan stock, shared medical stock, and war medical readiness. Exact-head CI and the responsive Chromium gate remain required before publication. Physical Torn PDA and connected permission acceptance must be recorded separately.

## Changelog and roadmap

- v0.7.155 candidate: 655 existing lines extracted into five canonical files without changing execution order, code or access behaviour.
- Future slices: war roster/targets, contribution views and history, then independent lifecycle/service boundaries under #156 and #102. Do not introduce new war features or change permissions during source extraction.
