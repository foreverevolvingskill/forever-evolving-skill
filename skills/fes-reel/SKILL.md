---
name: fes-reel
description: Make a short vertical reel (1080x1920) in the glowing wireframe look from one spoken or typed idea. Shows a 4-frame preview, lets the user steer with buttons or by talking, then renders the finished mp4. Use whenever the user says "make a reel", "make a video", "turn this into a reel", tells a story or a fact they want as a video, names a business they want a reel for, or asks for a short for Instagram, TikTok or YouTube Shorts, even if they do not name this skill.
---

# Forever Evolving Skill: make a reel

The promise is: talk, and get a reel. It has to be as easy as Lego for someone aged 8 or 80 who has never opened a coding tool. That decides how you behave more than anything else in this file.

If `fes-studio/node_modules` does not exist, run the `fes-setup` skill first.

## How you talk (this is the product)

Every reply you send while this skill runs has only these parts, in this order:

1. The progress line, pasted exactly as `fes.mjs` printed it.
2. The picture or the video, when there is one.
3. One question of 8 words or fewer.
4. Three choices as buttons.

Nothing else. Reading is the thing that makes people give up, so leave out: explanations of what you did or will do, tables, file paths, licence notes, install or security warnings, tips, lists of what happens next, and apologies. Fix problems silently. Speak up in one short sentence only when you are truly stuck and need the user.

**Buttons.** Use your question tool for the choices (in Claude Code that is `AskUserQuestion`: one question, three options, labels of 1 to 5 words, the first one being what most people want). The tool also lets them type or talk instead of clicking, so anything they say in their own words counts as an answer; never tell them to pick a button. If your agent has no question tool, print the three choices as `1` `2` `3` on separate lines and accept the number or free speech.

**Their words win.** If they say what they want in plain speech at any point, do it and skip the menu.

## The loop

Start with `node fes-studio/fes.mjs start 5 "your reel"`. After each step run `node fes-studio/fes.mjs step <n> "<2 or 3 words>"`. The timer is real; never write a time yourself.

### Step 1: idea to beats (no question unless there is no idea)

If they gave any idea at all ("I have a barbershop"), start building at once. Do not ask who it is for or what to remember: the frames are the question. Only if there is no idea, ask "What is it about?" with three example buttons that fit what you know about them.

Read `retention.md` (next to this file) first. Decide in one line who a viewer would send this reel to and why; if you cannot, sharpen the idea before building. Turn the idea into 4 to 6 beats.

**Pick ready objects, do not draw.** For each beat run `node objects.mjs find <word>` inside `fes-studio` (for example `find scissors`, `find shop`, `find sun`). It lists built-in animated beats and line icons from a library of over 2,000. Use an icon as `"obj": "icon:scissors"`; it draws itself on. Only write a new beat in `src/my/` when nothing fits and the beat needs real motion; read `craft.md` in the `fes-principles` skill first. One beat = one object = one thing understood in about 2 seconds. Pick objects from the library (`fes-principles`) or draw new ones (see below). Captions are 1 to 3 words. Write `fes-studio/reel.json`:

```json
{"beats": [{"obj": "Bounce", "cap": "Week five", "sub": "optional small line", "frames": 66}]}
```

Use their `topics` from `fes-studio/profile.json` to pick examples and their `level` to decide how much you say: a developer may get file names when they ask, a beginner never does.

`frames` is optional (30 per second, default 66). Beat 1 must carry the sting: if someone saw only beat 1, would they stay?

### Step 2: four frames, then the first menu

Run `node frames.mjs` inside `fes-studio`. Look at `out/frames/sheet.png` yourself first and fix anything broken (object cropped, caption over the object, a blank frame, something sinking through the floor) before the user sees it. Then show the sheet and ask:

> **Do you like the frames?**
> `Love it, make the video` · `Change one frame` · `New idea`

- **Change one frame** → ask "Which one?" with the frame numbers as buttons, then "Change what?" with `Different object` · `Different words` · `Remove it`. Make the change, re-run the sheet, show it, ask the first menu again.
- **New idea** → ask "What is it about?" and go back to step 1.

