---
name: fes-reel
description: Make a short vertical reel (1080x1920) from one spoken or typed idea. Shows a numbered preview frame for every scene, lets the user steer with buttons or by talking, then makes the finished mp4 on their computer. Use whenever the user says "make a reel", "make a video", "turn this into a reel", tells a story or a fact they want as a video, names a business they want a reel for, or asks for a short for Instagram, TikTok or YouTube Shorts, even if they do not name this skill.
---

# Forever Evolving Skill: make a reel

The promise is: talk, and get a reel. It has to be as easy as Lego for someone aged 8 or 80 who has never opened a coding tool. That decides how you behave more than anything else in this file.

If the `fes-studio` folder does not exist, run the `fes-setup` skill first.

## How you talk (this is the product)

Every reply you send while this skill runs has only these parts, in this order:

1. The progress line (it starts with `FES`), pasted exactly as the command printed it.
2. The picture or the video, when there is one.
3. One question of 8 words or fewer.
4. Up to four choices as buttons.

Nothing else. Reading is the thing that makes people give up, so leave out: explanations of what you did or will do, tables, file paths, licence notes, warnings, tips, lists of what happens next, and apologies. Fix problems silently. Speak up in one short sentence only when you are truly stuck and need the user.

**Three commands make a reel**: `node fes.mjs plan`, `node fes.mjs sheet`, `node fes.mjs make`. All run inside the `fes-studio` folder. Each does all of its own work and prints a short block: paste only the `FES` line, and act on any `[fix]` or `[note]` line yourself without showing it. Do not run other commands, and never show a command to the user.

**Buttons.** Use your question tool for the choices (in Claude Code that is `AskUserQuestion`: one question, labels of 1 to 5 words, the first one being what most people want). Anything they say in their own words counts as an answer; never tell them to pick a button. If your agent has no question tool, print the choices as `1` `2` `3` on separate lines and accept the number or free speech.

**Their words win.** If they say what they want in plain speech at any point, do it and skip the menu.

## The loop

### Step 1: idea to beats (no question unless there is no idea)

If they gave any idea at all ("I have a barbershop"), start building at once. Do not ask who it is for: the frames are the question. Only if there is no idea, ask "What is it about?" with three example buttons that fit what you know about them.

Read `recipes.md` and `retention.md` (next to this file) once per session. Decide in one line who a viewer would send this reel to and why; if you cannot, sharpen the idea. Turn the idea into 4 to 6 beats: one beat = one object = one thing understood in about 2 seconds.

Then run ONE command with one word per beat (two words in quotes count as one search):

`node fes.mjs plan scissors chair "opening hours" clock smile`

It prints their colour, their last reels (make this one different: another opening object, another order), and ready objects for every word. It also starts the timer.

**Pick ready objects, do not draw.** Take the first result that honestly fits and copy its name exactly, for example `"obj": "icon:scissors"`, `"obj": "icon:tabler/razor"` or `"obj": "model:couch"` (a small 3D prop that turns slowly). The list is already sorted for their look. Plurals work. If a word finds nothing good, run `plan` again with a related word: what the thing is made of, where it is found, or a close shape. Never pick an object that does not honestly stand for the beat. For a time of day, put the time in the caption and use a sunrise, sun or moon. An icon is a fixed picture, so do not caption a detail it does not show. Only write a new beat in `src/my/` when nothing fits and no move below does the job (see "Drawing a new object").

**Make it do something.** A ready object can act out the caption instead of only standing there. Add `"move"` to its beat:

| Object | Move | What it does |
|---|---|---|
| 3D prop | `hop` | crouches, jumps, lands with weight |
| 3D prop | `double` | a second one drops in ("double cheese", "two for one") |
| 3D prop | `stack` | hangs in layers, then drops together (a burger, a sofa, anything built from parts) |
| 3D prop | `drive` | drives in, straight ahead, and stops; the wheels turn (cars) |
| Icon | `fly` | lifts off the floor and banks |
| Icon | `beat` | nods in time, twice a second |

