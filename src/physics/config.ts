import configuration from './aircraft.json' with { type: 'json' };
import type { V } from './math.js';
// Coeficientes de juego; no representan una aeronave certificada.
export interface AircraftParameters {
    mass: number;
    wingArea: number;
    thrust: number;
    gravity: number;
    density: number;
    clearance: number;
    wind: V;
}
export function validateAircraft(value: unknown): AircraftParameters {
    if (!value || typeof value !== 'object')
        throw new Error('Configuración de aeronave ausente');
    const c = value as Record<string, unknown>;
    const positive = ['mass', 'wingArea', 'thrust', 'gravity', 'density', 'clearance'] as const;
    for (const key of positive) {
        if (typeof c[key] !== 'number' || !Number.isFinite(c[key]) || (c[key] as number) <= 0)
            throw new Error(`Parámetro de aeronave inválido: ${key}`);
    }
    if (!Array.isArray(c.wind) || c.wind.length !== 3 || c.wind.some(x => typeof x !== 'number' || !Number.isFinite(x)))
        throw new Error('Vector de viento inválido');
    return { ...(c as unknown as AircraftParameters), wind: [...c.wind] as V };
}
export const defaults = validateAircraft(configuration);
