interface IndicatorGaugeProps {
  label: string;
  value: number;
  unit: string;
  decimals?: number;
  alarmHigh?: number;
  alarmLow?: number;
  criticalHigh?: number;
  criticalLow?: number;
  min?: number;
  max?: number;
}

export function IndicatorGauge({
  label,
  value,
  unit,
  decimals = 1,
  alarmHigh,
  alarmLow,
  criticalHigh,
  criticalLow,
}: IndicatorGaugeProps) {
  const isCritical =
    (criticalHigh !== undefined && value >= criticalHigh) ||
    (criticalLow !== undefined && value <= criticalLow);
  const isAlarm =
    !isCritical && (
      (alarmHigh !== undefined && value >= alarmHigh) ||
      (alarmLow !== undefined && value <= alarmLow)
    );

  const bg = isCritical
    ? 'bg-red-950 border-red-600'
    : isAlarm
    ? 'bg-amber-950 border-amber-600'
    : 'bg-slate-800 border-slate-600';

  const valueColor = isCritical
    ? 'text-red-300'
    : isAlarm
    ? 'text-amber-300'
    : 'text-green-300';

  return (
    <div className={`border rounded p-2 ${bg} ${isCritical ? 'alarm-pulse' : ''}`}>
      <div className="text-slate-400 text-xs uppercase tracking-wide mb-1 leading-tight">{label}</div>
      <div className={`font-mono text-lg font-bold leading-none ${valueColor}`}>
        {value.toFixed(decimals)}
        <span className="text-xs text-slate-500 ml-1 font-normal">{unit}</span>
      </div>
    </div>
  );
}
