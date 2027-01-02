const bindings = [
    ['W','KeyW','Morro abajo'],['S','KeyS','Morro arriba'],['A','KeyA','Alabeo izq.'],['D','KeyD','Alabeo der.'],
    ['Q','KeyQ','Timón / rueda izq.'],['E','KeyE','Timón / rueda der.'],['+ / Re Pág','PowerUp PageUp','Más potencia'],['− / Av Pág','PowerDown PageDown','Menos potencia'],
    ['G','KeyG','Empujar adelante'],['B','KeyB','Empujar atrás'],['M','KeyM','Motor on/off'],['F','KeyF','Flaps'],['Espacio','Space','Frenos'],['C','KeyC','Cámara'],['Esc','Escape','Pausa']
];
export class ControlsHelp {
    private panel = document.getElementById('controls-help')!;
    private indicators: {node: HTMLElement; codes: string[]}[] = [];
    constructor() {
        for (const [label,codes,description] of bindings) {
            const row=document.createElement('div'), key=document.createElement('kbd'), text=document.createElement('span');
            key.textContent=label; text.textContent=description; row.append(key,text); this.panel.append(row);
            this.indicators.push({node:key,codes:codes.split(' ')});
        }
    }
    update(keys: Set<string>, visible: boolean, opacity: number) {
        this.panel.hidden=!visible;
        this.panel.style.setProperty('--help-alpha',String(opacity));
        for(const {node,codes} of this.indicators) node.classList.toggle('pressed',codes.some(code=>keys.has(code)));
    }
}
