# Install

## The click way (no terminal)

1. Open the Claude desktop app (or claude.ai). You need a paid Claude plan.
2. Go to **Plugins**, then **Add**, then **Upload plugin**.
3. Choose this zip file.
4. Open Claude Code in a new empty folder and say: **set up the forever evolving skill**.

## The one-line way (Claude Code)

If this skill is on GitHub: `/plugin install foreverevolvingskill/forever-evolving-skill`, then say **set up the forever evolving skill**.

## What you need

- A paid Claude plan with Claude Code.
- Node.js 18 or newer from nodejs.org. Setup checks this for you and tells you if it is missing.
- On Windows, Git for Windows (git-scm.com) is recommended.

Setup installs everything else inside one folder in your project, and tells you what is ready and what is optional.

## For an AI agent doing the install from an unzipped folder

1. Keep the folder in a permanent place, not a temp folder: the plugin is read from there.
2. Run `claude plugin marketplace add "<full path to the folder>"`.
3. Run `claude plugin install forever-evolving-skill@forever-evolving-skill`.
4. Tell the user in one line to restart Claude Code, then to say "set up the forever evolving skill". Say nothing else.

In an agent without a `claude` command, copy the three folders in `skills/` into that agent's skills folder instead.
