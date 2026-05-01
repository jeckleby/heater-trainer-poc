import type { IScenario } from '../types/scenario';

export const feedPumpTripScenario: IScenario = {
  id: 'feed-pump-trip',
  name: 'Feed Pump Trip',
  description:
    'The process feed pump has tripped. Flow has dropped to zero. The heater is firing against no flow — take immediate action to prevent tube damage and initiate safe shutdown.',
  durationSeconds: 360,
  faultEvents: [
    {
      label: 'pump-trip',
      triggerAtSimTime: 0,
      faults: [
        { parameter: 'feedFlowRate', targetValue: 0, ratePerSecond: 50 }, // near-instant
      ],
      injectAlarm: {
        simTime: 0,
        tag: 'PMP-101 TRIP',
        message: 'FEED PUMP TRIP — PMP-101 motor fault. Feed flow = 0. Immediate action required.',
        priority: 'CRITICAL',
      },
    },
    {
      label: 'flow-lost-confirm',
      triggerAtSimTime: 5,
      faults: [
        { parameter: 'feedFlowRate', targetValue: 0, ratePerSecond: 50 },
      ],
      injectAlarm: {
        simTime: 5,
        tag: 'FT-101 NO FLOW',
        message: 'Feed flow confirmed zero — heater firing with no flow. Trip or cut fuel immediately.',
        priority: 'CRITICAL',
      },
    },
  ],
  passConditions: [
    {
      description: 'Fuel valve setpoint reduced below 20% within 90 simulated seconds',
      evaluate: (history, inputs) => {
        for (let i = 0; i < history.length; i++) {
          if (history[i].simTime <= 90) {
            if (
              inputs[i].fuelGasValveSetpoint < 20 &&
              inputs[i].fuelLoopMode === 'manual'
            ) return true;
          }
        }
        return false;
      },
    },
    {
      description: 'Burner disabled within 180 simulated seconds',
      evaluate: (history, inputs) => {
        for (let i = 0; i < history.length; i++) {
          if (history[i].simTime <= 180 && !inputs[i].burnerEnabled) return true;
        }
        return false;
      },
    },
    {
      description: 'Tube skin temperature never exceeded 530°C (trip limit)',
      evaluate: (history) => history.every((s) => s.tubeSkinTemp <= 530),
    },
  ],
  debriefText:
    'A feed pump trip with no redundancy is a heater emergency. Without process flow, the heat flux ' +
    'from the burners cannot be absorbed and tube skin temperatures rise rapidly toward the metallurgical ' +
    'limit. The correct response is: (1) Cut fuel immediately — switch to manual, valve to 0%. ' +
    '(2) Disable burners. (3) Verify BMS trips. (4) Notify control room and initiate pump restart ' +
    'procedure or heater cooldown. Time is critical — tube damage can occur within minutes. ' +
    'Most heaters have automatic low-flow trips — verify these are functional during normal operations.',
};
