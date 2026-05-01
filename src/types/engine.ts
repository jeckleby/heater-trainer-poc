import type { ProcessState, OperatorInputs } from './simulation';

/**
 * FaultOverride instructs the engine to blend a parameter toward a target value.
 * Scenarios describe faults as data; the engine applies them during step().
 * This is the primary v1→v2 boundary: the interface stays stable as the physics
 * model is upgraded from plausible to engineering-accurate.
 */
export interface FaultOverride {
  parameter: keyof ProcessState;
  targetValue: number;
  ratePerSecond: number;  // how fast (units/s) the fault drives the parameter
}

/**
 * IHeaterEngine — the abstraction boundary between simulation logic and the UI.
 * v1: PlausibleEngine (first-order lag, in-browser)
 * v2: ThermodynamicEngine (engineering-accurate, Python FastAPI backend)
 */
export interface IHeaterEngine {
  /**
   * Advance the simulation by dt seconds.
   * @param current  Current process state
   * @param inputs   Current operator inputs
   * @param dt       Simulated time step in seconds
   * @param faults   Active fault overrides injected by the scenario runner
   * @returns        New process state after dt seconds
   */
  step(
    current: ProcessState,
    inputs: OperatorInputs,
    dt: number,
    faults: FaultOverride[]
  ): ProcessState;

  /** Return the default steady-state initial conditions for this engine. */
  steadyState(): ProcessState;
}
