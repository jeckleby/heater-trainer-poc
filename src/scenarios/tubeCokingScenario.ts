import type { IScenario } from '../types/scenario';

export const tubeCokingScenario: IScenario = {
  id: 'tube-coking',
  name: 'Tube Coking — Low Flow',
  description:
    'Feed flow is gradually dropping due to a partial blockage. Tube skin temperatures are climbing. Identify the cause and take corrective action before coking damage occurs.',
  durationSeconds: 600,
  faultEvents: [
    {
      label: 'blockage-starts',
      triggerAtSimTime: 60,
      faults: [
        { parameter: 'feedFlowRate', targetValue: 35, ratePerSecond: 0.3 },
      ],
      injectAlarm: {
        simTime: 60,
        tag: 'FT-101 FLOW LOW',
        message: 'Feed flow rate below 80% of design — check pump and control valve',
        priority: 'HIGH',
      },
    },
    {
      label: 'coking-develops',
      triggerAtSimTime: 240,
      faults: [
        { parameter: 'feedFlowRate', targetValue: 35, ratePerSecond: 0.3 },
        { parameter: 'cokingFactor', targetValue: 1.0, ratePerSecond: 0.002 },
      ],
      injectAlarm: {
        simTime: 240,
        tag: 'TT-201 TUBE SKIN HIGH',
        message: 'Tube skin temperature approaching alarm limit — coking suspected',
        priority: 'CRITICAL',
      },
    },
  ],
  passConditions: [
    {
      description: 'Tube skin temperature never exceeded 500°C',
      evaluate: (history) => history.every((s) => s.tubeSkinTemp <= 500),
    },
    {
      description: 'Operator reduced fuel or increased feed within 3 minutes of first alarm',
      evaluate: (history, inputs) => {
        const alarmTime = 60;
        const deadline = alarmTime + 180;
        for (let i = 0; i < history.length; i++) {
          const t = history[i].simTime;
          if (t >= alarmTime && t <= deadline) {
            if (
              inputs[i].fuelGasValveSetpoint < 40 ||
              inputs[i].feedFlowSetpoint > 80 ||
              inputs[i].fuelLoopMode === 'manual'
            ) {
              return true;
            }
          }
        }
        return false;
      },
    },
  ],
  debriefText:
    'Tube coking occurs when process fluid flow is insufficient to absorb the heat flux from the burners. ' +
    'As flow drops, residence time in the tubes increases, causing film temperatures to rise until the ' +
    'hydrocarbon cracks and deposits coke on tube walls. The correct response is to reduce firing rate ' +
    'immediately, then restore flow. If tube skin temps exceed trip limits, initiate emergency shutdown. ' +
    'Prevention: maintain minimum flow interlocks and monitor skin temps continuously.',
};
