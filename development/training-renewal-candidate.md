# Training pilot bootstrap and renewal candidate

Refs #342, #343 and CoreStaxx #238. Development-only transformer and fixture;
no installed source, compact installer, release metadata, endpoint deployment
or production flag is changed.

- After the actual successful connection installs its verified response, a
  versioned `modulePreferencePilotHint: 1` on the fresh login response, or an
  exact positive fresh /me grant during resume, permits one additional bearer
  /me dispatch if there is no current admission. The hint is not authority.
  Stored resume snapshots, other accounts and ordinary login/resume do not
  schedule this extra request.
- The real request handler must accept the exact current server grant before
  showing preference consent or mounting Training. No preference request,
  write or repeating renewal before explicit consent.
- While consent, verified session, fresh authority, visible focused page and
  exact scope remain current, schedule one renewal at 45 seconds from actual
  dispatch start. Use existing `v3` coalescing. An in-flight request cannot
  schedule another; only new accepted transport evidence rearms. No additional
  Torn provider call. Normal /me evidence postpones the same timer.
- On expiry without opt-in, offer the eligible current connection an explicit
  read-only availability recheck, throttled to one per 45 seconds. No automatic
  retry after failure. The hint grants neither preferences nor data access.
- Connection/session transition, consent withdrawal and offline/pagehide drop
  admission, UI and renewal; hidden/unfocused pages stop renewal. A new
  connection requires new explicit consent. Late callbacks cannot restore
  consent or authority.

Test: `node --test development/training-pilot-refresh.test.cjs development/module-pilot-lifecycle.test.cjs`.
Fixture uses the actual connection and authenticated request source regions,
generated shared factories and simulated HTTP/DOM. Production remains default
off. The next gate is generating an isolated compact pilot, validating it on a
real configured CoreStaxx deployment (including schema and permission evidence)
and physical PDA/desktop with actual user consent. No live acceptance claimed.