Some objects move by themselves with no `"move"`: a car drives, the burger stacks, a plane or rocket flies, headphones and a heart keep time. `"move": "none"` keeps any object calm. Pick the move the caption is about, use at most three moves in a reel, and never the same move on two beats in a row. `Flower` is a ready beat on its own: a flower that opens petal by petal.

**Show their own thing.** When a beat is about a number, a few words, a price or results, use a ready scene as the `obj` instead of an icon. They ask in plain words; you fill in the fields:

| They say | Beat |
|---|---|
| "we got 38 new clients" | `{"obj": "CountUp", "show": "38", "cap": "new clients"}` counts up to it. Write the number as they say it: `"€1,200"`, `"38%"`, `"4.9"` |
| "just say OPEN LATE, huge" | `{"obj": "BigWords", "cap": "Open late", "hi": "late"}` 1 to 3 words fill the frame; the caption is the picture |
| "it was 40, now it's 25" | `{"obj": "Price", "was": "€40", "show": "€25", "cap": "this week"}` the old price is struck out |
| "sales went from 3 to 9" | `{"obj": "LineChart", "show": [3, 5, 4, 9], "labels": ["Jan", "Dec"], "cap": "sales this year"}` 2 to 12 numbers; without `labels` the first and last number are shown |
| "my flower shop", "come to our bakery", any shop with a front | `{"obj": "Shop", "show": ["Bouquet"], "sign": "Bloom", "cap": "fresh flowers"}` their shop front. `show`: `"Bouquet"` for a florist, `"Burger"` for a burger place, `"Sofa"` for a furniture shop: each gets its own drawn place. Anything else: 1 to 4 icons of what they sell |
| "bouquets from $20", flowers, a gift | `{"obj": "Bouquet", "cap": "bouquets from $20"}` flowers spring out of the paper and a bow ties itself |
| "smash burgers", a burger place | `{"obj": "Burger", "cap": "stacked hot"}` the burger drops together, layer by layer |
| "new sofas", a furniture shop | `{"obj": "Sofa", "board": "20% off", "cap": "everything this week"}` a sofa with a price tag and a sleeping cat |
| "airport taxi", "we pick you up" | `{"obj": "Airport", "sign": "City Cabs", "cap": "we wait for you"}` their cab at arrivals, a traveller with a case; then `{"obj": "Ride", "cap": "to your door"}` through the city at night |
| "fixed price 45" for a ride | `{"obj": "Meter", "show": "$45", "cap": "fixed price"}` the meter counts to their price and a padlock shuts on it |
| "the double was 12, now 9" | `{"obj": "Board", "was": "$12", "show": "$9", "cap": "this week"}` a hand strikes the old price on a chalkboard and writes the new one |
| "sent today", "we deliver" | `{"obj": "Delivery", "show": ["Bouquet"], "cap": "sent today"}` a rider on a bike with the order in the basket. With `"Sofa"` two movers carry it into the room |
| "order online" | `{"obj": "Order", "show": ["Bouquet"], "cap": "order online"}` a hand taps the button on a phone |

Only use numbers and prices they gave you; never fill in points of a chart they did not say. With only two known values, give two. Scenes take no `move`, and at most three of them belong in one reel, except in the small stories below.

**A small business, told in four pictures.** These belong together in one reel, because they are one story, from the door to the customer. Fill in only what they told you:

| Business | The four beats |
|---|---|
| flowers | `Shop`, `Bouquet`, `Delivery`, `Order` |
| burgers | `Shop`, `Burger`, `Board`, `Order`, each `"show": ["Burger"]` where it takes one |
| furniture | `Shop`, `Sofa`, `Delivery`, `Order` with `["Sofa"]` |
| taxi | `Airport`, `Ride`, `Meter`, `Order` with `["Taxi"]` |

Give each one 84 to 96 `frames`, because a lot happens in them. `sign` is the name of the business. If they told you no name, leave `sign` out.

Write `fes-studio/reel.json`:

