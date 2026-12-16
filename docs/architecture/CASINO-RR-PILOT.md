# Casino — Russian Roulette native pilot

Candidate v0.7.154 (based on merged #282 / v0.7.153). The single native
Casino module remains disabled; this increment connects the private historical
pilot to the existing Settings lifecycle and worker HTTP transport.

- Entry: Privacy & data sharing, manual open/close, no game-page injection.
- Authority: verified faction membership, same owner/session, existing connection
  consent, current foreground Settings context, and separate owner, history and
  privacy gates. Current production gates return false/null. The server must
  independently authorize owner, compliance, consent generation and import.
- Actions: explicit access check, history opt-in, trusted confirmation and manual
  bounded import, manual historical report, withdrawal. No auto-refresh or retries,
  gameplay, live decision advice, raw record export or shared/faction reporting.
- Transport: fixed CoreStaxx routes; key header only for explicit import; no
  credential or result persistence. The history view labels incomplete coverage,
  financial results, and non-verified session duration.
- Cleanup: close, connection/access transition, visibility/focus loss, page
  navigation events, offline, storage change and expiry fence private responses.
  A single controller retains the in-flight import lock across replacement views.
- Release: exact-head canonical parity, full regression, browser and review gates.
  Do not enable the three gates until CoreStaxx deployment/schema, actual
  owner-specific admission, real provider fixtures and Torn compliance are
  verified. Physical PDA acceptance is outstanding. Rollback: v0.7.153 / #282.
