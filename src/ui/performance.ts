import type { WebGLRenderer } from 'three';
import type { GraphicsLevel } from '../core/graphics';
export class PerformanceMonitor {
    private panel=document.getElementById('performance')!;
    private last=0; private frames=0; private total=0;
    fps=0;
    toggle(){this.panel.hidden=!this.panel.hidden;}
    reset(){this.last=this.frames=this.total=0;this.fps=0;}
    // Raw wall-clock intervals, not the delta clamped for simulation.
    update(time:number, renderer:WebGLRenderer, level:GraphicsLevel):number|null {
        const dt=this.last?time-this.last:0;this.last=time;
        if(dt<=0||dt>1000){this.frames=this.total=0;return null;}
        this.total+=dt;this.frames++;
        if(this.total<1000)return null;
        const seconds=this.total/1000;this.fps=this.frames/seconds;
        const ms=this.total/this.frames;this.total=this.frames=0;
        if(!this.panel.hidden){
            const i=renderer.info;
            this.panel.textContent=`RENDIMIENTO · F3\n${this.fps.toFixed(1)} FPS  /  ${ms.toFixed(1)} ms\nPerfil: ${level}\nTriángulos: ${i.render.triangles.toLocaleString('es')}\nDraw calls: ${i.render.calls}\nGeometrías: ${i.memory.geometries} · Texturas: ${i.memory.textures}\nBuffer: ${renderer.domElement.width} × ${renderer.domElement.height}`;
        }
        return seconds;
    }
}
