const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
// Original, deterministic tileable materials. No network or third-party assets.
// Periodic value noise prevents visible discontinuities at tile boundaries.
export function periodicNoise(x:number,y:number,frequency:number,seed:number):number {
    const px=x*frequency, py=y*frequency, ix=Math.floor(px), iy=Math.floor(py);
    const fade=(a:number)=>a*a*(3-2*a);
    const hash=(a:number,b:number)=>{
        a=(a%frequency+frequency)%frequency; b=(b%frequency+frequency)%frequency;
        let n=Math.imul(a+seed,374761393)+Math.imul(b,668265263);
        n=Math.imul(n^(n>>>13),1274126177); return ((n^(n>>>16))>>>0)/4294967295;
    };
    const u=fade(px-ix),v=fade(py-iy);
    return lerp(lerp(hash(ix,iy),hash(ix+1,iy),u),lerp(hash(ix,iy+1),hash(ix+1,iy+1),u),v);
}
/** Seeded macro variation at approximately 70–750 m scales. */
export function biomeVariation(x:number,z:number){
    const u=(x+3000)/6000,v=(z+3000)/6000;
    return .50*periodicNoise(u,v,19,198)+.30*periodicNoise(u,v,71,326)+.20*periodicNoise(u,v,8,701);
}
export type Kind='grass'|'rock'|'dirt';
export function generateSurfaceData(kind:Kind,size=256){
    const rgba=new Uint8Array(size*size*4), heights=new Float32Array(size*size), normal=new Uint8Array(size*size*4), roughness=new Uint8Array(size*size*4);
    const palettes={grass:[[53,77,32],[130,145,78]],rock:[[76,73,65],[167,155,137]],dirt:[[89,69,44],[179,154,111]]};
    const [lo,hi]=palettes[kind];
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
        const x=i/size,y=j/size,k=j*size+i;
        const broad=periodicNoise(x,y,5,21), middle=periodicNoise(x,y,19,51), fine=periodicNoise(x,y,93,91), grain=periodicNoise(x,y,256,301);
        const veins=Math.pow(1-Math.abs(2*periodicNoise(x,y,11,101)-1),9);
        let h=.24*broad+.33*middle+.26*fine+.17*grain;
        if(kind==='rock')h=.35*broad+.31*middle+.19*fine+.15*grain-.18*veins;
        if(kind==='grass')h=.20*broad+.19*middle+.32*fine+.29*grain;
        heights[k]=h;
        const shade=clamp((h-.18)*1.6,0,1);
        for(let c=0;c<3;c++)rgba[k*4+c]=Math.round(lerp(lo[c],hi[c],shade));
        rgba[k*4+3]=255;
        const rough=Math.round(218+28*shade);roughness.set([rough,rough,rough,255],k*4);
    }
    const at=(x:number,y:number)=>heights[((y+size)%size)*size+(x+size)%size];
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
        const k=(j*size+i)*4, dx=(at(i-1,j)-at(i+1,j))*1.6,dy=(at(i,j-1)-at(i,j+1))*1.6;
        const n=Math.hypot(dx,dy,1);normal.set([128+127*dx/n,128+127*dy/n,128+127/n,255],k);
    }
    return {size,rgba,normal,roughness};
}
