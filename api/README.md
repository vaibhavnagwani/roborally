# RoboRally API (API-First Spec)

This directory contains OpenAPI 3.0 specifications for RoboRally:

- api/openapi.v1.yaml — Version 1 scope for current sprint user stories only (recommended for FE/BE contract) 
- api/openapi.yaml — Consolidated superset spec for future planning (v0.3.0)
- api/api-docs.yaml — Auto-generated from the running backend (current implementation)

## Versioning
- Version 1 spec: 1.0.0 (file: `openapi.v1.yaml`)
- Consolidated spec: 0.3.0 (file: `openapi.yaml`) — will evolve and may include endpoints not targeted for V1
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
1. Add auth model (header / token) – placeholder components (Chosen for V1 as Option B: keep /api/auth/* in V1 and implement backend with Bearer JWT).
2. Introduce error code enumeration schema (`ErrorCode`)
3. Add `sequenceNumber` to `ExecutionResult` & `positionsUpdate`
4. Generate TypeScript types for frontend from `openapi.yaml` (e.g. openapi-typescript)
5. Implement WebSocket endpoint & protocol framing (align server events with schemas)
6. Add contract tests (backend) to ensure response bodies align with definitions

## Backend alignment (V1)
- Added POST `/api/game/join` to `openapi.v1.yaml` to match current backend implementation.
- Added GET `/api/board/player_position` (header `boardId`) with schemas `BoardElementPosition`, `BoardElement`, and `Space` to mirror backend `api-docs.yaml`.
- Note: `/api/games/{gameId}/enter` and `/api/games/{gameId}/state` remain in V1 as planned endpoints and are not implemented in the backend yet.

## Validation
Use any OpenAPI validator (e.g. `npx @redocly/cli lint api/openapi.v1.yaml`) before committing contract changes.

## Change Workflow
1. Modify `openapi.yaml` (API-first)
2. Review diff
3. Update backend controllers & DTOs to satisfy spec
4. Regenerate frontend types
5. Add/adjust tests

---
Maintainers: Update this README whenever you introduce new domain segments or real-time events.

