import type { IScenario } from '../types/scenario';
import { tubeCokingScenario } from './tubeCokingScenario';
import { flameInstabilityScenario } from './flameInstabilityScenario';
import { feedPumpTripScenario } from './feedPumpTripScenario';
import { draftFailureScenario } from './draftFailureScenario';

export const scenarioLibrary: IScenario[] = [
  tubeCokingScenario,
  flameInstabilityScenario,
  feedPumpTripScenario,
  draftFailureScenario,
];

export function getScenarioById(id: string): IScenario | undefined {
  return scenarioLibrary.find((s) => s.id === id);
}
