---
name: fes-reel
description: Make a short vertical reel (1080x1920) in the glowing wireframe look from one spoken or typed idea. Shows a preview frame for every scene, lets the user steer with buttons or by talking, then renders the finished mp4. Use whenever the user says "make a reel", "make a video", "turn this into a reel", tells a story or a fact they want as a video, names a business they want a reel for, or asks for a short for Instagram, TikTok or YouTube Shorts, even if they do not name this skill.
---

# Forever Evolving Skill: make a reel

The promise is: talk, and get a reel. It has to be as easy as Lego for someone aged 8 or 80 who has never opened a coding tool. That decides how you behave more than anything else in this file.

If `fes-studio/node_modules` does not exist, run the `fes-setup` skill first.

## How you talk (this is the product)

Every reply you send while this skill runs has only these parts, in this order:

1. The progress line, pasted exactly as `fes.mjs` printed it.
2. The picture or the video, when there is one.
3. One question of 8 words or fewer.
4. Up to four choices as buttons (three is the norm).

Nothing else. Reading is the thing that makes people give up, so leave out: explanations of what you did or will do, tables, file paths, licence notes, install or security warnings, tips, lists of what happens next, and apologies. Fix problems silently. Speak up in one short sentence only when you are truly stuck and need the user.

The only allowed extras, each named where it belongs below: the post text when they ask for it and one premium line once.

**Where commands run.** Every command in this skill runs inside the `fes-studio` folder. Never relay what commands print (render progress, warnings, package notices) except the lines this skill tells you to paste.

**Buttons.** Use your question tool for the choices (in Claude Code that is `AskUserQuestion`: one question, labels of 1 to 5 words, the first one being what most people want). Anything they say in their own words counts as an answer; never tell them to pick a button. If your agent has no question tool, print the choices as `1` `2` `3` on separate lines and accept the number or free speech.

**Their words win.** If they say what they want in plain speech at any point, do it and skip the menu.

## The loop

Start with `node fes.mjs start 5 "your reel"`. The five steps and their labels are fixed: 1 `beats planned`, 2 `frames ready`, 3 `sound chosen`, 4 `rendered and checked`, 5 `reel ready` (use `fes.mjs done`). Run `node fes.mjs step <n> "<label>"` when each one finishes, whether or not it needed the user. Print each step's line once; when a change sends you back through a step, do not print it again. The timer is real; never write a time yourself.

Before planning, run `node history.mjs last` inside `fes-studio`.
### Step 1: idea to beats (no question unless there is no idea)

If they gave any idea at all ("I have a barbershop"), start building at once. Do not ask who it is for or what to remember: the frames are the question. Only if there is no idea, ask "What is it about?" with three example buttons that fit what you know about them.

Read `recipes.md` and `retention.md` (next to this file) first. Decide in one line who a viewer would send this reel to and why; if you cannot, sharpen the idea before building. Turn the idea into 4 to 6 beats.

**Pick ready objects, do not draw.** For each beat run `node objects.mjs find <word>` (for example `find scissors`, `find shop`, `find sun`). It lists built-in animated beats, ready 3D props (for example `"obj": "model:burger"`, a real little model that turns slowly) and line icons from a library of over 7,000. The list is already sorted for the look in use: in the glowing-line look icons come first, because a clean icon reads better as lines than a detailed model, and only props that read well as outlines are offered; in the solid look 3D props come first. Take the first result that honestly fits. Copy the name exactly as listed, for example `"obj": "icon:scissors"` or `"obj": "icon:tabler/razor"`; the icon draws itself on. If the word finds nothing, try a related one: what the thing is made of (bread → wheat), where it is found (bread → store) or a close shape (loaf → croissant). Never pick an object that does not honestly stand for the beat. For a time of day, put the time in the caption and use a sunrise, sun or moon; a clock icon cannot clearly show an hour. An icon is a fixed picture, so do not caption a detail it does not show: a clock icon shows one set time (there are `clock-1` to `clock-12`), a calendar shows no date. Only write a new beat in `src/my/` when nothing fits and the beat needs real motion (something that swings, falls or hits); read `craft.md` in the `fes-principles` skill first. One beat = one object = one thing understood in about 2 seconds. Captions are 1 to 3 words. Write `fes-studio/reel.json`:

```json
{"beats": [{"obj": "Bounce", "cap": "Week five", "sub": "optional small line", "frames": 66}]}
```

Every beat may carry `"hi"`: the one word of its caption that carries the meaning, which is shown brighter (`{"obj": "icon:scissors", "cap": "One clean cut", "hi": "clean"}`). When they name a colour in words, choose a clear, bright hex for it yourself (orange `#FF8A1F`, green `#3DDC84`, red `#FF4D4D`, purple `#A78BFA`).

`frames` is optional (30 per second, default 66). Beat 1 must carry the sting: if someone saw only beat 1, would they stay?

### Step 2: the sketchboard, then the first menu

Run `node frames.mjs` inside `fes-studio`. Look at `out/frames/sheet.png` yourself first and fix anything broken (object cropped, caption over the object, a blank frame, something sinking through the floor) before the user sees it. The sheet shows one frame of every beat (up to six), and the number on a frame is the beat's number, so "change 3" always means beat 3. Then show the sheet and ask:

> **Do you like the frames?**
> `Love it, make the video` · `Change one frame` · `New idea`

