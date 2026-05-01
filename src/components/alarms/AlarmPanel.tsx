import { useSimStore } from '../../store/simulationStore';
import { formatSimTime } from '../../utils/timeFormat';

export function AlarmPanel() {
  const { alarmLog, acknowledgeAlarm, acknowledgeAllAlarms } = useSimStore();

  const sorted = [...alarmLog].reverse(); // newest first
  const unackedCount = alarmLog.filter((a) => !a.acknowledged).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-700 bg-slate-900">
        <span className="text-xs text-slate-400 uppercase tracking-wide">
          Alarm Log
          {unackedCount > 0 && (
            <span className="ml-2 text-amber-400 font-bold">{unackedCount} unack</span>
          )}
        </span>
        {unackedCount > 0 && (
          <button
            onClick={acknowledgeAllAlarms}
            className="text-xs text-slate-400 hover:text-slate-200 underline"
          >
            ACK ALL
          </button>
        )}
      </div>

      {/* Alarm list */}
      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 ? (
          <div className="text-xs text-slate-600 text-center mt-4">No alarms</div>
        ) : (
          sorted.map((alarm) => {
            const priorityColors = {
              CRITICAL: 'border-red-700 bg-red-950',
              HIGH: 'border-amber-700 bg-amber-950',
              LOW: 'border-slate-600 bg-slate-800',
            };
            const tagColors = {
              CRITICAL: 'text-red-400',
              HIGH: 'text-amber-400',
              LOW: 'text-slate-400',
            };

            return (
              <div
                key={alarm.id}
                className={`border-b border-slate-700 border-l-2 px-2 py-1.5 ${priorityColors[alarm.priority]} ${
                  !alarm.acknowledged ? 'opacity-100' : 'opacity-50'
                } ${!alarm.acknowledged && alarm.priority === 'CRITICAL' ? 'alarm-pulse' : ''}`}
              >
                <div className="flex items-start justify-between gap-1">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={`text-xs font-bold ${tagColors[alarm.priority]}`}>
                        [{alarm.priority}]
                      </span>
                      <span className="text-xs font-mono text-slate-300 truncate">{alarm.tag}</span>
                    </div>
                    <div className="text-xs text-slate-400 leading-snug">{alarm.message}</div>
                    <div className="text-xs text-slate-600 font-mono mt-0.5">
                      @ {formatSimTime(alarm.simTime)}
                    </div>
                  </div>
                  {!alarm.acknowledged && (
                    <button
                      onClick={() => acknowledgeAlarm(alarm.id)}
                      className="text-xs text-slate-500 hover:text-slate-300 shrink-0 mt-0.5"
                      title="Acknowledge"
                    >
                      ACK
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
