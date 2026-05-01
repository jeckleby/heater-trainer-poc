import { useEffect, useRef } from 'react';
import { useSimStore } from '../store/simulationStore';

/**
 * Watches simTime and fires FaultEvents when their trigger time is reached.
 * Runs independently of the RAF loop — subscribes to store state changes.
 */
export function useScenarioRunner() {
  const prevSimTimeRef = useRef<number>(-1);

  useEffect(() => {
    const unsubscribe = useSimStore.subscribe((state) => {
      if (state.simStatus !== 'running') return;
      const scenario = state.activeScenario;
      if (!scenario) return;

      const simTime = state.processState.simTime;
      if (simTime === prevSimTimeRef.current) return;
      prevSimTimeRef.current = simTime;

      scenario.faultEvents.forEach((event, index) => {
        if (
          !state.firedFaultIndices.has(index) &&
          simTime >= event.triggerAtSimTime
        ) {
          state._markFaultFired(index);
          state._injectFault(event.faults, event.injectAlarm
            ? { ...event.injectAlarm, simTime }
            : undefined
          );
        }
      });
    });

    return unsubscribe;
  }, []);
}
