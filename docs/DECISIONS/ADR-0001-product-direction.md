# ADR-0001: Product direction and architectural guardrails

- **Status:** Accepted
- **Date:** 2026-12-19
- **Decision owners:** Project owner

## Context

UTetris is intended to become a comprehensive platform for learning and competing in modern competitive Tetris. The project needs a clear direction before detailed implementation decisions are made.

## Decisions

1. Learning and competitive play have equal product priority.
2. The goal is a complete, properly engineered platform delivered in stages, not a disposable MVP.
3. The visual direction is polished and premium, while preserving clarity, responsiveness and accessibility.
4. Initial development must assume a R0 budget. Paid infrastructure, APIs, AI or subscriptions require explicit approval.
5. Game rules and simulation must be isolated from UI and versioned by ruleset.
6. Web and native iPhone are target clients; the shared domain core should prevent ruleset drift.
7. Core gameplay and learning must not depend on paid generative AI.
8. Technical providers and frameworks remain provisional until a comparative evaluation and prototype are complete.

## Consequences

- The roadmap prioritises reusable foundations before feature breadth.
- Learning and competition share a simulation, event and replay foundation.
- More than one ruleset may eventually be supported, but each requires conformance tests.
- Premium presentation must not compromise low-latency input or accessible interaction.
- Research and testing are required before mechanics, benchmarks or coaching claims are locked.
