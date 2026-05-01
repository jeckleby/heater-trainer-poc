import type { IScenario } from '../types/scenario';

export const draftFailureScenario: IScenario = {
  id: 'draft-failure',
  name: 'Draft Failure — Positive Firebox Pressure',
  description:
    'The stack damper actuator has failed. Firebox pressure is rising toward positive (puffing condition). ' +
    'Combustion is deteriorating and CO is building. Restore draft and protect combustion stability.',
  durationSeconds: 540,
  faultEvents: [
    {
      label: 'damper-actuator-fails',
      triggerAtSimTime: 45,
      faults: [
        // Damper actuator fails — draft climbs toward positive
        { parameter: 'fireboxDraft', targetValue: 2.5, ratePerSecond: 0.04 },
        // Air flow is reduced as positive pressure opposes induced draft
        { parameter: 'airDamperPosition', targetValue: 30, ratePerSecond: 0.02 },
      ],
      injectAlarm: {
        simTime: 45,
        tag: 'PDT-301 DRAFT ABNORMAL',
        message: 'Firebox draft trending positive — damper actuator fault suspected. Check FIC-301.',
        priority: 'HIGH',
      },
    },
    {
      label: 'combustion-deteriorates',
      triggerAtSimTime: 90,
      faults: [
        { parameter: 'fireboxDraft', targetValue: 2.5, ratePerSecond: 0.04 },
        { parameter: 'airDamperPosition', targetValue: 30, ratePerSecond: 0.02 },
      ],
      injectAlarm: {
        simTime: 90,
        tag: 'AT-401 O2 LOW',
        message: 'Flue gas O2 below 1.0% — sub-stoichiometric combustion. CO rising. Immediate action required.',
        priority: 'CRITICAL',
      },
    },
  ],
  passConditions: [
    {
      description: 'Air damper opened above 80% within 120 simulated seconds of first alarm',
      evaluate: (history, inputs) => {
        const deadline = 45 + 120;
        for (let i = 0; i < history.length; i++) {
          const t = history[i].simTime;
          if (t >= 45 && t <= deadline) {
            if (
              inputs[i].airDamperSetpoint > 80 &&
              inputs[i].airLoopMode === 'manual'
            ) return true;
          }
        }
        return false;
      },
    },
    {
      description: 'CO in flue gas never exceeded 1000 ppm',
      evaluate: (history) => history.every((s) => s.coFlueGas <= 1000),
    },
    {
      description: 'Fuel reduced by at least 20% from initial within 3 minutes of first alarm',
      evaluate: (history, inputs) => {
        const deadline = 45 + 180;
        for (let i = 0; i < history.length; i++) {
          const t = history[i].simTime;
          if (t >= 45 && t <= deadline) {
            if (
              inputs[i].fuelLoopMode === 'manual' &&
              inputs[i].fuelGasValveSetpoint < 30
            ) return true;
          }
        }
        return false;
      },
    },
  ],
  debriefText:
    'Positive firebox pressure (puffing) occurs when the balance between burner capacity and stack draft ' +
    'is lost. With a stuck or failed damper, the induced draft decreases, the firebox pressurizes, and ' +
    'air supply to the burners is restricted. This causes sub-stoichiometric combustion (excess fuel, ' +
    'insufficient air) leading to CO formation, flame instability, and risk of explosion. ' +
    'Correct response: (1) Open air damper to manual maximum to force more air through. ' +
    '(2) Reduce firing rate to decrease heat release into a compromised combustion environment. ' +
    '(3) If draft cannot be restored, initiate controlled shutdown. ' +
    'Key concept: CO > 500 ppm is a serious safety indicator requiring immediate intervention.',
};
