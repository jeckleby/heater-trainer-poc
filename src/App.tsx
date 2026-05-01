import { UserProvider } from './context/UserContext';
import { Header } from './components/layout/Header';
import { ControlScreen } from './components/controlScreen/ControlScreen';
import { TrendPanel } from './components/trends/TrendPanel';
import { AlarmPanel } from './components/alarms/AlarmPanel';
import { DebriefModal } from './components/debrief/DebriefModal';
import { useSimulationLoop } from './hooks/useSimulationLoop';
import { useScenarioRunner } from './hooks/useScenarioRunner';
import { useAlarmLog } from './hooks/useAlarmLog';

function SimulatorApp() {
  useSimulationLoop();
  useScenarioRunner();
  useAlarmLog();

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Control Screen — left */}
        <div className="w-64 shrink-0 border-r border-slate-700 overflow-hidden flex flex-col">
          <ControlScreen />
        </div>

        {/* Trend Plots — center */}
        <div className="flex-1 overflow-hidden flex flex-col border-r border-slate-700">
          <TrendPanel />
        </div>

        {/* Alarm Log — right */}
        <div className="w-72 shrink-0 overflow-hidden flex flex-col bg-slate-900">
          <AlarmPanel />
        </div>
      </div>

      <DebriefModal />
    </div>
  );
}

export default function App() {
  return (
    <UserProvider>
      <SimulatorApp />
    </UserProvider>
  );
}
