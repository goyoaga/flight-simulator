import { initialSystems } from '../physics/systems.js';
import { SwitchPanel } from './switches.js';
import { FlightPanel } from './instruments.js';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { FlightState, Controls } from '../physics/flight.js';
import spec from '../physics/a22.json' with {type:'json'};

export async function loadAirframe(){
    return (await new GLTFLoader().loadAsync('./A22L.glb')).scene;
}

export function mark(root:T.Group,registration:string,bush=false){
    if(typeof document==='undefined') return;
    const canvas=document.createElement('canvas');
    canvas.width=1024;
    canvas.height=160;
    const ctx=canvas.getContext('2d')!;

    ctx.font='italic bold 152px Arial';
    ctx.textAlign='center';
    ctx.fillStyle='#122739';
    ctx.fillText(registration,512,135,980);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const material=new T.MeshBasicMaterial({map,toneMapped:false,transparent:true,depthWrite:false});
    for(const side of [-1,1]){
        const label=new T.Mesh(new T.PlaneGeometry(1.32,.21),material);
        label.position.set(side*(bush?.325:.17),bush?.02:.08,bush?2.16:2.39);
        label.rotation.order='YXZ';
        label.rotation.y=side*(Math.PI/2-(bush?.093:.057));
        label.rotation.z=side*(bush?.035:0);
        root.add(label);
    }
}

export class Aeroprakt {
    root=new T.Group();
    readonly eye:T.Vector3;
    readonly switches?:SwitchPanel;
    readonly instruments?:FlightPanel;
    private prop=0;
    private distance=0;
    private model:T.Group;
    private joints=new Map<string,{part:T.Object3D,axis:T.Vector3}>();

    constructor(template:T.Group,readonly registration:string){
        this.model=template.clone(true);
        this.model.position.y=-spec.hubHeight;
        this.root.add(this.model);
        const white=new T.MeshStandardMaterial({color:0xfafaf5,roughness:.43});
        this.model.traverse(part=>{
            if(part instanceof T.Mesh){
                if(['sun','amber'].includes(part.material.name)) part.material=white;
                part.castShadow=!part.material.transparent;
                part.receiveShadow=true;
            }
            if(part.userData.axis) this.joints.set(part.name,{part,axis:new T.Vector3(...part.userData.axis).normalize()});
        });
        const pilot=this.model.getObjectByName('PilotEye')!;
        this.eye=pilot.getWorldPosition(new T.Vector3());
        if(typeof document!=='undefined'){
            this.instruments=new FlightPanel(this.model,registration);
            this.switches=new SwitchPanel(this.model);
        }
        mark(this.root,registration);
    }
    private turn(name:string,angle:number){
        const {part,axis}=this.joints.get(name)!;
        part.quaternion.setFromAxisAngle(axis,angle);
    }
    resetVisual(){
        this.switches?.update(initialSystems(false));
        this.prop=this.distance=0;
        for(const {part} of this.joints.values()) part.quaternion.identity();
    }
    update(s:FlightState,c:Controls,dt:number){
        this.root.position.set(...s.position);
        this.root.quaternion.set(...s.orientation);
        this.switches?.update(s.systems);
        this.prop+=s.rpm*Math.PI/30*dt;
        if(s.contact) this.distance+=new T.Vector3(...s.velocity).applyQuaternion(this.root.quaternion.clone().invert()).z*dt;
        const flap=s.flaps*Math.PI/12;
        this.turn('FlaperonL',flap+c.roll*.22);
        this.turn('FlaperonR',flap-c.roll*.22);
        this.turn('Elevator',-c.pitch*.32);
        this.turn('Rudder',c.yaw*.4);
        this.turn('Propeller',this.prop);
        for(const name of ['WheelL','WheelR']) this.turn(name,this.distance/spec.radius);
        this.turn('WheelN',this.distance/spec.noseRadius);
        this.joints.get('WheelN')!.part.rotateOnWorldAxis(new T.Vector3(0,1,0),-c.yaw*Math.PI/6);
        this.joints.get('Stick')!.part.rotation.set(c.pitch*.25,0,-c.roll*.22);
    }
}
