import './style.css';
import { validQuality } from './core/graphics';
import { GameEngine } from './core/engine';

try {
    const canvas = document.querySelector('canvas')!;
    const engine = new GameEngine(canvas);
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
    document.getElementById('start')!.onclick = () => engine.start();
    document.getElementById('resume')!.onclick = () => engine.pause(false);
    document.getElementById('restart')!.onclick = () => engine.restart();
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
