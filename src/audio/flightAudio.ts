import type { FlightState } from '../physics/flight';
import { soundTargets } from './model';
// All sources are synthesized locally: no recordings, downloads or external dependencies.
export class FlightAudio {
    private ctx?: AudioContext;
    private engine?: OscillatorNode;
    private prop?: OscillatorNode;
    private warning?: OscillatorNode;
    private gains: GainNode[] = [];
    private master?: GainNode;
    private motor = .7;
    private ambient = .6;
    private lastTouchdown = 0;
    private rollFilter?: BiquadFilterNode;
    private noiseBuffer?: AudioBuffer;
    private muted = false;
    private active = false;
    setLevels(motor: number, ambient: number, muted: boolean) { this.motor = motor; this.ambient = ambient; this.muted = muted; }
    async unlock() {
        try {
            if (!this.ctx) {
                try { this.create(); } catch (error) { this.disposeFailedContext(); this.ctx=undefined; this.master=undefined; this.gains=[]; throw error; }
            }
            await this.ctx!.resume();
            document.getElementById('audio-status')!.textContent = 'Audio disponible';
        } catch { document.getElementById('audio-status')!.textContent = 'Audio no disponible; puedes reintentar al continuar.'; }
    }
    private disposeFailedContext() { void this.ctx?.close().catch(()=>{}); }
    private create() {
        const c = this.ctx = new AudioContext();
        const master = this.master = c.createGain(); master.gain.value = 0;
        const limiter = c.createDynamicsCompressor(); limiter.threshold.value = -12; limiter.ratio.value = 5;
        master.connect(limiter).connect(c.destination);
        const channel = () => { const g = c.createGain(); g.gain.value = 0; g.connect(master); this.gains.push(g); return g; };
        const e = this.engine = c.createOscillator();
        // Four-cylinder four-stroke: two combustion pulses per crankshaft revolution.
        e.setPeriodicWave(c.createPeriodicWave(new Float32Array(9), new Float32Array([0,1,.62,.35,.26,.17,.1,.07,.04])));
        const low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 620;
        e.connect(low).connect(channel()); e.start();
        const p = this.prop = c.createOscillator(); p.type = 'triangle'; p.connect(channel()); p.start();
        const buffer = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
        this.noiseBuffer=buffer;
        const data = buffer.getChannelData(0); let seed = 19377;
        for (let i=0;i<data.length;i++) { seed = (Math.imul(seed,1664525)+1013904223)>>>0; data[i] = seed / 2147483648 - 1; }
        for (const [type,frequency] of [['bandpass',900],['lowpass',180]] as const) {
            const noise = c.createBufferSource(); noise.buffer=buffer; noise.loop=true;
            const f=c.createBiquadFilter(); f.type=type; f.frequency.value=frequency; f.Q.value=.7;
            if(type==='lowpass') this.rollFilter=f;
            noise.connect(f).connect(channel()); noise.start();
        }
        const w = this.warning = c.createOscillator(); w.type='sine'; w.frequency.value=780; w.connect(channel()); w.start();
    }
    update(s: FlightState, paused: boolean) {
        if (!this.ctx || !this.master || this.gains.length !== 5) return;
        const c=this.ctx, now=c.currentTime;
        const active=!paused && s.status!=='CRASHED' && !this.muted;
        const t=soundTargets(s,!active,this.motor,this.ambient);
        this.master.gain.setTargetAtTime(active ? 0.85 : 0,now,.025);
        this.engine!.frequency.setTargetAtTime(t.firingHz,now,.07);
        this.prop!.frequency.setTargetAtTime(t.propHz,now,.07);
        const pulse = Math.sin(now*2*Math.PI*3)>0 ? 1 : .15;
        [t.engine,t.prop,t.wind,t.roll,t.stall*pulse].forEach((v,i)=>this.gains[i].gain.setTargetAtTime(v,now,.045));
        this.rollFilter?.frequency.setTargetAtTime(t.rollHz,now,.08);
        // Physics records touchdown even if contact/rebound occurs between rendered frames.
        if(active && this.active && this.ambient > 0 && s.touchdownCount>this.lastTouchdown) this.touchdown(Math.min(1,Math.max(.35,s.touchdownSpeed/3)),s.surface==='grass');
        this.lastTouchdown=s.touchdownCount; this.active=active;
    }
    reset() { this.lastTouchdown=0; this.active=false; }
    private touchdown(intensity: number, grass: boolean) {
        const c=this.ctx!, now=c.currentTime, o=c.createOscillator(), g=c.createGain();
        o.type='triangle'; o.frequency.setValueAtTime(115,now); o.frequency.exponentialRampToValueAtTime(32,now+.20);
        g.gain.setValueAtTime(Math.max(.0001,intensity*this.ambient*.48),now); g.gain.exponentialRampToValueAtTime(.0001,now+.24);
        o.connect(g).connect(this.master!); o.start(now); o.stop(now+.25); o.onended=()=>{o.disconnect();g.disconnect();};
        if(this.noiseBuffer){const noise=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
            noise.buffer=this.noiseBuffer;filter.type='lowpass';filter.frequency.value=grass?620:1150;
            gain.gain.setValueAtTime(Math.max(.0001,intensity*this.ambient*.55),now);gain.gain.exponentialRampToValueAtTime(.0001,now+.20);
            noise.connect(filter).connect(gain).connect(this.master!);noise.start(now);noise.stop(now+.22);noise.onended=()=>{noise.disconnect();filter.disconnect();gain.disconnect();};}

    }
}
