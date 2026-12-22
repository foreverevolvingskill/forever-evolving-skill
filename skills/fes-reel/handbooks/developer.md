# Your handbook: developer to developer

Everything the other handbooks say about prompts applies (sting first, one object per beat, a turn at the end). This page is what is underneath.

## Prompts that work, and why

| Strong | Weak | Why |
|---|---|---|
| "Reel: how a mutex works. Beats: two hands, one key, a queue. Use my own beat for the key." | "Reel about concurrency." | You named the objects, so nothing is guessed and no tokens go on planning. |
| "Same reel, beats 50 frames each." | "Make it faster somehow." | Props are the interface. Say the prop. |
| "Add a beat `Gear`: two meshed rings, the small one leads. Principle: secondary action." | "Add some gears." | A beat is a pure function of the frame. Give it the motion and the principle. |

## How it is built

- `fes-studio/` is a Remotion project. One composition, `Reel`, driven by `reel.json`.
- `reel.json`: `{"beats": [{"obj", "cap", "sub?", "frames?", "yaw?"}], "audio?"}`. 30 fps, default 66 frames a beat.
- `src/kit/` belongs to the skill and is replaced by `/update-skill`. `src/my/` is yours and is never touched.
- A beat is `React.FC<{f: number}>` returning lines from the kit: `Ln`, `BoxW`, `BallW`, `FloorDisc`, `ShadowRing`, plus `tween`, `wobble` and the easing presets `E`. Register it in `src/my/index.ts`.
- `profile.json` holds level and topics. Edit it or just say what you want.

## Commands

| Do | Command (inside `fes-studio`) |
|---|---|
| Preview sheet, 4 frames in one image | `node frames.mjs [reel.json] [count] [scale]` |
| Render | `npx remotion render src/index.ts Reel out/reel.mp4 --props=reel.json` |
| Type check | `npx tsc --noEmit` |
| What is installed | `node check.mjs` |
| Progress line with real timer | `node fes.mjs start 5`, `step <n> <label>`, `done` |

## Token-cheap habits

- Look at the sheet, not at four separate stills. One image.
- Name library beats instead of asking for new ones when one fits.
- Keep motion a pure function of `f`; then a still at any frame is a valid test.

## Limits

Lines only, no fills or textures. Keep objects within about 5.6 units wide. Things that fall land at y = 0. Remotion is free for individuals and companies of up to three people; larger companies need their own licence. Other agents can run all of this: the steps are plain commands.
