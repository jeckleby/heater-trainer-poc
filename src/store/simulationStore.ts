import { create } from 'zustand';
import type { ProcessState, OperatorInputs, AlarmEvent } from '../types/simulation';
import { STEADY_STATE, DEFAULT_OPERATOR_INPUTS } from '../types/simulation';
import type { FaultOverride } from '../types/engine';
import type { IScenario } from '../types/scenario';
import type { ScoreResult } from '../types/scoring';

const TREND_HISTORY_MAX = 1800; // 30 sim-minutes of 1-second snapshots

export type SimStatus = 'idle' | 'running' | 'paused' | 'complete';

export interface SimulationStore {
  // ── State ──────────────────────────────────────────────────────────────────
  processState: ProcessState;
  operatorInputs: OperatorInputs;
  alarmLog: AlarmEvent[];
  /** Ring buffer of historical states for trend charts */
  trendHistory: ProcessState[];
  /** Histories for pass-condition evaluation at debrief time */
  stateHistory: ProcessState[];
  inputHistory: OperatorInputs[];
  activeFaults: FaultOverride[];
  /** Which fault event indices have already fired */
  firedFaultIndices: Set<number>;
  activeScenario: IScenario | null;
  simStatus: SimStatus;
  speedMultiplier: number;
  finalScore: ScoreResult | null;
  showDebrief: boolean;

  // ── Actions ────────────────────────────────────────────────────────────────
  selectScenario: (scenario: IScenario) => void;
  startScenario: () => void;
  pauseResume: () => void;
  resetSimulation: () => void;
  setSpeedMultiplier: (x: number) => void;
  setOperatorInput: <K extends keyof OperatorInputs>(key: K, value: OperatorInputs[K]) => void;
  acknowledgeAlarm: (id: string) => void;
  acknowledgeAllAlarms: () => void;
  closeDebrief: () => void;

  // ── Internal (called from hooks) ────────────────────────────────────────────
  _tickUpdate: (newState: ProcessState, currentInputs: OperatorInputs) => void;
  _injectFault: (faults: FaultOverride[], alarm?: Omit<AlarmEvent, 'id' | 'acknowledged'>) => void;
  _markFaultFired: (index: number) => void;
  _finalizeScore: (result: ScoreResult) => void;
  _appendAlarm: (alarm: Omit<AlarmEvent, 'id' | 'acknowledged'>) => void;
}

let alarmIdCounter = 0;

export const useSimStore = create<SimulationStore>((set, get) => ({
  processState: { ...STEADY_STATE },
  operatorInputs: { ...DEFAULT_OPERATOR_INPUTS },
  alarmLog: [],
  trendHistory: [],
  stateHistory: [],
  inputHistory: [],
  activeFaults: [],
  firedFaultIndices: new Set(),
  activeScenario: null,
  simStatus: 'idle',
  speedMultiplier: 1,
  finalScore: null,
  showDebrief: false,

  selectScenario: (scenario) => {
    set({
      activeScenario: scenario,
      simStatus: 'idle',
      processState: { ...STEADY_STATE },
      operatorInputs: { ...DEFAULT_OPERATOR_INPUTS },
      alarmLog: [],
      trendHistory: [],
      stateHistory: [],
      inputHistory: [],
      activeFaults: [],
      firedFaultIndices: new Set(),
      finalScore: null,
      showDebrief: false,
    });
  },

  startScenario: () => {
    set({ simStatus: 'running' });
  },

  pauseResume: () => {
    const { simStatus } = get();
    if (simStatus === 'running') set({ simStatus: 'paused' });
    else if (simStatus === 'paused') set({ simStatus: 'running' });
  },

  resetSimulation: () => {
    const { activeScenario } = get();
    set({
      simStatus: 'idle',
      processState: { ...STEADY_STATE },
      operatorInputs: { ...DEFAULT_OPERATOR_INPUTS },
      alarmLog: [],
      trendHistory: [],
      stateHistory: [],
      inputHistory: [],
      activeFaults: [],
      firedFaultIndices: new Set(),
      finalScore: null,
      showDebrief: false,
      // Keep scenario selected so user can restart
      activeScenario,
    });
  },

  setSpeedMultiplier: (x) => set({ speedMultiplier: x }),

  setOperatorInput: (key, value) => {
    set((s) => ({ operatorInputs: { ...s.operatorInputs, [key]: value } }));
  },

  acknowledgeAlarm: (id) => {
    set((s) => ({
      alarmLog: s.alarmLog.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)),
    }));
  },

  acknowledgeAllAlarms: () => {
    set((s) => ({
      alarmLog: s.alarmLog.map((a) => ({ ...a, acknowledged: true })),
    }));
  },

  closeDebrief: () => set({ showDebrief: false }),

  _tickUpdate: (newState, currentInputs) => {
    set((s) => {
      const trend = [...s.trendHistory, newState];
      if (trend.length > TREND_HISTORY_MAX) trend.shift();
      return {
        processState: newState,
        trendHistory: trend,
        stateHistory: [...s.stateHistory, newState],
        inputHistory: [...s.inputHistory, currentInputs],
      };
    });
  },

  _injectFault: (faults, alarm) => {
    set((s) => {
      const newAlarms = alarm
        ? [...s.alarmLog, { ...alarm, id: `alarm-${++alarmIdCounter}`, acknowledged: false }]
        : s.alarmLog;
      return {
        activeFaults: [...s.activeFaults, ...faults],
        alarmLog: newAlarms,
      };
    });
  },

  _markFaultFired: (index) => {
    set((s) => {
      const next = new Set(s.firedFaultIndices);
      next.add(index);
      return { firedFaultIndices: next };
    });
  },

  _finalizeScore: (result) => {
    set({ finalScore: result, simStatus: 'complete', showDebrief: true });
  },

  _appendAlarm: (alarm) => {
    set((s) => ({
      alarmLog: [...s.alarmLog, { ...alarm, id: `alarm-${++alarmIdCounter}`, acknowledged: false }],
    }));
  },
}));
