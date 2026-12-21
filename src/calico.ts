// Coordinates are in room units. Feet are solved relative to the supporting surface.
export type Pose = {
  run?: number;
  landed?: number;
  attention?: number;
  time: number;
  stride: number;
  phase: number;
  speed: number;
  dir: number;
  turn: number;
  sleep: number;
  stretch: number;
  crouch: number;
  flight: number;
  reach: number;
  look: number;
  sit: number;
};
import { art } from "./art";
const { sin, cos, PI } = Math;
function sheet(name: string) {
  const image = new Image();
  image.src = art(name);
  return image;
}
const parts = sheet("kit"),
  poses = sheet("poses"),
  waking = sheet("wake"),
  turning = sheet("pivot");
let ready = false;
export const catReady = Promise.all([
  parts.decode(),
  poses.decode(),
  waking.decode(),
  turning.decode(),
]).then(() => {
  ready = true;
});
type Box = [number, number, number, number];
const head: Box = [102, 0, 445, 464],
  torso: Box = [620, 38, 807, 399],
  fore: Box = [636, 465, 249, 545],
  hind: Box = [133, 467, 337, 543],
  tail: Box = [1015, 439, 422, 583];
const seated: Box = [936, 0, 427, 501];
// Source bounds are aligned by the lowest paw, rather than by cell center.
const wakeFrames: Box[] = [
  [51, 130, 445, 293],
  [546, 116, 446, 307],
  [1051, 48, 449, 373],
  [25, 580, 476, 378],
  [533, 517, 484, 459],
  [1026, 540, 505, 435],
];
const turnFrames: Box[] = [
  [28, 16, 503, 419],
  [539, 19, 485, 415],
  [1050, 22, 468, 413],
  [76, 510, 410, 460],
  [609, 507, 341, 462],
  [1140, 485, 264, 485],
];
export function calico(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  canvas.width = 600;
  canvas.height = 420;
  // All anchors use the same 1536-wide reference grid across the two atlases.
  function part(
    image: HTMLImageElement,
    rect: Box,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    const k = image.naturalWidth / 1536;
    c.drawImage(
      image,
      rect[0] * k,
      rect[1] * k,
      rect[2] * k,
      rect[3] * k,
      x,
      y,
      w,
      h,
    );
  }
  return function draw({
    time: t,
    run = 0,
    landed = 0,
    attention = 0,
    stride,
    phase,
    speed,
    dir,
    turn,
    sleep,
    stretch,
    crouch,
    flight,
    reach,
    look,
    sit,
  }: Pose) {
    if (!ready) return;
    c.setTransform(2.5 * dir, 0, 0, 2.5, 300, 380);
    c.clearRect(-120, -152, 240, 168);
    const breath = sin(t * 2.55),
      cycle = phase * PI * 2,
      air = sin(PI * flight);
    // Keep the feet anchored throughout the rise and bring the tail up last.
    if (sleep > 0) {
      const u = (1 - sleep) * 5.49,
        i = Math.min(5, Math.floor(u));
      const box = wakeFrames[i];
      const w = [102, 102, 104, 116, 126, 124][i];
      const h = (box[3] * w) / box[2] + breath * sleep;
      part(waking, box, -w / 2 + [0, 0, 0, 3, 8, -5][i], 1 - h, w, h);
      return;
    }
    if (turn > 0) {
      const i = Math.min(5, Math.floor(turn * 5.99));
      const box = turnFrames[i];
      const h = [99, 99, 99, 103, 104, 108][i] - 2 * sin(PI * turn);
      const w = (h * box[2]) / box[3];
      if (i === 5) c.scale(dir, 1);
      part(turning, box, -w / 2 + [-4, -6, -6, -5, -4, 0][i], 1 - h, w, h);
      return;
    }
    if (sit > 0.57) {
      const h = 105 + breath * 1.25 - 9 * (1 - sit);
      part(poses, seated, -44, 3 - h, 91, h);
      return;
    }
    const bound = run * sin(cycle),
      rise =
        -speed * (2.4 * cos(cycle * 2) + 3) -
        breath * 0.72 +
        16 * crouch +
        9 * sit +
        5 * landed;
    const hy = -45 + rise + bound * 5 - 6 * stretch,
      sy = -45 + rise - 5 * bound + 23 * stretch + air * (flight - 0.55) * 42;
    const hip = -25 - 4 * bound - 8 * air + 8 * sit,
      shoulder = 25 + 4 * bound + 6 * air + 6 * stretch + 5 * reach;
    // Solve paw destinations in floor coordinates, then rotate each leg from the shoulder or hip.
    function leg(isFront: boolean, near: boolean) {
      const root = isFront ? shoulder : hip,
        y = isFront ? sy : hy;
      const u =
        (phase +
          (near ? 0 : 0.5 - 0.33 * run) +
          (isFront ? 0.24 + 0.23 * run : 0)) %
        1;
      const stance = 0.57 - 0.23 * run;
      const swing = Math.max(0, (u - stance) / (1 - stance));
      const step =
        (u < stance ? stance / 2 - u : (-stance / 2) * cos(PI * swing)) *
        stride;
      const tap = isFront && near ? reach : 0;
      const x =
        (isFront ? 27 : -26) +
        (near ? -5 : 6) +
        step * speed +
        (isFront ? 1 : -1) * (air * 28 + landed * 6) +
        (isFront ? stretch * 25 : 0) +
        tap * (look > 0 ? 38 : 44);
      const bottom =
        1 -
        (near ? 0 : 4) -
        sin(PI * swing) * speed * (14 + 7 * run) -
        tap * (look > 0 ? 30 : 7) -
        air * (isFront ? 9 + 7 * cos(PI * flight) : 15 - 8 * cos(PI * flight));
      const h = bottom - y + 14;
      if (near && bottom > -5 && !air) {
        c.fillStyle = "#542a1933";
        c.beginPath();
        c.ellipse(x, 0, 9, 1.65, 0, 0, 2 * PI);
        c.fill();
      }
      c.save();
      c.translate(root, y - 14);
      const dx = x - root - (isFront ? 6 : 0);
      const angle = Math.atan2(-dx, h);
      c.rotate(angle);
      part(
        parts,
        isFront ? fore : hind,
        isFront ? -11 : -18,
        0,
        isFront ? 24 : 36,
        Math.hypot(h, dx),
      );
      c.restore();
    }
    leg(false, false);
    leg(true, false);
    c.save();
    c.translate(hip - 10, hy + 2);
    c.rotate(
      -0.54 -
        0.64 * run -
        0.82 * air -
        0.83 * sit +
        0.22 * sin(t * 2.9) +
        0.14 * sin(cycle) * speed -
        0.36 * stretch,
    );
    part(parts, tail, -9, -65, 38, 72);
    c.restore();
    c.save();
    c.translate(hip, hy);
    c.rotate(Math.atan2(sy - hy, shoulder - hip));
    part(parts, torso, -17, -21, Math.hypot(shoulder - hip, sy - hy) + 34, 42);
    c.restore();
    leg(false, true);
    leg(true, true);
    const curious = sin(t * 1.84) * 0.038;
    c.save();
    c.translate(shoulder + 6 + reach * 5, sy - 10 + stretch * 6 + 2 * reach);
    c.rotate(
      0.31 -
        look * 0.18 +
        curious +
        attention * 0.2 +
        0.24 * reach +
        0.09 * speed * sin(cycle) +
        0.2 * stretch +
        0.12 * sit,
    );
    part(parts, head, -16, -38, 48, 50);
    c.restore();
    c.globalAlpha = 1;
  };
}
