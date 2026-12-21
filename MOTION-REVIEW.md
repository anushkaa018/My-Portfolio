# Studio → Collect → Clean

**Hold the remaining chapters.** The room looks coherent at rest. In motion, the panel, furniture and cat each appear to be responding to a different cue. The visitor cannot predict what will stop when they stop scrolling.

Reviewed the 37.43-second version of 222.mp4 at 1900 × 880, 30 fps. Tested the offline build in desktop Chrome at 1440 × 860 with small wheel movements, a quick return, reversals and Play tour. The recording does not include an input trace. The live tests establish input behavior separately.

## Blocking issues

| Evidence | What breaks | Direction for the next prototype |
|---|---|---|
| Live wheel test | A 50 px nudge woke the cat and returned the camera to zero. At 120 px the headline was partly cut off. At 240 px it was gone, leaving a blank strip. The visitor can stop there indefinitely. | Preserve small movements. Give the first input a predictable response. Let the room fill the viewport whenever the copy is absent. |
| 3.90–4.47, 5.23–6.75 | The cream panel retreats, rushes back, covers Anushka, then immediately retreats again. It reads like a sliding door. It pulls attention away from the first jump. | Remove the travelling full-height panel from this sequence. Use a quiet local backdrop for copy at rest. Let the camera carry the transition. |
| Live tour, first transition | Before the first walking step the camera had travelled about 227 of 750 room units. At takeoff it was already at 743. Nearly the entire jump happens after the camera has arrived. | Give the stretch a short lead. Start tracking with the first step and ease into the bench after the paws land. Keep manual input interruptible. |
| 7.90–8.73, repeated at 32.63 | Clean is highlighted while the cat is still on the bench. The panel hides takeoff, then bisects the cat. At 8.23–8.57 the cat barely advances across the screen while the desk moves underneath. | Keep both surfaces visible through landing. Let the cat cross the frame. Settle the camera, chapter label and copy together. |
| 28.36–31.41 | Going back and immediately forward makes the panel flash in and out. The cat crosses the bottom of the floating sheet twice. It is difficult to follow her destination. | Finish the committed landing, absorb small reversals with the head and shoulders, and delay chapter changes until the visitor commits to a direction. |

## Character and staging

- **Studio.** The sleeping silhouette is tiny and low against the shoes, rug and footer. The wake-up gets lost when the room starts moving. Reserve a patch of contrasting floor around her and give the stretch enough space to read.
- **Gait.** Feet cycle rapidly below a comparatively rigid trunk, especially during catch-up. Check a planted paw against a fixed floorboard. Slow the torso before a jump and transfer weight visibly through shoulders and hips.
- **Weight.** The cat stretches into a long horizontal shape, then drops into a crouch. Front-paw contact, rear-paw follow-through and recovery need separate readable beats. Keep the shadow grounded on the receiving surface.
- **Collect.** The sheet floats over the cabinet and the burgundy tag looks detached. The bench is useful, but the relationship between paw, tag and drawer is weak. Attach the tag to a folder and let contact cause one small physical reaction.
- **Clean.** The ball blends into the desk and the cat lands near the screen bezel. Clear a landing area, increase the ball's contrast and time the roll to paw contact. Keep it still during the approach.
- **Art direction.** The flat, bright calico reads as a graphic overlay against the shaded room. Match the warm light, soften the silhouette and add small contact shadows. Check the cat at actual website size.
- **Framing.** On the wide recording, the next exhibit intrudes at the right edge even at the opening. Around 7.02 three workstations compete at once. Keep one obvious destination and use nearby objects for depth.

## Performance evidence and sign-off

One automatic pass sampled 252 moving-frame intervals. The 95th percentile was about 17 ms and none exceeded 50 ms. This was a headless Chrome sample, not a measurement of the user's hardware. The timing and composition problems are visible even on that pass. Profile wheel and trackpad input on the target device before attributing every hitch to rendering.

Recheck both directions at the recorded wide aspect ratio and at laptop width. Stop at quarter, half and three-quarter travel, reverse during takeoff and landing, and flick across both gaps. Require a readable composition at every stop, dependable wheel response, one grounded landing per gap and no panel crossing the cat. Review normal speed before inspecting individual frames.
