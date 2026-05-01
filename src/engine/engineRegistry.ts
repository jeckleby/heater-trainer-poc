import type { IHeaterEngine } from '../types/engine';
import { PlausibleEngine } from './PlausibleEngine';

type EngineFactory = () => IHeaterEngine;

const engines: Record<string, EngineFactory> = {
  plausible: () => new PlausibleEngine(),
  // v2: thermodynamic: () => new ThermodynamicEngine(import.meta.env.VITE_ENGINE_API_URL)
};

/**
 * Create the configured simulation engine.
 * Set VITE_ENGINE_KEY in .env to switch engines without code changes.
 */
export function createEngine(key?: string): IHeaterEngine {
  const engineKey = key ?? (import.meta.env.VITE_ENGINE_KEY as string | undefined) ?? 'plausible';
  const factory = engines[engineKey];
  if (!factory) {
    console.warn(`Unknown engine key "${engineKey}", falling back to plausible.`);
    return new PlausibleEngine();
  }
  return factory();
}
