import * as T from 'three';
import type { FlightState } from '../physics/flight.js';
import { rotate } from '../physics/math.js';

export function readings(s:FlightState){
    const f=rotate(s.orientation,[0,0,-1]);
    const right=rotate(s.orientation,[1,0,0]);
    const up=rotate(s.orientation,[0,1,0]);
    return {
        knots:s.airspeed*1.943844,feet:s.position[1]*3.28084,
        heading:(Math.atan2(f[0],-f[2])*180/Math.PI+360)%360,
        rate:s.velocity[1]*196.85,
        pitch:Math.asin(T.MathUtils.clamp(f[1],-1,1)),
        roll:Math.atan2(right[1],up[1]),
        aoa:s.aoa*180/Math.PI
    };
}

// SolidCraft v2: overlay only the active faces, keeping the original bezels and console.
export class FlightPanel {
    private canvas=document.createElement('canvas');
    private texture=new T.CanvasTexture(this.canvas);
    private last=-Infinity;
    constructor(model:T.Group,private registration:string){
        this.canvas.width=1024;
        this.canvas.height=1024;
        this.texture.colorSpace=T.SRGBColorSpace;
        this.texture.minFilter=T.LinearFilter;
        this.texture.generateMipmaps=false;
        const material=new T.MeshBasicMaterial({map:this.texture,toneMapped:false});
        function mount(g:T.BufferGeometry,x:number,y:number,dial=-1){
            const uv=g.attributes.uv;
            for(let i=0;i<uv.count;i++){
                const u=uv.getX(i),v=uv.getY(i);
                if(dial<0) uv.setXY(i,u,(1+v)/2);
                else uv.setXY(i,(dial%4+u)/4,((dial<4?1:0)+v)/4);
            }
            const face=new T.Mesh(g,material);
            face.position.set(x,y,dial>=6 ? -.6635 : dial<0 ? -.643 : -.650);
            model.add(face);
        }
        mount(new T.CircleGeometry(.028,48),-.041,.904,4);
        mount(new T.CircleGeometry(.028,48),.041,.904,5);
        mount(new T.PlaneGeometry(.068,.036),.249,1.191,6);
        mount(new T.PlaneGeometry(.084,.024),.249,1.13,7);
        mount(new T.PlaneGeometry(.268,.178),0,1.153);
        mount(new T.CircleGeometry(.054,48),-.238,1.19,0);
        mount(new T.CircleGeometry(.051,48),-.238,1.055,1);
        mount(new T.CircleGeometry(.044,48),.249,1.055,2);
    }
    update(s:FlightState){
        const now=performance.now();
        if(now-this.last<50) return;
        this.last=now;
        const v=readings(s);
        const ctx=this.canvas.getContext('2d')!;
        const gold='#ffcf42',green='#62efad',white='#f6fbff';
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        function rect(x:number,y:number,w:number,h:number,color:string){
            ctx.fillStyle=color;
            ctx.fillRect(x,y,w,h);
        }
        function text(value:string,x:number,y:number,size:number,color=white){
            ctx.fillStyle=color;
            ctx.font='bold '+size+'px Arial';
            ctx.fillText(value,x,y);
        }
        function dial(i:number,title:string,value:number,limit:number,unit:string){
            ctx.save();
            ctx.translate(i%4*256+128,i<4?640:896);
            rect(-128,-128,256,256,'#191e25');
            for(let n=0;n<=50;n++){
                const angle=(n/50-.5)*Math.PI*1.61;
                ctx.save();
                ctx.rotate(angle);
                rect(-2,-124,5,4,n<39?green:n<47?gold:'#ff5644');
                rect(-1.5,-117,3,n%5?8:16,white);
                ctx.restore();
                if(n%5===0)text(String(n*limit/50),86*Math.sin(angle),-86*Math.cos(angle),16);
            }
            text(title,0,-36,20);
            ctx.save();
            ctx.rotate((T.MathUtils.clamp(value/limit,0,1)-.5)*Math.PI*1.61);
            rect(-3,-106,6,123,white);
            ctx.restore();
            rect(-10,-10,20,20,'#8596a2');
            text(value.toFixed(limit===10?1:0),0,43,32,green);
            text(unit,0,88,19);
            ctx.restore();
        }
        const a=s.systems;
        rect(512,768,256,256,'#10151c');
        if(a.master) text(a.volts.toFixed(1)+' V',640,896,64,green);
        rect(768,768,256,256,'#e1d7be');
        ctx.save();
        ctx.translate(896,896);
        ctx.scale(1,2.8);
        text(this.registration,0,0,55,'#10151c');
        ctx.restore();
        dial(4,'OIL',a.master?a.oil:0,10,'bar');
        dial(5,'TEMP',a.master?a.temperature:0,150,'°C');
        dial(0,'AIRSPEED',s.airspeed*3.6,200,'km/h');
        dial(1,'ALT',v.feet,10000,'FT');
        dial(2,'RPM',s.rpm,6000,'RPM');
        if(!a.master){
            rect(0,0,1024,512,'#0b1115');
            this.texture.needsUpdate=true;
            return;
        }
        ctx.save();
        ctx.beginPath();ctx.rect(0,0,1024,512);ctx.clip();
        ctx.translate(512,256);
        ctx.rotate(v.roll);
        ctx.translate(0,v.pitch*360);
        rect(-1000,-1400,2000,1400,'#367bc0');
        rect(-1000,0,2000,1400,'#658943');
        rect(-900,-2,1800,4,white);
        for(let i=-8;i<=8;i++){
            if(!i)continue;
            const y=i*Math.PI*10;
            const width=i%2?34:66;
            rect(-width,y,width*2,3,white);
            if(i%2===0)text(String(Math.abs(i*5)),width+27,y,23);
        }
        ctx.restore();
        for(const side of [-1,1]){
            const x=512+side*91;
            rect(x-49,252,98,8,gold);
            rect(512+side*46-4,252,8,24,gold);
            const value=side<0?v.knots:v.feet;
            const step=side<0?5:50;
            const column=512+side*322;
            rect(column-59,78,118,356,'#24394bda');
            for(let i=-4;i<=4;i++){
                const mark=Math.round(value/step)+i;
                const y=256+(value/step-mark)*38;
                if(side>0 || mark>=0)text(String(mark*step),column,y,27);
            }
            rect(column-72,229,144,54,'#07131f');
            text(String(Math.round(value)),column,256,40);
            text(side<0?'KT':'FT',column,65,21);
        }
        rect(0,0,1024,49,'#162a44');
        rect(0,460,1024,52,'#162a44');
        text(this.registration,125,25,32,green);
        text('HDG  '+String(Math.round(v.heading)%360).padStart(3,'0')+'°',512,25,36);
        text(a.starter?'START':!a.running?'STOP':s.stall?'STALL':s.brake?'BRAKE':s.contact?'GROUND':'FLIGHT',898,25,30,s.stall?gold:green);
        text('RPM '+Math.round(s.rpm),119,486,29);
        text('PWR '+Math.round(s.power*100)+'%',375,486,29);
        text('FLAPS '+s.flaps*15+'°',621,486,29);
        text('V/S '+Math.round(v.rate),885,486,29);
        rect(348,387,328,49,'#162a44');
        text('AOA '+Math.round(v.aoa)+'°    BANK '+Math.round(-v.roll*180/Math.PI)+'°',512,412,25);
        this.texture.needsUpdate=true;
    }
}
