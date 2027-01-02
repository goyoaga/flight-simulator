import * as T from 'three';
import type { FlightState } from '../physics/flight.js';
import { rotate } from '../physics/math.js';

// SolidCraft panel centres in metres, relative to the GLB ground datum.
const columns=[-.337,-.223,-.109,.245,.363];
const rows=[1.177,1.054];
const size=256;
const amber='#ffbc47';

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

export class FlightPanel {
    private canvas=document.createElement('canvas');
    private texture=new T.CanvasTexture(this.canvas);
    private last=-Infinity;
    constructor(model:T.Group,private registration:string){
        this.canvas.width=size*5;
        this.canvas.height=size*3;
        this.texture.colorSpace=T.SRGBColorSpace;
        this.texture.minFilter=T.LinearFilter;
        this.texture.generateMipmaps=false;
        this.texture.anisotropy=4;
        const material=new T.MeshBasicMaterial({map:this.texture,toneMapped:false});
        const mount=(geometry:T.BufferGeometry,x:number,y:number,col:number,row:number,w=1,z=-.642)=>{
            const uv=geometry.attributes.uv;
            for(let i=0;i<uv.count;i++)
                uv.setXY(i,(col+uv.getX(i)*w)/5,1-(row+1-uv.getY(i))/3);
            const face=new T.Mesh(geometry,material);
            face.position.set(x,y,z);
            model.add(face);
        };
        rows.forEach((y,row)=>columns.forEach((x,col)=>
            mount(new T.CircleGeometry(.048,48),x,y,col,row)));
        mount(new T.PlaneGeometry(.164,.067),.06,1.157,0,2,3,-.632);
    }

    update(s:FlightState){
        const now=performance.now();
        if(now-this.last<50) return;
        this.last=now;
        const v=readings(s);
        const ctx=this.canvas.getContext('2d')!;
        ctx.fillStyle='#0c161b';
        ctx.fillRect(0,0,this.canvas.width,this.canvas.height);
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        function center(i:number){
            ctx.save();
            ctx.translate((i%5+.5)*size,(Math.floor(i/5)+.5)*size);
        }
        function line(x:number,y:number,x2:number,y2:number,color:string,width:number){
            ctx.strokeStyle=color;
            ctx.lineWidth=width;
            ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
        }
        function label(text:string,y:number,font:number,color='#f4f4e9'){
            ctx.fillStyle=color;
            ctx.font='bold '+font+'px Arial';
            ctx.fillText(text,0,y);
        }
        function dial(i:number,name:string,value:number,min:number,max:number){
            center(i);
            for(let n=0;n<=32;n++){
                ctx.save();
                ctx.rotate((n/32-.5)*Math.PI*1.5);
                line(0,-119,0,n%4?-109:-98,'#e1e9e5',n%4?2:5);
                ctx.restore();
            }
            label(name,-47,25,'#b3c9cd');
            ctx.save();
            ctx.rotate((T.MathUtils.clamp((value-min)/(max-min),0,1)-.5)*Math.PI*1.5);
            line(0,11,0,-103,amber,6);
            ctx.restore();
            ctx.fillStyle='#070e11';ctx.fillRect(-75,17,150,55);
            label(String(Math.round(value)),46,43);
            label(String(min)+'  /  '+max,91,16,'#a7c0c6');
            ctx.restore();
        }
        dial(0,'KT',v.knots,0,140);
        center(1);
        ctx.save();
        ctx.beginPath();ctx.arc(0,0,125,0,Math.PI*2);ctx.clip();
        ctx.rotate(v.roll);
        ctx.translate(0,T.MathUtils.clamp(v.pitch*215,-125,125));
        ctx.fillStyle='#367fa9';ctx.fillRect(-220,-400,440,400);
        ctx.fillStyle='#92603c';ctx.fillRect(-220,0,440,400);
        for(let i=-3;i<=3;i++){
            const l=i===0?175:Math.abs(i)%2?28:48;
            line(-l,i*18.76,l,i*18.76,'#ffffff',i===0?4:2);
        }
        ctx.restore();
        for(const side of [-1,1]){
            line(side*84,0,side*27,0,amber,8);
            line(side*27,0,side*27,13,amber,7);
        }
        line(-5,0,5,0,amber,8);
        ctx.restore();
        dial(2,'ALT FT',v.feet,0,10000);
        dial(3,'RPM',s.rpm,0,3000);
        dial(4,'PWR %',s.power*100,0,100);
        dial(5,'AOA °',v.aoa,-20,20);
        center(6);
        for(let i=0;i<36;i++){
            ctx.save();
            ctx.rotate((i*10-v.heading)*Math.PI/180);
            line(0,-120,0,-106,'#edf4ee',4);
            if(i%3===0) label(i%9===0?'NESW'[i/9]:String(i),-85,23);
            ctx.restore();
        }
        line(0,-123,0,-100,amber,8);
        label(String(Math.round(v.heading)%360).padStart(3,'0')+'°',0,40);
        ctx.restore();
        dial(7,'FT/MIN',v.rate,-2000,2000);
        dial(8,'FLAPS °',s.flaps*15,0,30);
        dial(9,'BANK °',-v.roll*180/Math.PI,-90,90);
        ctx.save();ctx.translate(384,640);
        label(this.registration,-45,96,'#69ecd7');
        label(s.stall?'STALL':s.brake?'BRAKE':s.contact?'GROUND':'FLIGHT',60,68,s.stall?amber:'#95c8bf');
        ctx.restore();
        this.texture.needsUpdate=true;
    }
}
