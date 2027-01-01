export type V = [
    number,
    number,
    number
];
export type Q = [
    number,
    number,
    number,
    number
];
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (v: V) => Math.hypot(...v);
export const unit = (v: V): V => mul(v, 1 / Math.max(1e-9, len(v)));
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const qm = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const rotate = (q: Q, v: V): V => { const u: V = [q[0], q[1], q[2]]; const t = mul(cross(u, v), 2); return add(v, add(mul(t, q[3]), cross(u, t))); };
export const axis = (v: V, a: number): Q => [v[0] * Math.sin(a / 2), v[1] * Math.sin(a / 2), v[2] * Math.sin(a / 2), Math.cos(a / 2)];
export const normalizeQ = (q: Q): Q => q.map(x => x / Math.hypot(...q)) as Q;
