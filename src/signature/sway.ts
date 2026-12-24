// The loose ends of the paper lag behind when the stack is turned, swing past
// and come to rest. Two damped springs, one for the crisp leaves and a slower
// one for the limp ones; the shader blends them along the spine.
const stiff = [12.5, 8.4];
const damping = [.33, .38];
const limit = .11;

export class Sway {
  readonly pose = new Float32Array(2);
  private speed = [0, 0];
  private angle: number | null = null;

  get active() {
    return Math.abs(this.pose[0]) + Math.abs(this.pose[1]) + (Math.abs(this.speed[0]) + Math.abs(this.speed[1])) * .1 > .0008;
  }
  // A tap on the edge of the stack: a sheet pulled out, or pages let go.
  kick(amount: number) {
    this.speed[0] += amount;
    this.speed[1] += amount * .7;
  }
  // The angle of the whole piece, in radians, after each frame.
  follow(angle: number, dt: number) {
    const rate = this.angle === null || dt <= 0 ? 0 : (angle - this.angle) / dt;
    this.angle = angle;
    const drag = Math.max(-limit, Math.min(limit, -rate * .036));
    const steps = Math.ceil(dt * 120);
    for (let n = 0; n < steps; n++) {
      const h = dt / steps;
      for (const i of [0, 1]) {
        const w = stiff[i];
        this.speed[i] += (w * w * (drag - this.pose[i]) - 2 * damping[i] * w * this.speed[i]) * h;
        this.pose[i] = Math.max(-limit, Math.min(limit, this.pose[i] + this.speed[i] * h));
      }
    }
    if (!drag && !this.active) this.rest();
  }
  rest() {
    this.pose.fill(0);
    this.speed.fill(0);
  }
  reset() {
    this.rest();
    this.angle = null;
  }
}
