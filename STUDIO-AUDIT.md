# The Insight Studio — critical review of 222.mp4

**Verdict — rebuild the first transition before polishing the rest of the room.** The current composition reads as a series of illustrated slides. The cat stays near the middle of the picture while scenery moves behind it. The analyst’s strongest evidence, a real data-quality problem worth ₹42,000 in the sample, is buried several interactions deep. Make that discrepancy the reason to follow the cat.

Reviewed the 24.53-second, 1900 × 880, 30 fps recording and the current local implementation. The clip shows Home, Data Collection and the journey between them. Timestamps below refer to sampled frames. The recording contains no input trace or browser performance counters. A visible change in speed cannot establish dropped frames or the user’s exact scroll intent. Later features and mobile concerns are identified from source.

**Priority guide** — P0 blocks the core experience or client handoff. P1 affects comprehension, motion or usability. P2 is finishing work after the structure is sound.

## What breaks on screen

| Time | Priority | Evidence and impact | Change to make | Acceptance check |
|---|---|---|---|---|
| 00:00–00:05 | P0 | The studio has a name. The analyst has none. “Turning data into decisions” and a tool list could belong to almost anyone. The small monitor already gives away the answer without explaining the business question. | Put the client’s approved name and role first. Lead with the sample question “Why is reported revenue ₹42,000 too high?” Put “Investigate the discrepancy” first and keep a direct work link. | After five seconds, a first-time reviewer can name the person, role, and problem to investigate. |
| 00:00–00:05 | P1 | The hero shows ₹9,38,000 and +92% together. The percentage compares January with June, while the money is a six-month total. The line repeats the bars. At this size the tiny date text does little to disambiguate them. | Use the hero monitor for one readable clue, such as the raw total and a duplicate warning. Move the resolved total and clearly labelled endpoint comparison to the dashboard. Mark sample data at first exposure. | A viewer can explain the metric, period, and whether this is client work without zooming in. |
| 00:00–00:04 and 00:15–00:17 | P1 | The analyst’s fingers hover over a bare desk. The monitor faces the audience while she sits beside it. The face changes expression, but the pose lacks a physical task. | Add a keyboard aligned to her fingertips, a mouse and subtle contact shadows. Give the screen a small inward angle. Match its HTML overlay to the bezel. Keep the approved face and outfit. | At full size and half size, hands meet keys, wrists rest naturally and the chair supports the body. |
| 00:05.0–00:06.5 | P0 | The cat sits, walks right, faces left and sits again very close to its original spot. A small reversal reads as an abrupt mirror flip. | Separate the cat’s facing direction from instantaneous scroll direction. Add a head turn, weight shift and pivot before changing sides. Let the camera absorb tiny corrections. | Scrub back and forth around Home in small increments. The cat keeps its footing and never flips on a single frame. |
| 00:07.5–00:09.5 and 00:22–00:24 | P0 | The cat remains close to the same screen position while the floor and drawers pass beneath it. At 00:09.5 it is sitting in front of the cabinet mid-journey. It feels attached to the viewport. | Move the cat along a path measured on the floor. Use its planted paw as the animation anchor and let the camera follow with a bounded delay. Reserve sitting for designated resting points. | The cat leads out of the desk area, reaches a visible destination, and pauses on all fours during brief scroll stops. |
| 00:09.5–00:10.5 | P0 | The scene covers most of the remaining gap to Collection in roughly one second after a much slower approach. The visual acceleration makes it difficult to follow either the cat or incoming text. | Replace the current directional snap with velocity-aware settling. Give wheel, touch, navigation and playback a single camera controller. Cap acceleration and cancel a running transition immediately on fresh input. | A short wheel nudge stays near the current workstation. A deliberate long movement reaches the next one without a second burst of motion. |
| 00:10.0, 00:13.3, 00:18.47–00:18.8 | P0 | The blurred foreground monstera covers most of the guide. At 00:18.8 the cat is almost completely hidden. The reverse crossing repeats the problem. | Lower and offset this foreground plant, reduce its width, or put it behind the cat path. Keep the pot fixed and animate the leaves. Define a protected corridor for the head, paws and controls. | Pause anywhere in either direction. The cat’s head stays visible, and foliage never crosses a button or data value. |
| 00:10.5–00:11.1 and 00:19.1–00:20.0 | P1 | The same desk, chair, left headline and right exhibit appear again. A huge tilted sheet almost touches the end of “Where did sales”. The cabinet behind it contributes little. | Make the cabinet the interaction. A drawer reveals the file, then the camera moves closer to a level, legible sheet. Move the question above the file during inspection. Remove the extra chair here. | The two stations have distinct silhouettes. The headline has at least 32 CSS pixels of clearance at the recorded desktop size. |
| 00:11–00:15.6 | P1 | The active label changes between Home and Skills during the return trip. “Skills” is too broad to tell the user that the visible stop is Collection. Seven tiny dots and five header links provide different maps. | Give the route a visible current stop, e.g. “Collect · 2 of 7”. Make each stop directly addressable and update the selected state when the camera settles. | A reviewer can jump to Clean, copy the URL, reload and return to the correct location. |
| 00:17.8–00:18.5 | P0 | Both text blocks are cut off at opposite edges. The dominant view is a long stretch of blank wall, two plants and a disappearing cat. The transition communicates no analytical progress. | Replace viewport-sized spacing with physical anchors. Carry the same source file from the first desk to the cabinet. Keep one short question visible until the next exhibit is readable. | At quarter, half and three-quarter travel, each still contains a complete readable clue or a clearly identifiable action. |
| 00:20–00:24.5 | P1 | “Next records” and “Next · Clean” compete. The cursor approaches the data button while the paper moves left. There is no record range. The clip ends before a page change can be confirmed. | Stop camera assistance when someone interacts with the sheet. Use Previous and Next with “Rows 1–4 of 19”. Visually separate the dataset pager from “Inspect duplicate”. | Someone can inspect all records, go back one page, and enter cleaning without the control moving under their pointer. |
| 00:23–00:24.5 | P1 | A comma-separated header sits above space-separated values with currency commas. The flat text makes columns hard to scan. The small problem rows are separated across pages. | Render a real table with aligned amounts, units, row IDs and a visible flag linking the two matching entries. If offering raw CSV, quote fields containing commas. | A visitor can locate the repeated January North amount and explain why it needs review in under 15 seconds. |

