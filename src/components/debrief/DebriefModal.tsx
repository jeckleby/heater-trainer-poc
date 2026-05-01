import { useSimStore } from '../../store/simulationStore';
import { formatSimTime } from '../../utils/timeFormat';

export function DebriefModal() {
  const { finalScore, activeScenario, showDebrief, closeDebrief, resetSimulation } = useSimStore();

  if (!showDebrief || !finalScore || !activeScenario) return null;

  const score = finalScore;

  const scoreColor =
    score.totalScore >= 80 ? 'text-green-400' :
    score.totalScore >= 60 ? 'text-yellow-400' : 'text-red-400';

  const barColor =
    score.totalScore >= 80 ? 'bg-green-500' :
    score.totalScore >= 60 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-600 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="border-b border-slate-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wide">Scenario Complete</div>
              <div className="text-lg font-bold text-slate-100 mt-0.5">{activeScenario.name}</div>
            </div>
            <div className="text-right">
              <div className={`text-4xl font-bold font-mono ${scoreColor}`}>
                {score.totalScore}
              </div>
              <div className="text-xs text-slate-500">/ 100</div>
              <div className={`text-sm font-bold mt-1 ${score.passed ? 'text-green-400' : 'text-red-400'}`}>
                {score.passed ? 'PASSED' : 'FAILED'}
              </div>
            </div>
          </div>

          {/* Score bar */}
          <div className="mt-3 bg-slate-800 rounded-full h-2">
            <div
              className={`h-full rounded-full transition-all ${barColor}`}
              style={{ width: `${score.totalScore}%` }}
            />
          </div>
        </div>

        {/* Score breakdown */}
        <div className="px-6 py-4 border-b border-slate-700">
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-3">Score Breakdown</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Response Time', value: score.breakdown.responseTime, weight: '25%' },
              { label: 'Process Safety', value: score.breakdown.processSafety, weight: '35%' },
              { label: 'Combustion Efficiency', value: score.breakdown.combustionEfficiency, weight: '20%' },
              { label: 'Alarm Discipline', value: score.breakdown.alarmDiscipline, weight: '10%' },
              { label: 'Pass/Fail Criteria', value: score.breakdown.passFailCriteria, weight: '10%' },
            ].map(({ label, value, weight }) => (
              <div key={label} className="bg-slate-800 rounded p-2">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-xs text-slate-400">{label}</span>
                  <span className="text-xs text-slate-600">{weight}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-slate-700 rounded-full h-1.5">
                    <div
                      className={`h-full rounded-full ${
                        value >= 80 ? 'bg-green-500' : value >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${value}%` }}
                    />
                  </div>
                  <span className={`text-sm font-mono font-bold w-8 text-right ${
                    value >= 80 ? 'text-green-400' : value >= 60 ? 'text-yellow-400' : 'text-red-400'
                  }`}>{value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pass conditions */}
        <div className="px-6 py-4 border-b border-slate-700">
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-3">Pass Conditions</div>
          <div className="flex flex-col gap-1.5">
            {score.passConditionResults.map((r, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className={`text-sm mt-0.5 shrink-0 ${r.passed ? 'text-green-400' : 'text-red-400'}`}>
                  {r.passed ? '✓' : '✗'}
                </span>
                <span className="text-xs text-slate-300">{r.description}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Metrics */}
        <div className="px-6 py-4 border-b border-slate-700">
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-3">Performance Metrics</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Sim duration</span>
              <span className="font-mono text-slate-200">{formatSimTime(score.simDurationSeconds)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Alarms triggered</span>
              <span className="font-mono text-slate-200">{score.alarmCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Critical alarms</span>
              <span className={`font-mono ${score.criticalAlarmCount > 0 ? 'text-red-400' : 'text-slate-200'}`}>
                {score.criticalAlarmCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Unack at end</span>
              <span className={`font-mono ${score.unacknowledgedAlarmsAtEnd > 0 ? 'text-amber-400' : 'text-slate-200'}`}>
                {score.unacknowledgedAlarmsAtEnd}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Time to response</span>
              <span className="font-mono text-slate-200">
                {score.timeToFirstResponse !== null ? `${score.timeToFirstResponse.toFixed(0)}s` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Tube skin &gt;480°C</span>
              <span className={`font-mono ${score.tubeSkinExceedanceSeconds > 0 ? 'text-amber-400' : 'text-slate-200'}`}>
                {score.tubeSkinExceedanceSeconds.toFixed(0)}s
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">CO exceedances</span>
              <span className={`font-mono ${score.coExceedanceEvents > 0 ? 'text-orange-400' : 'text-slate-200'}`}>
                {score.coExceedanceEvents}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Excess air violations</span>
              <span className={`font-mono ${score.excessAirViolationSeconds > 30 ? 'text-amber-400' : 'text-slate-200'}`}>
                {score.excessAirViolationSeconds.toFixed(0)}s
              </span>
            </div>
          </div>
        </div>

        {/* Debrief text */}
        <div className="px-6 py-4 border-b border-slate-700">
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Debrief</div>
          <p className="text-xs text-slate-300 leading-relaxed">{activeScenario.debriefText}</p>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 flex gap-3 justify-end">
          <button
            onClick={closeDebrief}
            className="px-4 py-2 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 rounded"
          >
            REVIEW TRENDS
          </button>
          <button
            onClick={resetSimulation}
            className="px-4 py-2 text-xs bg-orange-700 hover:bg-orange-600 text-white rounded font-bold"
          >
            RUN AGAIN
          </button>
        </div>
      </div>
    </div>
  );
}
