import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import test from "node:test";

test("the cat uses each surface, even with small wheel steps and midair reversals", async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 860 },
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.goto(pathToFileURL("dist/index.html").href);
    await page.evaluate(() => {
      const cat = document.querySelector(".guide");
      window.actions = [];
      new MutationObserver(() =>
        window.actions.push(cat.dataset.action),
      ).observe(cat, { attributes: true, attributeFilter: ["data-action"] });
    });
    const events = () => page.evaluate(() => window.actions.splice(0));
    await page.mouse.wheel(0, 50);
    await page.waitForTimeout(850);
    assert.equal(await page.evaluate(() => scrollY), 50);
    assert.ok(
      !(await events()).includes("wake"),
      "A nudge should leave the cat asleep",
    );
    await page.mouse.wheel(0, -50);
    await page.waitForTimeout(550);
    const arrive = async ([id, height]) => {
      await page.waitForFunction(
        ([id, height]) => {
          const cat = document.querySelector(".guide");
          return (
            location.hash === "#" + id &&
            cat.dataset.action === "idle" &&
            Math.abs(cat.getBoundingClientRect().y - height) < 0.1
          );
        },
        [id, height],
        { timeout: 12000 },
      );
    };
    const about = ["about", 663],
      education = ["education", 543];
    const furniture = () =>
      page.evaluate(() => {
        const track = document.querySelector(".track").getBoundingClientRect();
        const zoom = track.width / 1440;
        return [
          ".analyst",
          "#studio .scene",
          ".bench",
          ".console",
          "#education .desktop",
        ].map((selector) => {
          const node = document.querySelector(selector);
          const box = node.getBoundingClientRect();
          return [
            node.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            }),
            Math.round((box.left - track.left) / zoom),
            Math.round((box.top - track.top) / zoom),
            Math.round(box.width / zoom),
          ];
        });
      });
    const positions = await furniture();
    assert.ok(positions.every(([visible, , , width]) => visible && width > 0));
    for (const stop of [about, education]) {
      for (let n = 0; n < 13; n++) {
        await page.mouse.wheel(0, n === 12 ? 70 : 73);
        await page.waitForTimeout(155);
        if (n === 5 || n === 11) assert.deepEqual(await furniture(), positions);
      }
      await arrive(stop);
      const actions = await events();
      assert.deepEqual(
        actions.filter((a) => a === "leap" || a === "land"),
        ["leap", "land"],
      );
      if (stop === about) assert.ok(actions.includes("wake"));
    }
    assert.match(await page.innerText(".credentials"), /BNM University/);
    await page.click("nav button:nth-child(2)");
    // Sample every animation frame. Locator retry intervals can be longer
    // than the flight, leaving no opportunity to reverse in midair.
    await page.waitForFunction(
      () => document.querySelector(".guide").dataset.action === "leap",
      null,
      { polling: "raf", timeout: 3000 },
    );
    await page.click("nav button:nth-child(3)");
    await page.waitForFunction(
      () => window.actions.filter((a) => a === "land").length >= 2,
    );
    await arrive(education);
    assert.deepEqual(
      (await events()).filter((a) => a === "leap" || a === "land"),
      ["leap", "land", "leap", "land"],
    );
    const cameraAt = (x, timeout) =>
      page.waitForFunction(
        (x) =>
          Math.abs(
            new DOMMatrix(document.querySelector(".track").style.transform)
              .m41 + x,
          ) < 1,
        x,
        { timeout },
      );
    // A multi-chapter flick can bypass an offscreen jump. Never queue it
    // ahead of the camera or leave the cat on the wrong surface.
    await page.mouse.wheel(0, -1892);
    await cameraAt(0, 550);
    await arrive(["studio", 782]);
    await page.click("nav button:nth-child(3)");
    await cameraAt(2960, 1000);
    await page.waitForSelector("#education h1:focus", { timeout: 500 });
    await page.click("nav button:nth-child(1)");
    await page.waitForFunction(() => scrollY < 1550);
    await page.mouse.wheel(0, 190);
    await page.waitForTimeout(350);
    assert.ok(
      await page.evaluate(() => scrollY > 1550),
      "Wheel input must interrupt navigation",
    );
    await page.mouse.wheel(0, -3000);
    await cameraAt(0, 550);
    await arrive(["studio", 782]);
    await page.setViewportSize({ width: 1900, height: 880 });
    await page.waitForTimeout(350);
    await page.evaluate(() => {
      const guide = document.querySelector(".guide");
      window.beats = [];
      new MutationObserver(() => {
        const state = guide.dataset.action;
        if (state !== "leap" && state !== "land") return;
        const scale = innerHeight / 860;
        const x = guide.getBoundingClientRect().x;
        const pan =
          -new DOMMatrix(document.querySelector(".floor").style.transform).m41 /
          scale;
        window.beats.push({
          state,
          x,
          pan,
          chapter: document.querySelector("nav [aria-current]").textContent,
        });
      }).observe(guide, { attributes: true, attributeFilter: ["data-action"] });
    });
    await page.click("header .tour");
    await page.waitForFunction(() => window.beats.length >= 4, null, {
      timeout: 20000,
    });
    const [first, bench, second, desk] = await page.evaluate(
      () => window.beats,
    );
    assert.ok(
      first.pan < 1480,
      "The camera must leave room for the first landing",
    );
    assert.ok(
      bench.x - first.x > 80 && desk.x - second.x > 125,
      "The cat should visibly cross both gaps",
    );
    assert.deepEqual(
      [first.chapter, bench.chapter, second.chapter, desk.chapter],
      ["Studio", "Studio", "About", "About"],
    );
    await page.click("nav button:nth-child(4)");
    await cameraAt(4440, 1100);
    await page.click(".tools .choices button:nth-child(2)");
    assert.match(await page.innerText(".tools"), /Pandas/);
    await page.click("nav button:nth-child(6)");
    await cameraAt(7400, 1100);
    for (const [index, name] of [
      "Retail Sales",
      "Customer Churn",
      "Financial Performance",
    ].entries()) {
      await page.click(
        ".showcase .choices button:nth-child(" + (index + 1) + ")",
      );
      await page.click(".case-toggle");
      assert.ok((await page.innerText(".showcase h3")).includes(name));
      assert.ok(await page.isVisible(".insights"));
    }
    await page.click("nav button:nth-child(7)");
    await cameraAt(8880, 1200);
    await page.waitForSelector('.guide[data-greeting="true"]', {
      state: "attached",
      timeout: 5500,
    });
    await page.click("nav button:nth-child(6)");
    await cameraAt(7400, 1000);
    assert.equal(await page.getAttribute(".guide", "data-greeting"), null);
    await page.click("nav button:nth-child(7)");
    await page.waitForSelector('.guide[data-greeting="true"]', {
      state: "attached",
      timeout: 5500,
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(
      () => document.querySelector(".track").style.transform === "",
    );
    await page.selectOption("header select", "2");
    await page.waitForFunction(() => {
      const rect = document
        .querySelector("#education h1")
        .getBoundingClientRect();
      return (
        rect.left >= 0 &&
        rect.right <= innerWidth &&
        rect.y > 0 &&
        rect.y < innerHeight
      );
    });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
