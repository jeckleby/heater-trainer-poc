import type { IScenario } from '../types/scenario';

const RANDOM_FAULT_POOL = [
  {
    label: 'Low feed flow',
    faults: [{ parameter: 'feedFlowRate' as const, targetValue: 40, ratePerSecond: 0.2 }],
    alarm: { tag: 'FT-101 FLOW LOW', message: 'Feed flow dropping — possible blockage or pump issue', priority: 'HIGH' as const },
  },
  {
    label: 'Flame instability',
    faults: [
      { parameter: 'flameStability' as const, targetValue: 0.3, ratePerSecond: 0.04 },
      { parameter: 'fuelGasFlow' as const, targetValue: 30, ratePerSecond: 0.06 },
    ],
    alarm: { tag: 'BMS-101 FLAME UNSTABLE', message: 'Flame instability detected — check fuel pressure', priority: 'HIGH' as const },
  },
  {
    label: 'Draft issue',
    faults: [{ parameter: 'fireboxDraft' as const, targetValue: 1.5, ratePerSecond: 0.03 }],
    alarm: { tag: 'PDT-301 DRAFT HIGH', message: 'Firebox draft trending high — check damper', priority: 'HIGH' as const },
  },
  {
    label: 'Air deficit',
    faults: [{ parameter: 'airDamperPosition' as const, targetValue: 20, ratePerSecond: 0.03 }],
    alarm: { tag: 'AT-401 O2 LOW', message: 'O2 in flue gas below minimum — combustion air shortage', priority: 'HIGH' as const },
  },
  {
    label: 'Over-firing',
    faults: [{ parameter: 'fuelGasFlow' as const, targetValue: 90, ratePerSecond: 0.1 }],
    alarm: { tag: 'TT-202 FIREBOX HIGH', message: 'Firebox temperature rising above normal — possible fuel pressure spike', priority: 'HIGH' as const },
  },
];

function randomBetween(a: number, b: number): number {
  return a + Math.random() * (b - a);
}

/**
 * Generate a random scenario by selecting 1–2 faults from the pool
 * and injecting them at random times within the first half of the run.
 */
export function generateRandomScenario(): IScenario {
  const seed = Date.now();
  // Pick 1 or 2 faults
  const shuffled = [...RANDOM_FAULT_POOL].sort(() => Math.random() - 0.5);
  const count = Math.random() < 0.4 ? 2 : 1;
  const picked = shuffled.slice(0, count);

  const duration = 480;

  const faultEvents = picked.map((fault, i) => {
    const triggerTime = randomBetween(30, 150) + i * 60;
    return {
      label: fault.label,
      triggerAtSimTime: triggerTime,
      faults: fault.faults.map((f) => ({
        ...f,
        // Randomize severity slightly
        targetValue: f.targetValue * randomBetween(0.8, 1.2),
      })),
      injectAlarm: {
        simTime: triggerTime,
        ...fault.alarm,
      },
    };
  });

  return {
    id: `random-${seed}`,
    name: 'Random Fault Scenario',
    description:
      'A random combination of faults has been injected. Respond as you would in normal operations. ' +
      'Identify the root cause(s) and take corrective action.',
    durationSeconds: duration,
    faultEvents,
    passConditions: [
      {
        description: 'No CRITICAL alarms active at end of scenario',
        evaluate: (history) => {
          const last = history[history.length - 1];
          if (!last) return false;
          return last.tubeSkinTemp < 480 && last.coFlueGas < 500 && last.flameStability > 0.5;
        },
      },
    ],
    debriefText:
      'This was a randomized scenario. Review the trend charts to trace how each variable evolved ' +
      'in response to the injected fault(s) and your control actions. Compare your response time ' +
      'and actions against the optimal response for the fault type(s) encountered.',
  };
}
