---
name: fes-setup
description: One-time setup for the Forever Evolving Skill. Installs the reel studio (a small Remotion project) in the user's folder, asks two quick questions, and proves it works with a first preview. Use when the user says "set up", "install the skill", "get started", "first time", or when another Forever Evolving skill needs the studio and the `fes-studio` folder does not exist yet.
---

# Forever Evolving Skill: setup

The user may be opening a coding tool for the first time. Do the work for them and show progress. Never ask them to type a command.

## How you talk during setup

Each reply is the progress line, pasted exactly as `fes.mjs` printed it, plus only what the step below names (the checklist once, the preview once, one question with buttons). No explanations, file paths, version numbers, licence notes or install warnings (npm prints "vulnerabilities" lines on every install; they are not the user's problem). Fix problems silently and speak in one short sentence only if you are stuck.

Buttons: use your question tool (in Claude Code `AskUserQuestion`), up to four choices, labels of 1 to 5 words, the likeliest first. Anything they say in their own words counts as an answer. With no question tool, print the choices as `1` `2` `3` and accept a number or free speech.

## The five steps

If `fes-studio/node_modules` already exists, setup is done: say so in one line and stop.

Check Node first with `node -v`; version 18 or newer is needed. If it is missing, tell the user to install the LTS version from nodejs.org and come back. That is the only thing they must do themselves.

Copy the `studio/` folder next to this file to `./fes-studio`. **Every command from here on runs inside `fes-studio`.** Start with `node fes.mjs start 5 "setting up"`. After each step run `node fes.mjs step <n> "<label>"` with the label given below and paste the line. The timer in it is real; never write a time yourself.

| Step | Do | Label | Say or show |
|---|---|---|---|
| 1 | `npm install`. Before starting, say once: "This first install takes 5 to 10 minutes. You only do it once." | `installed` | the progress line |
| 2 | `node sound.mjs`, then `npx tsc --noEmit`, then `node check.mjs` | `checked` | the progress line and the checklist output, as printed |
| 3 | The two questions below | `about you` | the questions |
| 4 | `node frames.mjs` (the first run downloads a small browser and can take a few minutes; say "Almost there, one last download." before it) | `first preview` | the progress line and `out/frames/sheet.png` |
| 5 | `node fes.mjs done "studio ready"` | (done) | the finished line and the last menu |

Never relay what commands print (install notices, render progress, warnings) except the lines named above.

The preview is rendered once, in step 4. It is a picture of how the skill works, one frame per step (say one idea, see it as frames, tell the story, get your reel).

## Step 3: two questions

**Screen 1**

> **How do you want to start?**
> `Tap quick answers` · `Talk to me instead` · `Skip, just make a reel`

- **Talk to me instead** → say only: "Tell me who you are and what you want to make videos about." Fill the profile from what they say; guess sensibly where they said nothing, and do not ask follow-ups.
- **Skip** → write the defaults (creator) and go on.

**Screen 2 (if they tap): one card, one submit**

| Tab | Question | Choices |
|---|---|---|
| Level | How new are you to this? | `Brand new` · `I make videos already` · `I'm a developer` |
| Topics | What will you make videos about? (several allowed) | `My business` · `Stories from my life` · `Facts and how things work` · `Something else` |
| Colour | Pick your colour | `White` · `Gold` · `Neon blue` · `Hot pink` (or any colour they name) |

Save to `fes-studio/profile.json`: `{"level": "beginner", "topics": ["my business"], "color": "#F4F7FF"}`. `level` is `beginner`, `creator` or `developer`. `color` is white `#F4F7FF`, gold `#F0B93A`, neon blue `#39A0FF`, hot pink `#FF4FA3`, or what they named. Before step 4, copy `color` into `fes-studio/reel.json`.

Copy the matching handbook from the `fes-reel` skill's `handbooks/` folder (`beginner.md`, `creator.md` or `developer.md`) to `fes-studio/HANDBOOK.md`.

## The last menu

> **Ready. What now?**
> `Make my first reel` · `Show me how` · `Later`

- **Make my first reel** → ask "What is it about?" and hand over to `fes-reel`.
- **Show me how** → show `fes-studio/HANDBOOK.md` as it is (one short page), then ask again.

## If something fails

Read the error, fix what you can, and re-run the step. Tell the user plainly if you could not fix it and what the error said. A black preview usually means the graphics backend: retry with the environment variable `REMOTION_GL=swangle`.

## Good to know (for you, not to be recited)

- Remotion, the video engine underneath, is free for individuals and for companies of up to three people. Bigger companies need their own Remotion licence (remotion.dev/license). Say this in one line only if they say they work at a larger company.
- Works in any AI coding agent that can read this folder and run commands. Tool names differ between agents; the steps do not.
