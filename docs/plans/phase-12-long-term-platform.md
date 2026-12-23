# Phase 12 — Long-term platform capabilities

## Delivery boundary
Phase 12 has three layers: provider-neutral domain contracts, a local interactive simulator, and production service integrations. The simulator is deliberately labelled and never claims to be an online service. It runs without network access and uses browser-local storage only.

| Capability | Local foundation in this phase | Production requirement |
|---|---|---|
| Online multiplayer | Room lifecycle, invite-code validation and waiting/ready states in demo adapter | Authenticated realtime transport, authoritative membership, server-side game validation, reconnect and abuse controls |
| Accounts | Local demo profile contract and UI | Real identity provider, verified sessions, account recovery, deletion/export and privacy policy |
| Cloud sync | Versioned save envelope, revision counter and pending/synced queue simulator | Remote database/object storage, conflict policy, encryption and row-level authorization |
| Tournaments and leaderboard | Registration flow and sample ranked board | Server-owned brackets, anti-cheat validation, rating calculation, pagination and moderation |
| Theme store | Catalog, demo-credit balance and idempotent unlock flow | Real catalog, entitlements, payment provider, refunds, tax and consumer-law handling |
| Stats and achievements | Deterministic local match stats and thresholds | Trusted server event ingestion, deduplication, cross-device aggregation and anti-tamper validation |

## Architecture and trust boundary
- OnlinePlatformPort is provider-neutral. Game engines must not import provider SDKs.
- DemoOnlineAdapter is a local simulator, not a production implementation.
- The client is untrusted. Never accept client-supplied winners, ratings, credits, tournament outcomes, entitlements or room membership as authoritative.
- Every remote request must be authenticated and authorized for the target user/resource on the server.
- Cloud save writes need per-user ownership, monotonic revisions and explicit conflict responses.
- Realtime sessions need short-lived reconnect tokens, idempotent action IDs and server-side legal-action validation.
- Payment entitlements must be granted only from verified server-side payment webhooks.

## Security and privacy gates
1. No service-role key, payment secret or signing key in Vite environment variables or client bundles.
2. Enforce account ownership and row-level access on every read/write.
3. Add rate limits, room-code expiry, replay protection and moderation before public matchmaking.
4. Provide account deletion/export and retention controls before real account launch.
5. Keep telemetry opt-in and collect the minimum needed.
6. Run authorization, abuse, load and recovery tests against staging.

## Release gates
- Backend project and deployment environment exist.
- Auth redirect allowlists and recovery flows are configured.
- Database migrations, authorization policies and server validation are reviewed.
- Multiplayer is tested across two physical devices and networks.
- Cloud sync is tested for concurrent edits, offline queues and conflict resolution.
- Tournament brackets and ratings are property-tested.
- Payment sandbox, signed webhooks, refunds and entitlement reconciliation pass.
- Monitoring, backups, incident response and data export/delete are verified.

## Current status
The provider-neutral contracts, local demo adapter, six-feature interactive preview, unit tests and this integration/security plan are the Phase 12 foundation. Real accounts, cross-device multiplayer, actual cloud storage, authoritative tournaments/leaderboards and real payments are not active. Those require a backend project, credentials, legal/privacy decisions and staging infrastructure.
