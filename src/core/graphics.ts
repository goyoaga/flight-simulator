export type GraphicsLevel='low'|'medium'|'high';
export type GraphicsQuality=GraphicsLevel|'auto';
export const graphicsProfiles={
    low:{pixelRatio:.85,shadow:0,detail:.55,reflection:false,grass:false},
    medium:{pixelRatio:1.15,shadow:1024,detail:.85,reflection:false,grass:true},
    high:{pixelRatio:1.5,shadow:2048,detail:1,reflection:true,grass:true}
} as const;
export const validQuality=(q:unknown):GraphicsQuality=>q==='low'||q==='medium'||q==='high'||q==='auto'?q:'auto';
// Ten-second cooldown and asymmetric thresholds avoid oscillation.
export class QualityGovernor {
    level:GraphicsLevel='medium';
    private elapsed=0; private slow=0; private fast=0; private promotionDelay=10;
    reset(level:GraphicsLevel='medium'){this.level=level;this.elapsed=this.slow=this.fast=0;this.promotionDelay=10;}
    private change(level:GraphicsLevel,down:boolean){this.level=level;this.elapsed=this.slow=this.fast=0;if(down)this.promotionDelay=60;}
    sample(fps:number,seconds:number):GraphicsLevel {
        if(!Number.isFinite(fps)||!Number.isFinite(seconds)||seconds<=0)return this.level;
        this.elapsed+=seconds;
        this.slow=fps<34?this.slow+seconds:0;
        this.fast=fps>57?this.fast+seconds:0;
        if(this.elapsed>=10){
            if(this.slow>=4&&this.level!=='low')this.change(this.level==='high'?'medium':'low',true);
            else if(this.fast>=8&&this.elapsed>=this.promotionDelay&&this.level!=='high')this.change(this.level==='low'?'medium':'high',false);
        }
        return this.level;
    }
}
