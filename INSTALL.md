# Install

1. Open the Claude desktop app. You need a paid Claude plan.
2. Go to **Plugins**, then **Add**, then **Upload plugin**, and choose this zip file.
   On a Mac, if Safari unzips the file, download it again with Chrome.
3. Start a Claude Code session in the folder where you want your videos, and say: **set up the forever evolving skill**.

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

## For an AI agent doing the install from an unzipped folder

1. Keep the folder in a permanent place, not a temp folder: the plugin is read from there.
2. Run `claude plugin marketplace add "<full path to the folder>"`.
3. Run `claude plugin install forever-evolving-skill@forever-evolving-skill`.
4. Tell the user in one line to restart Claude Code, then to say "set up the forever evolving skill". Say nothing else.

In an agent without a `claude` command, copy the three folders in `skills/` into that agent's skills folder instead.
