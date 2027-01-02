import type { PanelAction } from '../physics/systems';
import { Cockpit } from '../aircraft/cockpit';
import { fleet, type AircraftId } from '../world/hangar';
import { Aeroprakt, mark } from '../aircraft/a22';
import * as T from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { leisScenery, type LeisPack } from '../world/leis';
import { ProceduralTerrainProvider, type TerrainProvider } from '../world/terrain';
import { apron } from '../world/buildings';
import { generateTrees, TreeCollisions } from '../world/trees';
import { scenery } from '../world/scenery';
import { FlightPhysics, type FlightState } from '../physics/flight';
import { rotate, type V, type Q } from '../physics/math';
import { FixedClock } from './clock';
import { Aircraft } from '../aircraft/proxy';
import { InputManager } from '../input/input';
import { FlightCamera } from '../camera/follow';
import { hud } from '../ui/hud';
import { FlightAudio } from '../audio/flightAudio';
import { PerformanceMonitor } from '../ui/performance';
import { graphicsProfiles, QualityGovernor, type GraphicsLevel } from './graphics';
import { ControlsHelp } from '../ui/controlsHelp';
import { loadPreferences, savePreferences, type Preferences } from './preferences';

// El bucle visual nunca decide el estado físico de la aeronave.
export class GameEngine {
    private scene = new T.Scene();
    private renderer: T.WebGLRenderer;
    private cockpit=new Cockpit();
    private camera = new T.PerspectiveCamera(65, 1, .1, 11000);
    private terrain:TerrainProvider;
    private physics:FlightPhysics;
    private atLimit=false;
    private clock = new FixedClock();
    private aircraft:{bush:Aircraft,gt7:Aeroprakt,gy4:Aeroprakt};
    private plane:Aircraft|Aeroprakt;
    private input: InputManager;
    private view: FlightCamera;
    private sun: T.DirectionalLight;
    private audio = new FlightAudio();
    private help = new ControlsHelp();
    private preferences = loadPreferences();
    private performance = new PerformanceMonitor();
    private governor = new QualityGovernor();
    private level: GraphicsLevel = 'medium';
    private landscape: ReturnType<typeof scenery>;
    private paused = true;
    private started = false;
    private last = 0;
    private previousPosition!: V;
    private previousOrientation!: Q;

