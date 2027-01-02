import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Aeroprakt } from '../aircraft/a22';
import { fixtures, parked, world, heading } from './hangar';
import type { TerrainProvider } from './terrain';

export function interior(terrain:TerrainProvider){
    const room=new T.Group();
    const origin=world(0,0);
    room.position.set(origin.x,0,origin.z);
    room.rotation.y=-heading;
    const floor=(x:number,d:number)=>{
        const p=world(x,d);
        return terrain.height(p.x,p.z);
    };
    const pieces:T.BufferGeometry[]=[];
    const steel=0x465054, wood=0xb18759, linen=0xe6e1d5, navy=0x233640;
    function box(x:number,d:number,y:number,w:number,l:number,h:number,color:number){
        const g=new T.BoxGeometry(w,h,l);
        g.translate(-x,y+h/2,d);
        const rgb=new T.Color(color);
        const colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
        for(let i=0;i<colors.count;i++) colors.setXYZ(i,rgb.r,rgb.g,rgb.b);
        g.setAttribute('color',colors);
        pieces.push(g);
    }
    function sign(text:string,x:number,d:number,y:number,w:number,h:number,side=false){
        const canvas=document.createElement('canvas');
        canvas.width=512;
        canvas.height=96;
        const ctx=canvas.getContext('2d')!;
        ctx.fillStyle='#192d38';ctx.fillRect(0,0,512,96);
        ctx.fillStyle='#ffdc86';ctx.font='bold 68px sans-serif';ctx.textAlign='center';
        ctx.fillText(text,256,73,472);
        const map=new T.CanvasTexture(canvas);
        map.colorSpace=T.SRGBColorSpace;
        const plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
        plate.position.set(-x,y,d);
        plate.rotation.y=side?Math.PI/2:Math.PI;
        room.add(plate);
    }
    for(const f of fixtures){
        const {x,d,w,l,h}=f;
        const y=floor(x,d);
        if(f.id==='office'){
            box(x,d,y-.1,w,l,h+.1,linen);
            box(x,d,y+h,w+.13,l+.12,.09,steel);
            box(x-1.42,d-1.47,y,.91,.08,2.1,wood);
            box(x-1.12,d-1.54,y+.97,.15,.08,.05,steel);
            box(x+.58,d-1.47,y+.86,2.58,.08,1.15,navy);
            for(let i=-1;i<=1;i++)box(x+.58+i*.83,d-1.52,y+.94,.77,.04,.99,0x7094a1);
            sign('OFICINA',x,d-1.54,y+2.35,1.63,.32);
        }else if(f.id==='sofa'){
            box(x,d,y,w,l,.32,0x293736);
            for(let i=-1;i<=1;i++){
                box(x+i*.74,d-.08,y+.32,.72,.72,.18,0x637b71);
                box(x+i*.74,d+.31,y+.5,.72,.24,.46,0x48615b);
            }
            for(const side of [-1,1])box(x+side*1.2,d,y+.23,.2,l,.46,0x405a51);
        }else if(f.id==='table'){
            box(x,d,y+.39,w,l,.07,wood);
            for(const a of [-.7,.7])for(const b of [-.24,.24])box(x+a,d+b,y,.06,.06,.4,steel);
            box(x+.29,d,y+.46,.34,.23,.034,linen);
        }else if(f.id==='fridge'){
            box(x,d,y,w,l,h,linen);
            box(x-.41,d,y+1.27,.026,l,.035,steel);
            box(x-.44,d-.29,y+.72,.06,.045,.36,steel);
        }else{
            box(x,d,y,w,l,h,0x9c3225);
            box(x-.46,d,y+.4,.04,1.08,1.28,navy);
            sign('VENDING',x-.49,d,y+1.82,1,.21,true);
            for(let i=0;i<4;i++){
                box(x-.5,d+.09,y+.48+i*.29,.06,.81,.035,steel);
                for(let j=0;j<5;j++)box(x-.5,d-.22+j*.155,y+.52+i*.29,.065,.115,.18,
                    [0xd5912f,0xa43020,0x658e60,0x4c879e][(i+j)%4]);
            }
            box(x-.5,d-.42,y+1.18,.03,.13,.24,0x79cbac);
            box(x-.48,d,y+.12,.04,.73,.19,navy);
        }
    }
    for(const d of [2,6,10,14,18]){
        box(9.7+d*.09,d,107.39,19.5,.13,.23,steel);
        for(const x of [5,14]){
            box(x,d,107.34,2.7,.21,.06,0xfffce4);
            box(x,d,107.31,2.45,.12,.035,0xffffff);
        }
    }
    const structure=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true}));
    structure.castShadow=structure.receiveShadow=true;
    room.add(structure);
    for(const p of parked){
        const aircraft=new Aeroprakt().root;
        aircraft.position.set(-p.x,floor(p.x,p.d)+1.05,p.d);
        aircraft.rotation.y=p.angle*Math.PI/180;
        aircraft.traverse(obj=>{
            if(obj instanceof T.Mesh && obj.material.map) obj.visible=false;
            if(obj instanceof T.Mesh && obj.material.color.getHex()===0xf8f8f2 && obj.position.y>.8){
                obj.material=obj.material.clone();
                obj.material.color.setHex(p.color);
            }
        });
        room.add(aircraft);
    }
    return room;
}
