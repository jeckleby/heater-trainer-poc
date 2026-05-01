# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npm run dev        # dev server at http://localhost:5173
npm test           # vitest unit tests (engine physics)
npm run test:watch # vitest watch mode
npm run lint       # ESLint
npm run build      # tsc + vite build → dist/
```

To run a single test file:
```bash
npx vitest run src/engine/PlausibleEngine.test.ts
```

## Architecture

### Simulation Loop
Three independent hooks orchestrate the simulation:

1. **`useSimulationLoop`** — RAF-driven. Measures wall-clock dt, scales by `speedMultiplier`, calls `engine.step()`, writes to Zustand store via `_tickUpdate`, accumulates scoring metrics, and triggers debrief when scenario ends.
2. **`useScenarioRunner`** — Zustand subscriber watching `simTime`. Fires `FaultEvent`s when `simTime >= triggerAtSimTime` and injects faults via `_injectFault`. Uses `firedFaultIndices` to prevent re-firing.
3. **`useAlarmLog`** — Zustand subscriber watching `processState`. Rising-edge detection with hysteresis against the 11 thresholds in `src/utils/alarmThresholds.ts`.

Data flow: RAF → `engine.step()` → `_tickUpdate` → Zustand store → React renders

### Zustand Store (`src/store/simulationStore.ts`)
Single source of truth. Key distinction between public actions (called from UI) and internal actions (prefixed `_`, called only from hooks):
- `_tickUpdate` — called every RAF frame with new physics state + new trend sample
- `_injectFault` — called by `useScenarioRunner`
- `_finalizeScore` — called by `useSimulationLoop` at scenario end

`trendHistory` is a ring buffer capped at 1800 samples (~30 sim-min at 1 Hz). `stateHistory` and `inputHistory` are unbounded — needed for pass-condition evaluation at debrief.

### Physics Engine (`src/engine/PlausibleEngine.ts`)
First-order lags throughout: `x(t+dt) = x(t) + (target - x(t)) / tau * dt`

Design-point steady state: `fuelGasFlow=50%` → `fireboxTemp=800°C`, `processOutletTemp=380°C`, `tubeSkinTemp=420°C`

Fault overrides blend their `targetValue` into the physics target at `ratePerSecond`, so the same lag dynamics apply — operator corrections remain effective even while a fault is active.

Combustion variables (`excessAir`, `o2FlueGas`, `coFlueGas`) are algebraic (no lag), computed each tick from damper/fuel ratio. CO spikes only when `excessAir < 5%`.

The engine is swappable via `src/engine/engineRegistry.ts` and the `VITE_ENGINE_KEY` env var.

### Scenario System
`IScenario` (defined in `src/types/scenario.ts`) contains:
- `faultEvents: FaultEvent[]` — declarative, timed fault injections (no imperative logic)
- `passConditions: PassCondition[]` — closures evaluated at debrief time against `stateHistory`/`inputHistory`
- `durationSeconds`, `debriefText`

To add a scenario: implement `IScenario` in `src/scenarios/`, add it to `src/scenarios/scenarioLibrary.ts`. It appears automatically in the dropdown.

`RandomGenerator.ts` picks 1–2 faults from a pool and randomizes timing/severity to create a dynamic scenario.

### Scoring (`src/scoring/ScoringEngine.ts`)
Metrics are accumulated during the simulation (not computed at the end). `finalize()` computes five weighted categories:

| Category | Weight |
|---|---|
| Response Time | 25% |
| Process Safety (tube skin, CO) | 35% |
| Combustion Efficiency (excess air) | 20% |
| Alarm Discipline | 10% |
| Pass/Fail Criteria | 10% |

Response time score: 100 at ≤60 s, linearly decays to 0 at 300 s, measured from first fault to first operator control change >5%.

### v1 → v2 Upgrade Boundaries

| Boundary | File | v1 | v2 |
|---|---|---|---|
| Engine interface | `src/types/engine.ts` | `PlausibleEngine` | `ThermodynamicEngine` (Python FastAPI) |
| Engine selection | `src/engine/engineRegistry.ts` | `VITE_ENGINE_KEY=plausible` | `VITE_ENGINE_KEY=thermodynamic` |
| User identity | `src/context/UserContext.tsx` | returns `null` | Auth provider |
| Score persistence | `src/types/scoring.ts` | in-memory only | POST to backend |
| Scenario source | `src/scenarios/scenarioLibrary.ts` | static array | fetch from API |

### Key Types
- `ProcessState` (`src/types/simulation.ts`) — 13 heater variables: temps, flows, combustion readings, coking factor, simTime
- `OperatorInputs` (`src/types/simulation.ts`) — valve setpoints (0–100%), burner enable, loop modes (`'auto' | 'manual'`)
- `FaultOverride` (`src/types/engine.ts`) — `{ parameter, targetValue, ratePerSecond }` passed as an array into `engine.step()`
- `ScoreResult` (`src/types/scoring.ts`) — JSON-serializable; designed for backend persistence in v2

### Testing
Only `PlausibleEngine` has unit tests (6 cases in `src/engine/PlausibleEngine.test.ts`). Tests run in jsdom via vitest. No component tests exist yet.
