interface BurnerPanelProps {
  enabled: boolean;
  flameStability: number;
  onToggle: (enabled: boolean) => void;
}

export function BurnerPanel({ enabled, flameStability, onToggle }: BurnerPanelProps) {
  const ledColor =
    !enabled
      ? 'bg-slate-600 text-slate-600'
      : flameStability > 0.7
      ? 'bg-green-400 text-green-400'
      : flameStability > 0.3
      ? 'bg-amber-400 text-amber-400'
      : 'bg-red-500 text-red-500';

  const ledPulse = enabled && flameStability < 0.3;
  const stabilityPct = Math.round(flameStability * 100);

  return (
    <div className="bg-slate-800 border border-slate-600 rounded p-2">
      <div className="text-xs text-slate-400 uppercase tracking-wide mb-2">Burner Management</div>

      <div className="flex items-center gap-3 mb-2">
        {/* LED indicator */}
        <div className={`w-4 h-4 rounded-full ${ledColor} ${ledPulse ? 'led-pulse' : ''} shadow-lg`} />

        <div className="flex-1">
          <div className="text-xs text-slate-300 font-medium">
            {!enabled ? 'BURNER OFF' : flameStability > 0.7 ? 'STABLE FLAME' : flameStability > 0.3 ? 'UNSTABLE FLAME' : 'FLAME CRITICAL'}
          </div>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-xs text-slate-500">Stability</span>
            <div className="flex-1 bg-slate-700 rounded-full h-1.5">
              <div
                className={`h-full rounded-full transition-all ${
                  flameStability > 0.7 ? 'bg-green-500' :
                  flameStability > 0.3 ? 'bg-amber-500' : 'bg-red-500'
                }`}
                style={{ width: `${stabilityPct}%` }}
              />
            </div>
            <span className="text-xs font-mono text-slate-400">{stabilityPct}%</span>
          </div>
        </div>
      </div>

      {/* Enable/Disable toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => onToggle(true)}
          disabled={enabled}
          className={`flex-1 py-1 text-xs font-bold rounded ${
            enabled
              ? 'bg-green-800 text-green-400 border border-green-700'
              : 'bg-slate-700 text-slate-400 hover:bg-green-900 hover:text-green-300'
          }`}
        >
          ENABLE
        </button>
        <button
          onClick={() => onToggle(false)}
          disabled={!enabled}
          className={`flex-1 py-1 text-xs font-bold rounded ${
            !enabled
              ? 'bg-red-900 text-red-400 border border-red-700'
              : 'bg-slate-700 text-slate-400 hover:bg-red-900 hover:text-red-300'
          }`}
        >
          DISABLE
        </button>
      </div>
    </div>
  );
}
