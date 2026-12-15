# Training pilot admission lifecycle integration map

Development only; no installed userscript or live backend changes. Baseline main ee12706 / v0.7.133, admission dependency PR #213 (76ecdea). Reconcile exact main before wiring. The new bridge is deliberately not generated or mounted.

| Existing boundary | Required integration |
| --- | --- |
| `v3` GET cache / inFlightReads | Cache hits and joined promises never begin or complete admission tickets. |
| `v3Request` | At actual authenticated `workerHttp` dispatch for exact GET me (after background lane wait), begin once; complete on successful decoded response; fail current ticket on HTTP/transport failure. No additional request. |
| `connect` | Invalidate before incrementing connectionEpoch; invalidate on cached session replacement, 401 and PUT session rotation. Do not admit from session PUT response. Cold recognition with no verified state waits for a later already scheduled eligible GET. |
| `invalidateConnection` / `resetBrowserSession` / `disconnect` | Invalidate synchronously before mutation; dispose pilot view/binding, refresh existing integration teardown. |
| `recognize` / `resumeOrRecognize` | Never admit from cached recognition or restored navigation; identity/member transitions invalidate. |
| `selectFeature` and profile `loadProfile` | Invalidate on actual authority signature change before assigning verified. Cached or shared me objects may remove authority but must not create it. |
| Existing connection-consent action and storage changes | Invalidate before consent changes, including loss/recovery; retain user preference opt-in separate from server pilot eligibility. |
| `fsModulePilotApprovedPlayer` / `fsSyncModulePilotSettings` | Keep null production gate until all integration and operational approvals. Later use bridge and explicit cleanup on transitions/expiry. No implicit opt-in. |

Before runtime release, audit every authority assignment and same-origin storage event, wire deterministic browser generation, handle teardown and expiry while no UI is being used, and add composed fixtures for actual transport cache/queue paths and permission changes during reads/writes. A bounded expiry timer or existing scheduler integration may be needed to remove already-mounted UI without user navigation; do not add polling. No private response, auth token or grant in diagnostics or storage. CoreStaxx must derive grants from server authority and default absent/disabled. A server grant is not preference consent and never replaces backend endpoint authorisation. Do not enable pilot before verified migration and physical PDA smoke.
