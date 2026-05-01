import type { ProcessState, OperatorInputs, AlarmEvent } from './simulation';
import type { FaultOverride } from './engine';

export interface FaultEvent {
  triggerAtSimTime: number;         // when (sim seconds) to inject
  faults: FaultOverride[];          // parameters to perturb
  injectAlarm?: Omit<AlarmEvent, 'id' | 'acknowledged'>;  // optional alarm to inject
  label?: string;                   // internal label for debugging
}

export interface PassCondition {
  description: string;
  evaluate(history: ProcessState[], inputHistory: OperatorInputs[]): boolean;
}

export interface IScenario {
  id: string;
  name: string;
  description: string;
  durationSeconds: number;          // simulated time budget
  faultEvents: FaultEvent[];
  passConditions: PassCondition[];
  debriefText: string;
}