## The replacement sequence to prototype

Use one physical desk-to-cabinet movement as the quality test for the entire site. The following timings are targets for automatic playback. Manual scrolling should respect the visitor’s pace.

1. **Rest at the desk.** The analyst looks toward the monitor. A sample sales export shows ₹9,80,000. The cat looks toward a file tab and stands before taking its first step.
2. **Travel for roughly 1.2–1.8 seconds.** The cat moves ahead across the floor. The desk stays visible until the drawer enters. The wall drifts gently, nearby objects cross faster, and the file’s burgundy tab matches the highlighted row.
3. **Arrive and inspect.** The cat settles beside the cabinet. The camera eases toward a level sheet, then locks while it has focus. The visitor compares records 1 and 19. The analysis becomes the main subject.
4. **Resolve the discrepancy.** Confirm the one-row-per-month-per-region rule. Flag the repeated ₹42,000, show the change from 19 to 18 rows and reconcile ₹9,80,000 − ₹42,000 = ₹9,38,000. Give the visitor an undo control.
5. **Carry the result forward.** Pin the grouping question to the board, run the query, then reveal the same totals on the dashboard. Finish with the action the business should take and what still needs validation.

## Engineering findings from the current source

These are code observations and proposed tests. The recording does not demonstrate the later stations, mobile layout, keyboard operation or load performance.

### P0 · Camera control and the cat share the wrong state

