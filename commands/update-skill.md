---
description: Update the Forever Evolving Skill to the newest version and refresh the studio kit
---

Update the Forever Evolving Skill for the user. Keep it short and friendly; they may never have used a terminal.

1. Read the installed version from the `VERSION` file at the plugin root (two folders above this command file's folder is not guaranteed; find it with the plugin root you were loaded from).
2. Run `claude plugin marketplace update forever-evolving-skill`, then `claude plugin update forever-evolving-skill@forever-evolving-skill`. If a command is not available in this app, tell the user to open `/plugin`, pick the marketplace and choose Update.
3. Read `VERSION` and the top entry of `CHANGELOG.md` again. If the version did not change, say "You are on the newest version" and stop.
4. If the current project has a `fes-studio` folder, refresh only the files the skill owns: copy `skills/fes-setup/studio/src/kit/*`, `frames.mjs`, `fes.mjs`, `check.mjs`, `sound.mjs`, `objects.mjs`, `package.json` and `remotion.config.ts` from the plugin over the ones in `fes-studio`. Never touch `fes-studio/src/my/`, `reel.json`, `public/` or `out/`: those are the user's work. If `package.json` dependencies changed, run `npm install` in `fes-studio`.
5. Tell the user in three lines: old version, new version, and what is new (from the changelog). A restart of the app may be needed for new skills to load; say so.
