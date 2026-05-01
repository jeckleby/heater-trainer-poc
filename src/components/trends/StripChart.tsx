import { LineChart, Line, XAxis, YAxis, ReferenceLine, Tooltip, ResponsiveContainer } from 'recharts';
import type { ProcessState } from '../../types/simulation';
import { formatSimTime } from '../../utils/timeFormat';

interface SeriesDef {
  key: keyof ProcessState;
  color: string;
  name: string;
}

interface StripChartProps {
  title: string;
  history: ProcessState[];
  series: SeriesDef[];
  unit: string;
  alarmLine?: number;
  criticalLine?: number;
  yMin?: number;
  yMax?: number;
  /** Show only the last N seconds of simulated time */
  windowSeconds?: number;
}

export function StripChart({
  title,
  history,
  series,
  unit,
  alarmLine,
  criticalLine,
  yMin,
  yMax,
  windowSeconds = 300,
}: StripChartProps) {
  // Decimate to at most 200 points for performance
  const MAX_POINTS = 200;
  const raw = history.length > 0 ? history : [];
  const step = Math.max(1, Math.ceil(raw.length / MAX_POINTS));
  const decimated = raw.filter((_, i) => i % step === 0);

  // Filter to window
  const latest = decimated[decimated.length - 1];
  const windowStart = latest ? latest.simTime - windowSeconds : 0;
  const windowed = decimated.filter((s) => s.simTime >= windowStart);

  const data = windowed.map((s) => {
    const point: Record<string, number> = { t: s.simTime };
    for (const ser of series) {
      point[ser.key as string] = s[ser.key] as number;
    }
    return point;
  });

  return (
    <div className="bg-slate-900 border border-slate-700 rounded p-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-slate-400 uppercase tracking-wide">{title}</span>
        <span className="text-xs text-slate-600">{unit}</span>
      </div>
      <ResponsiveContainer width="100%" height={80}>
        <LineChart data={data} margin={{ top: 2, right: 4, bottom: 0, left: 0 }}>
          <XAxis
            dataKey="t"
            tickFormatter={formatSimTime}
            tick={{ fill: '#475569', fontSize: 8 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[yMin ?? 'auto', yMax ?? 'auto']}
            tick={{ fill: '#475569', fontSize: 8 }}
            tickLine={false}
            axisLine={false}
            width={32}
          />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #475569', fontSize: 10, padding: '4px 8px' }}
            labelFormatter={(v) => formatSimTime(Number(v))}
            formatter={(v, name) => [typeof v === 'number' ? v.toFixed(1) : String(v), String(name)]}
          />
          {alarmLine !== undefined && (
            <ReferenceLine y={alarmLine} stroke="#f59e0b" strokeDasharray="3 3" strokeWidth={1} />
          )}
          {criticalLine !== undefined && (
            <ReferenceLine y={criticalLine} stroke="#ef4444" strokeDasharray="3 3" strokeWidth={1} />
          )}
          {series.map((ser) => (
            <Line
              key={ser.key as string}
              type="monotone"
              dataKey={ser.key as string}
              stroke={ser.color}
              dot={false}
              strokeWidth={1.5}
              isAnimationActive={false}
              name={ser.name}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
