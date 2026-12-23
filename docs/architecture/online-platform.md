# Online platform architecture

The online layer is isolated under src/platform/online. Contracts describe profiles, rooms, cloud-save records, tournaments, leaderboard entries, cosmetic products and progression. The demo adapter implements local-only behavior for UX development.

Production should use capability-specific adapters for OIDC identity, authenticated realtime rooms, conflict-aware cloud saves, server-owned competition state, signed cosmetic entitlements and append-only progression events.

Suggested topology:
1. Static web/PWA frontend on a CDN.
2. Identity provider with secure redirect and session lifecycle.
3. API gateway or edge functions for authorization and rate limiting.
4. PostgreSQL for profiles, rooms, tournament state, ratings and entitlements.
5. Realtime gateway for presence and ordered messages.
6. Object storage for larger cloud snapshots and cosmetic assets.
7. Payment provider with signed webhooks; ARAZ DUO must not store card data.

Never ship privileged credentials in the client. The server validates every action, result, purchase and entitlement. Game engines remain pure and reusable by client and server validators. Do not launch until data residency, privacy notice, account deletion, moderation and operating-cost decisions are approved.
