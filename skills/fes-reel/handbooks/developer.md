# Developer to developer

## How it is built

- `fes-studio/` is a Remotion project. One composition, `Reel`, driven by `reel.json`.
- `reel.json`: `{"title", "kind", "beats": [{"obj", "cap", "hi?", "sub?", "frames?", "yaw?", "move?", "show?", "from?", "was?", "labels?", "sfx?", "sfxAt?"}], "color?", "music?", "sound?", "audio?"}`. 30 fps, default 66 frames a beat. What you leave out is filled in from `profile.json`.
- `src/kit/` belongs to the skill and is replaced by `/update-skill`. `src/my/` is yours and is never touched.
- A beat is `React.FC<{f: number}>`, a pure function of the frame, returning parts from the kit: `Ln`, `BoxW`, `BallW`, `FloorDisc`, `ShadowRing`, plus `tween`, `wobble` and the easing presets `E`. Register it in `src/my/index.ts`. A ready object takes `"move"`: `turn`, `hop`, `double`, `stack` or `drive` for a 3D prop (`src/kit/Models.tsx`), `draw`, `fly` or `beat` for an icon (`src/kit/Icons.tsx`).
- A ready scene is an `obj` that shows your own data (`src/kit/Scenes.tsx`): `CountUp` (`show`, and `from` if it does not start at 0), `BigWords` (no field: it draws `cap`), `Price` (`was`, `show`), `LineChart` (`show` as a list, `labels` for the two ends). The scenes of a business (`Shop`, `Bouquet`, `Burger`, `Sofa`, `Board`, `Delivery`, `Order`, and `Airport`, `Ride`, `Meter` for a taxi) take `show`, `sign`; their line drawings are in `src/kit/Sketch.tsx`, `SketchFood.tsx`, `SketchHome.tsx` and `SketchRide.tsx`, made with the pen in `Pen.tsx`. What each accepts, and the message for a wrong value, is in `src/kit/scene-rules.mjs`, which the scripts and the studio share. The line chart starts at zero unless the lowest number is above 60% of the highest; then it shows the change close up and dims the bottom line.
- `Letters` (`src/kit/Letters.tsx`) draws any word or number as an object in every look. Use it in your own beats: `<Letters text="Hi" size={2} pos={[0, 0.4, 0]} />`.
- Finished videos land in `fes-studio/out/` as `<title>-<date>-<n>.mp4`, each with its `reel.json` next to it. Nothing there is overwritten.

## Commands (inside `fes-studio`)

| Do | Command |
|---|---|
| Start a reel: settings, last reels, objects for each word | `node fes.mjs plan <word> <word> ...` |
| Check `reel.json` and draw the sketchboard | `node fes.mjs sheet` |
| Render, level, check and save the video | `node fes.mjs make` |
| Put a recording under the reel | `node fes.mjs voice "<audio file>"` |
| Version and what is set up | `node fes.mjs status` |
| Type check your own beats | `npx tsc --noEmit` |

## Prompts that work

- "Reel: how a mutex works. Beats: two hands, one key, a queue. Use my own beat for the key." You named the objects, so nothing is guessed.
- "Same reel, beats 50 frames each." Props are the interface. Say the prop.
- "Add a beat `Gear`: two meshed rings, the small one leads. Principle: secondary action."

## Limits

Keep objects within about 5.6 units wide and 4.5 high. Things that fall land at y = 0. Remotion is free for individuals and companies of up to three people; larger companies need their own licence.