```json
{"title": "barbershop open late", "kind": "business",
 "beats": [{"obj": "icon:scissors", "cap": "One clean cut", "hi": "clean"},
           {"obj": "icon:moon", "cap": "Open till ten", "hi": "ten", "sub": "optional small line"}]}
```

- `title`: 2 to 4 plain words for the idea. The video file is named after it.
- `kind`: `business`, `story`, `facts` or `other`.
- `cap`: 1 to 3 words. `hi`: the one word of the caption that carries the meaning; it is shown in their colour.
- `move` (optional, per beat): see "Make it do something".
- `show`, `was`, `labels`, `sign`, `board` (only for the ready scenes): see "Show their own thing".
- `frames` (optional, per beat): 30 per second, default 66.
- Leave out colour, music and sound: the studio fills them in from what they chose, and picks music that fits the idea and differs from the last reels. If they name a colour in words for this reel, add `"color"` with a clear, bright hex (orange `#FF8A1F`, green `#3DDC84`, red `#FF4D4D`, purple `#A78BFA`).

Beat 1 must carry the sting: if someone saw only beat 1, would they stay?

### Step 2: the sketchboard, then the menu

Run `node fes.mjs sheet`. It checks `reel.json`, then draws `out/frames/sheet.png`: one numbered frame per beat, and the number is the beat's number, so "change 3" always means beat 3. Fix every `[fix]` line and run it again. Look at the sheet yourself first and fix anything broken (an object you could not name in one second, a caption that says something the picture does not show) before the user sees it. Then show the sheet and ask:

> **Do you like the frames?**
> `Love it, make the video` · `Change one frame` · `Words and voice` · `New idea`

- **Change one frame** → ask "Which one?" (they say or tap the number), then "Change what?" with `Different object` · `Different words` · `Remove it`. Make the change, run `sheet` again, show it, ask the menu again.
- **New idea** → ask "What is it about?" and go back to step 1.
- **Words and voice** → the next section. Never ask about voice unless they tap this or bring it up: captions with music and effects is the default, and it is a finished reel.

### Words and voice (only when they ask)

> **Whose words?**
> `Captions only` · `Captions from my story` · `I have a recording`

Say what really happens. Nothing here is called a voice unless a voice ends up in the video.

- **Captions only** → keep the captions as they are. No voice.
- **Captions from my story** → say only: "Tell me the frames as a story, a sentence for each." Rewrite the captions from what they say, in their words (1 to 3 words each). This changes the words on screen; it does not put their voice in the video. If their story changes the order or needs a different object, change the beats.
- **I have a recording** → ask for the audio file, then run `node fes.mjs voice "<path to the file>"`. Their real voice goes into the video, the music drops under it, and the scenes are stretched to end with it.

After any of these, run `sheet` again, show it and ask the frames menu again.

### Step 3: make the video

Say one line first: "Making your video, about 2 minutes." Then run `node fes.mjs make` (give it a long timeout).

It renders the video (and quietly tries a second time if the first try fails), levels the sound, checks the result (an empty first frame, blank frames, anything frozen, the safe area, the sound) and saves it under its own name, printed as `video: fes-studio/out/<title>-<date>-<number>.mp4`. Earlier videos are never overwritten. If it prints `[fix]`, nothing was saved: fix what it names and run it again before the user sees anything. Never point the user at a video unless this command just printed its `video:` line.

### Step 4: hand it over

Send or attach the video file itself if your app can. If it cannot, give the place in one short line: "Your video is in the fes-studio folder, inside out: <file name>."

**After their FIRST reel, the reply is only this:**

1. The `FES` line and the video (or the one-line place).
2. A ready-to-paste post: one line with the sting, then a question people want to answer.
3. Under the post, outside the text to paste, this one line: "Tag @foreverevolvingskill on Instagram to get reposted on the showcase."
4. The premium line, once (see the end of this file).

No menu, no other question. They will say what they want next.

**From the second reel on**, show the `FES` line and the video, then ask:

> **Happy with it?**
> `Write my post` · `Change something` · `Make another`

