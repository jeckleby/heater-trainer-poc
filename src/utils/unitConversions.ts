export const celsiusToFahrenheit = (c: number): number => c * 9/5 + 32;
export const fahrenheitToCelsius = (f: number): number => (f - 32) * 5/9;
export const barToPsi = (bar: number): number => bar * 14.5038;
export const psiToBar = (psi: number): number => psi / 14.5038;
export const mmH2OToInH2O = (mmH2O: number): number => mmH2O * 0.0394;
