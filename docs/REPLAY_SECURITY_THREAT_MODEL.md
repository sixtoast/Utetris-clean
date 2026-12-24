# UTetris Replay, Score and Privacy Threat Model

**Status:** Draft for engineering review; no backend or ranked-submission service is implemented  
**Scope:** Current local replay workflow and the future account-backed replay/score-validation boundary  
**Related:** UT-003, UT-004, UT-008, ADR-0003, ADR-0004, `REPLAY_EVENT_CONTRACT_V0_1.md`

## 1. Purpose and security posture

This document identifies assets, trust boundaries, plausible abuse cases and minimum controls for replay import, replay storage and future asynchronous solo leaderboard submissions.

The current application can capture, export, import and execute replay records locally. It does not currently provide an authoritative online submission API, account system, replay-storage service or public ranked leaderboard. Controls described as **release gates** are requirements for those future services, not claims about implemented protection.

The security objective is not to prove that a human physically performed every input. It is to ensure that a published result is reproducible under an approved ruleset and simulation build, that private data is not exposed, and that abuse can be investigated without arbitrary punishment.

## 2. Assets and security objectives

| Asset | Security objective |
|---|---|
| Ruleset, simulation and randomiser versions | Integrity, controlled change and reproducibility |
| Replay input events and expected result | Integrity, bounded processing, confidentiality where private |
| Verified run result and leaderboard entry | Authenticity of server-side validation, compatibility and auditability |
| Account credentials and session tokens | Confidentiality and protection against account takeover |
| Internal account identifiers and profile data | Access control and data minimisation |
| Public display handle and publication preference | Explicit user control and separation from private identity |
| Replay access grants and sharing links | Authorised access, revocation and non-enumerability |
| Abuse reports, review decisions and audit records | Restricted access, integrity and accountable retention |
| Original media and source assets | Integrity and preservation of provenance/licence evidence |

## 3. Trust boundaries and data flow

### Current local workflow

1. The browser records canonical logical input events during a run.
2. It constructs a replay envelope with the seed, version identifiers, build identifier, duration, events and expected result.
3. The browser re-executes the replay through the local bounded executor before offering export.
4. A user-selected JSON file may be imported. It is untrusted input and is passed through schema/version/build/duration/event validation and deterministic execution.
5. The current workflow does not upload or persist the replay to a server.

A local successful execution establishes only that this record is internally consistent under the exact accepted local build. It is not a server attestation, an identity proof or evidence that the user did not modify their client.

### Future online workflow

1. An authenticated client submits a replay envelope and an idempotency key to an API.
2. The API authenticates the account, authorises the requested operation and enforces request/body/event/duration quotas before expensive work.
3. A server-side validator selects an allow-listed ruleset, randomiser and immutable simulation build. Client-supplied build identifiers are selectors to validate, never proof of trust.
4. The server recomputes the run and compares the terminal result with the submitted expected result.
5. A valid result is stored as a private submission by default. Publication is a separate explicit preference/action using a public display handle.
6. A leaderboard read API returns only fields intended for public display.
7. Review, appeal, export and deletion workflows operate under documented retention and access policies.

The server is authoritative for ranked eligibility. The client is untrusted even when the app is an official release.

## 4. Threat actors and abuse assumptions

- A normal player may accidentally import malformed or incompatible files.
- A curious player may edit replay JSON, automate submissions or attempt to obtain an unfair ranking advantage.
- A malicious user may deliberately submit oversized, pathological or adversarial data to consume resources or exploit parser/storage/API weaknesses.
- A user with a valid account may attempt to access another user's private replay or profile by changing identifiers.
- A compromised account or leaked session token may be used to submit, publish, share or delete data without the owner's intent.
- A third party may scrape public rankings or attempt to correlate public handles with private identity.
- An operator or privileged service account may misuse access to private replays or review records.

Assume all client-supplied fields, headers, timestamps, build identifiers, metadata, expected results and replay contents can be forged.

## 5. Threat register

| ID | Threat | Impact | Required control / release gate |
|---|---|---|---|
| T-01 | Forged score or edited expected result | Unfair ranking | Recompute every ranked replay on the server; never trust client score/result |
| T-02 | Unsupported or retired build/ruleset accepted | Incomparable results | Explicit allow-list of immutable build + ruleset + randomiser combinations; reject unknown combinations |
| T-03 | Replay parser or executor resource exhaustion | Service outage/cost | Enforce body bytes, event count, duration ticks, metadata depth/size, request rate and concurrency limits before execution; bounded execution and timeouts |
| T-04 | Duplicate/replayed submission | Duplicate entries or repeated work | Idempotency key scoped to account and operation; unique constraints on submission identity; safe retry semantics |
| T-05 | Cross-account replay read/write (IDOR/BOLA) | Private data disclosure or tampering | Derive owner from authenticated session; authorise every read, mutation, share and delete against the resource owner; never rely on opaque IDs alone |
| T-06 | Public endpoint leaks email, legal name, internal ID or precise location | Privacy harm | Separate public DTO/schema from private account records; explicit opt-in publication; allow-listed public fields only |
| T-07 | Malicious metadata or replay text rendered as active content | XSS or UI compromise | Treat imports as data; escape output; no HTML execution; validate metadata; use safe text rendering |
| T-08 | Replay download/share URL guessed or leaked | Unauthorised replay access | Private by default; high-entropy revocable share tokens if sharing is added; no sequential identifiers as authorisation |
| T-09 | Account/session takeover | Unauthorised publication or deletion | Secure authentication, short-lived/revocable sessions, CSRF protection where cookie sessions are used, re-authentication for sensitive actions |
| T-10 | Automated score farming or request flooding | Ranking manipulation / availability | Per-account and per-network rate limits, quotas, anomaly flags and manual review; no automatic bans based only on weak heuristics |
| T-11 | Reviewer/operator misuse | Private replay exposure | Least privilege, reason-coded access, access audit trail, limited retention and periodic review |
| T-12 | Hash/signature misunderstood as proof of legitimacy | False confidence | A client-computed hash detects accidental change only if compared to a trusted value; a client-held signing key is not a server trust anchor. Server recomputation remains mandatory |
| T-13 | Data retained after account deletion or beyond stated policy | Privacy/compliance risk | Document retention per data class; deletion workflow covers replay objects, indexes, derived public entries and backups subject to a disclosed backup-expiry window |
| T-14 | Malformed compression/archive or JSON nesting bypasses size checks | Parser/resource abuse | Initially accept plain JSON only; if compression is introduced, cap compressed and decompressed sizes and reject unsupported encodings |
| T-15 | Public handle impersonation or harassment | User harm | Handle policy, reserved names, reporting/blocking and moderation controls before public UGC/sharing; avoid exposing private identity as a verification shortcut |

