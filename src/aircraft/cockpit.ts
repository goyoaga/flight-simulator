import * as T from 'three';
import type {FlightState} from '../physics/flight';
import {rotate} from '../physics/math';

export class Cockpit {
    root=new T.Group();
    private panel=document.createElement('canvas');
    private texture=new T.CanvasTexture(this.panel);
    private last=-Infinity;

    constructor(){
        const dark=new T.MeshStandardMaterial({color:0x20282b,roughness:.88});
        const trim=new T.MeshStandardMaterial({color:0xb8bab0});
        const hood=new T.MeshStandardMaterial({color:0xe9ebe5});
        const bar=(a:number[],b:number[],radius:number,m=dark)=>{
            const start=new T.Vector3(...a),end=new T.Vector3(...b);
            const obj=new T.Mesh(new T.CylinderGeometry(radius,radius,start.distanceTo(end),14),m);
            obj.position.lerpVectors(start,end,.5);
            obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
            this.root.add(obj);
        };
        for(const side of [-1,1]){
            bar([side*.59,.26,-.82],[side*.54,.85,-.35],.031,trim);
            bar([side*.54,.85,-.35],[side*.54,.85,.66],.039);
            bar([side*.57,-.13,-.8],[side*.57,-.02,.68],.062);
            bar([side*.55,.85,.24],[side*.57,-.03,.31],.021,trim);
            bar([side*.55,-.04,.02],[side*2.85,.88,-.11],.036,hood);
        }
        bar([-.56,.85,-.35],[.56,.85,-.35],.042);
        const cowling=new T.Mesh(new T.SphereGeometry(1,32,20),hood);
        cowling.scale.set(.46,.39,.46);
        cowling.position.set(0,-.065,-1.27);
        this.root.add(cowling);
        const binnacle=new T.Mesh(new T.BoxGeometry(1.25,.44,.32),dark);
        binnacle.position.set(0,.035,-.91);
        this.root.add(binnacle);
        bar([-.62,.255,-.745],[.62,.255,-.745],.018);
        this.panel.width=1536;this.panel.height=512;
        this.texture.colorSpace=T.SRGBColorSpace;
        this.texture.minFilter=T.LinearFilter;
        this.texture.generateMipmaps=false;
        const face=new T.Mesh(new T.PlaneGeometry(1.22,.408),
            new T.MeshBasicMaterial({map:this.texture,toneMapped:false}));
        face.position.set(0,.035,-.747);
        this.root.add(face);
    }

    update(state:FlightState,registration:string){
        this.root.position.set(...state.position);
        this.root.quaternion.set(...state.orientation);
        const now=performance.now();
        if(now-this.last<80) return;
        this.last=now;
        const ctx=this.panel.getContext('2d')!;
        const forward=rotate(state.orientation,[0,0,-1]);
        const hdg=(Math.atan2(forward[0],-forward[2])*180/Math.PI+360)%360;
        ctx.fillStyle='#30393c';ctx.fillRect(0,0,1536,512);
        ctx.textAlign='center';
        const circle=(r:number,color:string)=>{
            ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
        };
        function dial(x:number,label:string,value:number,min:number,max:number){
            ctx.save();ctx.translate(x,190);
            circle(163,'#171c1d');circle(155,'#727876');circle(151,'#0e171c');
            for(let i=0;i<=40;i++){
                const angle=(i/40-.5)*Math.PI*1.52;
                const mark=(r:number)=>[r*Math.sin(angle),-r*Math.cos(angle)] as const;
                ctx.strokeStyle='#e6ece9';ctx.lineWidth=i%5?2:4;
                ctx.beginPath();ctx.moveTo(...mark(140));ctx.lineTo(...mark(i%5?131:120));ctx.stroke();
                if(i%5===0){
                    ctx.fillStyle='#e6ece9';ctx.font='bold 19px sans-serif';
                    ctx.fillText(String(Math.round(min+(max-min)*i/40)),...mark(97));
                }
            }
            ctx.save();ctx.rotate((T.MathUtils.clamp((value-min)/(max-min),0,1)-.5)*Math.PI*1.52);
            ctx.fillStyle='#ffc15e';ctx.fillRect(-3,-126,6,148);ctx.restore();circle(11,'#828c8d');
            ctx.fillStyle='#0a1113';ctx.fillRect(-65,31,130,44);
            ctx.fillStyle='#eff6e7';ctx.font='bold 34px monospace';ctx.fillText(String(Math.round(value)),0,65);
            ctx.fillStyle='#adc3c2';ctx.font='bold 21px sans-serif';ctx.fillText(label,0,109);
            ctx.restore();
        }
        dial(181,'IAS  KT',state.airspeed*1.943844,0,120);
        dial(525,'ALT  FT',state.position[1]*3.28084,0,8000);
        dial(869,'VS  FT/MIN',state.velocity[1]*196.85,-2000,2000);
        ctx.fillStyle='#121f23';ctx.fillRect(1060,36,449,312);
        ctx.fillStyle='#94e3d3';ctx.font='bold 42px monospace';
        ctx.fillText('HDG  '+String(Math.round(hdg)%360).padStart(3,'0')+'°',1284,104);
        ctx.fillText('RPM  '+Math.round(state.rpm),1284,176);
        ctx.fillText('PWR  '+Math.round(state.power*100)+'%',1284,248);
        ctx.fillText('FLAPS  '+state.flaps*15+'°',1284,320);
        ctx.fillStyle='#172226';ctx.fillRect(30,382,1476,105);
        ctx.fillStyle='#e6e9dc';ctx.font='bold 36px sans-serif';
        ctx.fillText((registration==='EC-BYT'?'BUSH   /   ':'AEROPRAKT   /   ')+registration,340,449);
        for(let i=0;i<6;i++){
            ctx.save();ctx.translate(775+i*126,434);
            circle(34,'#0a1113');circle(25,i===5?'#b54030':'#697475');
            ctx.fillStyle='#dde5df';ctx.fillRect(-2,-24,4,16);ctx.restore();
        }
        this.texture.needsUpdate=true;
    }
}
