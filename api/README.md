# RoboRally API (API-First Spec)

This directory contains the consolidated OpenAPI 3.0 specification (`openapi.yaml`) that unifies:

- Existing implemented REST endpoints (test, user, game)
- Planned lobby lifecycle endpoints
- Newly specified gameplay synchronization & programming phase endpoints
- Proposed real-time WebSocket event model (`x-websocket` vendor extension)

## Versioning
- Spec version: 0.3.0 (increment when contract changes are backward-incompatible or add notable new capabilities)
- Track changes via git diff; keep commit messages descriptive (e.g. `api: add program sequence endpoint`)

## Domain Segments
| Segment      | Purpose                                           |
|--------------|---------------------------------------------------|
| Test         | Health check                                      |
| User         | User creation (placeholder for auth expansion)    |
| Game         | Game creation & start                             |
| Lobby        | Pre-game orchestration                            |
| Programming  | Programming (deal, submit, status, sequence, exec) |
| Sync         | Game state snapshots & incremental execution      |

## Programming / Execution Flow (High-Level)
1. Player enters game: `POST /api/games/{gameId}/enter` (receives `GameStateSnapshot`)
2. Player obtains/deals hand: `GET /api/games/{gameId}/players/{playerId}/hand` (9 cards)
3. Player submits 5 chosen cards: `POST /api/games/{gameId}/players/{playerId}/program`
4. Poll or subscribe for overall status: `GET /api/games/{gameId}/program/status` or WebSocket `selectionStatus`
5. When all submitted: fetch sequence `GET /api/games/{gameId}/program/sequence` or WebSocket `programFinalized`
6. Execute steps sequentially: `POST /api/games/{gameId}/program/executeNext` or WebSocket `requestNextExecutionStep` → server emits `executionStep` events
7. Updated board / positions broadcast via `positionsUpdate` / `gameState`

## WebSocket Event Model (Proposed)
A single channel (`ws://localhost:8080/ws`) carrying JSON messages.

Client events:
- `subscribeGame` – start receiving state
- `submitProgram` – alternative to REST submission
- `requestNextExecutionStep` – attempt to trigger next instruction

Server events:
- `gameState` – full authoritative snapshot
- `handDealt` – player's 9 cards
- `selectionStatus` – per-player submission progress
- `programFinalized` – resolved ordered instructions
- `executionStep` – result of one executed instruction
- `positionsUpdate` – incremental position changes
- `error` – contract / rule violations

## Key Schemas (Additive to existing Game/Lobby)
- `PlayerPosition` – (playerId, x, y, orientation)
- `Card` / `PlayerHand`
- `ProgramSubmissionRequest` / `ProgramSubmissionStatus`
- `ProgramInstruction` / `ProgramSequence`
- `ExecutionResult`
- `GameStateSnapshot`

## Design Principles
- Server-authoritative positions & execution ordering
- Idempotent updates via sequence/ordering semantics (not yet explicitly modeled—add `sequenceNumber` later if needed)
- Minimal REST for state transitions; WebSocket for push & reduced polling
- Separation of concerns: submission (programming) vs execution (activation)

## Open Questions (Align With Spec Clarifications Before Implementation)
- Conflict resolution rules (simultaneous tile occupation)
- Late join policy post-start
- Execution initiation permissions (host-only? any player?)
- Card priority algorithm details
- Disconnection handling (robot idle/AI removal)

## Suggested Next Steps
1. Add auth model (header / token) – placeholder components
2. Introduce error code enumeration schema (`ErrorCode`)
3. Add `sequenceNumber` to `ExecutionResult` & `positionsUpdate`
4. Generate TypeScript types for frontend from `openapi.yaml` (e.g. openapi-typescript)
5. Implement WebSocket endpoint & protocol framing (align server events with schemas)
6. Add contract tests (backend) to ensure response bodies align with definitions

## Validation
Use any OpenAPI validator (e.g. `npx @redocly/cli lint api/openapi.yaml`) before committing contract changes.

## Change Workflow
1. Modify `openapi.yaml` (API-first)
2. Review diff
3. Update backend controllers & DTOs to satisfy spec
4. Regenerate frontend types
5. Add/adjust tests

---
Maintainers: Update this README whenever you introduce new domain segments or real-time events.

