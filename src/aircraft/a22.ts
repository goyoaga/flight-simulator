import * as T from 'three';
import spec from '../physics/a22.json' with {type:'json'};
import { noseGear } from '../physics/gear.js';
import type { FlightState, Controls } from '../physics/flight.js';

// Coordinates relative to the reference point above the undercarriage.
export class Aeroprakt {
    root=new T.Group();
    private prop=new T.Group();
    private wheels:T.Group[]=[];
    private flaperons:T.Group[]=[];
    private rudder=new T.Group();
    private elevator=new T.Group();

    constructor(){
        const white=new T.MeshStandardMaterial({color:0xf8f8f2,roughness:.43});
        const dark=new T.MeshStandardMaterial({color:0x242729});
        const glass=new T.MeshStandardMaterial({color:0x365568,metalness:.28,roughness:.19});
        const alloy=new T.MeshStandardMaterial({color:0x9ca5aa,metalness:.5});
        const part=(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,parent=this.root)=>{
            const mesh=new T.Mesh(g,m);
            mesh.position.set(x,y,z);
            mesh.castShadow=mesh.receiveShadow=true;
            parent.add(mesh);
            return mesh;
        };
        const oval=(x:number,y:number,z:number,rx:number,ry:number,rz:number,m:T.Material,parent=this.root)=>{
            const mesh=part(new T.SphereGeometry(1,28,16),m,x,y,z,parent);
            mesh.scale.set(rx,ry,rz);
            return mesh;
        };
        const stay=(from:number[],to:number[],radius=.027,m=white)=>{
            const a=new T.Vector3(...from), b=new T.Vector3(...to);
            const mid=a.clone().lerp(b,.5);
            const leg=part(new T.CylinderGeometry(radius,radius,a.distanceTo(b),10),m,mid.x,mid.y,mid.z);
            leg.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
        };
        const tail=spec.length-1.98;
        const top=spec.height-spec.hubHeight;
        oval(0,-.17,.03,.64,.43,1.42,white);
        oval(0,.23,.04,.635,.675,1.02,glass);
        oval(0,-.04,-1.06,.46,.39,.73,white);
        const boom=part(new T.CylinderGeometry(.115,.418,3.37,24),white,0,.015,2.035);
        boom.rotation.x=Math.PI/2-.055;
        const half=spec.span/2;
        for(const side of [-1,1]){
            stay([side*.58,-.16,-.58],[side*.48,.86,-.35],.036);
            stay([side*.61,-.14,.42],[side*.5,.86,.48],.04);
            stay([side*.59,-.28,.12],[side*2.85,.88,-.11],.036);
            part(new T.BoxGeometry(half-.14,.13,1.11),white,side*(half-.14)/2,.89,-.115);
            oval(side*(half-.14),.89,-.115,.14,.065,.555,white);
            const flap=new T.Group();
            flap.position.set(side*2.61,.87,.44);
            this.root.add(flap);
            part(new T.BoxGeometry(4.05,.055,.23),white,0,0,.115,flap);
            this.flaperons.push(flap);
            if(typeof document!=='undefined'){
                const canvas=document.createElement('canvas');
                canvas.width=512;
                canvas.height=96;
                const ctx=canvas.getContext('2d')!;
                ctx.font='bold 86px sans-serif';
                ctx.fillStyle='#192e42';
                ctx.textAlign='center';
                ctx.fillText('EC-GT7',256,80);
                const map=new T.CanvasTexture(canvas);
                const label=part(new T.PlaneGeometry(1.42,.265),new T.MeshBasicMaterial({map,transparent:true}),side*.31,.028,2.06);
                label.rotation.order='YXZ';
                label.rotation.y=side*(Math.PI/2-.09);
                label.rotation.z=side*.055;
            }
        }
        // Swept fin with a hinged trailing edge.
        const fin=new T.Shape();
        fin.moveTo(2.84,.06);
        fin.lineTo(3.55,top);
        fin.lineTo(3.91,top);
        fin.lineTo(3.91,.06);
        part(new T.ExtrudeGeometry(fin,{depth:.085,bevelEnabled:false}),white,.0425,0,0).rotation.y=-Math.PI/2;
        this.rudder.position.set(0,.10,3.91);
        this.root.add(this.rudder);
        part(new T.BoxGeometry(.07,top-.10,tail-3.91),white,0,(top-.10)/2,(tail-3.91)/2,this.rudder);
        part(new T.BoxGeometry(2.55,.085,.54),white,0,.16,3.55);
        this.elevator.position.set(0,.16,3.82);
        this.root.add(this.elevator);
        part(new T.BoxGeometry(2.5,.06,.30),white,0,0,.15,this.elevator);
        for(const wheel of noseGear){
            const [x,y,z]=wheel.center;
            stay([x*.34,-.32,z],wheel.center,.047,alloy);
            const pivot=new T.Group();
            pivot.position.set(x,y,z);
            pivot.rotation.order='YXZ';
            this.root.add(pivot);
            this.wheels.push(pivot);
            for(const [radius,width,m] of [[wheel.radius,.13,dark],[.093,.14,alloy]] as const)
                part(new T.CylinderGeometry(radius,radius,width,32),m,0,0,0,pivot).rotation.z=Math.PI/2;
        }
        this.prop.position.set(0,0,-1.80);
        this.root.add(this.prop);
        oval(0,0,-.045,.123,.123,.135,white,this.prop);
        for(let i=0;i<3;i++){
            const blade=new T.Group();
            blade.rotation.z=i*2*Math.PI/3;
            this.prop.add(blade);
            oval(0,.435,0,.061,.41,.026,dark,blade);
        }
    }
    resetVisual(){
        this.prop.rotation.z=0;
        for(const wheel of this.wheels) wheel.rotation.set(0,0,0);
    }
    update(s:FlightState,c:Controls,dt:number){
        this.root.position.set(...s.position);
        this.root.quaternion.set(...s.orientation);
        this.prop.rotation.z+=s.rpm*Math.PI/30*dt;
        this.rudder.rotation.y=c.yaw*.4;
        this.elevator.rotation.x=-c.pitch*.32;
        this.flaperons.forEach((f,i)=>f.rotation.x=s.flaps*Math.PI/12+(i? -1:1)*c.roll*.22);
        this.wheels[2].rotation.y=-c.yaw*Math.PI/6;
        if(s.contact) for(const wheel of this.wheels)
            wheel.rotation.x-=Math.hypot(s.velocity[0],s.velocity[2])*dt/spec.radius;
    }
}
