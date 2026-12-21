import { portrait } from "./analyst";
import { gsap } from "gsap";
import { anchors, interpolate, guide, clamp } from "./route";

const mode = matchMedia(
  "(max-width: 1080px), (max-height: 649px), (prefers-reduced-motion: reduce)",
);
const steps = anchors.map((_, i) => i);
const progress = (x: number) => interpolate(x, anchors, steps);
export function motion(
  ids: string[],
  activate: (i: number) => void,
  playing: (b: boolean) => void,
  read: (b: boolean) => void,
) {
  const get = (s: string) => document.querySelector<HTMLElement>(s)!;
  const world = get(".world"),
    wall = get(".wall"),
    floor = get(".floor"),
    near = get(".near"),
    light = get(".light"),
    panelling = get(".panelling"),
    analyst = get(".analyst"),
    node = get(".guide");

  const cue = get(".scroll-cue");
  let artist: ReturnType<typeof portrait> = null,
    farewell: ReturnType<typeof portrait> | undefined;
  const stations = ids.map((id) => get("#" + id));
  const captions = stations.map((s) => s.querySelector<HTMLElement>(".copy")!);
  const track = get(".track");
  stations.forEach((s, i) =>
    s.style.setProperty("--anchor", anchors[i] + "px"),
  );
  let tween: { from: number; start: number; duration: number } | null = null;
  let written = -1,
    halfWidth = 720;
  let warmFrame = 0,
    focusFrame = 0;
  function finishWarmup() {
    cancelAnimationFrame(warmFrame);
    warmFrame = 0;
    for (const station of stations.slice(0, 3))
      station.classList.remove("prepaint");
  }
  function prepareOpening() {
    if (mode.matches || active > 2 || manual || tween || abort.signal.aborted)
      return;
    // Give Chrome a paint of the two offscreen layers before the first pan.
    // Do this once, before interaction, and never change furniture opacity in transit.
    const adjacent = stations.slice(0, 3).filter((_, i) => i !== active);
    track.style.setProperty("--opening", anchors[active] + "px");
    for (const s of adjacent) s.classList.add("prepaint");
    // The first frames can precede image decoding and font layout. Keep
    // these layers warm through the first actual raster, never block input.
    const deadline = performance.now() + 1100;
    function warm() {
      if (performance.now() >= deadline || manual || tween || mode.matches)
        finishWarmup();
      else warmFrame = requestAnimationFrame(warm);
    }
    warmFrame = requestAnimationFrame(warm);
    abort.signal.addEventListener("abort", finishWarmup, { once: true });
  }
  let animate = mode.matches ? null : guide(node);
  let reading = mode.matches,
    lastWidth = innerWidth;
  const max = ids.length - 1;
  const route = () => Math.max(0, ids.indexOf(location.hash.slice(1)));
  let zoom = 1,
    glancingUntil = 0,
    active = -1,
    camera = 0,
    target = 0,
    cameraSpeed = 0,
    wheelVelocity = 0,
    scale = 1,
    unit = 1,
    previous = -1,
    tour = false,
    hold = 0,
    focus = false,
    manual = false;
  const abort = new AbortController();
  const options = { signal: abort.signal, passive: true };
  function select(i: number) {
    if (active !== i) {
      active = i;
      activate(i);
    }
  }
  function stop() {
    cancelAnimationFrame(focusFrame);
    tween = null;
    if (tour) {
      tour = false;
      playing(false);
    }
    hold = 0;
  }
  function resize() {
    if (reading && mode.matches && innerWidth === lastWidth && active >= 0)
      return;
    reading = mode.matches;
    lastWidth = innerWidth;
    const i = active < 0 ? route() : active;
    stop();
    read(mode.matches);
    if (mode.matches) {
      artist?.destroy();
      artist = null;
      farewell?.destroy();
      farewell = undefined;
    } else artist ??= portrait(analyst);
    select(i);
    scale = Math.min(innerWidth / 1440, innerHeight / 860);
    unit = (document.documentElement.scrollHeight - innerHeight) / max;
    if (mode.matches) {
      world.removeAttribute("style");
      track.removeAttribute("style");
      captions.forEach((c) => c.removeAttribute("style"));
      requestAnimationFrame(() => stations[i].scrollIntoView());
      return;
    }
    world.style.transform = "translate(-50%,-50%) scale(" + scale + ")";
    floor.style.top = innerHeight / 2 + scale * 281 + "px";
    camera = target = anchors[i];
    zoom = 1;
    cameraSpeed = 0;
    wheelVelocity = 0;
    halfWidth = innerWidth / (2 * scale);
    previous = -1;
    animate ??= guide(node);
    syncScroll();
    animate.move(camera, target, 0, true);
  }
  function navigate(i: number, explicit = true) {
    if (warmFrame) finishWarmup();
    if (mode.matches) {
      stations[i].scrollIntoView();
      select(i);
      if (explicit)
        stations[i].querySelector("h1")!.focus({ preventScroll: true });
      return;
    }
    target = anchors[i];
    wheelVelocity = 0;
    manual = false;
    focus = explicit;
    const distance = Math.abs(i - progress(camera));
    // Buttons have a bounded travel time, regardless of the guide's current pose.
    const duration = tour
      ? distance > 1
        ? 0.76
        : i === 1
          ? 3.45
          : i === 2
            ? 2.75
            : i === 5
              ? 3.8
              : 3.1
      : Math.min(0.78, 0.37 + 0.154 * distance);
    tween =
      distance > 0
        ? { from: camera, start: performance.now(), duration }
        : null;
  }
  function syncScroll() {
    const offset = Math.round(progress(camera) * unit);
    if (offset === written && Math.abs(scrollY - offset) < 1) return;
    written = offset;
    scrollTo(0, offset);
  }
  function go(i: number) {
    stop();
    if (location.hash !== "#" + ids[i])
      history.pushState(null, "", "#" + ids[i]);
    navigate(i);
  }
  function interrupt() {
    if (mode.matches) return;
    if (warmFrame) finishWarmup();
    if (!manual) {
      target = camera;
      cameraSpeed = 0;
    }
    stop();
    focus = false;
    manual = true;
  }
  function scroll() {
    if (mode.matches) {
      const index = stations.reduce(
        (i, s, j) =>
          s.getBoundingClientRect().top < innerHeight * 0.42 ? j : i,
        0,
      );
      select(index);
      if (location.hash !== "#" + ids[index])
        history.replaceState(null, "", "#" + ids[index]);
      return;
    }
    if (Math.abs(scrollY - written) < 0.51) return;
    written = -1;
    const next = interpolate(scrollY / unit, steps, anchors);
    const diff = next - target;
    if (!diff) return;
    // Discard pending travel on a reversal, even midway through a large flick.
    if (
      manual &&
      diff * (target - camera) < 0 &&
      Math.abs(target - camera) > 2
    ) {
      target = clamp(camera + diff, 0, anchors[max]);
      wheelVelocity = 0;
      written = Math.round(progress(target) * unit);
      scrollTo(0, written);
    } else target = next;
    manual = true;
    stop();
    focus = false;
  }
  function lock() {
    if (mode.matches) return;

    interrupt();
    target = camera;
    wheelVelocity = 0;
    syncScroll();
  }
  function tick(time: number, ms: number) {
    // A preference change can apply CSS before the media query change event.
    if (reading !== mode.matches) resize();
    if (mode.matches) return;
    const dt = Math.min(tween ? 0.0625 : 0.025, ms / 1000);
    const before = camera;
    if (tween) {
      const t = clamp(
        (performance.now() - tween.start) / (1000 * tween.duration),
      );
      // Ease the tour camera to a near stop while the guide clears the gap.
      const u = tour && target <= anchors[2] ? t + 0.3 * t * t * (1 - t) : t;
      const eased = u * u * (3 - 2 * u);
      camera = tween.from + (target - tween.from) * eased;
      if (t === 1) {
        camera = target;
        tween = null;
      }
      syncScroll();
    } else {
      // Exact critically damped response. A large flick accelerates over several
      // frames instead of spending most of its distance on the first frame.
      // Spread a large notch over a few more frames without limiting distance.
      const rate = 38 - 19 * clamp(Math.abs(camera - target) / 900);
      const gap = camera - target;
      if (wheelVelocity * gap >= 0) wheelVelocity = 0;
      const slope = wheelVelocity + rate * gap;
      const decay = Math.exp(-rate * dt);
      const remaining = (gap + slope * dt) * decay;
      if (gap * remaining <= 0 || Math.abs(remaining) < 0.2) {
        camera = target;
        wheelVelocity = 0;
      } else {
        camera = target + remaining;
        wheelVelocity = (wheelVelocity - rate * slope * dt) * decay;
      }
    }
    cameraSpeed = dt > 0 ? (camera - before) / dt : 0;
    const step = progress(camera);
    const swing = step < 3 ? Math.sin(Math.PI * step) ** 2 : 0;
    const pan = swing * (step < 1 ? -30 + 42 * step : step < 2 ? 25 : -10);
    const desiredZoom = 1 + (step < 2 && tour ? swing * 0.024 : 0);
    if (camera !== previous || zoom !== desiredZoom) {
      previous = camera;
      if (camera > 4) cue.hidden = true;
      zoom =
        tour || Math.abs(zoom - desiredZoom) < 0.0001
          ? desiredZoom
          : zoom + (desiredZoom - zoom) * -Math.expm1(-dt * 18);
      world.style.transform =
        "translate(-50%,-50%) scale(" + scale * zoom + ")";

      // Only the lettering eases out at the edge of the viewport.
      // All objects keep their permanent room coordinates.
      captions.forEach((copy, i) => {
        const left = anchors[i] - camera + 96;
        const margin = Math.min(
          left - (720 - halfWidth),
          720 + halfWidth - (left + 520),
        );
        const visible = clamp((margin + 32) / 70);
        copy.style.opacity = String(visible * visible * (3 - 2 * visible));
        // Keep text on its own composited layer as it crosses the frame.
        // Toggling visibility here forces a repaint on the first fast pass.
        copy.style.pointerEvents = visible < 0.5 ? "none" : "";
      });
      const nearest = Math.round(step);
      if (
        (!tour || animate!.onSurface(nearest)) &&
        (Math.abs(active - step) > 0.54 || camera === target)
      )
        select(nearest);
      floor.style.transform =
        "translate3d(" +
        -camera * scale * zoom +
        "px," +
        (pan * zoom + 281 * (zoom - 1)) * scale +
        "px,0)";
      wall.style.transform =
        "translate3d(" +
        -camera * scale * 0.31 +
        "px," +
        pan * scale * 0.54 +
        "px,0)";
      panelling.style.transform =
        "translate3d(" + -camera * 0.84 + "px," + pan + "px,0)";
      light.style.transform = "translate3d(" + -camera * 0.68 + "px,0,0)";
      near.style.transform =
        "translate3d(" + -camera * 1.18 + "px," + pan * 1.26 + "px,0)";
      track.style.transform = "translate3d(" + -camera + "px," + pan + "px,0)";
    }
    if (camera === target && !tween) {
      if (tour && animate!.onSurface(Math.round(step)))
        select(Math.round(step));
      if (focus) {
        const heading = stations[active].querySelector("h1")!;
        focusFrame = requestAnimationFrame(() =>
          heading.focus({ preventScroll: true }),
        );
        focus = false;
      }
      if (Math.abs(step - active) < 0.04 && location.hash !== "#" + ids[active])
        history.replaceState(null, "", "#" + ids[active]);
      if (tour) {
        hold += dt;
        if (hold > 4) {
          hold = 0;
          if (active === max) stop();
          else navigate(active + 1, false);
        }
      }
    }
    animate!.move(camera, target, dt, false, pan, cameraSpeed, halfWidth, tour);
    if (camera > anchors[4] && farewell === undefined)
      farewell = portrait(get(".farewell"), true);
    if (camera > anchors[5] + 500)
      farewell?.draw(time, node.dataset.greeting === "true");
    if (node.dataset.action === "wake") glancingUntil = time + 0.72;
    if (camera < anchors[1] + halfWidth - 620 && Math.abs(cameraSpeed) < 2900)
      artist?.draw(time, time < glancingUntil || time % 14.7 > 13.4);
  }
  history.scrollRestoration = "manual";
  resize();
  prepareOpening();
  window.addEventListener("resize", resize, options);
  mode.addEventListener("change", resize, options);
  window.addEventListener("scroll", scroll, options);
  window.addEventListener("wheel", interrupt, {
    signal: abort.signal,
    passive: true,
  });
  window.addEventListener("touchstart", interrupt, options);
  window.addEventListener(
    "hashchange",
    () => {
      stop();
      navigate(route());
    },
    options,
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.target instanceof HTMLSelectElement) return;
      if (
        [
          "PageDown",
          "PageUp",
          "ArrowDown",
          "ArrowUp",
          "Home",
          "End",
          " ",
        ].includes(e.key)
      )
        interrupt();
      else if (e.key === "Tab") lock();
    },
    options,
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if ((e.target as Element).closest(".frame,.actions")) lock();
      else if (!(e.target as Element).closest(".tour")) interrupt();
    },
    options,
  );
  document.addEventListener(
    "focusin",
    (e) => {
      if ((e.target as Element).closest(".frame,.actions")) lock();
    },
    options,
  );
  gsap.ticker.add(tick);
  return {
    go,
    toggle() {
      if (tour) {
        lock();
        return;
      }
      tour = true;
      playing(true);
      if (camera === anchors[max]) navigate(0, false);
      else
        navigate(
          Math.min(max, Math.floor(progress(camera) + 0.001) + 1),
          false,
        );
    },
    destroy() {
      cancelAnimationFrame(warmFrame);
      cancelAnimationFrame(focusFrame);
      artist?.destroy();
      farewell?.destroy();
      abort.abort();
      gsap.ticker.remove(tick);
    },
  };
}
