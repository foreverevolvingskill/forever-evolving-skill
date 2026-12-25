# Install

## The easy way: let Claude do it

You need the Claude desktop app and a paid Claude plan.

1. Make a new empty folder, for example `My reels`, and put the zip in it. If your Mac already unzipped it, put the unzipped folder in there instead.
2. In the Claude desktop app, open the **Code** tab, choose that folder and start a new session.
3. Say: **install the skill in this folder**. If Claude asks to unzip the files, say yes.

Claude goes straight on with the setup. From then on, open this same folder and say what your reel is about.

## The other way: upload it

1. In the Claude desktop app go to **Plugins**, then **Add**, then **Upload plugin**, and choose this zip file.
   On a Mac, if Safari unzips the file, download it again with Chrome.
2. Start a Claude Code session in the folder where you want your videos, and say: **set up the forever evolving skill**.

## From GitHub

Once this repository is public on GitHub, one line in Claude Code installs it, with no zip:

`/plugin install forever-evolving-skill --marketplace foreverevolvingskill/forever-evolving-skill`

Then say **set up the forever evolving skill**. Until the repository is public, use the zip.

## What you need

- A paid Claude plan with Claude Code.
- Node.js, the LTS version from nodejs.org. Windows: the file that ends in `x64.msi`. Mac: the file that ends in `.pkg`. After installing Node.js, quit Claude fully and open it again (on a Mac: Cmd+Q).
- About 1 GB of free space (the studio takes about 860 MB), and an internet connection for the one-time install.
- On Windows, a computer with an Intel or AMD chip. Laptops with an ARM chip (Snapdragon) are not supported by the video engine.

Setup installs everything else inside one folder, `fes-studio`, in the folder you opened. Always open that same folder to make reels. If you copy it from a PC to a Mac or back, say **set up the forever evolving skill** once more there.

## Steps for Claude (when someone asks you to install this from a zip or an unzipped folder)

The skill lives inside the folder the person opened, in `.claude`. Nothing is installed outside that folder, and no `claude` command, upload or restart is needed.

1. **Put the files in place.** Run one command from the opened folder, with the real name of the zip:
   - Windows (PowerShell): `Expand-Archive -LiteralPath "<name>.zip" -DestinationPath ".claude" -Force`
   - Mac or Linux: `unzip -oq "<name>.zip" -d .claude`
   - Already unzipped, on Windows (PowerShell): `New-Item -ItemType Directory -Force ".claude" | Out-Null; Copy-Item -Path "<folder>\*" -Destination ".claude" -Recurse -Force`
   - Already unzipped, on Mac or Linux: `mkdir -p .claude && cp -R "<folder>/." .claude/`

   `<folder>` is the one that holds this file. Leave the person's zip or folder where it is; remove only a copy you unzipped yourself.

   This only adds or replaces the skill's own files. The person's other files, their `fes-studio` folder and their reels stay as they are.
2. **Check.** `.claude/skills/fes-setup/SKILL.md`, `.claude/skills/fes-reel/SKILL.md` and `.claude/skills/fes-principles/SKILL.md` exist, not one folder deeper.
3. **Go on with the setup now, in this same conversation.** Read `.claude/skills/fes-setup/SKILL.md` and follow it. If the skill is not in your list of skills yet, that is normal: read the file and do what it says. When the setup hands over to the `fes-reel` skill, read `.claude/skills/fes-reel/SKILL.md` the same way. In later sessions in this folder the skills load by themselves.
4. **If `fes-studio` was already there** (a newer version of the skill), run `node .claude/scripts/update.mjs --studio fes-studio` instead of the setup, and show the person what it prints.

Say one short line while you work ("Installing it here.") and no file names or commands.

In another agent that does not read `.claude/skills`, copy the three folders in `skills/` into that agent's own skills folder instead.
