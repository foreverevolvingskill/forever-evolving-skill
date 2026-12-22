---
name: fes-setup
description: One-time setup for the Forever Evolving Skill. Installs the reel studio (a small Remotion project) in the user's folder and proves it works by rendering a first preview. Use when the user says "set up", "install the skill", "get started", "first time", or when another Forever Evolving skill needs the studio and the `fes-studio` folder does not exist yet.
---

# Forever Evolving Skill: setup

The user may be opening a coding tool for the first time. Do the work for them, say little, and show progress. Never ask them to type a command unless something truly needs their hands.

## What gets installed

A folder called `fes-studio` in the current project, copied from the `studio/` folder next to this file. It holds the wireframe kit, six ready beats, the preview-sheet maker and the progress bar. Nothing is installed outside that folder.

## Steps

1. **Check.** If `fes-studio/node_modules` exists, setup is done: say so and stop. Check Node with `node -v`; version 18 or newer is needed. If Node is missing, tell the user to install the LTS version from nodejs.org, then come back. That is the only thing they must do themselves.
2. **Copy** the `studio/` folder to `./fes-studio`.
3. **Start the progress bar:** `node fes-studio/fes.mjs start 4 "setting up"`. After each step below run `node fes-studio/fes.mjs step <n> "<what just finished>"` and paste the line it prints into your reply, exactly as printed. It carries the brand name, the bar and a timer measured from the real clock, so never write the time yourself.
4. **Install:** `npm install` inside `fes-studio` (step 1 of 4). This takes a few minutes the first time; tell them that once.
5. **Check the code:** `npx tsc --noEmit` inside `fes-studio` (step 2).
5b. **Sounds:** `node sound.mjs` inside `fes-studio` writes the five kit sounds. No download.
6. **First preview:** `node frames.mjs` inside `fes-studio` (step 3). It writes `out/frames/sheet.png`. Show that image to the user.
7. **Finish:** `node fes-studio/fes.mjs done "studio ready"` (step 4) and paste the line.

## How you talk during setup

Each reply is the progress line and nothing else. No explanations, file paths, version numbers, licence notes or install warnings (npm prints "vulnerabilities" lines on every install; they are not the user's problem, do not repeat them). Fix problems silently and speak in one short sentence only if you are stuck.

## The install guide (what to install, and for what)

Right after the copy step, run `node fes-studio/check.mjs` and paste its output as it is. It is a short checklist, one line per tool, saying what each one is for and whether it is already on this computer:

- **Node.js**: needed. Runs the studio that makes the reels.
- **Earphones + mic**: nice to have. For telling the frames as a story.
- **Blender**: optional. 3D characters and scenes, used by the full edition.
- **ffmpeg**: optional. Trimming and converting their own recordings.

If something optional is missing, ask once with buttons: `Skip for now` · `Help me install it` · `What is it for?`. The free edition works with Node alone, so never block on the optional ones. When helping to install, open the official download page for them and wait; do not download installers yourself.

## Getting to know them (after the studio works)

Two screens, never more. Use your question tool (in Claude Code `AskUserQuestion`); with no such tool, print numbered choices.

**Screen 1**

> **How do you want to start?**
> `Tap 4 quick answers` · `Talk to me instead` · `Skip, just make a reel`

- **Talk to me instead** → say only: "Tell me who you are and what you want to make videos about." Fill the profile from what they say; guess sensibly where they said nothing, and do not ask follow-ups.
- **Skip** → write the default profile (creator) and go on.

**Screen 2 (if they tap): one card, two questions**

| Tab | Question | Choices |
|---|---|---|
| Level | How new are you to this? | `Brand new` · `I make videos already` · `I'm a developer` |
| Topics | What will you make videos about? (several allowed) | `My business` · `Stories from my life` · `Facts and how things work` · `Something else` |

Save to `fes-studio/profile.json`: `{"level": "beginner", "topics": ["my business"]}`. `level` is `beginner`, `creator` or `developer`.

Then copy the matching handbook from the `fes-reel` skill's `handbooks/` folder (`beginner.md`, `creator.md` or `developer.md`) to `fes-studio/HANDBOOK.md`.

## When it is done

Show the preview sheet and ask:

> **Ready. What now?**
> `Make my first reel` · `Show me how` · `Later`

- **Make my first reel** → ask "What is it about?" and hand over to `fes-reel`.
- **Show me how** → show `fes-studio/HANDBOOK.md` as it is (it is one short page), then ask again.

## If something fails

Read the error, fix what you can (a blocked install, a missing browser download: Remotion downloads its own Chrome on first render and needs the internet once), and re-run the step. Tell the user plainly if you could not fix it and what the error said. A black preview usually means the graphics backend: retry with the environment variable `REMOTION_GL=swangle`.

## Good to know (for you, not to be recited)

- Remotion, the video engine underneath, is free for individuals and for companies of up to three people. Bigger companies need their own Remotion licence (remotion.dev/license).
- Works in any AI coding agent that can read this folder and run commands. Tool names differ between agents; the steps do not.
