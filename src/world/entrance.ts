import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from 'three';
import type { TerrainProvider } from './terrain';

type Point=[number,number];
// Local metres traced on the LEIS orthophoto. The gap between endpoints is the gate.
const boundary:Point[]=[[-479,316],[-361,368],[-184,124],[-64,195],[-6,130],
    [-191,-108],[-348,103],[-499,308],[-485,313.4]];

export function treeRows(){
    const points:Point[]=[];
    const row=(x:number,z:number,u:number,v:number,count:number)=>{
        for(let i=0;i<count;i++){
            const t=i/(count-1);
            points.push([x+(u-x)*t,z+(v-z)*t]);
        }
    };
    row(-575,428,-497,331,21);
    row(-568.8,433,-490.8,336,21);
    row(-532,97,-409,173,23);
    row(-536,94,-553,128,7);
    row(-404,180,-445,236,12);
    row(-463,202,-449,234,7);
    row(-470,202,-457,238,7);
    row(-562,184,-464,246,19);
    row(-528,278,-504,244,7);
    row(-521,282,-507,292,4);
    row(-514,269,-498,282,5);
    row(-502,257,-491,267,4);
    row(-469,316,-459,320,3);
    row(-447,325,-423,336,6);
    row(-355,368,-260,403,19);
    row(-254,405,-223,410,6);
    return points;
}

function texture(wire:boolean){
    const c=document.createElement('canvas');
    c.width=c.height=256;
    const g=c.getContext('2d')!;
    if(wire){
        g.strokeStyle='#646763';g.lineWidth=1.6;
        for(let i=-256;i<=512;i+=32){
            g.beginPath();g.moveTo(i,0);g.lineTo(i+192,256);
            g.moveTo(i,0);g.lineTo(i-192,256);g.stroke();
        }
    }else{
        g.fillStyle='#695b49';g.fillRect(0,0,256,256);
        for(let j=0;j<10;j++)for(let i=-1;i<6;i++){
            const x=51*i+25*(j%2),y=25.6*j;
            g.fillStyle=['#a38b73','#baa58d','#ccae88','#978674','#cfbea7'][Math.floor(2.5+2.49*Math.sin(i*9+j*73))];
            g.beginPath();g.roundRect(x,y,49,24,[6,9,5,8]);g.fill();
        }
    }
    const map=new T.CanvasTexture(c);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.colorSpace=T.SRGBColorSpace;
    return map;
}

export function entrance(terrain:TerrainProvider){
    const root=new T.Group();
    root.name='LEIS · Entrada y perímetro';
    const blocks:T.Matrix4[]=[],colors:T.Color[]=[];
    const dummy=new T.Object3D();
    const box=(x:number,y:number,z:number,w:number,h:number,d:number,a:number,color:number)=>{
        dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
        dummy.rotation.set(0,-a,0);dummy.updateMatrix();
        blocks.push(dummy.matrix.clone());colors.push(new T.Color(color));
    };
    const stones=new T.MeshStandardMaterial({map:texture(false)});
    const mesh=new T.MeshBasicMaterial({map:texture(true),side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false});
    const walls:T.BufferGeometry[]=[];
    const verts:number[]=[],uv:number[]=[],indices:number[]=[];
    for(let i=1;i<boundary.length;i++){
        const [x,z]=boundary[i-1],[u,v]=boundary[i];
        const len=Math.hypot(u-x,v-z),n=Math.ceil(len/3.3),a=Math.atan2(v-z,u-x);
        const road=i===1||i===boundary.length-1;
        const height=road?1.57:1.04;
        for(let j=0;j<=n;j++){
            const px=x+(u-x)*j/n,pz=z+(v-z)*j/n,y=terrain.height(px,pz);
            box(px,y+height/2,pz,.055,height+.12,.055,a,0x64645b);
            const k=verts.length/3;
            verts.push(px,y-.08,pz,px,y+height,pz);
            uv.push(j*len/n/1.5,0,j*len/n/1.5,height/1.5);
            if(!j) continue;
            indices.push(k-2,k-1,k,k,k-1,k+1);
            const mx=px-(u-x)/n/2,mz=pz-(v-z)/n/2,my=(y+verts[3*k-5]+.08)/2;
            box(mx,my+height,mz,len/n,.024,.024,a,0x74746b);
            if(road){
                walls.push(new T.BoxGeometry(len/n+.03,.68,.42).rotateY(-a).translate(mx,my+.23,mz));
            }
        }
    }
    root.add(new T.Mesh(mergeGeometries(walls),stones));
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);root.add(new T.Mesh(geo,mesh));
    const a=Math.atan2(2.6,6),y=terrain.height(-482,314.7);
    function gate(x:number,h:number,z:number,w:number,b:number,d:number,color:number){
        box(-482+x*Math.cos(a)-z*Math.sin(a),y+h,314.7+x*Math.sin(a)+z*Math.cos(a),w,b,d,a,color);
    }
    for(const side of [-1,1]){
        const x=-482+side*3,z=314.7+side*1.3;
        const pillar=new T.Mesh(new T.BoxGeometry(.78,2.24,.78),stones);
        pillar.position.set(x,y+1,z);pillar.rotation.y=-a;root.add(pillar);
        gate(side*3.27,2.15,0,.91,.12,.91,0x985e3e);
        const globe=new T.Mesh(new T.SphereGeometry(.19,12,8),new T.MeshStandardMaterial({color:0xfff8e6}));
        globe.position.set(x,y+2.42,z);root.add(globe);
        for(let i=0;i<11;i++){
            const t=side*(.14+i*.247),h=1.79-.025*t*t;
            gate(t,h/2+.1,0,.188,h,.085,[0x976441,0x825232,0xa6764b][i%3]);
        }
        for(const h of [.33,1.4]) gate(side*1.43,h,-.072,2.79,.11,.08,0x583a26);
    }
    gate(-3.27,1.38,.405,.48,.41,.035,0xeee7d0);
    for(let i=0;i<4;i++) gate(-3.27,1.49-i*.06,.426,.31-i*.028,.02,.008,0x494639);
    const px=-453,pz=328,base=terrain.height(px,pz);
    box(px,base+4.25,pz,.21,8.7,.21,a,0x766f61);
    box(px,base+8.37,pz,.13,.14,2.35,a,0x625e55);
    for(const step of [-48,48]){
        const x=px+step*Math.cos(a),z=pz+step*Math.sin(a),ground=terrain.height(x,z);
        box(x,(base+8.7+ground)/2,z,.2,base+8.7-ground,.2,a,0x766f61);
        box(x,base+8.55,z,.13,.14,2.35,a,0x625e55);
    }
    for(const offset of [-.9,0,.9]){
        const cable=[];
        for(let j=-16;j<=16;j++){
            const x=px+3*j*Math.cos(a)-offset*Math.sin(a),z=pz+3*j*Math.sin(a)+offset*Math.cos(a);
            cable.push(new T.Vector3(x,base+8.61-.85*Math.sin(Math.abs(j)*Math.PI/16),z));
            if(j%16===0) box(x,base+8.52,z,.103,.25,.103,a,0x454239);
        }
        root.add(new T.Line(new T.BufferGeometry().setFromPoints(cable),new T.LineBasicMaterial({color:0x393834})));
    }
    const parts=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),blocks.length);
    blocks.forEach((m,i)=>{parts.setMatrixAt(i,m);parts.setColorAt(i,colors[i]);});
    parts.castShadow=true;root.add(parts);
    return root;
}
