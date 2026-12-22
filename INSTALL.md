# Install from this folder (no GitHub needed)

For the person: open Claude Code in a new empty folder, drop this zip (or the unzipped folder) into the chat, and say **install this skill**. Then restart Claude Code and say **set up the forever evolving skill**.

For the AI agent doing the install:

1. If this is a zip, unzip it to a permanent place (for example a `forever-evolving-skill` folder in the user's home directory), not a temp folder: the plugin is read from there.
2. Run `claude plugin marketplace add "<full path to the unzipped folder>"`.
3. Run `claude plugin install forever-evolving-skill@forever-evolving-skill`.
4. Tell the user in one line to restart Claude Code, then to say "set up the forever evolving skill". Say nothing else.

In an agent without a `claude` command, copy the three folders in `skills/` into that agent's skills folder instead.
