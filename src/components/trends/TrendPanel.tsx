import { useSimStore } from '../../store/simulationStore';
import { StripChart } from './StripChart';

export function TrendPanel() {
  const trendHistory = useSimStore((s) => s.trendHistory);

  return (
    <div className="flex flex-col gap-2 h-full overflow-y-auto p-2">
      <div className="text-xs text-slate-500 uppercase tracking-wide px-0">Trend Charts — 5 min window</div>

      <StripChart
        title="Process Outlet Temp"
        history={trendHistory}
        series={[{ key: 'processOutletTemp', color: '#f97316', name: 'Outlet °C' }]}
        unit="°C"
        alarmLine={420}
        yMin={200}
        yMax={500}
      />

      <StripChart
        title="Tube Skin Temp"
        history={trendHistory}
        series={[{ key: 'tubeSkinTemp', color: '#ef4444', name: 'Skin °C' }]}
        unit="°C"
        alarmLine={480}
        criticalLine={530}
        yMin={300}
        yMax={600}
      />

      <StripChart
        title="Firebox / Stack Temp"
        history={trendHistory}
        series={[
          { key: 'fireboxTemp', color: '#dc2626', name: 'Firebox °C' },
          { key: 'stackTemp', color: '#6b7280', name: 'Stack °C' },
        ]}
        unit="°C"
        yMin={100}
        yMax={1100}
      />

      <StripChart
        title="Feed Flow / Fuel Gas"
        history={trendHistory}
        series={[
          { key: 'feedFlowRate', color: '#60a5fa', name: 'Feed %' },
          { key: 'fuelGasFlow', color: '#f59e0b', name: 'Fuel %' },
        ]}
        unit="%"
        alarmLine={70}
        yMin={0}
        yMax={110}
      />

      <StripChart
        title="Excess Air / O₂"
        history={trendHistory}
        series={[
          { key: 'excessAir', color: '#4ade80', name: 'Excess Air %' },
          { key: 'o2FlueGas', color: '#a78bfa', name: 'O₂ %' },
        ]}
        unit="%"
        alarmLine={40}
        yMin={-5}
        yMax={60}
      />

      <StripChart
        title="CO in Flue Gas"
        history={trendHistory}
        series={[{ key: 'coFlueGas', color: '#fb923c', name: 'CO ppm' }]}
        unit="ppm"
        alarmLine={200}
        criticalLine={600}
        yMin={0}
        yMax={1200}
      />
    </div>
  );
}
