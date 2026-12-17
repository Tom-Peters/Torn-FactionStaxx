# Server-admitted Training candidate (v0.8 consolidation)

This is an isolated qualification candidate, not an installer or public activation.
The checked-in executable, readable bundle and canonical source keep both production
pilot gates disabled. The test transformer only operates in memory and refuses
unexpected source boundaries.

## Authority and lifetime

- The real `v3Request` GET /me bearer dispatch is the only route to the
  coordinated admission owner. No cached grant, local identity allowlist or
  hardcoded owner is consulted; the legacy Settings gate remains null.
- A positive exact Training grant permits the Settings consent switch, not
  preference reads, writes or contextual mounts. Those require explicit
  consent and an explicit confirmed preference load.
- Denied/failed refresh, expiry (including before opt-in), connection transition
  and stale view interactions remove or disable access. The candidate reuses
  the existing expiry timer; it adds no request or repeating timer.
- Tests exercise the installed request function, generated shared factories,
  actual Settings controls and Training adapter with fake HTTP and DOM, not
  a real server or device.

## Unresolved operational qualification

CoreStaxx PR #237 is merged, but its production deployment, schema readiness
and owner-only pilot configuration have not been verified. Do not turn on the
public client or infer approval from a cached /session or /me payload.

The current connection flow intentionally invalidates authority on connect and
on access/token changes. Initial login cannot qualify until verified identity
exists and a subsequent fresh /me is dispatched. Existing refresh paths may
not run within the 60-second evidence lifetime. Before operational acceptance,
define and test a bounded, consent-aware bootstrap/renewal approach (no Torn
API increase; no background poll for ordinary users), preserve synchronous
revocation on account/permission/token changes, and verify the real Settings
and Gym flow on physical Torn PDA plus desktop. Do not widen the evidence
lifetime or activate for other accounts to bypass these gates.

Run `node --test development/module-pilot-lifecycle.test.cjs` or the normal
`development/ui-feature-source-sync.test.cjs` suite.
