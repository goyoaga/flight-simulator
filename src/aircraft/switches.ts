import * as T from 'three';
import { switches, type PanelAction, type Systems } from '../physics/systems.js';

const labels:Record<PanelAction,string>={
    master:'MASTER · Batería',pump:'PUMP · Bomba de arranque',lights:'LIGHTS · Faro',
    nav:'NAV · Posición',strobe:'STROBE · Destellos',engine:'Motor'
};

export class SwitchPanel {
    private targets:T.Mesh[]=[];
    private lamps:T.Mesh<T.SphereGeometry,T.MeshBasicMaterial>[]=[];
    private ray=new T.Raycaster();
    private beacon:T.Mesh[]=[];
    private positionLights:T.Mesh[]=[];
    private headlight=new T.SpotLight(0xfff3d9,0,45,.38,.55,1.5);
    constructor(model:T.Group){
        const hit=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,transparent:true});
        const target=(action:PanelAction,x:number,y:number,z:number,w:number,h:number)=>{
            const pad=new T.Mesh(new T.PlaneGeometry(w,h),hit);
            pad.position.set(x,y,z);
            pad.userData.action=action;
            model.add(pad);
            this.targets.push(pad);
        };
        const lamp=(x:number,y:number,z:number,r:number)=>{
            const light=new T.Mesh(new T.SphereGeometry(r,12,8),new T.MeshBasicMaterial({toneMapped:false}));
            light.position.set(x,y,z);
            model.add(light);
            return light;
        };
        switches.forEach((action,i)=>{
            const x=(i-2)*.035;
            target(action,x,.841,-.625,.035,.064);
            this.lamps.push(lamp(x,.835,-.63,.009));
        });
        target('engine',-.372,1.025,-.634,.065,.067);
        target('master',-.372,1.196,-.65,.05,.058);
        target('engine',.365,1.196,-.65,.055,.058);
        this.lamps.push(lamp(-.372,1.196,-.652,.009),lamp(.365,1.196,-.652,.009));
        for(const side of [-1,1]){
            const nav=lamp(side*4.74,1.98,-.634,.039);
            nav.material.color.setHex(side<0?0xff241d:0x28ff85);
            this.positionLights.push(nav);
            this.beacon.push(lamp(side*4.74,2,-.55,.045));
        }
        this.headlight.position.set(0,.84,-1.7);
        this.headlight.target.position.set(0,.12,-13);
        model.add(this.headlight,this.headlight.target);
    }
    pick(camera:T.Camera,pointer:T.Vector2):PanelAction|undefined{
        this.ray.setFromCamera(pointer,camera);
        return this.ray.intersectObjects(this.targets,false)[0]?.object.userData.action;
    }
    label(action:PanelAction,s:Systems){
        if(action==='engine') return s.running||s.starter?'Parar motor':!s.master?'Activa MASTER':!s.pump?'Activa PUMP':'Arrancar motor';
        return labels[action]+(s[action]?' · ON':' · OFF');
    }
    update(s:Systems){
        switches.forEach((key,i)=>{
            const lamp=this.lamps[i];
            lamp.position.y=s[key]?.845:.825;
            lamp.material.color.setHex(s.master&&s[key]?0x65efad:0x687078);
        });
        this.lamps[5].material.color.setHex(s.master?0xe34031:0x471711);
        this.lamps[6].material.color.setHex(s.running?0x42ee96:s.starter?0xf9b836:0x123228);
        this.headlight.visible=s.master&&s.lights;
        this.headlight.intensity=130;
        for(const nav of this.positionLights) nav.visible=s.master&&s.nav;
        for(const light of this.beacon) light.visible=s.master&&s.strobe&&s.elapsed%1.35<.1;
    }
}
