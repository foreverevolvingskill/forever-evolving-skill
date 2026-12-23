---
name: fes-setup
description: One-time setup for the Forever Evolving Skill. Asks one quick question, installs the reel studio in the user's folder with one command, and proves it works with a first preview. Use when the user says "set up", "install the skill", "get started", "first time", or when another Forever Evolving skill needs the studio and the `fes-studio` folder does not exist yet.
---

# Forever Evolving Skill: setup

The user may be opening a coding tool for the first time. Do the work for them. Never ask them to type a command, and never show them one.

## How you talk during setup

One short line, a picture when there is one, and up to four buttons. No explanations, file paths, version numbers, licence notes or install warnings. Fix problems silently and speak in one short sentence only if you are stuck.

Buttons: use your question tool (in Claude Code `AskUserQuestion`), labels of 1 to 5 words, the likeliest first. Anything they say in their own words counts as an answer. With no question tool, print the choices as `1` `2` `3` and accept a number or free speech.

## The three steps

If `fes-studio/.fes/ready.json` exists, run `node fes.mjs setup` inside `fes-studio` with no options, say "You are set up." and stop. It ends at once when all is well, and installs the video engine again if the folder was copied from another kind of computer (a PC to a Mac, for example).

### 1. One question

> **Pick your colour**
> `White` · `Gold` · `Neon blue` · `Hot pink`

Any colour they name is fine. If they already said a colour, or said "just set it up", skip the question and use white.

### 2. One command

Say once: "Setting up. This takes 5 to 10 minutes, and only this once."

From the user's project folder (the folder the conversation is in), run one command. The path is the `studio` folder next to this file:

`node "<folder of this file>/studio/fes.mjs" setup --color "<their colour>"`

The colour is a name (`white`, `gold`, `blue`, `pink`, `orange`, `green`, `red`, `purple`) or a hex code such as `"#39A0FF"`.

It copies the studio to `./fes-studio`, installs it, makes the sound effects, checks everything and draws the first preview. It can run for up to 10 minutes: give it your longest timeout, or run it in the background and wait. **If it is cut off, run the same command again; it carries on where it stopped.** If `node` itself is missing, tell them to install the LTS version from nodejs.org (Windows: the file that ends in x64.msi; Mac: the file that ends in .pkg), then quit Claude fully and open it again (on a Mac: Cmd+Q), and come back. That is the only thing they must do themselves.

It prints four progress lines and a last line with the preview. Do not relay anything else it prints.

### 3. Show it and hand over

Show the last progress line (the one that says `studio ready`) and the picture `fes-studio/out/frames/sheet.png`. It shows how the skill works in four frames, in their colour. Then ask:

> **What is your first reel about?**

Give three example buttons that fit what you know about them (for example `My business` · `A story of mine` · `A fact I like`), and hand what they say to the `fes-reel` skill. If they tap an example, ask "Tell me one thing about it."

## Changing things later

They never have to come back here. When they say a lasting wish at any time, save it and carry on:

- A colour ("make it orange") → `node fes.mjs setup --color orange` inside `fes-studio`. It is saved as `color` in `fes-studio/profile.json`.

## If something fails

The command prints `[fix]` and one plain line. Do what it says and run the same command again. Tell the user plainly, in one sentence, only if you cannot fix it.

## Good to know (for you, not to be recited)

- Windows laptops with an ARM chip (Snapdragon) are not supported by the video engine. Setup says so before it installs anything.
- Remotion, the video engine underneath, is free for individuals and for companies of up to three people. Bigger companies need their own Remotion licence (remotion.dev/license). Say this in one line only if they say they work at a larger company.
- The studio needs about 860 MB, in the folder it was set up in. If they open another folder later, point them back to this one instead of installing twice.
- Works in any AI coding agent that can read this folder and run commands. Tool names differ between agents; the steps do not.
