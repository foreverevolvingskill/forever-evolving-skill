# Craft rules (read before writing or changing any motion)

These came from animation teaching sources, converted to 30 frames a second. The numbers are starting values, not laws: the user's ratings and results override them. Every motion here is a function of the frame number, so most rules can be checked in code or on stills.

## The twelve principles as recipes

| # | Principle | The usual mistake | Do this |
|---|---|---|---|
| 1 | Squash and stretch | Scaling one axis, so the object grows | If height scales by s, width and depth scale by 1/√s. Keep props between 0.88 and 1.12. Pivot at the contact point. Rigid things (hammer, pole) never squash |
| 2 | Anticipation | None, or in the same direction as the move | Move 10 to 25% the opposite way for 5 to 8 frames first (never under 2) |
| 3 | Staging | Two things moving at once | One moving subject per beat. Everything else holds |
| 4 | Pose to pose | One long tween | Name 3 to 5 key poses: start, wind-up, extreme, overshoot, settle |
| 5 | Follow through | The whole chain stops on one frame | Each child joint lags its parent by 2 to 3 frames. Tips keep moving 3 to 5 frames |
| 6 | Slow in and out | Linear motion, or one ease on everything | Arrive fast then slow. Leave slow then fast. Falling speeds up |
| 7 | Arcs | Straight diagonal paths | Animate joint angles. Thrown things follow a parabola |
| 8 | Secondary action | Nothing alive during a hold | Breathing of 1.5% scale over 60 to 75 frames, or a sway of 2 to 5 degrees |
| 9 | Timing | Every action the same length | Light 4 to 8 frames. Medium 10 to 16. Heavy 20 to 40 |
| 10 | Exaggeration | Correct but dull | Push the one key pose 20 to 30% past correct. Viewers accept far more squash than real physics on simple objects |
| 11 | Solid drawing | Both sides mirror each other | Offset mirrored parts by 2 to 4 frames. Tilt objects 10 to 20 degrees |
| 12 | Appeal | Too much detail at phone size | The subject must read as a plain silhouette |

## Bounce and easing

- A spring with damping 10 (Remotion's default) is visibly bouncy and is one cause of "AI motion looks samey". For position use damping near 18.
- Arrivals overshoot 5 to 8% and settle in 4 to 8 frames. Overshoot goes on position, scale and rotation, never on opacity or colour.
- Exits are shorter than entrances. No two actions in a row should take the same number of frames.

## Walks and runs (for figures)

| Cycle | Frames | Rule |
|---|---|---|
| Natural walk | 30 (15 per step) | Four poses per step: contact, down, passing, up. Arms swing opposite to legs |
| Cartoon walk | 20 | Same poses, bigger bounce |
| Run | 14 or 16 | One fully airborne pose per step, more forward lean |
| Sprint | 10 | Long stride, strong lean, ghost copies or speed lines |

Feet slide when speed and cycle are set apart. Distance per frame must equal stride length divided by cycle frames, and the planted foot moves back at a constant rate with no easing.

## Depth (from Bruce Block's cues)

Depth is built by stacking cues; one alone rarely reads. For a one-object beat use three: a contact shadow, a slow camera push of 3 to 8% over the beat, and a dim far layer that drifts.

- Move the camera, do not zoom. A move changes sizes against each other; a zoom reads flat.
- Layers at different distances move at different speeds: twice as far, half the movement.
- Near is brighter and warmer; far is dimmer, thinner and cooler.
- In the flat 2D look, stay flat on purpose. Half-added depth looks like a mistake.

## Check every beat (S = shot list, C = code, F = still frames)

1. One subject, one idea, one named principle (S)
2. Squash keeps volume: width × height × depth within 3% of 1 (C)
3. On contact the object touches the ground line (F)
4. Every big action has an opposite wind-up of at least 2 frames (C)
5. No linear motion except machines and camera drift (C)
6. Holds over 10 frames keep a tiny drift or breath (C)
7. Hits: 1 to 2 frame wind-up, then a 2 to 6 frame freeze (C, F)
8. The subject is the brightest thing and the only big mover (F)
9. Every grounded object has a contact shadow (F)
10. Text and subject sit inside the safe box: on 1080 × 1920, x 65 to 960 and y 290 to 1248 (F)
11. Motion direction matches across each change of beat (F)
12. Nothing passes through anything, and every exit has a cause (F)

For each new beat look at five stills before showing the user: the wind-up, the fastest frame, the contact, the overshoot peak and the settled hold.
