/**
 * ScoreResult — plain JSON-serializable object.
 * No class instances, no Dates, no circular refs.
 * In v2 this will be POSTed to the backend and stored per user.
 */
export interface ScoreResult {
  scenarioId: string;
  operatorId: string | null;           // null in POC; UserContext provides in v2
  completedAt: string;                 // ISO-8601 wall-clock timestamp
  simDurationSeconds: number;
  passed: boolean;

  passConditionResults: Array<{
    description: string;
    passed: boolean;
  }>;

  // Raw metrics (also used for debrief display)
  alarmCount: number;
  criticalAlarmCount: number;
  unacknowledgedAlarmsAtEnd: number;
  timeToFirstResponse: number | null;  // sim-seconds from first fault to first control change
  tubeSkinExceedanceSeconds: number;   // sim-seconds above 480°C alarm limit
  tripLimitExceedanceSeconds: number;  // sim-seconds above 550°C trip limit
  excessAirViolationSeconds: number;   // sim-seconds outside 10–30% band
  coExceedanceEvents: number;          // count of CO > 500 ppm events

  // Composite score 0–100
  totalScore: number;
  breakdown: {
    responseTime: number;        // 0–100
    processSafety: number;       // 0–100
    combustionEfficiency: number;// 0–100
    alarmDiscipline: number;     // 0–100
    passFailCriteria: number;    // 0–100
  };
}