- [motion.ts](src/motion.ts) sets each station one viewport apart and translates all its contents together. The wall, floor, station and foreground move at 0.26, 0.88, 1 and 1.14 times camera travel. At the hero's apparent depth, the floor and desk feet therefore drift relative to one another. Across a 1,900 px pan the difference is **228 px**. The seven-viewport floor texture also stretches its grain.
- In `settle()`, 320 ms of inactivity can trigger a 0.9-second animation to the next integer. With forward travel, stopping at 0.08 can move the camera another 0.92 of a station. At 0.06 it goes back. This sharp threshold deserves the first fix. The code alone cannot prove it caused any particular recorded reversal.
- In `placeCat()`, direction comes from a per-frame delta. The walk cycles through four images every 33 travel units and drops into idle after 110 ms. At the recorded size the scale is roughly 1.035, giving about 56 **frame changes** per full station. Fast travel can skip parts of a step. The stride calculation omits the changing cat offset and sinusoidal drift. The jump also depends on rounded station index and scroll progress, so a pause can hold the cat airborne.

**Implementation order**

1. Represent the floor, furniture contact points and cat paws in the same coordinate system. Anchor the camera to the selected object’s bounds and a readable zoom level. Use parallax only for depth differences. Tile the floor at its natural aspect. Verify desk feet against a fixed floorboard while scrubbing.
2. Choose a single owner for camera position. Let native scroll or Lenis supply a target. Use one damped update for the rendered camera. Buttons and tour playback must update that same target. Remove the 7% rule. Start with a narrow capture zone near each stop and allow intermediate positions. Test wheel, trackpad, touch inertia, scrollbar dragging and interruption separately.
3. Give the cat explicit states for resting, standing up, walking, turning, preparing, jumping, landing and sitting. Use real elapsed time for turns and ballistic jumps. Once launched, finish landing before reversing. For a long navigation jump, move the camera directly and rejoin the cat at the destination instead of racing through every pose.
4. Register all frames to a consistent pelvis and paw baseline. Commission or draw eight to twelve distinct walk phases including contact, passing and toe-off. Prioritize a two-sided pivot and sit-to-stand sequence over more idle poses. Use a soft shadow that shrinks and fades with height. Test against a marked floor grid in slow motion.
5. Remove permanent per-frame style writes when the camera is still. In `tick()` skip transforms for distant stations and update facial states only when the expression changes. Keep a single master clock. Profile before choosing a new renderer.

### P0 · The portfolio cannot yet convert interest into contact

[main.tsx](src/main.tsx) defines empty name and email fields. Contact therefore offers a route back to the beginning and no working outreach action. Projects contains three sample findings from a single exercise. The main introduction also names Python without showing an example of it in this build.

**Fix** — obtain the client’s approved name, contact route, résumé and actual project material. Give one real project a business question, source, scale, analytical decision, limitations, evidence and outcome. Link the notebook or report where permitted. Label the retail exercise as a guided sample throughout. Never invent client results. Test every contact and evidence link.

### P1 · Cleaning, analysis and charts tell separate versions of the story

[data.tsx](src/data.tsx) precomputes cleaned data before the visitor acts. The cleaning button swaps the visible sample. SQL always uses the cleaned rows, the chart reads a separate original array and the findings are hardcoded. Undoing cleaning cannot affect downstream results. The current numbers agree because the example was constructed that way.

- Use one source of truth for raw rows, applied transformations, filters and derived metrics. Keep the SQLite execution. Feed the dashboard and findings from the same selected dataset. For direct links, make the chosen data state explicit.
- Preserve source IDs. The current map keyed by month and region would discard valid records if multiple transactions were allowed. Declare the sample’s monthly grain, distinguish duplicates from conflicting totals, and require a decision for conflicts.
- Show the two matching records side by side. The current five-row sample changes its fifth row after cleaning, making the result look like a replacement. Show which ID was excluded and why.
- Label the percentage “June vs January”. The example rises from ₹1,11,000 to ₹2,13,000, or 91.9%. North contributes ₹3,72,000 of ₹9,38,000. A six-month rise alone cannot establish a recurring seasonal pattern. Rename “Seasonality” to “Monthly change”.
- Verify automated checks for raw and cleaned sums, undo, regional totals summing to the grand total, and dashboard filters agreeing with the SQL output. Add a conflicting record test.

