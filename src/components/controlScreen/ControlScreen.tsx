import { useSimStore } from '../../store/simulationStore';
import { ProcessOverview } from './ProcessOverview';
import { ValveControl } from './ValveControl';
import { ModeSwitch } from './ModeSwitch';
import { BurnerPanel } from './BurnerPanel';
import { IndicatorGauge } from './IndicatorGauge';

export function ControlScreen() {
  const { processState, operatorInputs, simStatus, setOperatorInput } = useSimStore();
  const isRunning = simStatus === 'running' || simStatus === 'paused';

  return (
    <div className="flex flex-col gap-2 h-full overflow-y-auto p-2">
      {/* Process schematic */}
      <ProcessOverview state={processState} burnerEnabled={operatorInputs.burnerEnabled} />

      {/* Loop mode switches */}
      <div className="bg-slate-800 border border-slate-700 rounded p-2">
        <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Control Modes</div>
        <div className="flex flex-col gap-1.5">
          <ModeSwitch
            label="Fuel"
            mode={operatorInputs.fuelLoopMode}
            onChange={(m) => setOperatorInput('fuelLoopMode', m)}
          />
          <ModeSwitch
            label="Air"
            mode={operatorInputs.airLoopMode}
            onChange={(m) => setOperatorInput('airLoopMode', m)}
          />
          <ModeSwitch
            label="Feed"
            mode={operatorInputs.feedLoopMode}
            onChange={(m) => setOperatorInput('feedLoopMode', m)}
          />
        </div>
      </div>

      {/* Valve controls */}
      <ValveControl
        label="Fuel Gas Valve"
        tag="FCV-101"
        value={operatorInputs.fuelGasValveSetpoint}
        actualValue={processState.fuelGasFlow}
        disabled={operatorInputs.fuelLoopMode === 'auto' || !isRunning}
        onChange={(v) => setOperatorInput('fuelGasValveSetpoint', v)}
        alarmHigh={80}
      />
      <ValveControl
        label="Air Damper"
        tag="FCV-201"
        value={operatorInputs.airDamperSetpoint}
        actualValue={processState.airDamperPosition}
        disabled={operatorInputs.airLoopMode === 'auto' || !isRunning}
        onChange={(v) => setOperatorInput('airDamperSetpoint', v)}
        alarmLow={20}
      />
      <ValveControl
        label="Feed Flow"
        tag="FCV-301"
        value={operatorInputs.feedFlowSetpoint}
        actualValue={processState.feedFlowRate}
        disabled={operatorInputs.feedLoopMode === 'auto' || !isRunning}
        onChange={(v) => setOperatorInput('feedFlowSetpoint', v)}
        alarmLow={70}
      />

      {/* Burner management */}
      <BurnerPanel
        enabled={operatorInputs.burnerEnabled}
        flameStability={processState.flameStability}
        onToggle={(e) => setOperatorInput('burnerEnabled', e)}
      />

      {/* Combustion gauges */}
      <div className="bg-slate-800 border border-slate-700 rounded p-2">
        <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Combustion</div>
        <div className="grid grid-cols-2 gap-2">
          <IndicatorGauge
            label="Excess Air"
            value={processState.excessAir}
            unit="%"
            alarmHigh={40}
            alarmLow={8}
            criticalLow={3}
          />
          <IndicatorGauge
            label="O₂ Flue Gas"
            value={processState.o2FlueGas}
            unit="%"
            alarmLow={1.0}
            criticalLow={0.5}
          />
          <IndicatorGauge
            label="CO Flue Gas"
            value={processState.coFlueGas}
            unit="ppm"
            decimals={0}
            alarmHigh={200}
            criticalHigh={600}
          />
          <IndicatorGauge
            label="Draft"
            value={processState.fireboxDraft}
            unit="mmH₂O"
            alarmHigh={0}
            criticalHigh={1}
          />
        </div>
      </div>

      {/* Scenario info */}
      {!isRunning && (
        <div className="bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-400">
          {simStatus === 'idle'
            ? 'Select a scenario and press START to begin training.'
            : 'Scenario complete. Press RESET to run again.'}
        </div>
      )}
    </div>
  );
}
