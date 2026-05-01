export interface ProcessState {
  simTime: number;             // seconds of simulated time elapsed
  processOutletTemp: number;   // °C, design ~380
  tubeSkinTemp: number;        // °C, design ~420, alarm 480, trip 550
  fireboxTemp: number;         // °C, design ~800
  stackTemp: number;           // °C, design ~300
  feedFlowRate: number;        // % of design flow, design 100
  fuelGasFlow: number;         // % of max, design ~50
  fireboxDraft: number;        // mmH2O, design ~-3 (negative = suction)
  airDamperPosition: number;   // % open, design 65
  excessAir: number;           // %, design ~20
  o2FlueGas: number;           // %, design ~2
  coFlueGas: number;           // ppm, design 0
  flameStability: number;      // 0.0–1.0, 1.0 = fully stable
  // Internal engine state (not displayed directly)
  cokingFactor: number;        // 0–1, drives tubeSkinTemp offset
}

export const STEADY_STATE: ProcessState = {
  simTime: 0,
  processOutletTemp: 380,
  tubeSkinTemp: 420,
  fireboxTemp: 800,
  stackTemp: 300,
  feedFlowRate: 100,
  fuelGasFlow: 50,
  fireboxDraft: -3,
  airDamperPosition: 65,
  excessAir: 20,
  o2FlueGas: 1.9,
  coFlueGas: 0,
  flameStability: 1.0,
  cokingFactor: 0,
};

export interface OperatorInputs {
  fuelGasValveSetpoint: number;  // 0–100%
  airDamperSetpoint: number;     // 0–100%
  feedFlowSetpoint: number;      // 0–100%
  burnerEnabled: boolean;
  fuelLoopMode: 'auto' | 'manual';
  airLoopMode: 'auto' | 'manual';
  feedLoopMode: 'auto' | 'manual';
}

export const DEFAULT_OPERATOR_INPUTS: OperatorInputs = {
  fuelGasValveSetpoint: 50,
  airDamperSetpoint: 65,
  feedFlowSetpoint: 100,
  burnerEnabled: true,
  fuelLoopMode: 'auto',
  airLoopMode: 'manual',
  feedLoopMode: 'auto',
};

export interface AlarmEvent {
  id: string;
  simTime: number;
  tag: string;
  message: string;
  priority: 'CRITICAL' | 'HIGH' | 'LOW';
  acknowledged: boolean;
}
