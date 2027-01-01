import { clamp, unit, type V } from '../physics/math.js';
export type Surface = 'grass' | 'runway' | 'water' | 'rock';
export interface TerrainProvider {
    height(x: number, z: number): number;
    normal(x: number, z: number): V;
    surface(x: number, z: number): Surface;
    readonly bounds: number;
    readonly runway: {
        x: number;
        z: number;
        width: number;
        length: number;
        elevation: number;
        heading?: number; // Grid radians clockwise from -Z
        offset?: number; // Extra thickness of procedural strip
    };
    readonly lakeLevel: number;
}
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export class ProceduralTerrainProvider implements TerrainProvider {
    readonly bounds = 3000;
    readonly lakeLevel = 34;
    readonly runway = { x: -1050, z: 650, width: 25, length: 350, elevation: 52 };
    constructor(readonly seed = 271) { }
    private hash(x: number, z: number) { const n = Math.sin(x * 127.1 + z * 311.7 + this.seed * 19.19) * 43758.5453; return n - Math.floor(n); }
    private noise(x: number, z: number) { const i = Math.floor(x), j = Math.floor(z), u = smooth(0, 1, x - i), v = smooth(0, 1, z - j); return (this.hash(i, j) * (1 - u) + this.hash(i + 1, j) * u) * (1 - v) + (this.hash(i, j + 1) * (1 - u) + this.hash(i + 1, j + 1) * u) * v; }
    private raw(x: number, z: number) { const lake = Math.hypot(x / 1050, (z + 450) / 1450); const ridge = smooth(.3, 1.3, Math.abs(x) / 2600); const north = smooth(900, 3000, Math.abs(z)); const hills = 45 + ridge * (350 + 820 * this.noise(x / 700, z / 700)) + north * 420 * this.noise(x / 850, z / 850); let h = hills + 80 * this.noise(x / 300, z / 300) + 28 * this.noise(x / 95, z / 95) + 8 * this.noise(x / 35, z / 35); h = 12 + (h - 12) * smooth(.75, 1.25, lake); const r = this.runway; const d = Math.hypot(Math.max(0, Math.abs(x - r.x) - 38), Math.max(0, Math.abs(z - r.z) - 210)); h = r.elevation + (h - r.elevation) * smooth(0, 420, d); return h; }
    // Interpolación sobre la misma triangulación de la malla de 10 m.
    height(x: number, z: number) { const s = 10, i = Math.floor(x / s) * s, j = Math.floor(z / s) * s, u = (x - i) / s, v = (z - j) / s; const a = this.raw(i, j), b = this.raw(i + s, j), c = this.raw(i, j + s), d = this.raw(i + s, j + s); return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }
    normal(x: number, z: number): V { return unit([this.height(x - 2, z) - this.height(x + 2, z), 4, this.height(x, z - 2) - this.height(x, z + 2)]); }
    surface(x: number, z: number): Surface { if (this.height(x, z) < this.lakeLevel)
        return 'water'; const r = this.runway; if (Math.abs(x - r.x) <= r.width / 2 && Math.abs(z - r.z) <= r.length / 2)
        return 'runway'; return this.normal(x, z)[1] < .72 ? 'rock' : 'grass'; }
}
