# Active Work

## Live repository status — 2026-12-25

- **Repository:** `NahiraDev/InternetResiliencePlatform`
- **Main baseline:** `2859d119fc0649a57c8dad9284d9e61157c87d0a` (merge of PR #718). Re-read live main before every implementation slice.
- **Open PRs:** none at this reconciliation.
- **Product status:** prerelease / developer-preview; not production-certified.
- **North star:** after installation and required one-time OS authorization, the user turns on ordinary Wi-Fi/Ethernet. IRP autonomously discovers available links and authorized international capacity, evaluates destination-specific paths, establishes and verifies the best path, and recovers without asking the user to configure a separate VPN/proxy, rent/manage a VPS, select a country/gateway, or manually edit DNS/routes/tunnels.
- **Subsystems retained:** Direct Mode, routing, DNS, tunnels, gateways, capacity acquisition, multi-uplink, intelligence, security, policy, transactions, verification, failover, recovery, telemetry, federation, simulation and learning remain integrated under the single canonical `@irp/resilience-runtime`. Do not delete/rewrite these as a replacement architecture and do not create a second control plane.
- **Physical constraint:** software cannot create upstream bandwidth when every path to every peer/provider is unreachable. The engineering requirement is to keep discovering, trying and recovering all legitimate reachable transports/capacity sources; never fake success or make the user configure a separate VPN/proxy.

## Exact-main CI — SHA `2859d119fc0649a57c8dad9284d9e61157c87d0a`

CI and package workflows for the current main must be checked live. Recent merges include interface-bound DoH recovery and rotatable endpoints (#701), managed Tor fallback slices (#702), and CI PostgreSQL alignment. Vercel deployment status remains separately tracked and is not a local Linux gate.

## Current priority order

1. **Complete destination-bound DNS (#701).** Rotatable DoH endpoints (Cloudflare, Google, OpenDNS) merged via PR #718. Interface-bound recovery and private-name protection are in place. Remaining: fuller A/AAAA/TTL/negative caching integration, coalescing, and end-to-end DNS→HTTPS verification in namespace/physical environments. Physical evidence tracked under #323.
2. **Harden and integrate managed community TCP transport (#702).** Opt-in managed Tor fallback on loopback SOCKS port and path verification slices merged (PRs #715/#716). Still required: full Snowflake/pluggable transport hardening, safe supervision/restart/backoff, robust SOCKS5 remote-hostname CONNECT, external TLS/HTTP verification, integration into RoutingEngine candidate discovery as optional application-scoped TCP-only candidate, systemd/Debian packaging, and real external TCP egress evidence. Never claim UDP/QUIC/VoIP or full-device routing through Tor.
3. **Deliver zero-touch real international egress (#463).** G8 one-click API/panel and canonical intent/device-ownership path implemented. Capacity-end replacement landed. Still missing: platform-managed signed bootstrap/trust lifecycle, real authorized provider/partner/consenting community inventory and credentials, dynamic provider registration/revocation without daemon restart, real destination/throughput verification and provider-terms/security evidence. No real provider-backed egress is demonstrated.
4. **Physical Linux acceptance (#323).** Keep exact-SHA CI, clean Debian 13 install, physical host/kernel and route-manager acceptance, actual independent uplink/authorized egress, reboot/interrupted-transaction recovery and sustained host soak as distinct evidence gates. Namespace/QEMU/container evidence is not physical-host evidence. Do not run destructive tests on the owner's daily-use workstation.
5. **Hosted API/database (#411) — deferred, repository side complete.** Repository-side provisioning, verification tooling and alerting complete. Still unverified because it needs owner credentials: Vercel Production `DATABASE_URL`, the signed-commit deployment policy, the real email relay, a provisioned staging database, and readiness/concurrency/restore evidence from the hosted environment.

## Open issue disposition

- [#272](https://github.com/NahiraDev/InternetResiliencePlatform/issues/272): master mission; keep open until end-to-end product outcome and all gates have evidence.
- [#323](https://github.com/NahiraDev/InternetResiliencePlatform/issues/323): keep open for exact-main CI, physical Linux and final evidence.
- [#411](https://github.com/NahiraDev/InternetResiliencePlatform/issues/411): keep open / deferred for hosted production DB operations only.
- [#463](https://github.com/NahiraDev/InternetResiliencePlatform/issues/463): keep open; real capacity and G0/G9 remain blocked.
- [#701](https://github.com/NahiraDev/InternetResiliencePlatform/issues/701): keep open; rotatable DoH advanced; full resolver path and physical evidence remain.
- [#702](https://github.com/NahiraDev/InternetResiliencePlatform/issues/702): keep open; managed Tor slices landed; full hardening and integration remain.

## Coordination and safety rules

- Before changing code, inspect current main, open PRs, branch heads, issue state, affected source/tests and exact-SHA CI. Never trust a stale SHA in a handoff.
- Extend canonical package owners and production consumers; do not add duplicate DNS managers, tunnel registries, route engines, policy engines, planners, schedulers or transaction executors.
- Candidate discovery/scoring is read-only. Privileged network mutations must pass policy, authorization, security, safety, transaction, destination verification, commit/rollback and rollback verification.
- Do not change the owner's daily-host routes, DNS, firewall, Wi-Fi or VPN without explicit authorization. Prefer namespace/container/harness tests.
- No fake green: no skipped tests, weakened assertions, mock success presented as egress, or simulation presented as physical/provider evidence.
- AI, plugins, API, CLI and UI are interfaces/advisors; they must not bypass the canonical mutation boundary.
- No merge, release, tag, production deployment, paid infrastructure activation or provider purchase without explicit owner approval.
- Every handoff must include current main SHA, branch/PR head, exact checks, source/runtime evidence, limitations and the next concrete dependency.

## Recently merged slices

- PR #718 — rotatable DoH endpoints for destination DNS recovery (#701).
- PR #717 — align PostgreSQL restore rehearsal with 17.12.
- PR #716 — opt-in managed Tor fallback on a loopback SOCKS port (#702).
- PR #715 — Tor preflight, HTTP egress verification and canonical proxy route provider (#702).
- PR #714 — record the DoH curl call in the #701 recovery test.
- PR #712 — root-signed publisher trust bundle; fix Snowflake torrc (#463, #702).
- PR #710 — fix(linux): use curl's default redirect behavior.
- PR #709 — corrected Linux HTTPS outcome assertions.
- PR #708 — documentation reconciliation.
- PR #707 — first interface-scoped `resolvectl` lookup for destination probes.
- PR #700 — destination/interface HTTPS path scoring.
- PR #703 — initial TorProvider scaffold only; not production-integrated.
- PR #694 — tenant-facing one-click capacity API/panel, canonical intent/device ownership and durable audit sink.
