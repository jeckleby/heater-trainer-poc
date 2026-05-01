import { describe, it, expect } from 'vitest';
import { PlausibleEngine } from './PlausibleEngine';
import { DEFAULT_OPERATOR_INPUTS } from '../types/simulation';

const engine = new PlausibleEngine();

describe('PlausibleEngine', () => {
  it('converges to steady state from steady state (no drift)', () => {
    let state = engine.steadyState();
    for (let i = 0; i < 600; i++) {
      state = engine.step(state, DEFAULT_OPERATOR_INPUTS, 1, []);
    }
    // All temps should be within 5% of design targets after 600s
    expect(state.processOutletTemp).toBeGreaterThan(360);
    expect(state.processOutletTemp).toBeLessThan(400);
    expect(state.tubeSkinTemp).toBeGreaterThan(400);
    expect(state.tubeSkinTemp).toBeLessThan(460);
    expect(state.fireboxTemp).toBeGreaterThan(750);
    expect(state.fireboxTemp).toBeLessThan(860);
  });

  it('advances simTime by dt each step', () => {
    const state = engine.steadyState();
    const next = engine.step(state, DEFAULT_OPERATOR_INPUTS, 5, []);
    expect(next.simTime).toBe(5);
  });

  it('tube skin temp rises when feedFlowRate fault drives flow to 30%', () => {
    let state = engine.steadyState();
    const fault = [{ parameter: 'feedFlowRate' as const, targetValue: 30, ratePerSecond: 1 }];
    for (let i = 0; i < 600; i++) {
      state = engine.step(state, DEFAULT_OPERATOR_INPUTS, 1, fault);
    }
    expect(state.tubeSkinTemp).toBeGreaterThan(450);
  });

  it('cutting fuel to 0% drives firebox temp below 700°C within 300s', () => {
    let state = engine.steadyState();
    const inputs = { ...DEFAULT_OPERATOR_INPUTS, fuelLoopMode: 'manual' as const, fuelGasValveSetpoint: 0, burnerEnabled: false };
    for (let i = 0; i < 300; i++) {
      state = engine.step(state, inputs, 1, []);
    }
    expect(state.fireboxTemp).toBeLessThan(700);
  });

  it('CO spikes when excess air drops below 5%', () => {
    let state = engine.steadyState();
    // Close air damper to near zero while keeping fuel
    const inputs = {
      ...DEFAULT_OPERATOR_INPUTS,
      airLoopMode: 'manual' as const,
      airDamperSetpoint: 2,
    };
    for (let i = 0; i < 120; i++) {
      state = engine.step(state, inputs, 1, []);
    }
    expect(state.coFlueGas).toBeGreaterThan(0);
  });

  it('disabling burner drives flame stability toward 0', () => {
    let state = engine.steadyState();
    const inputs = { ...DEFAULT_OPERATOR_INPUTS, burnerEnabled: false };
    for (let i = 0; i < 60; i++) {
      state = engine.step(state, inputs, 1, []);
    }
    expect(state.flameStability).toBeLessThan(0.5);
  });

  it('fault overlay moves firebox draft toward positive (from natural negative)', () => {
    let state = engine.steadyState();
    const startDraft = state.fireboxDraft;
    // Strong fault: drive draft positive at high rate
    const fault = [{ parameter: 'fireboxDraft' as const, targetValue: 5, ratePerSecond: 5 }];
    for (let i = 0; i < 120; i++) {
      state = engine.step(state, DEFAULT_OPERATOR_INPUTS, 1, fault);
    }
    // Draft should have moved significantly toward positive compared to start
    expect(state.fireboxDraft).toBeGreaterThan(startDraft + 1);
  });
});
