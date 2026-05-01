interface ValveControlProps {
  label: string;
  tag: string;
  value: number;           // current setpoint 0–100
  actualValue: number;     // actual process value 0–100
  disabled?: boolean;
  onChange: (value: number) => void;
  alarmHigh?: number;
  alarmLow?: number;
}

export function ValveControl({
  label,
  tag,
  value,
  actualValue,
  disabled = false,
  onChange,
  alarmHigh,
  alarmLow,
}: ValveControlProps) {
  const isAlarm =
    (alarmHigh !== undefined && actualValue >= alarmHigh) ||
    (alarmLow !== undefined && actualValue <= alarmLow);

  return (
    <div className={`bg-slate-800 border rounded p-2 ${isAlarm ? 'border-amber-600' : 'border-slate-600'}`}>
      <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-xs text-slate-500 font-mono mb-2">{tag}</div>

      {/* Setpoint input */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs text-slate-400 w-6">SP</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 accent-orange-500 disabled:opacity-40"
        />
        <span className="text-xs font-mono text-slate-200 w-8 text-right">{value.toFixed(0)}%</span>
      </div>

      {/* Actual value bar */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500 w-6">PV</span>
        <div className="flex-1 bg-slate-700 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${isAlarm ? 'bg-amber-500' : 'bg-blue-500'}`}
            style={{ width: `${Math.min(100, Math.max(0, actualValue))}%` }}
          />
        </div>
        <span className={`text-xs font-mono w-8 text-right ${isAlarm ? 'text-amber-400' : 'text-slate-300'}`}>
          {actualValue.toFixed(0)}%
        </span>
      </div>
    </div>
  );
}
