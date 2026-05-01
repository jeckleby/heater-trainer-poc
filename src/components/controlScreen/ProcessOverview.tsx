import type { ProcessState } from '../../types/simulation';

interface ProcessOverviewProps {
  state: ProcessState;
  burnerEnabled: boolean;
}

export function ProcessOverview({ state, burnerEnabled }: ProcessOverviewProps) {
  const tubeSkinColor =
    state.tubeSkinTemp > 530 ? '#ef4444' :
    state.tubeSkinTemp > 480 ? '#f59e0b' : '#4ade80';

  const flameColor =
    state.flameStability < 0.3 ? '#ef4444' :
    state.flameStability < 0.7 ? '#f59e0b' : '#f97316';

  const stackOpacity = Math.min(1, state.stackTemp / 400);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded p-2">
      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Process Overview</div>
      <svg viewBox="0 0 280 200" className="w-full" style={{ maxHeight: '180px' }}>
        {/* Heater box */}
        <rect x="60" y="50" width="160" height="110" rx="4"
          fill="#1e293b" stroke="#475569" strokeWidth="1.5" />

        <text x="140" y="68" textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="monospace">
          FIREBOX
        </text>
        <text x="140" y="80" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace" fontWeight="bold">
          {state.fireboxTemp.toFixed(0)}°C
        </text>

        {/* Process tubes */}
        {[0, 1, 2, 3].map((i) => (
          <line
            key={i}
            x1="80" y1={95 + i * 12}
            x2="200" y2={95 + i * 12}
            stroke={tubeSkinColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
        <text x="140" y="148" textAnchor="middle" fill={tubeSkinColor} fontSize="8" fontFamily="monospace">
          SKIN {state.tubeSkinTemp.toFixed(0)}°C
        </text>

        {/* Burner flames */}
        {burnerEnabled && [0, 1, 2].map((i) => (
          <ellipse key={i} cx={95 + i * 35} cy="160" rx="8" ry={4 + state.flameStability * 6}
            fill={flameColor} opacity={0.6 + state.flameStability * 0.4} />
        ))}
        {burnerEnabled && [0, 1, 2].map((i) => (
          <ellipse key={`c${i}`} cx={95 + i * 35} cy="160" rx="4" ry={2 + state.flameStability * 4}
            fill="#fef9c3" opacity={0.8} />
        ))}

        {/* Feed inlet */}
        <defs>
          <marker id="arrow-blue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#60a5fa" />
          </marker>
          <marker id="arrow-orange" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#f97316" />
          </marker>
          <marker id="arrow-amber" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#f59e0b" />
          </marker>
        </defs>

        <line x1="10" y1="110" x2="57" y2="110" stroke="#60a5fa" strokeWidth="2" markerEnd="url(#arrow-blue)" />
        <text x="4" y="105" fill="#60a5fa" fontSize="7" fontFamily="monospace">FEED</text>
        <text x="4" y="116" fill="#93c5fd" fontSize="7" fontFamily="monospace">{state.feedFlowRate.toFixed(0)}%</text>

        {/* Process outlet */}
        <line x1="222" y1="110" x2="269" y2="110" stroke="#f97316" strokeWidth="2" markerEnd="url(#arrow-orange)" />
        <text x="224" y="105" fill="#f97316" fontSize="7" fontFamily="monospace">OUT</text>
        <text x="224" y="116" fill="#fdba74" fontSize="7" fontFamily="monospace">{state.processOutletTemp.toFixed(0)}°C</text>

        {/* Stack */}
        <rect x="115" y="20" width="30" height="32" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1" />
        <text x="130" y="36" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="monospace">STACK</text>
        <text x="130" y="47" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="monospace">{state.stackTemp.toFixed(0)}°C</text>

        {/* Stack plume */}
        <ellipse cx="130" cy="14" rx="6" ry="4" fill="#475569" opacity={stackOpacity * 0.5} />
        <ellipse cx="125" cy="8" rx="4" ry="3" fill="#475569" opacity={stackOpacity * 0.3} />

        {/* Fuel line */}
        <line x1="130" y1="190" x2="130" y2="162" stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arrow-amber)" />
        <text x="133" y="188" fill="#f59e0b" fontSize="7" fontFamily="monospace">FUEL {state.fuelGasFlow.toFixed(0)}%</text>

        {/* Draft indicator */}
        <text x="62" y="168" fill={state.fireboxDraft > 0 ? '#ef4444' : '#64748b'} fontSize="7" fontFamily="monospace">
          DRAFT {state.fireboxDraft.toFixed(1)} mmH₂O
        </text>
      </svg>
    </div>
  );
}
