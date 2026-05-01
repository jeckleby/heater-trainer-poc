import type { ProcessState } from '../types/simulation';

export interface AlarmThreshold {
  tag: string;
  message: string;
  priority: 'CRITICAL' | 'HIGH' | 'LOW';
  /** Parameter to monitor */
  parameter: keyof ProcessState;
  /** Alarm fires when value >= this (for high alarms) */
  highLimit?: number;
  /** Alarm fires when value <= this (for low alarms) */
  lowLimit?: number;
  /** Hysteresis — alarm clears when value returns this far inside the limit */
  hysteresis: number;
}

export const ALARM_THRESHOLDS: AlarmThreshold[] = [
  {
    tag: 'TT-201 TUBE SKIN HIGH',
    message: 'Tube skin temperature high — reduce firing rate or increase flow',
    priority: 'HIGH',
    parameter: 'tubeSkinTemp',
    highLimit: 480,
    hysteresis: 10,
  },
  {
    tag: 'TT-201 TUBE SKIN CRITICAL',
    message: 'TUBE SKIN TEMPERATURE CRITICAL — approach trip limit. Emergency action required.',
    priority: 'CRITICAL',
    parameter: 'tubeSkinTemp',
    highLimit: 530,
    hysteresis: 15,
  },
  {
    tag: 'TT-202 FIREBOX HIGH',
    message: 'Firebox temperature high — check fuel firing rate',
    priority: 'HIGH',
    parameter: 'fireboxTemp',
    highLimit: 950,
    hysteresis: 20,
  },
  {
    tag: 'TT-203 OUTLET HIGH',
    message: 'Process outlet temperature high — check heater duty',
    priority: 'HIGH',
    parameter: 'processOutletTemp',
    highLimit: 420,
    hysteresis: 5,
  },
  {
    tag: 'FT-101 FLOW LOW',
    message: 'Feed flow low — check pump status and control valve',
    priority: 'HIGH',
    parameter: 'feedFlowRate',
    lowLimit: 70,
    hysteresis: 5,
  },
  {
    tag: 'FT-101 NO FLOW',
    message: 'FEED FLOW ZERO — immediate action required',
    priority: 'CRITICAL',
    parameter: 'feedFlowRate',
    lowLimit: 5,
    hysteresis: 5,
  },
  {
    tag: 'PDT-301 DRAFT HIGH',
    message: 'Firebox draft positive — risk of puffing. Check damper.',
    priority: 'HIGH',
    parameter: 'fireboxDraft',
    highLimit: 0,
    hysteresis: 0.5,
  },
  {
    tag: 'AT-401 O2 LOW',
    message: 'Flue gas O2 low — risk of sub-stoichiometric combustion',
    priority: 'HIGH',
    parameter: 'o2FlueGas',
    lowLimit: 1.0,
    hysteresis: 0.2,
  },
  {
    tag: 'AT-402 CO HIGH',
    message: 'CO in flue gas elevated — combustion air shortage',
    priority: 'HIGH',
    parameter: 'coFlueGas',
    highLimit: 200,
    hysteresis: 50,
  },
  {
    tag: 'AT-402 CO CRITICAL',
    message: 'CO in flue gas CRITICAL — severe combustion deficit. Increase air immediately.',
    priority: 'CRITICAL',
    parameter: 'coFlueGas',
    highLimit: 600,
    hysteresis: 100,
  },
  {
    tag: 'BMS-101 FLAME LOW',
    message: 'Flame stability low — risk of flame-out',
    priority: 'HIGH',
    parameter: 'flameStability',
    lowLimit: 0.5,
    hysteresis: 0.1,
  },
  {
    tag: 'BMS-101 FLAME CRITICAL',
    message: 'FLAME NEAR EXTINCTION — immediate action to stabilize or shut down',
    priority: 'CRITICAL',
    parameter: 'flameStability',
    lowLimit: 0.2,
    hysteresis: 0.1,
  },
];