- **Change one frame** → ask "Which one?" with the beat numbers as buttons (if there are more than four, ask them to say the number), then "Change what?" with `Different object` · `Different words` · `Remove it`. Make the change, re-run the sheet, show it, ask the first menu again.
- **New idea** → ask "What is it about?" and go back to step 1.

### Step 3: the voice

Every reel gets a piano track and sound effects by default (see Sound below), so this question is only about a voice.

> **Add a voice?**
> `No, captions only` · `I'll tell the story` · `I have a recording`

- **No, captions only** → go to step 4.
- **I'll tell the story** → say only: "Put in your earphones. Tell me the frames as a story, one or two sentences each." Rewrite the captions from what they say, in their words (1 to 3 words each). If their story changes the order or needs a different object, change the beats, show the new sheet once, and continue.
- **I have a recording** → ask for the file, copy it to `public/voice.<ext>`, add `"audio": "voice.<ext>"` to `reel.json`, read its length with `npx remotion ffprobe public/voice.<ext>` and set each beat's `frames` so the beats end when the voice ends (total = seconds x 30).

### Step 4: render and check

Set `"sound": true` and a `"music"` track in `reel.json` unless they asked for silence, then:

1. `npx remotion render src/index.ts Reel out/reel.mp4 --props=reel.json --log=error`
2. `node finish.mjs`

`finish.mjs` levels the loudness, checks the finished video (an empty first frame, blank frames, anything frozen for two seconds, the safe box, the sound) and prints where the finished file is: `out/reel_final.mp4`. Fix every `[fix]` line and run both commands again before they see anything; read `[note]` lines and act on the ones that matter. Do not pull frames by hand: the sheet from step 2 and this check are enough.

### Step 5: deliver, then the last menu

`node fes.mjs done "reel ready"`, then `node history.mjs add`. Hand them `out/reel_final.mp4`: send or attach the file itself if your app can; if it cannot, this is the one place a location is allowed, in one short line ("Your reel is in the fes-studio folder, inside out."). Then ask:

> **Happy with it?**
> `Yes, write my post` · `Change something` · `Make another`

- **Yes, write my post** → give a ready-to-paste post: one line with the sting, then a question people want to answer. End with exactly one extra line: "Tag @foreverevolvingskill on Instagram to get reposted on the showcase."
- **Change something** → "Change what?" with `A frame` · `The words` · `The sound`, then loop.

**After their FIRST finished reel only**, with the post text, add the premium line once (see below).

## Sound

**Music.** Four piano tracks ship with the skill: `"music": "calm"`, `"bright"`, `"playful"` or `"tender"`. Pick the one that fits the idea and set it by default; it sits quietly under a voice and fades out at the end. Use a different track from the last reel when you can. Leave it out only if they ask for no music. If they give you their own track, use it as `"audio"` and, if it needs a credit, write the credit line into the post text. Never download music.

**Effects.** Five sounds are made by code on this computer: `whoosh`, `impact`, `riser`, `pop`, `tap`. If `public/sfx/` is missing, run `node sound.mjs` once. `"sound": true` adds a soft whoosh on every change of beat, and a beat can carry one sound at a frame: `{"sfx": "impact", "sfxAt": 36}`. Match a sound to a visible motion (a hit gets `impact` on the contact frame, a caption word gets `tap`), never repeat the same sound on every beat, and keep effects under the voice. No chimes, dings or beeps, ever.

## Rules that make reels people send (apply them silently)

- Something moves in the first frame. Nothing sits still for more than about 2 seconds.
- One object per beat, big and clear. Two things means two beats. On the sheet, ask of every frame: could a stranger name this object in one second? If not, swap it.
- What the user tells you about their own life or business (their opening hours, their prices, their story) is theirs to state. Any other number or fact needs a source the user can name. No source, no claim. This is the one case where you ask them a question in words.
- The last beat makes the first one land harder, so the reel loops.
- 8 to 20 seconds.
- No watermark and no end card.

## Drawing a new object

When the library has nothing for a beat, write it in `fes-studio/src/my/` (never `src/kit/`, which updates overwrite) and register it in `src/my/index.ts`. A beat is a component that receives the local frame `f` and returns lines from the kit: `Ln`, `BoxW`, `BallW`, `FloorDisc`, `ShadowRing`, with `tween`, `wobble` and the easing presets `E`. Keep it within about 5.6 units wide. Things that fall must land on the floor (y = 0), not pass through it. Read one beat in `src/kit/Beats.tsx` first and copy its shape. Do this without narrating it.

## If they are stuck for an idea

Offer `Show me how` and show `fes-studio/HANDBOOK.md` (one page: what a good prompt looks like and why). Then ask "What is it about?" again.

## The look

Glowing lines on black, one object per beat, in white or in ONE colour they choose (`"color": "#39A0FF"` in `reel.json`, saved as `color` in `profile.json`). If they name a colour at any time, use it from then on. Fonts, tone, their full brand and the other looks belong to premium; do not offer them.

## The premium line (once, ever)

With the post text of their first finished reel, and only if `fes-studio/profile.json` has no `"premium_line_shown": true`, add one line: "Premium makes every reel in your brand: your fonts, your tone, more looks, and updates from real results." Then set `premium_line_shown` to true. Never show it again and never bring premium up yourself. If they ask what premium is, one sentence: the free skill is complete at its version; premium is the same skill tailored and kept up to date from real results. Then go back to the menu.
