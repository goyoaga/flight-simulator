import type { AircraftId } from './world/hangar';
import { loadAirframe } from './aircraft/a22';
import './style.css';
import { validQuality } from './core/graphics';
import { GameEngine } from './core/engine';
import { loadLEIS } from './world/leis';

async function boot() {
    const leis=new URLSearchParams(location.search).get('scenario')==='leis';
    const message=document.getElementById('message')!;
    try {
        if(leis) {
            document.querySelector('.eyebrow')!.textContent='MALLORCA / LEIS · RELIEVE EXPERIMENTAL';
            document.getElementById('description')!.textContent='Binissalem · Pista 04/22 · 228 × 18 m';
            const link=document.querySelector<HTMLAnchorElement>('#switch')!;
            link.href='?scenario=valley';
            link.textContent='Volver al valle procedural →';
            document.querySelector('footer')!.innerHTML='LEIS / 400 KM² <span>Obra derivada de MDT y PNOA · IGN / scne.es · 01-01-2027 · <a style="color:inherit" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · <a style="color:inherit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></span>';
        }
        const pack=leis ? await loadLEIS(text=>{if(document.getElementById('retry')!.hidden) message.textContent=text;}) : undefined;
        const canvas = document.querySelector('canvas')!;
        const engine = new GameEngine(canvas,await loadAirframe(),pack);
        message.textContent='';
        for(const id of ['start','restart']) (document.getElementById(id) as HTMLButtonElement).disabled=false;
        const bindRange = (id: string, key: 'motor'|'ambient'|'opacity') => {
            const input = document.getElementById(id) as HTMLInputElement;
            input.value = String(Math.round(engine.settings[key]*100));
            input.oninput = () => engine.configure({[key]:Number(input.value)/100});
        };
        bindRange('motor-volume','motor'); bindRange('ambient-volume','ambient'); bindRange('help-opacity','opacity');
        const quality = document.getElementById('quality') as HTMLSelectElement;
        quality.value=engine.settings.quality;
        quality.onchange=()=>engine.configure({quality:validQuality(quality.value)});
        document.getElementById('perf-toggle')!.onclick=()=>engine.togglePerformance();
        const help = document.getElementById('help-toggle')!;
        const mute = document.getElementById('mute')!;
        const refresh = () => {
            help.setAttribute('aria-pressed',String(engine.settings.help));
            help.textContent=engine.settings.help?'Mandos ✓':'Mandos';
            mute.setAttribute('aria-pressed',String(engine.settings.muted));
            mute.textContent=engine.settings.muted?'Sonido apagado':'Sonido activo';
        };
        help.onclick=()=>{engine.configure({help:!engine.settings.help});refresh();engine.focus();};
        mute.onclick=()=>{engine.configure({muted:!engine.settings.muted});refresh();engine.focus();};
        refresh();
        const aircraft=document.createElement('select');
        aircraft.setAttribute('aria-label','Aeronave para el próximo inicio');
        aircraft.id='aircraft';
        aircraft.add(new Option('Aeroprakt A-22L   ·   EC-GT7','gt7'));
        aircraft.add(new Option('Aeroprakt A-22L   ·   EC-GY4','gy4'));
        aircraft.add(new Option('Bush Plane   ·   EC-BYT','bush'));
        aircraft.value=pack?'gt7':'bush';
        const start=document.getElementById('start')!;
        const label=document.createElement('label');
        label.className='aircraft-picker';
        label.textContent='Aeronave';
        label.append(aircraft);
        start.before(label);
        const launch=(hangar=false,inside=false)=>{
            engine.restart(aircraft.value as AircraftId,hangar,inside);
        };
        start.onclick=()=>launch();
        document.getElementById('resume')!.onclick = () => engine.pause(false);
        const restart=document.getElementById('restart')!;
        restart.onclick = () => launch();
        if(pack){
            const hangar=document.createElement('button');
            hangar.id='hangar';
            hangar.textContent='Empezar junto al hangar';
            hangar.onclick=()=>launch(true);
            const inside=document.createElement('button');
            inside.id='inside';
            inside.className='primary';
            start.textContent='Iniciar en pista';
            start.classList.remove('primary');
            const describe=()=>{
                const reg=aircraft.selectedOptions[0].text.split('·').pop()!.trim();
                inside.textContent='Subir al '+reg+' en su posición →';
            };
            aircraft.onchange=describe;
            describe();
            inside.onclick=()=>launch(true,true);
            const route=document.createElement('p');
            route.textContent='Saca primero el GT7 y luego el GY4. Esc para cambiar de avión. Motor M · Al 0 % empuja con G/B · Espacio frena · Bush apagado, Espacio + Q/E gira sobre el sitio · C cabina.';
            start.before(inside);
            restart.after(hangar,route);
        }
        document.getElementById('camera')!.onclick = () => engine.toggleCamera();
        document.getElementById('pause')!.onclick = () => engine.pause(true);
        document.getElementById('full')!.onclick = async () => {
            try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
                else throw new Error('Pantalla completa no disponible');
            } catch {
                // Fallback: el escenario ya ocupa el viewport completo por CSS.
            }
            engine.focus();
        };
        document.getElementById('hide')!.onclick = () => {
            const h = document.getElementById('hud')!;
            h.hidden = !h.hidden;
            engine.focus();
        };
    } catch (e) {
        document.getElementById('message')!.textContent = String(e);
        document.getElementById('start')!.hidden = true;
        document.getElementById('restart')!.hidden = true;
        document.getElementById('retry')!.hidden = false;
        document.getElementById('retry')!.onclick = () => location.reload();
    }
}
void boot();
