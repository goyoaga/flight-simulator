export class FixedClock {
    private accumulator = 0;
    readonly dt = 1 / 120;
    reset() { this.accumulator = 0; }
    advance(delta: number, step: (dt: number) => void) {
        this.accumulator += Math.min(.1, Math.max(0, delta));
        let n = 0;
        while (this.accumulator + 1e-10 >= this.dt && n < 12) {
            step(this.dt);
            this.accumulator -= this.dt;
            n++;
        }
        return Math.min(1, Math.max(0, this.accumulator / this.dt));
    }
}