## 6. Replay integrity: what hashes can and cannot do

A canonical digest may later be useful for content addressing, duplicate detection, transfer integrity and audit references. It does not make a client-created replay trustworthy.

Before a digest is used as a stable identifier, UT-004 must define:
- the exact canonical serialization (including object-key ordering, number representation, string encoding and omitted/null field rules);
- the byte encoding and digest algorithm;
- which fields are included and which display-only metadata are excluded;
- versioning and migration behaviour;
- test vectors produced independently by at least two implementations.

A digest supplied by the client must be recomputed by the server. A match proves only that the submitted bytes canonicalise to that digest; it does not prove the run was honestly played. A server MAC/signature may attest to a server-validated record, but key management, rotation, verification and revocation must be designed before adoption. Do not introduce a signature scheme merely to decorate the current local export.

## 7. Data minimisation and privacy defaults

- Replay metadata is optional, non-authoritative and must not contain email, legal name, precise location, advertising identifiers, authentication tokens or secrets.
- The current local replay format contains no account/display profile data. Preserve that separation.
- Future private replay records should use an internal owner reference that is never returned by public leaderboard endpoints.
- Public ranking is opt-in. The public response should contain only a public display handle, compatible board identity, validated performance fields and any explicitly approved presentation fields.
- Do not expose IP addresses, device identifiers, raw session data or exact location in public profiles or replay downloads.
- Collect operational telemetry only where necessary, document its purpose and retention, and avoid logging full replay bodies or credentials by default.
- Provide clear controls for private/public status, replay deletion, account export and account deletion before public ranked launch.
- Sharing must be a separate user action, revocable where technically feasible, and must explain whether the recipient can download or redistribute the replay.

This document is an engineering threat model, not legal advice or a substitute for a jurisdiction-specific privacy review.

## 8. Abuse handling and fair review

- Validate the replay deterministically before ranking.
- Separate validation failure (objective incompatibility or mismatch) from suspicious behaviour (patterns requiring human review).
- A failed validation must not create a ranked entry. Preserve a concise machine-readable reason for the submitter where safe.
- An anomaly flag is a review signal, not proof of cheating.
- Before ranked launch, define reviewer roles, evidence access, decision reasons, appeal route, response targets and retention.
- Do not silently rewrite historical results after a ruleset/build change. Preserve the original record and record any review or compatibility decision.
- Make rate limits and quotas observable and proportionate; provide safe retry guidance for transient service failures.

## 9. Minimum online submission gate

Do not launch ranked submission until all of the following are implemented and tested:

- [ ] Server-side replay validation against an explicit allow-list of immutable simulation builds and versioned rulesets.
- [ ] Bounded request body, event count, duration, metadata, execution time, concurrency and storage quotas.
- [ ] Authentication and per-resource authorisation tests, including cross-account negative tests.
- [ ] Idempotent submission and duplicate protection under retries/concurrent requests.
- [ ] Private-by-default replay storage and explicit opt-in publication.
- [ ] Public API schema that cannot return private account fields.
- [ ] Rate limiting, abuse reporting, human review and appeal process.
- [ ] Documented retention, export, deletion, backup expiry and incident response.
- [ ] Audit logging for privileged replay access and moderation decisions without logging secrets.
- [ ] Independent security tests for malformed JSON, oversized payloads, XSS-safe rendering, access-control bypass and resource exhaustion.
- [ ] Operational monitoring and a tested rollback/disable path for ranked submissions.

## 10. Current implementation status and next work

**Implemented locally:** strict replay envelope/event validation, build/version matching, caller-supplied duration bounds, a 100,000-event executor ceiling, bounded JSON-compatible metadata (16 KiB UTF-8, nesting depth four and 512 values), deterministic execution, expected-result comparison, local import size cap and local-only import/export. These controls bound local executor inputs; future APIs still need independent request-body, event, duration, concurrency, rate and storage policies enforced before execution.

**Not implemented:** online accounts, submission API, server-side replay validation, replay persistence/sharing, canonical digest, server signatures, leaderboard publication, access-control layer, retention/deletion workflows, moderation tooling or operational incident response.

The next implementation step is not a client-side signature. Keep the replay contract explicit, define the canonical digest only when there is a concrete storage/idempotency need, and build the future server boundary with authoritative replay execution and resource/access-control tests. Local event and metadata ceilings are defence-in-depth, not a substitute for API ingress limits.

## 11. Review checklist and change control

Review this threat model when any of the following changes: replay schema, metadata fields, import/export, authentication/session handling, replay storage, sharing, score submission, leaderboard publication, moderation or analytics.

Every accepted mitigation should link to a test, operational control or documented release gate. A threat is not closed merely because it is listed here. Record unresolved risks and the decision owner before any public ranked launch.
