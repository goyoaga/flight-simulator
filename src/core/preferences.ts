import { validQuality, type GraphicsQuality } from './graphics.js';
export interface Preferences { motor:number; ambient:number; muted:boolean; help:boolean; opacity:number; quality:GraphicsQuality }
export const defaults: Preferences={motor:.7,ambient:.6,muted:false,help:true,opacity:.48,quality:"auto"};
const key='bush-flight.preferences.v1';
export function sanitize(value: unknown): Preferences {
    const v=(value && typeof value==='object' ? value : {}) as Partial<Preferences>;
    const num=(n:unknown,d:number,min=0,max=1)=>typeof n==='number' && Number.isFinite(n)?Math.max(min,Math.min(max,n)):d;
    return {quality:validQuality(v.quality),motor:num(v.motor,defaults.motor),ambient:num(v.ambient,defaults.ambient),opacity:num(v.opacity,defaults.opacity,.15,.9),muted:typeof v.muted==='boolean'?v.muted:defaults.muted,help:typeof v.help==='boolean'?v.help:defaults.help};
}
export function loadPreferences(): Preferences {try{return sanitize(JSON.parse(localStorage.getItem(key)??'null'));}catch{return {...defaults};}}
export function savePreferences(p: Preferences) {try{localStorage.setItem(key,JSON.stringify(p));}catch{/* storage can be disabled */}}