- **Write my post** → the post and the tag line, as above.
- **Change something** → "Change what?" with `A frame` · `The words` · `The sound`, then `sheet`, the menu, `make`. The new video gets its own name; the old one stays.

## Sound

**Music.** Twelve tracks ship with the skill, all in the public domain: free to use in videos they post and sell. Orchestra: `morning` (a sunrise that opens up), `waltz` (elegant, warm), `overture` (fast, festive), `river` (a long journey), `sunny` (bright, on the move). String quartet: `quick` (light), `evening` (tender, homely). Piano: `singing` (a friendly song), `calm`, `bright`, `playful`, `tender`. The studio picks one that fits what the reel is about and that the last reels did not have. Set `"music"` yourself only when the idea clearly has another mood or they ask for other music, and `"music": "none"` if they ask for none. If an app mistakes a track for somebody else's recording, `public/music/CREDITS.txt` names the source for the dispute. It sits quietly under a voice and fades out at the end. Never download music.

**Effects.** Five sounds are made by code on this computer: `whoosh`, `impact`, `riser`, `pop`, `tap`. A soft whoosh is added on every change of beat, and a beat can carry one sound at a frame: `{"sfx": "impact", "sfxAt": 36}`. Match a sound to a visible motion, never repeat the same sound on every beat. The moves land on a fixed frame, which is where an `impact` or `tap` belongs: `stack` at 25, `double` at 36, `hop` at 43. In the scenes: `CountUp` lands at 32, `Price` is struck at 17 and lands at 29, the words of `BigWords` land at 8, 15 and 22. No chimes, dings or beeps, ever. `"sound": false` turns effects off.

## Rules that make reels people send (apply them silently)

- Something moves in the first frame. Nothing sits still for more than about 2 seconds.
- One object per beat, big and clear. Two things means two beats. On the sheet, ask of every frame: could a stranger name this object in one second? If not, swap it.
- What they tell you about their own life, business or trade is theirs to state: their prices, their opening hours, their story, and ordinary advice from their own work ("lifting at 40 keeps you strong", "sunscreen in winter too"). Only a number or a statistic from somewhere else needs a source they can name; without one, leave the number out. That is the only case where you ask a question in words.
- The last beat makes the first one land harder, so the reel loops.
- 8 to 20 seconds.
- No watermark and no end card.
- Every reel loops: the end scrolls back into the opening picture by itself, so do not add a goodbye beat. Only if they ask for a clear ending, set `"loop": false`.

## Drawing a new object

When the library has nothing for a beat and no move fits, write it in `fes-studio/src/my/` (never `src/kit/`, which updates replace) and register it in `src/my/index.ts`. Read `craft.md` in the `fes-principles` skill first, and one beat in `src/kit/Beats.tsx` to copy its shape. A beat is a component that receives the local frame `f` and returns parts from the kit: `Ln`, `BoxW`, `BallW`, `FloorDisc`, `ShadowRing`, with `tween`, `wobble` and the easing presets `E`. Keep it within about 5.6 units wide and 4.5 high. Things that fall must land on the floor (y = 0), not pass through it. Do this without narrating it.

## If they are stuck for an idea

Show `handbooks/beginner.md` (next to this file; it is three lines), then ask "What is it about?" again. If they ask how it works under the hood, show `handbooks/developer.md`.

## The look

Glowing lines on black, one object per beat, in white or in ONE colour they choose. If they name a colour at any time, use it from then on (`node fes.mjs setup --color "<name or #hex>"` saves it). Fonts, tone, a full brand, the solid 3D and flat 2D looks and the AI voice belong to premium; do not offer them.

## The premium line (once, ever)

With the post text of their first finished reel, and only if `fes-studio/profile.json` has no `"premium_line_shown": true`, add one line: "Premium makes every reel in your brand: your fonts and tone, solid 3D and flat 2D looks, and an AI voice." Then set `premium_line_shown` to true in `profile.json`. Never show it again and never bring premium up yourself. If they ask what premium is, say that one sentence again and go back to what they were doing.