    constructor(canvas: HTMLCanvasElement,model:T.Group, private pack?:LeisPack) {
        this.aircraft={bush:new Aircraft(),gt7:new Aeroprakt(model,'EC-GT7'),gy4:new Aeroprakt(model,'EC-GY4')};
        mark(this.aircraft.bush.root,'EC-BYT',true);
        this.plane=this.aircraft.bush;
        this.terrain=pack?.terrain ?? new ProceduralTerrainProvider();
        this.physics=new FlightPhysics(this.terrain,undefined,
            pack?.obstacles ?? new TreeCollisions(generateTrees(this.terrain)));

        this.capturePose();
        if(pack) {
            this.camera.far=24000;
            this.camera.updateProjectionMatrix();
        }
        // Three.js requiere WebGL 2; si falla, main muestra el estado de error.
        this.renderer = new T.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = T.PCFSoftShadowMap;
        this.renderer.toneMapping = T.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.28;
        this.renderer.info.autoReset = false;
        this.scene.background = new T.Color('#a9c5d5');
        this.scene.fog = new T.FogExp2('#b6cad6', pack ? .000105 : .00014);
        this.scene.add(new T.HemisphereLight('#d5eaff', '#867a62', 2.0));
        this.sun = new T.DirectionalLight('#fff0d4', 3.0);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(1024, 1024);
        Object.assign(this.sun.shadow.camera, { left: -65, right: 65, top: 65, bottom: -65, near: 1, far: 400 });
        this.sun.shadow.camera.updateProjectionMatrix();
        this.sun.shadow.normalBias = .12;
        this.sun.shadow.bias = -.00012;
        if(pack) this.prepare("gt7",false,false);
        this.sun.target = this.plane.root;
        this.cockpit.root.visible=false;
        this.scene.add(this.sun,this.cockpit.root);
        const sky = new Sky();
        sky.scale.setScalar(10000);
        sky.material.uniforms.sunPosition.value.set(-.7, .45, .5);
        sky.material.uniforms.turbidity.value = 3;
        sky.material.uniforms.rayleigh.value = 2;
        this.scene.add(sky);
        const anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());
        this.landscape = pack ? leisScenery(this.scene,pack,anisotropy)
            : scenery(this.scene, this.terrain as ProceduralTerrainProvider, anisotropy);
        this.applyQuality(this.preferences.quality === "auto" ? "medium" : this.preferences.quality);
        void this.landscape.loadLocal().then(ready=>{
            document.getElementById('asset-status')!.textContent=pack?'PNOA · Binissalem':ready?'Texturas CC0 locales · 1K':'Texturas procedurales incluidas';
        }).catch(error=>console.warn('Terrain fallback',error));
        this.scene.add(this.plane.root);
        this.scene.updateMatrixWorld(true);
        this.view = new FlightCamera(this.camera, this.terrain, canvas);
        this.bindPanel(canvas);
        this.input = new InputManager(key => {
            if(key==='KeyM' && !this.paused){
                const a=this.physics.state.systems;
                if(!a.master) this.operate('master');
                if(!a.running && !a.starter && !a.pump) this.operate('pump');
                this.operate('engine');
            }
            if (key === 'KeyF' && !this.paused) this.input.controls.flaps = (this.input.controls.flaps + 1) % 3;
            if (key === 'F3') this.performance.toggle();
            if (key === 'KeyC') this.view.toggle();
            if (key === 'Escape' && this.started && this.physics.state.status !== 'CRASHED') this.pause(!this.paused);
        });
        const resize = () => {
            this.renderer.setSize(innerWidth, innerHeight, false);
            this.camera.aspect = innerWidth / innerHeight;
            this.camera.updateProjectionMatrix();
        };
        window.addEventListener('resize', resize);
        resize();
        window.addEventListener('blur', () => { if (this.started) this.pause(true); });
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.started) this.pause(true);
        });
        // Se crea un único bucle. Reiniciar no añade listeners ni bucles.
        this.renderer.setAnimationLoop(time => this.frame(time));
    }

    private operate(action:PanelAction){
        this.physics.switchPanel(action);
        if(!this.physics.state.systems.running) this.input.controls.power=0;
    }
    private bindPanel(canvas:HTMLCanvasElement){
        const hint=document.createElement('span');
        hint.style.cssText='position:fixed;pointer-events:none;z-index:5;background:#13272b;color:#ffdf91;padding:6px 9px;border-radius:4px;font-size:12px';
        hint.hidden=true;
        document.body.append(hint);
        const point=new T.Vector2();
        let down:PanelAction|undefined;
        const origin=new T.Vector2();
        const pick=(event:PointerEvent)=>{
            if(this.paused || !this.view.first || !(this.plane instanceof Aeroprakt)) return;
            const rect=canvas.getBoundingClientRect();
            point.set((event.clientX-rect.left)*2/rect.width-1,1-(event.clientY-rect.top)*2/rect.height);
            return this.plane.switches?.pick(this.camera,point);
        };
        const clear=()=>{hint.hidden=true;canvas.style.cursor='';down=undefined;};
        canvas.addEventListener('pointermove',e=>{
            if(down && e.buttons && Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<5) return;
            const action=pick(e);
            if(!action || e.buttons || !(this.plane instanceof Aeroprakt)){clear();return;}
            canvas.style.cursor='pointer';
            hint.textContent=this.plane.switches!.label(action,this.physics.state.systems);
            hint.style.left=Math.min(e.clientX+10,innerWidth-205)+'px';
            hint.style.top=(e.clientY-38)+'px';
            hint.hidden=false;
        });
        canvas.addEventListener('pointerdown',e=>{
            if(e.button===0) down=pick(e);
            origin.set(e.clientX,e.clientY);
        });
        canvas.addEventListener('pointerup',e=>{
            if(down && pick(e)===down && Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<5) this.operate(down);
            clear();
        });
        canvas.addEventListener('pointerleave',clear);
        canvas.addEventListener('pointercancel',clear);
        window.addEventListener('keydown',clear);
    }
    private capturePose() {
        this.previousPosition = [...this.physics.state.position];
        this.previousOrientation = [...this.physics.state.orientation];
    }
    private frame(time: number) {
        const dt = Math.min(.1, Math.max(0, (time - this.last) / 1000));
        this.last = time;
        let alpha = 1;
        if (!this.paused) {
            alpha = this.clock.advance(dt, step => {
                if(this.atLimit) return;
                this.capturePose();
                const controls=this.input.read(step);
                if(!this.physics.state.systems.running) controls.power=0;
                this.physics.step(step,controls);
                const [x,,z]=this.physics.state.position;
                this.atLimit=!!this.pack && Math.max(Math.abs(x),Math.abs(z))>=this.terrain.bounds-100;
            });
            if(this.atLimit){
                this.pause(true);
                alpha=1;
                document.getElementById('message')!.textContent='Fin del terreno disponible. Reinicia en pista o cambia al valle.';
            } else if (this.physics.state.status === 'CRASHED') {
                this.pause(true);
                alpha = 1;
                document.getElementById('message')!.textContent = this.physics.state.reason;
            }
        }
        const s = this.physics.state;
        // Interpolación exclusivamente visual entre los dos últimos pasos físicos.
        const position = new T.Vector3(...this.previousPosition).lerp(new T.Vector3(...s.position), alpha).toArray() as V;
        const orientation = new T.Quaternion(...this.previousOrientation).slerp(new T.Quaternion(...s.orientation), alpha).toArray() as Q;
        const pose: FlightState = { ...s, position, orientation };
        this.plane.update(pose, this.input.controls, this.paused ? 0 : dt);
        const aeroprakt=this.plane instanceof Aeroprakt ? this.plane : undefined;
        this.plane.root.visible=!this.view.first || !!aeroprakt;
        document.body.classList.toggle('cockpit',this.view.first);
        this.cockpit.root.visible=this.view.first && !aeroprakt;
        if(this.cockpit.root.visible) this.cockpit.update(pose,'EC-BYT');
        if(this.view.first) aeroprakt?.instruments?.update(pose);
        this.view.update(pose,dt,aeroprakt?.eye);
        this.sun.position.copy(this.plane.root.position).add(new T.Vector3(-140, 90, 100));
        hud(s, this.pack ? this.terrain.bounds-1000 : 2800);
        this.audio.update(s, this.paused);
        this.help.update(this.input.keys, this.started && !this.paused && this.preferences.help, this.preferences.opacity);
        this.camera.updateMatrixWorld();
        this.landscape.update(this.paused ? 0 : dt,this.camera);
        this.renderer.info.reset();
        this.renderer.render(this.scene, this.camera);
        const seconds=this.performance.update(time,this.renderer,this.level);
        if(seconds!==null && this.started && !this.paused && this.preferences.quality==='auto'){
            const next=this.governor.sample(this.performance.fps,seconds);
            if(next!==this.level)this.applyQuality(next);
        }
    }
    private applyQuality(level:GraphicsLevel){
        const p=graphicsProfiles[level];this.level=level;
        this.renderer.setPixelRatio(Math.min(devicePixelRatio,p.pixelRatio));
        this.renderer.setSize(innerWidth,innerHeight,false);
        this.renderer.shadowMap.enabled=p.shadow>0;
        if(p.shadow && this.sun.shadow.mapSize.x!==p.shadow){
            this.sun.shadow.map?.dispose();this.sun.shadow.map=null;
            this.sun.shadow.mapSize.set(p.shadow,p.shadow);
        }
        this.landscape.setQuality(p);
        document.getElementById('quality-status')!.textContent=`Perfil activo: ${level==='high'?'alto':level==='medium'?'medio':'bajo'}`;
    }
    togglePerformance(){this.performance.toggle();this.focus();}
    start() { this.started = true; this.pause(false); }
    get settings() { return {...this.preferences}; }
    configure(p: Partial<Preferences>) {
        const qualityChanged=p.quality!==undefined && p.quality!==this.preferences.quality;
        this.preferences = {...this.preferences,...p};
        if(qualityChanged){const q=this.preferences.quality==='auto'?'medium':this.preferences.quality;this.governor.reset(q);this.applyQuality(q);}
        savePreferences(this.preferences);
        this.audio.setLevels(this.preferences.motor,this.preferences.ambient,this.preferences.muted);
    }
    pause(v: boolean) {
        if (!v && (this.atLimit || this.physics.state.status === 'CRASHED')) return;
        this.paused = v;
        this.clock.reset();
        this.performance.reset();
        this.governor.reset(this.level);
        this.capturePose();
        this.input.clear();
        document.getElementById('menu')!.hidden = !v;
        document.getElementById('resume')!.hidden = this.atLimit || !this.started || this.physics.state.status === 'CRASHED';
        document.getElementById('start')!.hidden = this.started;
        this.audio.setLevels(this.preferences.motor,this.preferences.ambient,this.preferences.muted);
        if (!v) { void this.audio.unlock(); this.focus(); }
        else this.audio.update(this.physics.state,true);
    }
    private stands=fleet();
    private active:AircraftId='bush';

    private prepare(id:AircraftId,inspect:boolean,inside:boolean){
        const s=this.physics.state;
        const stands={...this.stands};
        if(this.started && this.pack && s.contact && s.status!=='CRASHED' && !this.atLimit){
            const [x,,z]=s.position;
            const forward=rotate(s.orientation,[0,0,-1]);
            stands[this.active]={x,z,heading:Math.atan2(forward[0],-forward[2])};
        }
        const sim=new FlightPhysics(this.terrain,undefined,this.physics.obstacles,id!=='bush');
        sim.reset(inspect ? (inside ? stands[id] : apron) : undefined,inspect);
        if(this.pack){
            const others=(Object.keys(stands) as AircraftId[]).filter(key=>key!==id).map(key=>{
                const parked=new FlightPhysics(this.terrain,undefined,undefined,key!=='bush');
                parked.reset(stands[key],true);
                return {key,state:parked.state};
            });
            const obstacles=this.pack.obstacles;
            const previous=obstacles.parked;
            obstacles.parked=others.map(({key,state})=>({...stands[key],y:state.position[1],bush:key==='bush'}));
            if(obstacles.hits(sim.state.position,sim.state.orientation,sim.noseWheel)){
                obstacles.parked=previous;
                document.getElementById('message')!.textContent='Posición ocupada. Mueve primero la aeronave que bloquea el paso.';
                return false;
            }
            this.stands=stands;
            for(const {key,state} of others){
                const plane=this.aircraft[key];
                plane.root.visible=true;
                plane.resetVisual();
                plane.root.position.set(...state.position);
                plane.root.quaternion.set(...state.orientation);
                this.scene.add(plane.root);
            }
        }else this.scene.remove(this.plane.root);
        this.active=id;
        this.plane=this.aircraft[id];
        this.scene.add(this.plane.root);
        this.sun.target=this.plane.root;
        this.physics=sim;
        this.capturePose();
        return true;
    }
    restart(id:AircraftId,byHangar=false,inside=false) {
        const inspect=byHangar && !!this.pack;
        if(!this.prepare(id,inspect,inside)) return;
        this.atLimit=false;
        this.audio.reset();
        this.capturePose();
        this.input.reset();
        this.view.reset();
        if(inspect){
            this.view.first=false;
            this.view.distance=33;
            this.view.orbit=2.53;
            this.view.tilt=.18;
        }
        if(inside){this.view.first=true;this.view.reset();}
        this.plane.resetVisual();
        document.getElementById('message')!.textContent = '';
        this.start();
    }
    focus() { if (!this.paused) this.renderer.domElement.focus(); }
    toggleCamera() { this.view.toggle(); this.focus(); }
}
