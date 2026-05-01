import { useSimStore } from '../../store/simulationStore';
import { scenarioLibrary } from '../../scenarios/scenarioLibrary';
import { generateRandomScenario } from '../../scenarios/RandomGenerator';
import { formatSimTime } from '../../utils/timeFormat';

const SPEED_OPTIONS = [1, 2, 5, 10, 25, 50, 100];

export function Header() {
  const {
    activeScenario,
    simStatus,
    speedMultiplier,
    processState,
    alarmLog,
    selectScenario,
    startScenario,
    pauseResume,
    resetSimulation,
    setSpeedMultiplier,
  } = useSimStore();

  const unackedCount = alarmLog.filter((a) => !a.acknowledged).length;
  const criticalCount = alarmLog.filter((a) => a.priority === 'CRITICAL' && !a.acknowledged).length;

  const handleScenarioChange = (value: string) => {
    if (value === 'random') {
      selectScenario(generateRandomScenario());
    } else {
      const s = scenarioLibrary.find((sc) => sc.id === value);
      if (s) selectScenario(s);
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-700 px-3 py-2 flex items-center gap-3 flex-wrap">
      {/* Title */}
      <div className="flex items-center gap-2 min-w-fit">
        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
        <span className="text-orange-400 font-bold text-sm tracking-widest uppercase">
          Heater Trainer
        </span>
        <span className="text-slate-500 text-xs">POC</span>
      </div>

      <div className="w-px h-5 bg-slate-700" />

      {/* Scenario selector */}
      <div className="flex items-center gap-2">
        <label className="text-slate-400 text-xs uppercase tracking-wide">Scenario</label>
        <select
          className="bg-slate-800 border border-slate-600 text-slate-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-orange-500"
          value={activeScenario?.id ?? ''}
          onChange={(e) => handleScenarioChange(e.target.value)}
          disabled={simStatus === 'running'}
        >
          <option value="" disabled>— Select scenario —</option>
          {scenarioLibrary.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
          <option value="random">Random Fault Scenario</option>
        </select>
      </div>

      <div className="w-px h-5 bg-slate-700" />

      {/* Sim controls */}
      <div className="flex items-center gap-1">
        {simStatus === 'idle' && (
          <button
            onClick={startScenario}
            disabled={!activeScenario}
            className="px-3 py-1 text-xs rounded bg-green-700 hover:bg-green-600 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium"
          >
            START
          </button>
        )}
        {(simStatus === 'running' || simStatus === 'paused') && (
          <button
            onClick={pauseResume}
            className="px-3 py-1 text-xs rounded bg-yellow-700 hover:bg-yellow-600 text-white font-medium"
          >
            {simStatus === 'running' ? 'PAUSE' : 'RESUME'}
          </button>
        )}
        {simStatus !== 'idle' && (
          <button
            onClick={resetSimulation}
            className="px-3 py-1 text-xs rounded bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium"
          >
            RESET
          </button>
        )}
      </div>

      <div className="w-px h-5 bg-slate-700" />

      {/* Speed selector */}
      <div className="flex items-center gap-1">
        <span className="text-slate-400 text-xs uppercase tracking-wide mr-1">Speed</span>
        {SPEED_OPTIONS.map((x) => (
          <button
            key={x}
            onClick={() => setSpeedMultiplier(x)}
            className={`px-2 py-0.5 text-xs rounded font-mono ${
              speedMultiplier === x
                ? 'bg-orange-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
            }`}
          >
            {x}x
          </button>
        ))}
      </div>

      <div className="flex-1" />

      {/* Sim time */}
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="text-xs text-slate-500 uppercase tracking-wide">Sim Time</div>
          <div className="text-sm font-mono text-slate-200">
            {formatSimTime(processState.simTime)}
          </div>
        </div>

        {/* Status indicator */}
        <div className={`text-xs font-bold px-2 py-1 rounded ${
          simStatus === 'running' ? 'bg-green-900 text-green-400' :
          simStatus === 'paused' ? 'bg-yellow-900 text-yellow-400' :
          simStatus === 'complete' ? 'bg-blue-900 text-blue-400' :
          'bg-slate-800 text-slate-500'
        }`}>
          {simStatus.toUpperCase()}
        </div>

        {/* Alarm badge */}
        {unackedCount > 0 && (
          <div className={`text-xs font-bold px-2 py-1 rounded alarm-pulse ${
            criticalCount > 0 ? 'bg-red-900 text-red-300' : 'bg-amber-900 text-amber-300'
          }`}>
            {unackedCount} ALARM{unackedCount > 1 ? 'S' : ''}
          </div>
        )}
      </div>
    </header>
  );
}