### P1 · Responsive and accessible navigation needs its own design

[studio.css](src/studio.css) hides every mobile header link except Contact. The compact layout scales the 745-unit scene to the screen. At 390 px wide, an 18 px table label can render at about 9.4 px. The seven dots alone provide little orientation. In [main.tsx](src/main.tsx), off-center stations become inert at the halfway point. Focus can be lost when leaving a station.

- Keep the room illustration scalable. Render active tables and controls as responsive HTML with normal text sizes. Open the monitor into a readable full-width view on small screens. Add a labelled chapter menu with generous touch targets.
- On explicit navigation, focus the destination heading after arrival. Preserve normal keyboard order, visible focus and independent data controls. Pause the tour on focus or input. A pause and resume should retain the current position.
- Provide a reduced-motion reading layout with the same data controls, sequential headings and direct anchors. The current reduced-motion branch rounds the camera to a station while the cat pose logic and tour still run.
- Test at 320, 390, 768, 1366 and 1900 px widths, 200% zoom, keyboard only, and with reduced motion enabled. Verify the same actions are available throughout.

### P1 · Delivery and rendering costs need measurement

The local [single-file build configuration](vite.config.ts) produces a **28,740,783-byte HTML file** in this workspace. That is a file size, not a measured download time. The video gives no reliable frame-rate or memory diagnosis.

- Keep a single-file export for offline review. Create a separate normal build with cacheable assets, a small initial scene and on-demand SQLite and chart code. Replace broad eager image imports with a manifest of the images actually displayed. Generate appropriately sized transparent WebP variants and retain the source PNGs.
- Decode the cat frames before the first movement and preload the next workspace during idle time. Reuse the ECharts instance on filter changes. Defer work for distant stations. Measure cold start, image decoding, main-thread stalls, paint and GPU memory on a representative phone and laptop.
- Target the display’s frame budget, about 16.7 ms at 60 Hz. Record three identical passes in browser performance tools. Compare frame times during scrolling, reversals and first interaction. Treat any sustained misses or long tasks above 50 ms as investigation points. A 30 fps capture alone cannot confirm 60 fps performance.

## Technology decision

Keep React, TypeScript, SQLite and ECharts. Keep GSAP for deliberate motion and test native scroll against Lenis with the directional snap removed. The current implementation uses DOM images and CSS transforms. The biggest defects are timing, staging and data continuity.

Prototype PixiJS **only if profiling identifies compositing or sprite rendering as a bottleneck**. Test a single canvas for the cat, shadows and decorative layers against the same path and assets. Keep semantic controls and data displays in HTML. A renderer migration alone cannot fix an incorrect gait, a hidden cat or a misleading data workflow.

## Sign-off sequence

1. **First transition** — capture slow forward travel, a small reverse, a mid-path stop and a fast flick. Review at normal speed and frame by frame. Reject visible flipping, foot sliding, midair pauses, obscured eyes or a second unwanted camera move.
2. **Analytical proof** — run the sample from raw export to recommendation. Undo the duplicate removal and confirm every dependent metric responds. Ask a first-time visitor to explain the ₹42,000 discrepancy.
3. **Independent access** — jump directly to a project, use the chart on a phone, navigate by keyboard, complete the reduced-motion path and reach a real contact method.
4. **Polish** — check the analyst’s hands, furniture contacts, plant depth, screen readability and shadows across aspect ratios. Benchmark again after the final artwork is in place.

**First milestone** — a polished Home → Collection → Clean segment that stands on its own as a short analytical case study. Use its tested camera, cat and data behavior for the remaining workstations.
