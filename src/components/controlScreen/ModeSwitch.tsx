interface ModeSwitchProps {
  label: string;
  mode: 'auto' | 'manual';
  onChange: (mode: 'auto' | 'manual') => void;
}

export function ModeSwitch({ label, mode, onChange }: ModeSwitchProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-500 uppercase tracking-wide w-14">{label}</span>
      <div className="flex rounded overflow-hidden border border-slate-600">
        <button
          onClick={() => onChange('auto')}
          className={`px-2 py-0.5 text-xs font-medium ${
            mode === 'auto'
              ? 'bg-blue-700 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
          }`}
        >
          AUTO
        </button>
        <button
          onClick={() => onChange('manual')}
          className={`px-2 py-0.5 text-xs font-medium ${
            mode === 'manual'
              ? 'bg-orange-700 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
          }`}
        >
          MAN
        </button>
      </div>
    </div>
  );
}
