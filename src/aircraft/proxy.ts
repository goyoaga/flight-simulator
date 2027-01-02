import { wingScale } from '../physics/dimensions.js';
import * as T from 'three';
import { gear } from '../physics/gear';
import type { FlightState, Controls } from '../physics/flight';

// Original visual-only bush-plane proxy. Axes and wheel dimensions are kept
// compatible with the approved physical aircraft. This is not a licensed PA-18 model.
type Section = {axis:number; shape:T.Vector2[]};
function loft(sections:Section[], along:'x'|'z'){
    const n=sections[0].shape.length, points:number[]=[], indices:number[]=[];
    for(const section of sections)for(const p of section.shape){
        if(along==='z')points.push(p.x,p.y,section.axis);else points.push(section.axis,p.y,p.x);
    }
    for(let i=0;i<sections.length-1;i++)for(let j=0;j<n;j++){
        const a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+j,d=(i+1)*n+(j+1)%n;
        indices.push(a,b,c,b,d,c);
    }
    // Cap the small ends. Side materials are double-sided for robust proxy surfaces.
    for(let j=1;j<n-1;j++){indices.push(0,j+1,j);const k=(sections.length-1)*n;indices.push(k,k+j,k+j+1);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function fuselage(){
    const rows=[[-2.83,.24,.29,-.03],[-2.60,.43,.48,-.02],[-1.85,.56,.58,-.02],[-1.05,.60,.48,-.07],[-.1,.59,.46,-.08],[.9,.51,.42,-.07],[1.55,.40,.34,-.07],[2.5,.23,.22,-.04],[3.65,.095,.13,.01],[3.93,.035,.05,.02]];
    return loft(rows.map(([axis,rx,ry,cy])=>({axis,shape:Array.from({length:20},(_,i)=>{const a=i/20*2*Math.PI,c=Math.cos(a),s=Math.sin(a);return new T.Vector2(Math.sign(c)*Math.pow(Math.abs(c),.82)*rx,cy+Math.sign(s)*Math.pow(Math.abs(s),.88)*ry);})})), 'z');
}
function wing(){
    const airfoil=[[-.50,0],[-.45,.055],[-.30,.079],[-.04,.073],[.25,.04],[.50,.004],[.26,-.016],[-.05,-.034],[-.31,-.042],[-.46,-.028]];
    return loft([[-5.25,.85,.08],[-4.8,1.51,.01],[-.8,1.64,0],[.8,1.64,0],[4.8,1.51,.01],[5.25,.85,.08]].map(([axis,chord,z])=>({axis,shape:airfoil.map(([u,v])=>new T.Vector2(z+u*chord,.91+v*chord))})), 'x');
}
export class Aircraft {
    root=new T.Group(); prop=new T.Group();
    private flaps:T.Group[]=[];private ailerons:T.Group[]=[];
    private wheels:T.Group[]=[];private blades:T.Group;
    private blur:T.Mesh;private rudder:T.Group;private elevator:T.Group;
    constructor(){
        const yellow=new T.MeshStandardMaterial({color:'#eeb82d',roughness:.43,metalness:.06,side:T.DoubleSide});
        const dark=new T.MeshStandardMaterial({color:'#232a2d',roughness:.86});
        const glass=new T.MeshStandardMaterial({color:'#3c6879',metalness:.12,roughness:.16,side:T.DoubleSide});
        const metal=new T.MeshStandardMaterial({color:'#8e9697',metalness:.35,roughness:.38});
        const white=new T.MeshStandardMaterial({color:'#f5eacb',roughness:.51});
        const orange=new T.MeshStandardMaterial({color:'#c48f1b',roughness:.52});
        const mesh=(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0,parent:T.Object3D=this.root)=>{const obj=new T.Mesh(g,m);obj.position.set(x,y,z);obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj;};
        const ell=(x:number,y:number,z:number,sx:number,sy:number,sz:number,m:T.Material,parent:T.Object3D=this.root)=>{const a=mesh(new T.SphereGeometry(1,20,12),m,x,y,z,parent);a.scale.set(sx,sy,sz);return a;};
        const tube=(a:T.Vector3,b:T.Vector3,r:number,m:T.Material)=>{const d=b.clone().sub(a),center=a.clone().add(b).multiplyScalar(.5);const obj=mesh(new T.CylinderGeometry(r,r,d.length(),8),m,center.x,center.y,center.z);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return obj;};
        const quad=(vertices:number[],material:T.Material,parent:T.Object3D=this.root)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return mesh(g,material,0,0,0,parent);};
        mesh(fuselage(),yellow);mesh(wing(),yellow).scale.x=wingScale;
        // Framed cabin windows above the yellow lower fuselage.
        for(const side of [-1,1]){
            const x=.565*side, inner=.49*side;
            const verts=[inner,.29,-1.23,x,.78,-.62,x,.78,.85,inner,.30,.98];
            quad(verts,glass);
            const corners=Array.from({length:4},(_,i)=>new T.Vector3(verts[i*3],verts[i*3+1],verts[i*3+2]));
            for(let i=0;i<4;i++)tube(corners[i],corners[(i+1)%4],.035,yellow);
            tube(new T.Vector3(x,.78,.13),new T.Vector3(inner,.30,.13),.033,yellow);
            tube(new T.Vector3(x,.22,-1.1),new T.Vector3(side*.43,-.1,1.4),.024,orange);
            // Main lift struts.
            tube(new T.Vector3(side*.46,-.45,-.5),new T.Vector3(side*wingScale*3.48,.88,-.43),.055,metal);
            tube(new T.Vector3(side*.48,-.42,.25),new T.Vector3(side*wingScale*3.05,.88,.48),.04,metal);
            const flap=new T.Group();flap.scale.x=wingScale;flap.position.set(side*wingScale*1.63,.90,.73);mesh(new T.BoxGeometry(2.42,.058,.40),yellow,0,0,.17,flap);this.root.add(flap);this.flaps.push(flap);
            const ail=new T.Group();ail.scale.x=wingScale;ail.position.set(side*wingScale*3.84,.91,.67);mesh(new T.BoxGeometry(1.86,.049,.33),yellow,0,0,.135,ail);this.root.add(ail);this.ailerons.push(ail);
            const tip=mesh(new T.BoxGeometry(.035,.075,.22),side<0?new T.MeshStandardMaterial({color:'#aa2c22'}):new T.MeshStandardMaterial({color:'#358e4c'}),side*wingScale*5.22,.91,-.15);tip.castShadow=false;
        }
        quad([-.49,.29,-1.23,.49,.29,-1.23,.565,.78,-.62,-.565,.78,-.62],glass);
        quad([-.565,.78,.85,.565,.78,.85,.49,.30,.98,-.49,.30,.98],glass);
        mesh(new T.BoxGeometry(1.10,.075,1.48),yellow,0,.81,.08);
        // Nose cowling and air intakes, not additional physical collision geometry.
        ell(0,-.045,-2.62,.32,.38,.20,orange);
        for(const side of [-1,1]){
            ell(side*.33,.035,-2.71,.12,.19,.09,dark);
            for(let i=0;i<5;i++)mesh(new T.BoxGeometry(.021,.035,.20),dark,side*.54,.06+i*.066,-1.97);
        }
        // Tail surfaces and animated elevator / rudder.
        ell(0,.05,3,1.65,.07,.45,yellow);
        ell(0,.58,2.88,.085,.70,.55,yellow);
        this.elevator=new T.Group();this.elevator.position.set(0,.055,3.32);mesh(new T.BoxGeometry(2.70,.052,.28),yellow,0,0,.14,this.elevator);this.root.add(this.elevator);
        this.rudder=new T.Group();this.rudder.position.set(0,.60,3.20);ell(0,0,.16,.07,.57,.30,yellow,this.rudder);this.root.add(this.rudder);
        // Wheel dimensions and centres come exclusively from the physics gear config.
        for(const [i,g] of gear.entries()){
            const wheel=new T.Group();wheel.position.set(...g.center);this.root.add(wheel);this.wheels.push(wheel);
            const tyre=mesh(new T.CylinderGeometry(g.radius,g.radius,g.halfWidth*2,28),dark,0,0,0,wheel);tyre.rotation.z=Math.PI/2;
            for(const side of [-1,1]){
                const rim=mesh(new T.CylinderGeometry(g.radius*.48,g.radius*.48,.022,20),metal,side*(g.halfWidth+.008),0,0,wheel);rim.rotation.z=Math.PI/2;
                const hub=mesh(new T.CylinderGeometry(g.radius*.17,g.radius*.17,.032,12),white,side*(g.halfWidth+.023),0,0,wheel);hub.rotation.z=Math.PI/2;
            }
            if(i<2){const side=i===0?-1:1;tube(new T.Vector3(side*.34,-.29,-.58),new T.Vector3(...g.center),.052,metal);tube(new T.Vector3(side*.32,-.32,.37),new T.Vector3(...g.center),.043,metal);}
            else tube(new T.Vector3(0,-.12,2.87),new T.Vector3(...g.center),.035,metal);
        }
        this.prop.position.set(0,0,-2.88);this.blades=new T.Group();this.prop.add(this.blades);
        for(const side of [-1,1]){const blade=ell(0,side*.49,0,.084,.50,.037,dark,this.blades);blade.rotation.y=side*.16;const mark=mesh(new T.BoxGeometry(.10,.10,.045),white,0,side*.90,0,this.blades);mark.castShadow=false;}
        this.blur=mesh(new T.CircleGeometry(.99,40),new T.MeshBasicMaterial({color:'#dde2d8',opacity:.12,transparent:true,side:T.DoubleSide,depthWrite:false}),0,0,0,this.prop);this.blur.castShadow=false;this.blur.receiveShadow=false;
        ell(0,0,-.07,.15,.15,.15,metal,this.prop);this.root.add(this.prop);
    }
    update(s:FlightState,c:Controls,dt:number){
        this.root.position.set(...s.position);this.root.quaternion.set(...s.orientation);
        this.prop.rotation.z=(this.prop.rotation.z+s.rpm/60*2*Math.PI*dt)%(2*Math.PI);
        this.blur.visible=s.rpm>1650;this.blades.visible=s.rpm<=1650;
        this.flaps.forEach(f=>f.rotation.x=s.flaps*Math.PI/12);
        this.ailerons.forEach((a,i)=>a.rotation.x=(i===0?1:-1)*c.roll*.25);
        this.elevator.rotation.x=-c.pitch*.22;this.rudder.rotation.y=c.yaw*.30;
        const tailWheel=this.wheels[2];
        tailWheel.rotation.order='YXZ';
        tailWheel.rotation.y=c.yaw*Math.PI/6;
        // Visual wheel rotation only; the fixed-step contact simulation is untouched.
        if(s.contact){const speed=Math.hypot(s.velocity[0],s.velocity[2]);this.wheels.forEach((w,i)=>w.rotation.x=(w.rotation.x-speed/gear[i].radius*dt)%(2*Math.PI));}
    }
    resetVisual(){this.blur.visible=false;this.blades.visible=true;this.prop.rotation.z=0;for(const w of this.wheels)w.rotation.x=0;}
}
