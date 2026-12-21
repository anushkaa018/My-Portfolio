import { createRoot } from "react-dom/client";
import { useState, useLayoutEffect, useRef, type ReactNode } from "react";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/dm-sans";
import {
  stations,
  email,
  Resume,
  Education,
  Skills,
  Experience,
  Projects,
} from "./portfolio";
import { motion } from "./motion";
import "./studio.css";

import { calico, catReady } from "./calico";
import { art } from "./art";
import "./portfolio.css";
function Image({
  name,
  x,
  y,
  w,
  kind = "",
}: {
  name: string;
  x: number;
  y: number;
  w: number;
  kind?: string;
}) {
  return (
    <img
      draggable="false"
      loading={["case-file"].includes(name) ? "lazy" : "eager"}
      alt=""
      className={"prop " + kind}
      src={art(name)}
      style={{ left: x, top: y, width: w }}
    />
  );
}
function Plant({
  x,
  y,
  w,
  type = "pothos",
  pot = "cream",
}: {
  x: number;
  y: number;
  w: number;
  type?: string;
  pot?: string;
}) {
  const height = w * (type === "pothos" ? 0.82 : type === "palm" ? 0.9 : 0.97);
  const potWidth = w * (type === "palm" ? 0.37 : 0.43);
  const potHeight = potWidth * (pot === "rose" ? 1.25 : 0.87);
  return (
    <div className={"plant " + type} style={{ left: x, top: y }}>
      <img
        alt=""
        src={art("plants/" + type + "-foliage")}
        style={{
          width: w,
          left: -w / 2,
          bottom:
            potHeight * 0.8 - height * (type === "pothos" ? 0.255 : 0.045),
          animationDelay: (-x % 7) + "s",
          animationDuration: 5 + (x % 4) + "s",
        }}
      />
      <img
        alt=""
        src={art("plants/" + pot + "-pot")}
        style={{ width: potWidth, left: -potWidth / 2, bottom: 0 }}
      />
    </div>
  );
}
function Frame({ style, children }: { style: string; children: ReactNode }) {
  return <div className={"frame " + style}>{children}</div>;
}
function Intro() {
  return (
    <>
      <Image name="prints" x={760} y={122} w={215} kind="gallery" />
      <Image name="vine" x={1170} y={132} w={176} kind="vine" />
      <div
        className="analyst"
        role="img"
        aria-label="Anushka reviewing a dashboard at her desk"
      >
        <img alt="" src={art("studio-desk")} fetchPriority="high" />
        <canvas aria-hidden="true" />
      </div>
      <Image name="basket" x={1450} y={653} w={186} kind="basket" />
    </>
  );
}
const ids = stations.map(([label]) => label.toLowerCase());
const steps = [
  "Explore my work",
  "Education",
  "Technical skills",
  "Experience",
  "Projects",
  "Contact Anushka",
];
// At reading widths the cat perches on the exhibit instead of crossing the text.
function Perch({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const draw = calico(canvas);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      start = 0,
      visible = false,
      mounted = true;
    function paint(now: number) {
      const time = (now - start) / 1000;
      const reach =
        index === 0 || index === 6 || index === 5 || reduce.matches
          ? 0
          : Math.sin(
              Math.PI * Math.min(1, Math.max(0, ((time % 7) - 1) / 0.8)),
            );
      draw({
        time,
        stride: 112,
        phase: 0,
        speed: 0,
        dir: 1,
        turn: 0,
        sleep: index === 0 ? 1 : 0,
        stretch: 0,
        crouch: 0,
        flight: 0,
        reach,
        look: index === 1 ? 0.8 : -0.6,
        sit: index === 5 || index === 6 ? 1 : 0,
      });
      if (visible && !reduce.matches) frame = requestAnimationFrame(paint);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      start = performance.now();
      if (visible) paint(start);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(canvas);
    void catReady.then(() => {
      if (mounted) refresh();
    });
    reduce.addEventListener("change", refresh);
    return () => {
      mounted = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change", refresh);
    };
  }, [index]);
  return (
    <div className="perch" aria-hidden="true">
      <canvas ref={ref} />
      {index === 1 && <i>♥</i>}
      {index === 2 && <div className="paper-ball" />}
    </div>
  );
}
function Studio() {
  const [active, setActive] = useState(0);
  const [tour, setTour] = useState(false);
  const [reading, read] = useState(false);
  const control = useRef<ReturnType<typeof motion> | null>(null);
  const go = (i: number) => control.current?.go(i);
  useLayoutEffect(() => {
    const player = motion(ids, setActive, setTour, read);
    control.current = player;
    return player.destroy;
  }, []);
  return (
    <main>
      <header>
        <button className="brand" onClick={() => go(0)}>
          <span className="paw">
            <i />
            <i />
            <i />
            <i />
          </span>
          Anushka
        </button>
        <nav>
          {stations.map(([label], i) => (
            <button
              key={label}
              aria-current={active === i ? "step" : undefined}
              onClick={() => go(i)}
            >
              {label}
            </button>
          ))}
        </nav>
        <button
          className="tour"
          aria-pressed={tour}
          onClick={() => control.current?.toggle()}
        >
          <span aria-hidden="true">{tour ? "Ⅱ" : "▶"}</span>
          {tour ? "Pause" : "Tour"}
        </button>
        <select
          aria-label="Chapter"
          value={active}
          onChange={(e) => go(Number(e.target.value))}
        >
          {stations.map(([name], i) => (
            <option key={name} value={i}>
              {i + 1}/7 · {name}
            </option>
          ))}
        </select>
      </header>
      <div className="viewport">
        <div className="wall" />
        <div className="floor" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="world">
          <div className="panelling" aria-hidden="true" />
          <div className="track">
            {stations.map(([label, tag, title, accent, body], i) => (
              <section
                className="station"
                key={label}
                id={ids[i]}
                inert={!reading && active !== i}
              >
                <div className="copy">
                  <div className="kicker">{tag}</div>
                  <h1 tabIndex={-1}>
                    {title}
                    <br />
                    <em>{accent}</em>
                  </h1>
                  <p>{body}</p>
                  {i === 1 && (
                    <p>
                      Outside spreadsheets and dashboards, I’m always exploring
                      new ways to make data easier to understand.
                    </p>
                  )}
                  {i === 6 ? (
                    <>
                      {" "}
                      <a className="email" href={"mailto:" + email}>
                        {email} ↗
                      </a>
                      <div className="actions">
                        <button disabled title="Profile link pending">
                          LinkedIn · Coming soon
                        </button>
                        <Resume />
                      </div>
                    </>
                  ) : (
                    <div className="actions">
                      <button
                        className={i === 0 ? "primary" : "next"}
                        onClick={() => go(i === 0 ? 5 : i + 1)}
                      >
                        {steps[i]} →
                      </button>
                      {!i && <Resume />}
                    </div>
                  )}
                </div>
                {i > 0 && i < 6 && <Perch index={i} />}
                <div className="stage">
                  <div className="scene">
                    {i === 0 && (
                      <>
                        <Intro />
                        <Perch index={0} />
                      </>
                    )}
                    {i === 1 && (
                      <>
                        <Image
                          name="memories"
                          x={718}
                          y={140}
                          w={530}
                          kind="memories"
                        />
                        <Image
                          name="stool"
                          x={887}
                          y={636}
                          w={222}
                          kind="bench"
                        />
                        <Image
                          name="oak-cabinet"
                          x={1102}
                          y={651}
                          w={860}
                          kind="console"
                        />
                        <Image name="journals" x={1176} y={545} w={201} />

                        <span className="file-tab" aria-hidden="true">
                          ♥
                        </span>
                      </>
                    )}
                    {i === 2 && (
                      <>
                        <Image
                          name="oak-cabinet"
                          x={655}
                          y={526}
                          w={737}
                          kind="desktop"
                        />
                        <div className="paper-ball" aria-hidden="true" />
                        <Image name="books" x={1210} y={461} w={145} />
                        <Frame style="qualifications">
                          <Education />
                        </Frame>
                      </>
                    )}
                    {i === 3 && (
                      <>
                        <Image
                          name="oak-desk"
                          x={636}
                          y={527}
                          w={757}
                          kind="desktop"
                        />
                        <Image name="coffee-cup" x={660} y={484} w={66} />
                        <div className="keyboard-prop" aria-hidden="true" />
                        <Frame style="monitor tools">
                          <Skills />
                        </Frame>
                      </>
                    )}
                    {i === 4 && (
                      <>
                        <Frame style="career">
                          <Experience />
                        </Frame>
                        <Plant
                          x={1294}
                          y={770}
                          w={216}
                          type="monstera"
                          pot="rose"
                        />
                        <Image name="basket" x={975} y={660} w={202} />
                      </>
                    )}
                    {i === 5 && (
                      <>
                        <Image
                          name="oak-bench"
                          x={633}
                          y={646}
                          w={353}
                          kind="low"
                        />
                        <Image
                          name="oak-desk"
                          x={986}
                          y={527}
                          w={440}
                          kind="high"
                        />
                        <Frame style="showcase">
                          <Projects />
                        </Frame>
                      </>
                    )}
                    {i === 6 && (
                      <>
                        <div
                          className="farewell"
                          role="img"
                          aria-label="Anushka kneels to greet her calico cat"
                        >
                          <img src={art("farewell")} alt="" decoding="async" />
                          <canvas aria-hidden="true" />
                        </div>
                        <Perch index={6} />
                      </>
                    )}
                    {(i === 0 || i === 2 || i === 4) && (
                      <div className="divider">
                        <Plant
                          x={i === 0 ? 1410 : 1452}
                          y={760}
                          w={175}
                          type={i % 2 ? "monstera" : "palm"}
                          pot={i % 2 ? "sage" : "rose"}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </section>
            ))}
          </div>
          <div className="light" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="near">
            <Plant x={-17} y={1010} w={239} type="monstera" pot="rose" />
            <Plant x={1760} y={1045} w={289} type="palm" />
            <Plant x={3420} y={1055} w={284} type="monstera" />
            <Plant x={11640} y={1040} w={318} type="palm" />
          </div>
          <div className="guide" aria-hidden="true">
            <div className="shadow" />
            <canvas className="cat" />
          </div>
        </div>
      </div>
      <div className="scroll-cue" aria-hidden="true">
        <i /> Scroll to explore
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Studio />);
