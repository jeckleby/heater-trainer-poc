import type { ProcessState, OperatorInputs, AlarmEvent } from '../types/simulation';
import type { IScenario } from '../types/scenario';
import type { ScoreResult } from '../types/scoring';
import { toISOString } from '../utils/timeFormat';

interface ScoringAccumulator {
  scenarioId: string;
  operatorId: string | null;
  startedAt: Date;
  firstFaultTime: number | null;
  firstResponseTime: number | null;
  initialInputs: OperatorInputs | null;
  tubeSkinExceedanceSeconds: number;
  tripLimitExceedanceSeconds: number;
  excessAirViolationSeconds: number;
  coExceedanceEvents: number;
  lastCOHigh: boolean;
}

export class ScoringEngine {
  private acc: ScoringAccumulator;

  constructor(scenarioId: string, operatorId: string | null) {
    this.acc = {
      scenarioId,
      operatorId,
      startedAt: new Date(),
      firstFaultTime: null,
      firstResponseTime: null,
      initialInputs: null,
      tubeSkinExceedanceSeconds: 0,
      tripLimitExceedanceSeconds: 0,
      excessAirViolationSeconds: 0,
      coExceedanceEvents: 0,
      lastCOHigh: false,
    };
  }

  /** Call once per simulation tick with the new state and current inputs. */
  accumulate(
    state: ProcessState,
    inputs: OperatorInputs,
    dt: number,
    faultActive: boolean
  ): void {
    if (this.acc.initialInputs === null) {
      this.acc.initialInputs = { ...inputs };
    }

    // Track when first fault became active
    if (faultActive && this.acc.firstFaultTime === null) {
      this.acc.firstFaultTime = state.simTime;
    }

    // Detect first meaningful operator response after fault
    if (
      this.acc.firstFaultTime !== null &&
      this.acc.firstResponseTime === null &&
      this.acc.initialInputs !== null
    ) {
      const changed =
        Math.abs(inputs.fuelGasValveSetpoint - this.acc.initialInputs.fuelGasValveSetpoint) > 5 ||
        Math.abs(inputs.airDamperSetpoint - this.acc.initialInputs.airDamperSetpoint) > 5 ||
        Math.abs(inputs.feedFlowSetpoint - this.acc.initialInputs.feedFlowSetpoint) > 5 ||
        inputs.burnerEnabled !== this.acc.initialInputs.burnerEnabled ||
        inputs.fuelLoopMode !== this.acc.initialInputs.fuelLoopMode;
      if (changed) {
        this.acc.firstResponseTime = state.simTime;
      }
    }

    // Safety metrics
    if (state.tubeSkinTemp > 480) {
      this.acc.tubeSkinExceedanceSeconds += dt;
    }
    if (state.tubeSkinTemp > 550) {
      this.acc.tripLimitExceedanceSeconds += dt;
    }
    if (state.excessAir < 10 || state.excessAir > 30) {
      this.acc.excessAirViolationSeconds += dt;
    }

    // CO events (rising-edge count)
    const coHigh = state.coFlueGas > 500;
    if (coHigh && !this.acc.lastCOHigh) {
      this.acc.coExceedanceEvents++;
    }
    this.acc.lastCOHigh = coHigh;
  }

  /** Finalize and return a ScoreResult. Call once at scenario end. */
  finalize(
    stateHistory: ProcessState[],
    inputHistory: OperatorInputs[],
    alarms: AlarmEvent[],
    scenario: IScenario
  ): ScoreResult {
    const simDuration = stateHistory.length > 0
      ? stateHistory[stateHistory.length - 1].simTime
      : 0;

    // Pass conditions
    const passConditionResults = scenario.passConditions.map((cond) => ({
      description: cond.description,
      passed: cond.evaluate(stateHistory, inputHistory),
    }));
    const passed = passConditionResults.every((r) => r.passed);

    // Alarm stats
    const criticalAlarms = alarms.filter((a) => a.priority === 'CRITICAL');
    const unacknowledgedAtEnd = alarms.filter((a) => !a.acknowledged).length;

    // Response time score (0–100): 100 at 60s, 0 at 300s
    let responseTimeScore = 100;
    if (this.acc.firstFaultTime !== null && this.acc.firstResponseTime !== null) {
      const responseTime = this.acc.firstResponseTime - this.acc.firstFaultTime;
      responseTimeScore = Math.max(0, Math.min(100, 100 - (responseTime - 60) * (100 / 240)));
    } else if (this.acc.firstFaultTime !== null) {
      responseTimeScore = 0; // fault occurred but no response detected
    }

    // Process safety score (0–100): deductions for exceedances
    const safetySections = Math.min(100,
      this.acc.tubeSkinExceedanceSeconds * 2 +
      this.acc.tripLimitExceedanceSeconds * 5 +
      this.acc.coExceedanceEvents * 15
    );
    const processSafetyScore = Math.max(0, 100 - safetySections);

    // Combustion efficiency score
    const efficiencyPenalty = Math.min(100, this.acc.excessAirViolationSeconds * 1.5);
    const combustionEfficiencyScore = Math.max(0, 100 - efficiencyPenalty);

    // Alarm discipline score
    const alarmDisciplineScore = Math.max(0, 100 - unacknowledgedAtEnd * 5);

    // Pass/fail criteria score
    const passCount = passConditionResults.filter((r) => r.passed).length;
    const passFailScore = passConditionResults.length > 0
      ? (passCount / passConditionResults.length) * 100
      : 100;

    const totalScore = Math.round(
      responseTimeScore * 0.25 +
      processSafetyScore * 0.35 +
      combustionEfficiencyScore * 0.20 +
      alarmDisciplineScore * 0.10 +
      passFailScore * 0.10
    );

    return {
      scenarioId: this.acc.scenarioId,
      operatorId: this.acc.operatorId,
      completedAt: toISOString(new Date()),
      simDurationSeconds: simDuration,
      passed,
      passConditionResults,
      alarmCount: alarms.length,
      criticalAlarmCount: criticalAlarms.length,
      unacknowledgedAlarmsAtEnd: unacknowledgedAtEnd,
      timeToFirstResponse:
        this.acc.firstResponseTime !== null && this.acc.firstFaultTime !== null
          ? this.acc.firstResponseTime - this.acc.firstFaultTime
          : null,
      tubeSkinExceedanceSeconds: this.acc.tubeSkinExceedanceSeconds,
      tripLimitExceedanceSeconds: this.acc.tripLimitExceedanceSeconds,
      excessAirViolationSeconds: this.acc.excessAirViolationSeconds,
      coExceedanceEvents: this.acc.coExceedanceEvents,
      totalScore,
      breakdown: {
        responseTime: Math.round(responseTimeScore),
        processSafety: Math.round(processSafetyScore),
        combustionEfficiency: Math.round(combustionEfficiencyScore),
        alarmDiscipline: Math.round(alarmDisciplineScore),
        passFailCriteria: Math.round(passFailScore),
      },
    };
  }
}