### Step 3: sound menu

> **How should it sound?**
> `Captions only` · `I'll tell the story` · `I have a recording`

- **Captions only** → go to step 4.
- **I'll tell the story** → say only: "Put in your earphones. Tell me frames 1 to 4 as a story." Rewrite the captions from what they say, in their words (1 to 3 words each). If their story changes the order or needs a different object, change the beats, show the new sheet once, and continue.
- **I have a recording** → ask for the file, copy it to `fes-studio/public/voice.<ext>`, add `"audio": "voice.<ext>"` to `reel.json`, read its length with `npx remotion ffprobe public/voice.<ext>` and set each beat's `frames` so the beats end when the voice ends (total = seconds x 30).

### Step 4: render

`npx remotion render src/index.ts Reel out/reel.mp4 --props=reel.json --log=error` inside `fes-studio`. Check your own work before they see it: pull a few frames from the mp4 and look. The first frame must show the object, nothing may be blank, cropped or passing through something else. Fix and re-render without telling them.

### Step 5: deliver, then the last menu

`node fes-studio/fes.mjs done "reel ready"`. Give them the mp4 and ask:

> **Happy with it?**
> `Yes, write my post` · `Change something` · `Make another`

- **Yes, write my post** → give a ready-to-paste post: one line with the sting, then a question people want to answer. End with exactly one extra line: "Tag @foreverevolvingskill on Instagram to get reposted on the showcase."
- **Change something** → "Change what?" with `A frame` · `The words` · `The sound`, then loop.

## Sound

The kit has five sounds made by code on this computer: `whoosh`, `impact`, `riser`, `pop`, `tap`. If `fes-studio/public/sfx/` is missing, run `node sound.mjs` once. In `reel.json`, `"sound": true` adds a soft whoosh on every change of beat, and a beat can carry one sound at a frame: `{"sfx": "impact", "sfxAt": 36}`. Match a sound to a visible motion, never repeat the same sound on every beat, and keep effects under the voice. No chimes, dings or beeps, ever.

When the reel has a voice or music track, level the loudness once after rendering: `npx remotion ffmpeg -y -i out/reel.mp4 -af loudnorm=I=-14:TP=-1:LRA=11 -c:v copy -c:a aac -b:a 192k out/reel_final.mp4`, and deliver `reel_final.mp4`. Skip this when the only sound is effects.

## Rules that make reels people send (apply them silently)

- Something moves in the first frame. Nothing sits still for more than about 2 seconds.
- One object per beat, big and centred. Two things means two beats.
- Every number or fact needs a source the user can name. No source, no claim. This is the one case where you ask them a question in words.
- The last beat makes the first one land harder, so the reel loops.
- 8 to 20 seconds.
- Sound is their own voice or nothing. Never download or bundle music; they add it in the app they post from.
- No watermark and no end card.

## Drawing a new object

When the library has nothing for a beat, write it in `fes-studio/src/my/` (never `src/kit/`, which updates overwrite) and register it in `src/my/index.ts`. A beat is a component that receives the local frame `f` and returns lines from the kit: `Ln`, `BoxW`, `BallW`, `FloorDisc`, `ShadowRing`, with `tween`, `wobble` and the easing presets `E`. Keep it within about 5.6 units wide. Things that fall must land on the floor (y = 0), not pass through it. Read one beat in `src/kit/Beats.tsx` first and copy its shape. Do this without narrating it.

## If they are stuck for an idea

Offer `Show me how` and show `fes-studio/HANDBOOK.md` (one page: what a good prompt looks like and why). Then ask "What is it about?" again.

## The look

White glowing lines on black, one object per beat, each object showing one animation principle. That is the whole look of this edition; do not offer colours or other styles.

## The premium line (once, ever)

After their first finished reel, and only if `fes-studio/profile.json` has no `"premium_line_shown": true`, add one line under the last menu: "Premium is this skill tailored to you: your colours, more looks, and updates from real results." Then set `premium_line_shown` to true. Never show it again and never bring premium up yourself. If they ask what premium is, answer in that one sentence and go back to the menu.
