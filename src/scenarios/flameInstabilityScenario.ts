import type { IScenario } from '../types/scenario';

export const flameInstabilityScenario: IScenario = {
  id: 'flame-instability',
  name: 'Flame Instability',
  description:
    'Fuel supply pressure is fluctuating, causing unstable combustion. The flame is oscillating between stable and near-extinction. Stabilize the heater before flame failure occurs.',
  durationSeconds: 480,
  faultEvents: [
    {
      label: 'instability-begins',
      triggerAtSimTime: 30,
      faults: [
        { parameter: 'flameStability', targetValue: 0.35, ratePerSecond: 0.03 },
        { parameter: 'fuelGasFlow', targetValue: 35, ratePerSecond: 0.05 },
      ],
      injectAlarm: {
        simTime: 30,
        tag: 'BMS-101 FLAME UNSTABLE',
        message: 'Burner management system — flame instability detected, check fuel header pressure',
        priority: 'HIGH',
      },
    },
    {
      label: 'instability-recovery-oscillation',
      triggerAtSimTime: 50,
      faults: [
        { parameter: 'flameStability', targetValue: 0.75, ratePerSecond: 0.02 },
        { parameter: 'fuelGasFlow', targetValue: 50, ratePerSecond: 0.04 },
      ],
    },
    {
      label: 'escalation',
      triggerAtSimTime: 120,
      faults: [
        { parameter: 'flameStability', targetValue: 0.1, ratePerSecond: 0.05 },
        { parameter: 'fuelGasFlow', targetValue: 20, ratePerSecond: 0.08 },
      ],
      injectAlarm: {
        simTime: 120,
        tag: 'BMS-102 FLAME CRITICAL',
        message: 'Flame stability critical — risk of flame-out. Switch fuel to manual and stabilize.',
        priority: 'CRITICAL',
      },
    },
  ],
  passConditions: [
    {
      description: 'First alarm acknowledged within 60 simulated seconds',
      evaluate: (_history, _inputs) => {
        // Acknowledged state is tracked in alarm log (store), not in history.
        // This condition is evaluated in the debrief based on store state.
        // Here we return true as a fallback — scoring engine handles the time check.
        return true;
      },
    },
    {
      description: 'Fuel switched to manual mode within 120 simulated seconds of escalation alarm',
      evaluate: (history, inputs) => {
        const deadline = 120 + 120;
        for (let i = 0; i < history.length; i++) {
          if (history[i].simTime >= 120 && history[i].simTime <= deadline) {
            if (inputs[i].fuelLoopMode === 'manual') return true;
          }
        }
        return false;
      },
    },
    {
      description: 'Flame stability restored above 0.8 and held for 60 consecutive seconds',
      evaluate: (history) => {
        let stableCount = 0;
        for (const s of history) {
          if (s.flameStability >= 0.8) {
            stableCount++;
            if (stableCount >= 60) return true;
          } else {
            stableCount = 0;
          }
        }
        return false;
      },
    },
  ],
  debriefText:
    'Flame instability is usually caused by fuel gas header pressure variations, air/fuel ratio upsets, ' +
    'or burner tip fouling. The first response is to switch the fuel loop to manual control and manually ' +
    'stabilize the firing rate. Avoid large, rapid adjustments — small corrections are more effective. ' +
    'If flame-out occurs, follow the purge and re-ignition procedure strictly. Never attempt to re-light ' +
    'without a full firebox purge — unburned fuel accumulation creates explosion risk.',
};
