![Forever Evolving Skill: Talk. Get a reel.](docs/banner.png)

# Forever Evolving Skill (free)

**Talk. Get a reel.**

You say one idea. The skill shows you a numbered frame for every scene. You tell those frames as a story, by voice or by typing. It renders a vertical reel in a glowing wireframe look, on your own computer.

<img src="docs/sketchboard.png" alt="A real preview from the skill: five numbered frames for a burger place reel, in orange glowing lines" width="360">

*A real preview the skill made for "a reel about my burger place".*

It runs inside Claude Code, and it is written as plain skill folders so other AI coding agents can read it too.

## Install (10 to 15 minutes the first time)

1. Open the Claude desktop app. Go to **Plugins**, **Add**, **Upload plugin** and choose the zip.
2. Open Claude Code in a new empty folder.
3. Say: `set up the forever evolving skill`

On GitHub it is one line instead: `/plugin install foreverevolvingskill/forever-evolving-skill`.

You need a paid Claude plan and Node.js 18 or newer (nodejs.org). On Windows, Git for Windows (git-scm.com) is recommended. Setup tells you if anything is missing. Most of the time is one download that happens only once.

## Make a reel

Say something like:

> make a reel about why the first week of a habit is the hardest

1. It plans 4 to 6 beats, one object each.
2. It shows you one image with a numbered frame for every scene.
3. You tell the frames as a story, by voice or by typing.
4. It renders `fes-studio/out/reel.mp4`.

Every step is one short line, a picture and three buttons. Click one, or just talk. A progress bar with a real timer shows where it is.

## Update

Type `/update-skill`. It pulls the newest version and refreshes the kit. Your own beats and reels are never touched.

## What is inside

| Skill | What it does |
|---|---|
| `fes-setup` | installs the studio once |
| `fes-reel` | idea, numbered frames, your story, finished reel |
| `fes-principles` | the 12 animation principles as one-object beats, six built in |

## Free and premium

**Free** is this: glowing-line reels in white or a colour you pick, over 7,000 ready objects and 3D props, piano music and sound effects, the sketchboard, your own voice or captions. It works fully and it is yours to keep.

**Premium** makes every reel in your brand: your fonts and tone, the solid 3D and flat 2D looks, and updates that come from real results.

No watermark. Tag **@foreverevolvingskill** on Instagram and your reel can be reposted on the showcase.

## Privacy

Everything runs on your computer. This edition sends nothing anywhere: no analytics, no stories, no voice.

## Licence

Free to use, including for your business. You may not sell or repackage the skill itself. See `LICENSE.md`.

## Other licences you should know about

- Remotion, the video engine, is free for individuals and for companies of up to three people. Larger companies need their own licence: remotion.dev/license
- Four piano tracks and about 60 small 3D props ship with the skill; all are free to reuse with no credit (see `THIRD_PARTY.md`). The five sound effects are made by code on your computer.
- The object library uses Lucide (ISC) and Tabler (MIT) icons, and captions use the Inter font (Open Font License); see `THIRD_PARTY.md`.
- Reels made with AI tools may need an AI label on some platforms. Check the rules of the platform you post on.

---

[foreverevolvingskill.com](https://foreverevolvingskill.com) · An independent product. Not made by or affiliated with Anthropic.
