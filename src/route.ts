import { calico } from "./calico";
export const anchors = [0, 1480, 2960, 4440, 5920, 7400, 8880];
const stops = anchors.map(
  (x, i) => x + [1160, 1010, 760, 1040, 731, 1150, 864][i],
);
const heights = [782, 663, 543, 782, 543, 782, 663, 543, 782];
const surfaces = [0, 1, 2, 4, 5, 7, 8];
// Endpoints include room for all four feet. Crossing the gap commits the jump.
const gaps = [
  [2190, 2420],
  [3380, 3715],
  [4270, 4710],
  [4930, 5180],
  [5750, 6200],
  [7810, 8110],
  [8300, 8475],
  [8740, 9190],
];
export const clamp = (n: number, lo = 0, hi = 1) =>
  Math.min(hi, Math.max(lo, n));
export function interpolate(x: number, from: number[], to: number[]) {
  let i = 0;
  while (i < from.length - 2 && x >= from[i + 1]) i++;
  return (
    to[i] + (to[i + 1] - to[i]) * clamp((x - from[i]) / (from[i + 1] - from[i]))
  );
}
const path = (camera: number) => interpolate(camera, anchors, stops);
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
export function guide(node: HTMLElement) {
  const draw = calico(node.querySelector("canvas")!);
  const shadow = node.querySelector<HTMLElement>(".shadow")!;
  const ball = document.querySelector<HTMLElement>(".scene>.paper-ball")!;
  const tab = document.querySelector<HTMLElement>(".file-tab")!;
  const thread = document.querySelector<HTMLElement>(".thread")!;
  const keys = document.querySelector<HTMLElement>(".keyboard-prop")!;
  let x = 0,
    level = 0,
    dir = 1,
    phase = 0,
    clock = 0,
    rest = 0,
    sleep = 1,
    sit = 0,
    pace = 0,
    look = 0,
    reach = 0;
  let roll = 0,
    stride = 112,
    velocity = 0;
  let state = "idle",
    age = 0,
    landing = 0,
    launch = 0,
    launchY = 0,
    landingY = 0,
    duration = 0;
  let landed = 0,
    attention = 0,
    urgency = 0,
    tempo = 1,
    run = 0;
  const facingGap = () => gaps[dir === 1 ? level : level - 1];
  function committed(goal: number) {
    const gap = facingGap();
    return gap && (path(goal) - (gap[0] + gap[1]) / 2) * dir > 14;
  }
  // Only rejoin after all paws and the tail are outside the field of view.
  // Choose a real landing surface beyond the same edge, never the middle of a gap.
  function rejoin(camera: number, halfWidth: number) {
    const screen = x - camera - 720;
    const side = Math.sign(screen);
    if (Math.abs(screen) < halfWidth + 380) return;
    const edge = camera + 720 + side * (halfWidth + 144);
    if (edge < stops[0] || edge > stops[6]) return;
    let next = edge;
    for (const [a, b] of gaps)
      if (next > a && next < b) next = side < 0 ? a : b;
    if ((x - next) * side < 80) return;
    x = next;
    level = gaps.filter(([, b]) => x >= b).length;
    dir = -side;
    velocity = 660;
    urgency = 1;
    sleep = sit = landed = reach = rest = 0;
    enter("walk");
  }
  function enter(next: string) {
    state = next;
    age = 0;
  }
  function move(
    camera: number,
    target: number,
    dt: number,
    reset = false,
    pan = 0,
    cameraSpeed = 0,
    halfWidth = 720,
    tour = false,
  ) {
    if (reset) {
      urgency = run = landed = attention = roll = velocity = phase = 0;
      level = gaps.filter(([a, b]) => path(camera) > (a + b) / 2).length;
      x = clamp(
        path(camera),
        level ? gaps[level - 1][1] : stops[0],
        gaps[level]?.[0] ?? stops[6],
      );
      dir = 1;
      sleep = camera === 0 ? 1 : 0;
      rest = 0;
      sit = level === 8 ? 1 : 0;
      pace = 0;
      reach = look = 0;
      enter("idle");
    }
    clock += dt;
    // Never replace a committed jump with a re-entry, even if the camera
    // crosses the edge of the viewport during the flight.
    // A quick adjacent pan can outrun the pivot. Keep the cat on its actual
    // surface until it crosses the gap. Only skip travel for longer jumps.
    const destination = path(target);
    const adjacent =
      Math.abs(destination - x) < 1650 &&
      gaps.some(
        ([a, b]) =>
          (x >= b && destination <= a) || (x <= a && destination >= b),
      );
    if (
      !reset &&
      !adjacent &&
      state !== "prepare" &&
      state !== "leap" &&
      state !== "land"
    )
      rejoin(camera, halfWidth);
    const lag = Math.abs(path(camera) - x);
    const demand = clamp(
      Math.max(Math.abs(cameraSpeed) / (tour ? 1080 : 1500), (lag - 115) / 650),
    );
    urgency +=
      (demand - urgency) * -Math.expm1(-dt * (demand > urgency ? 21 : 4));
    const brisk = clamp(Math.max(urgency, (lag - 280) / 570));
    // Lead a deliberate pan, but do not queue up entire chapters of walking.
    // The new sleeping spot is closer to the bench. Wait until the tour
    // camera has eased out before launching across the first gap.
    const anticipation = tour
      ? level === 0
        ? 48
        : 145
      : clamp(Math.abs(cameraSpeed) * 0.17, 48, 330);
    const intent = camera + clamp(target - camera, -anticipation, anticipation);
    const desired = path(intent);
    age +=
      dt *
      (state === "leap"
        ? tempo
        : 1 + brisk * (state === "wake" || state === "pivot" ? 0.95 : 1.65));
    const low = level ? gaps[level - 1][1] : stops[0],
      high = gaps[level]?.[0] ?? stops[6];
    const goal = clamp(desired, low, high);
    const delta = goal - x;
    const edge = dir === 1 ? high : low;
    const across = facingGap();
    const jump = committed(intent);
    const backEdge = gaps[dir === 1 ? level - 1 : level];
    const reverse =
      backEdge && (path(target) - (backEdge[0] + backEdge[1]) / 2) * dir < -14;
    const correcting =
      anchors.some((anchor) => Math.abs(target - anchor) < 1) &&
      Math.abs(delta) > 12 &&
      delta * dir < 0;
    const restingNudge = level === 0 && sleep > 0.2 && target < 90;
    const wantsMove =
      !restingNudge &&
      (delta * dir > 1 || delta * dir < -60 || jump || reverse || correcting);
    const before = x;
    let stretch = 0,
      turn = 0,
      flight = 0,
      crouch = 0,
      y = heights[level],
      lift = 0;
    const goingBack = delta * dir < -60;
    const waiting = state === "idle" || state === "walk";
    if (state === "walk" && delta * dir <= 0) enter("idle");
    if (waiting && wantsMove) {
      if (sleep > 0.2) {
        const remaining = sleep;
        enter("wake");
        age = (1 - remaining) * 0.64;
      } else if (goingBack || reverse || correcting) enter("pivot");
      else if (jump && Math.abs(x - edge) < 1) {
        tempo = 1 + brisk * 0.68;
        launch = x;
        launchY = y;
        landing = across[dir === 1 ? 1 : 0];
        landingY = heights[level + dir];
        duration = 0.39 + Math.min(340, Math.abs(landing - launch)) / 2000;
        enter("prepare");
      } else if (delta * dir > 0) enter("walk");
    }
    if (state === "wake") {
      sleep = 1 - clamp(age / 0.64);
      stretch =
        (1 - brisk) *
        Math.sin(Math.PI * clamp((age - 0.64) / 0.12)) ** 2 *
        0.22;
      if (age >= 0.76) enter("idle");
    } else if (state === "pivot") {
      turn = 1 - Math.abs(2 * clamp(age / 0.4) - 1);
      if (age >= 0.4) {
        dir *= -1;
        enter("idle");
      }
    } else if (state === "prepare") {
      crouch = smooth(age / 0.15);
      if (age >= 0.17) enter("leap");
    } else if (state === "leap") {
      flight = clamp(age / duration);
      crouch = 1 - smooth(flight / 0.16);
      x = launch + (landing - launch) * flight;
      lift =
        (63 + Math.abs(landingY - launchY) * 0.37) * 4 * flight * (1 - flight);
      y = launchY + (landingY - launchY) * flight - lift;
      if (flight === 1) {
        level += dir;
        landed = 1;
        enter("land");
      }
    } else if (state === "land") {
      landed = 1 - smooth(age / 0.145);
      crouch = 0.72 * Math.sin(Math.PI * smooth(age / 0.235));
      if (age >= 0.235) enter("idle");
    } else if (state === "walk") {
      const acceleration = 2300 + brisk * 5800;
      const cruise = 305 + brisk * 740;
      velocity = Math.min(
        velocity + dt * acceleration,
        cruise,
        Math.sqrt(2 * acceleration * Math.abs(delta)),
      );
      const distance = Math.min(Math.abs(delta), dt * velocity);
      stride = 112 + run * 80;
      x += dir * distance;
      phase += distance / stride;
      if (Math.abs(x - goal) < 1) {
        x = goal;
        enter("idle");
      }
    }
    if (state !== "walk") velocity = 0;
    run += (clamp((velocity - 250) / 520) - run) * -Math.expm1(-dt * 15);
    if (state === "idle" && !wantsMove && Math.abs(cameraSpeed) < 35)
      rest += dt;
    else rest = 0;
    const station = surfaces.indexOf(level);
    const settled = station >= 0 && Math.abs(x - stops[station]) < 12;
    const typing = level === 4 && settled,
      playing = level === 5 && settled,
      presenting = level === 7 && settled;
    const greeting = level === 8 && Math.abs(x - stops[6]) < 15 && dir === 1;
    if (greeting && rest > 0.18) {
      if (!node.dataset.greeting) node.dataset.greeting = "true";
    } else if (node.dataset.greeting) delete node.dataset.greeting;
    if (state !== "wake") {
      if (rest > 2 && level === 0 && settled)
        sleep = Math.max(sleep, smooth((rest - 2) / 0.8));
      else if (wantsMove) sleep = 0;
    }
    const atFile = level === 1 && settled,
      atDesk = level === 2 && settled;
    const tap = clamp((rest - 0.42) / 0.66);
    const paw =
      (atFile || (atDesk && roll < 1) || typing || playing) && dir === 1
        ? Math.sin(Math.PI * tap) * (typing ? 0.54 : 1)
        : 0;
    reach += (paw - reach) * (1 - Math.exp(-dt * 28));
    if (
      (typing ||
        playing ||
        presenting ||
        atDesk ||
        atFile ||
        (level === 0 && settled)) &&
      dir < 0 &&
      rest > 0.55 &&
      Math.abs(delta) < 12
    )
      enter("pivot");
    // Leave the paper where the paw sent it until the desk is out of shot.
    if (camera <= anchors[1] || camera >= anchors[3]) roll = 0;
    else if (atDesk && dir === 1)
      roll = Math.max(roll, 1 - (1 - clamp((rest - 0.69) / 0.94)) ** 3);
    ball.style.transform =
      "translate(" +
      roll * 59 +
      "px," +
      -Math.sin(roll * Math.PI * 3) * 3 +
      "px) rotate(" +
      roll * 245 +
      "deg)";
    const contact = atFile ? smooth((reach - 0.83) / 0.17) : 0;
    tab.style.transform =
      "translateX(" + contact * 4 + "px) rotate(" + contact * 8 + "deg)";
    const swing = playing ? Math.max(0, rest - 0.71) : 0;
    thread.style.transform =
      "rotate(" +
      (swing ? 8 * Math.sin(swing * 9) * Math.exp(-2 * swing) : 0) +
      "deg)";
    keys.style.translate = typing && reach > 0.39 ? "0 2px" : "";
    const gaze = playing
      ? 1.25
      : typing
        ? -0.95
        : presenting
          ? 1.4
          : greeting
            ? 1.6
            : state === "prepare"
              ? 1
              : atFile
                ? 0.45 - reach * 0.77
                : atDesk
                  ? -1.15 + roll * 0.68
                  : rest > 0.4
                    ? 0.24 + 0.45 * Math.sin(clock * 1.4)
                    : 0;
    look += (gaze - look) * (1 - Math.exp(-dt * 9));
    sit +=
      (((rest > (greeting ? 0.23 : 0.55) && (level === 8 || presenting)) ||
      (rest > 3.4 && (atFile || atDesk))
        ? 1
        : 0) -
        sit) *
      (1 - Math.exp(-dt * 10));
    pace +=
      ((state === "walk" && x !== before ? 1 : 0) - pace) *
      (1 - Math.exp(-dt * 26));
    attention +=
      ((!wantsMove ? clamp((-delta * dir) / 48) : 0) - attention) *
      (1 - Math.exp(-dt * 10));
    draw({
      landed,
      run,
      attention,
      time: clock,
      stride,
      phase,
      speed: pace,
      dir: state === "pivot" && age > 0.2 ? -dir : dir,
      turn,
      sleep,
      stretch,
      crouch,
      flight,
      reach,
      look,
      sit,
    });
    node.style.transform =
      "translate3d(" + (x - camera) + "px," + (y + pan) + "px,0)";
    const support = flight > 0 ? (flight < 0.5 ? launchY : landingY) : y;
    shadow.style.transform =
      "translateY(" + (support - y) + "px) scale(" + (1 - lift / 300) + ")";
    shadow.style.opacity = String(clamp(1 - lift / 78));
    if (node.dataset.action !== state) node.dataset.action = state;
  }
  return {
    move,
    onSurface: (i: number) =>
      level === surfaces[i] &&
      state !== "leap" &&
      state !== "prepare" &&
      state !== "land",
  };
}
