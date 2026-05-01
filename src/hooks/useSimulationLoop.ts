import { useEffect, useRef } from 'react';
import { useSimStore } from '../store/simulationStore';
import { createEngine } from '../engine/engineRegistry';
import { ScoringEngine } from '../scoring/ScoringEngine';
import type { IHeaterEngine } from '../types/engine';

/**
 * Drives the simulation tick loop using requestAnimationFrame.
 * On each frame:
 *   1. Compute simulated dt = wall-clock dt × speed multiplier (capped at 100ms)
 *   2. Step the physics engine
 *   3. Update store (state, trend history, input history)
 *   4. Accumulate scoring metrics
 *   5. Check for scenario end
 */
export function useSimulationLoop() {
  const engineRef = useRef<IHeaterEngine | null>(null);
  const scoringRef = useRef<ScoringEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const store = useSimStore;

  useEffect(() => {
    const tick = (wallTime: number) => {
      const state = store.getState();

      if (state.simStatus !== 'running') {
        lastTimeRef.current = null;
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      // Initialize engine and scoring on first running tick
      if (!engineRef.current) {
        engineRef.current = createEngine();
      }

      const scenario = state.activeScenario;

      if (!scoringRef.current && scenario) {
        scoringRef.current = new ScoringEngine(scenario.id, null);
      }

      // Wall-clock delta, capped to 100ms to prevent spiral on tab-switch
      const wallDt = lastTimeRef.current !== null
        ? Math.min((wallTime - lastTimeRef.current) / 1000, 0.1)
        : 0.016;
      lastTimeRef.current = wallTime;

      const simDt = wallDt * state.speedMultiplier;
      const currentState = state.processState;
      const currentInputs = state.operatorInputs;
      const activeFaults = state.activeFaults;

      // Step engine
      const newState = engineRef.current.step(currentState, currentInputs, simDt, activeFaults);

      // Update store
      state._tickUpdate(newState, currentInputs);

      // Accumulate scoring
      if (scoringRef.current) {
        scoringRef.current.accumulate(newState, currentInputs, simDt, activeFaults.length > 0);
      }

      // Check alarm thresholds (done in useAlarmLog hook, not here)

      // Check scenario end
      if (scenario && newState.simTime >= scenario.durationSeconds) {
        const updatedState = store.getState();
        if (scoringRef.current) {
          const result = scoringRef.current.finalize(
            updatedState.stateHistory,
            updatedState.inputHistory,
            updatedState.alarmLog,
            scenario
          );
          state._finalizeScore(result);
        }
        scoringRef.current = null;
        rafRef.current = null;
        return; // stop loop
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset engine when scenario resets
  const simStatus = useSimStore((s) => s.simStatus);
  useEffect(() => {
    if (simStatus === 'idle') {
      engineRef.current = null;
      scoringRef.current = null;
      lastTimeRef.current = null;
    }
  }, [simStatus]);
}
