# Technical Architecture Evaluation

**Status:** Research in progress; recommendation is provisional, not an accepted technology decision.  
**Research snapshot:** 2026-12-19  
**Task:** UT-001  
**Constraints:** Web + native iPhone, single-player website, premium product, small/novice team, initial R0 budget, no paid commitments without approval.

## 1. Executive assessment

The strongest initial direction to prototype is a **TypeScript domain core shared by a web application and a native iPhone application**, while allowing each client to use platform-appropriate presentation and input code.

A plausible shape is:
- shared TypeScript packages for rulesets, deterministic simulation, input/action contracts, replay encoding and metrics;
- a web client built with React (with React Native Web considered only if its reuse benefits outweigh web-specific UI requirements);
- a native iPhone client built with React Native + Expo;
- a game-board rendering/input surface isolated behind a client interface, so rendering technology can differ without changing game rules;
- a backend kept modular and initially small, with local deterministic solo simulation and validated score submissions.

This is a **prototype recommendation only**. It is not yet an accepted stack. The project must benchmark real input latency, frame pacing, deterministic replay and developer workflow before locking it in.

## 2. Evaluation criteria

Non-negotiable:
1. Same rules and deterministic outcomes across web, iPhone, training, replay analysis and optional solo bots.
2. Good-feeling keyboard input on desktop and a credible native iPhone experience.
3. Versioned rulesets, replay compatibility and testability.
4. No mandatory paid engine, cloud service or AI API for core development.
5. Maintainable by a small team; avoid unnecessary language/toolchain complexity.
6. Viable path to production without a rewrite.
7. Clear separation between simulation and presentation.

Weighted criteria for the prototype decision (weights are provisional):
- Domain correctness, deterministic testing and replay: 25%
- Web + iPhone coverage and input performance: 20%
- Learning curve and small-team maintainability: 20%
- Zero-cost local development and low-cost deployment path: 15%
- UI/product flexibility and premium presentation: 10%
- Portability, tooling and long-term performance headroom: 10%

Scores should not be assigned until the same representative spike is implemented or at least prototyped for each serious candidate.

## 3. Client and game technology candidates

### A. TypeScript core + React web + React Native/Expo iPhone

