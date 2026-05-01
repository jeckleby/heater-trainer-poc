import type { IHeaterEngine, FaultOverride } from '../types/engine';
import type { ProcessState, OperatorInputs } from '../types/simulation';
import { STEADY_STATE } from '../types/simulation';

/** Clamp x to [min, max] */
function clamp(x: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, x));
}

/**
 * First-order lag: move x toward target with time constant tau.
 * x(t+dt) = x(t) + (target - x(t)) / tau * dt
 */
function lag(current: number, target: number, tau: number, dt: number): number {
  return current + ((target - current) / tau) * dt;
}

/**
 * PlausibleEngine — v1 simulation engine using first-order lag dynamics.
 *
 * Each state variable approaches a target determined by current operator
 * inputs and active faults. Fault overrides blend their target into the
 * normal physics target so operator corrections remain naturally effective.
 *
 * To upgrade to engineering-accurate physics in v2, implement IHeaterEngine
 * in a new class (ThermodynamicEngine) and register it in engineRegistry.ts.
 * No UI code needs to change.
 */
export class PlausibleEngine implements IHeaterEngine {

  steadyState(): ProcessState {
    return { ...STEADY_STATE };
  }

  step(
    s: ProcessState,
    inputs: OperatorInputs,
    dt: number,
    faults: FaultOverride[]
  ): ProcessState {
    // Build a mutable copy for targets
    const next = { ...s, simTime: s.simTime + dt };

    // --- Fuel gas flow ---
    // In manual: approach setpoint directly.
    // In auto: simple proportional control toward outlet temp target of 380°C.
    let fuelTarget: number;
    if (!inputs.burnerEnabled) {
      fuelTarget = 0;
    } else if (inputs.fuelLoopMode === 'manual') {
      fuelTarget = inputs.fuelGasValveSetpoint;
    } else {
      // Simple P-controller: deviation in outlet temp drives fuel
      const outletError = 380 - s.processOutletTemp;
      fuelTarget = clamp(s.fuelGasFlow + outletError * 0.1, 0, 100);
    }
    fuelTarget = applyFaults(fuelTarget, 'fuelGasFlow', faults, dt);
    next.fuelGasFlow = clamp(lag(s.fuelGasFlow, fuelTarget, 5, dt), 0, 100);

    // --- Feed flow rate ---
    let feedTarget: number;
    if (inputs.feedLoopMode === 'manual') {
      feedTarget = inputs.feedFlowSetpoint;
    } else {
      feedTarget = inputs.feedFlowSetpoint; // auto = track setpoint directly
    }
    feedTarget = applyFaults(feedTarget, 'feedFlowRate', faults, dt);
    next.feedFlowRate = clamp(lag(s.feedFlowRate, feedTarget, 10, dt), 0, 120);

    // --- Air damper position ---
    // In manual: instant set to setpoint.
    // In auto: adjust to target ~20% excess air.
    let airTarget: number;
    if (inputs.airLoopMode === 'manual') {
      airTarget = inputs.airDamperSetpoint;
    } else {
      // Approximate inverse: damper = (excessAirTarget + 15) / 30 * fuelGasFlow
      const desiredExcessAir = 20;
      airTarget = clamp(((desiredExcessAir + 15) / 30) * next.fuelGasFlow, 0, 100);
    }
    airTarget = applyFaults(airTarget, 'airDamperPosition', faults, dt);
    next.airDamperPosition = clamp(lag(s.airDamperPosition, airTarget, 3, dt), 0, 100);

    // --- Computed combustion variables (algebraic, no lag) ---
    const fuelSafe = Math.max(next.fuelGasFlow, 1); // avoid div-by-zero
    next.excessAir = clamp(
      (next.airDamperPosition / fuelSafe) * 30 - 15,
      -10,
      100
    );
    next.o2FlueGas = clamp(next.excessAir * 0.095, 0, 21);
    next.coFlueGas = next.excessAir > 5
      ? 0
      : clamp((5 - next.excessAir) * 500, 0, 5000);

    // --- Firebox temperature ---
    // Design: fuelGasFlow=50 → fireboxTemp=800. Formula: 300 + fuel*10
    let fireboxTarget = 300 + next.fuelGasFlow * 10.0;
    if (!inputs.burnerEnabled) fireboxTarget = 200; // cool-down
    fireboxTarget = applyFaults(fireboxTarget, 'fireboxTemp', faults, dt);
    next.fireboxTemp = clamp(lag(s.fireboxTemp, fireboxTarget, 120, dt), 100, 1200);

    // --- Process outlet temperature ---
    // Design: fireboxTemp=800, feedFlowRate=100 → outletTemp=380. Formula: 100 + firebox*0.375 - feed*0.2
    let outletTarget = 100 + next.fireboxTemp * 0.375 - next.feedFlowRate * 0.2;
    outletTarget = applyFaults(outletTarget, 'processOutletTemp', faults, dt);
    next.processOutletTemp = clamp(lag(s.processOutletTemp, outletTarget, 180, dt), 50, 600);

    // --- Coking factor ---
    // Rises when flow is low and firing is high; operator cannot control directly.
    let cokingTarget: number;
    if (next.feedFlowRate < 60 && next.fuelGasFlow > 30) {
      cokingTarget = 1.0; // conditions favor coking
    } else {
      cokingTarget = 0.0; // conditions allow decoking
    }
    cokingTarget = applyFaults(cokingTarget, 'cokingFactor', faults, dt);
    next.cokingFactor = clamp(lag(s.cokingFactor, cokingTarget, 300, dt), 0, 1);

    // --- Tube skin temperature ---
    let tubeSkinTarget = next.processOutletTemp + 40 + next.cokingFactor * 100;
    tubeSkinTarget = applyFaults(tubeSkinTarget, 'tubeSkinTemp', faults, dt);
    next.tubeSkinTemp = clamp(lag(s.tubeSkinTemp, tubeSkinTarget, 90, dt), 50, 700);

    // --- Stack temperature ---
    let stackTarget = 100 + next.fireboxTemp * 0.25 - next.excessAir * 0.5;
    stackTarget = applyFaults(stackTarget, 'stackTemp', faults, dt);
    next.stackTemp = clamp(lag(s.stackTemp, stackTarget, 240, dt), 80, 500);

    // --- Firebox draft ---
    let draftTarget = next.airDamperPosition * (-0.08) - 2.0;
    draftTarget = applyFaults(draftTarget, 'fireboxDraft', faults, dt);
    next.fireboxDraft = clamp(lag(s.fireboxDraft, draftTarget, 30, dt), -20, 10);

    // --- Flame stability ---
    let flameTarget = inputs.burnerEnabled ? 1.0 : 0.0;
    // Naturally degrades under extreme conditions
    if (next.fuelGasFlow < 5 || next.excessAir > 60) flameTarget = 0.0;
    if (next.excessAir < 0) flameTarget = Math.min(flameTarget, 0.3);
    flameTarget = applyFaults(flameTarget, 'flameStability', faults, dt);
    next.flameStability = clamp(lag(s.flameStability, flameTarget, 15, dt), 0, 1);

    return next;
  }
}

/**
 * Blend a fault target into the computed physics target.
 * The fault drives the target toward fault.targetValue at fault.ratePerSecond.
 * This means operator corrections remain effective — they fight the fault
 * through the same first-order lag dynamics.
 */
function applyFaults(
  physicsTarget: number,
  param: keyof ProcessState,
  faults: FaultOverride[],
  dt: number
): number {
  let target = physicsTarget;
  for (const fault of faults) {
    if (fault.parameter !== param) continue;
    const alpha = clamp(fault.ratePerSecond * dt, 0, 1);
    target = target + alpha * (fault.targetValue - target);
  }
  return target;
}
