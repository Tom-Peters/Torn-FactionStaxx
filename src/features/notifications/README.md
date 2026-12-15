# Notification Centre sources

`access-bell.js` owns the existing authenticated member/session/inbox capability guard and unread header presentation. `inbox.js` owns the existing permission-checked inbox overlay, read/acknowledgement requests, error/retry states, refresh and navigation links. The existing identity, session, connection epoch and overlay checks are retained, including after asynchronous responses. Shared DOM creation, transport and navigation stay in the existing application closure. No new polling, permissions, notification types, APIs or backend changes are introduced. This is a source boundary, not independent lifecycle isolation or a new notification service.

After editing, run `node development/sync-feature-sources.cjs --write`, `node development/sync-feature-sources.cjs` and `node --test development/ui-feature-source-sync.test.cjs`. The installed artifact remains `FactionStaxx.user.js`. Future notification lifecycle and extension work follows #156.