**Evidence**
- Expo documents first-class web support and says React Native Web can maximise code reuse, while web-only React DOM components are also supported. [Expo: Develop websites with Expo](https://docs.expo.dev/workflow/web/)
- React Native's official platform-specific code guide documents platform modules and platform-specific file extensions, including native-only modules shared between ReactJS and React Native through `.native.*` conventions. [React Native: Platform-Specific Code](https://reactnative.dev/docs/platform-specific-code)
- React Native recommends using a framework for most new projects and identifies Expo as a production-grade framework for iOS, Android and web. [React Native: Get Started](https://reactnative.dev/docs/environment-setup)
- Expo's core framework is open source; Expo's optional hosted services are separate. [Expo: Core Concepts](https://docs.expo.dev/core-concepts/)

**Strengths**
- One language and type system for domain logic, UI contracts, tests, replay tools and much of the backend.
- Straightforward sharing of deterministic rules code without a WASM/native bridge.
- Web product UI can use browser-native strengths; iPhone can use native controls and APIs.
- Strong fit for a platform whose product surface includes lessons, dashboards, profiles and analysis—not only a game canvas.
- Easy to start locally without paying for hosted build services.

**Risks / unknowns**
- JavaScript/TypeScript timers and UI rendering are not themselves a deterministic simulation clock; the engine must be pure and explicitly stepped.
- Browser main-thread stalls and React rendering must not delay input processing.
- React Native and browser environments differ; shared domain packages must avoid DOM/Node-only APIs.
- Native game-board rendering may require a specialised renderer and careful profiling.
- “Shared code” must not become an excuse for a lowest-common-denominator interface.

**Assessment:** Best first candidate for the UT-001 prototype due to low complexity and fit with the broader product UI. Verify performance on a real iPhone before acceptance.

### B. Rust core + WebAssembly + native bridge

**Evidence**
- The wasm-bindgen project documents Rust/JavaScript interoperability, rich type exchange and generated TypeScript bindings. [The wasm-bindgen Guide](https://rustwasm.github.io/docs/wasm-bindgen/)

**Strengths**
- Strong type and memory-safety properties for core simulation code.
- A single Rust engine could target browser WebAssembly and native platforms.
- Attractive if engine complexity, bot/search workloads or strict cross-runtime consistency later justify it.

**Risks / unknowns**
- Adds Rust, WebAssembly, binding generation, native bridging and cross-platform build complexity.
- Debugging, packaging, serialization and CI become more involved for a small team.
- WebAssembly does not automatically make a small grid simulation faster; bridge and conversion overhead can dominate.
- Native iOS still needs a clean FFI/module integration strategy.

**Assessment:** Keep as a benchmark challenger, not the default. Adopt only if measured benefits justify the extra complexity or if the core later grows substantially.

### C. Godot

**Evidence**
- Godot can export projects to iOS, but its official export instructions require macOS with Xcode installed. [Godot: Exporting for iOS](https://docs.godotengine.org/en/latest/tutorials/export/exporting_for_ios.html)
- Godot's web export documentation warns that native mobile exports perform significantly better than web exports and that WebAssembly/mobile performance and loading size require attention. [Godot: Exporting for the Web](https://docs.godotengine.org/en/latest/tutorials/export/exporting_for_web.html)

**Strengths**
- Purpose-built game engine and editor; useful for animation, effects, scenes and game-focused iteration.
- Open-source engine and no mandatory proprietary engine subscription.
- One game project can target iOS and web.

**Risks / unknowns**
- UTetris is a broad learning/community platform; a game engine may be awkward for rich responsive web product UI, SEO, forms, content and accessibility.
- Web export performance and payload size need measurement.
- Integrating engine state with web-native product surfaces may introduce complexity.
- Native iOS export requires access to macOS + Xcode.

**Assessment:** Viable if the game surface dominates the product or a strong Godot prototype is materially faster to build. Less compelling as the entire application foundation.

### D. Unity

**Evidence**
- Unity currently states that Unity Personal is free for individuals/small organisations below US$200,000 in revenue and funds raised over the previous 12 months. [Unity Personal](https://unity.com/products/unity-personal)
- Unity announced cancellation of its Runtime Fee in September 2024. [Unity: Runtime Fee cancellation](https://unity.com/blog/unity-is-canceling-the-runtime-fee)

**Strengths**
- Mature game tooling, animation, profiling, asset pipeline and platform ecosystem.
- Strong candidate if advanced game presentation, effects or sophisticated game-side tooling become dominant.

**Risks / unknowns**
- Likely more engine than needed for a 2D falling-block simulation.
- Product UI and web content surfaces may be less natural than a web-first application stack.
- Larger build/tooling footprint and additional learning curve.
- Licensing thresholds and terms must be rechecked at the time of adoption.

**Assessment:** Do not select by default because “premium game” does not mean “must use Unity”. Keep as a comparator only if visual/gameplay requirements demonstrate a concrete advantage.

### Preliminary conclusion

**Proposed prototype path:** TypeScript shared core + React web + React Native/Expo iPhone. Isolate the board renderer and input adapter. Do not commit to React Native Web for the whole web product until a real UI comparison is done.

The first prototype should compare this path against one serious alternative (Rust core or Godot), not attempt to build four complete prototypes.

## 4. Backend, persistence and hosting candidates

### Supabase

Official pricing currently lists a free tier with 500 MB database, 5 GB egress, 1 GB file storage and 50,000 monthly active users; free projects pause after one week of inactivity and the plan is limited to two active projects. Automatic backups are not included in the free database plan. [Supabase Pricing](https://supabase.com/pricing)

**Potential fit:** Authentication, Postgres-backed player profiles, curriculum, progress, personal-best records and leaderboard metadata.

**Risks:** A paused project affects availability; quota, backup, egress and upgrade behaviour need careful monitoring. The free plan is useful for development but is not a production reliability guarantee.

**Assessment:** A strong candidate for early account/data experiments, subject to export and backup planning.

### Cloudflare Workers + R2

Official Workers pricing states that Free includes 100,000 requests/day and a 10 ms CPU limit per Worker request. The paid Workers plan has a US$5/month minimum. [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)

R2 currently includes a free monthly allowance of 10 GB-month Standard storage, 1 million Class A requests and 10 million Class B requests; internet egress is free. [R2 pricing](https://developers.cloudflare.com/r2/pricing/)

**Potential fit:** Static assets, lightweight APIs and replay/object storage.

**Risks:** Runtime-specific constraints, free-tier quota failures, and vendor-specific architecture. Confirm exact request/CPU/storage behaviour and regional performance before implementation.

**Assessment:** A possible low-cost hosting/storage candidate. No need to evaluate Durable Objects or realtime match-room infrastructure for the current product scope.

### Backend posture

Do not select a provider yet. For the first stage:
- keep local development and deterministic simulation independent of cloud providers;
- define persistence interfaces for profiles, progress, scores and replay metadata;
- test one small backend path only after the simulation contract is stable;
- compare Supabase for account/data needs and Cloudflare Workers/R2 for lightweight API/object storage;
- avoid introducing multiple vendors until a measured need justifies it;
- design a cost kill-switch, backups and export path before any public test.

A free tier can change, pause, throttle or reject requests at quotas. It is a development allowance, not a production reliability guarantee.

## 5. iPhone build and distribution constraints

Apple states that a free Apple developer account allows testing apps directly on one's own devices using Xcode. The Apple Developer Program costs US$99 per year and unlocks TestFlight and App Store distribution. [Apple Developer membership](https://developer.apple.com/get-started/) and [enrolment/payment details](https://developer.apple.com/help/account/membership/program-enrollment/).

Godot's iOS export path requires macOS and Xcode. Expo's hosted EAS Build is an optional hosted build service, separate from the open-source framework. [Expo Build](https://docs.expo.dev/build/introduction/)

**Implications for R0**
- Build and validate the web client first while keeping iPhone compatibility in architecture and tests.
- Native iPhone development can be prototyped with local tools if suitable Mac hardware is available.
- App Store release and TestFlight distribution are not currently compatible with a strict R0 budget because Apple membership is paid.
- Do not assume access to a cloud build service or a Mac; verify the owner's available hardware before planning native build steps.
- No paid membership or build credits are authorised by this document.

## 6. South African infrastructure

AWS documents the `af-south-1` region in South Africa. Azure lists South Africa North in Johannesburg and South Africa West in Cape Town. [AWS regions and AZs](https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-availability-zones.html) and [Azure regions](https://learn.microsoft.com/en-us/Azure/availability-zones/az-region).

Regional presence alone does not establish the best route, lowest latency or best price. A benchmark must measure from real South African networks (including mobile and fixed-line connections), with packet loss, jitter, RTT distribution and routing recorded. Cloudflare's global edge placement also does not imply that every stateful service or database is hosted in South Africa.

**Assessment:** Include South African measurements in the prototype plan; do not select a region from a marketing map.

## 7. Proposed technical spike

Build a small, deterministic 10×20-style board simulation (exact dimensions and mechanics to be fixed by UT-002), with:
- explicit ruleset version and deterministic randomiser state;
- canonical actions with explicit ordering;
- fixed-step simulation API, independent of wall-clock timers;
- deterministic event stream and serialisable final state;
- browser and native-client harnesses using the same golden test vectors;
- keyboard input capture and a simple iPhone touch/input harness;
- replay save/load/round-trip test.

Measure:
1. Same seed + same actions + same ruleset version => byte-identical canonical events/state.
2. Input-to-visible-response latency distribution on representative desktop and iPhone hardware.
3. Frame pacing under ordinary UI load.
4. Replay round-trip and compatibility behaviour.
5. Bundle/build size and startup time.
6. Developer setup time and CI complexity.
7. Ability to run all core tests without a paid service.

Do not implement full lessons, leaderboards or social features during this spike. Multiplayer, matchmaking and live match infrastructure are not part of the spike.

## 8. Open questions and decision gates

- What Mac/iPhone hardware is actually available for local native builds and tests?
- Which exact ruleset/mode will anchor UT-002?
- Is the board renderer best implemented with native platform views, Skia, Canvas/WebGL or a game-engine surface?
- Can a single TypeScript simulation core meet determinism and input requirements without WASM?
- Which score-validation approach provides useful integrity without introducing live multiplayer infrastructure?
- What are the expected solo-session, replay-storage and leaderboard workloads, and which service limits would be reached first?

**No final technology decision is accepted by this document.** Record a formal ADR only after the spike and owner review.
