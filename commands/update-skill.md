---
description: Show your Forever Evolving Skill version and update to the newest release of your channel
---

Update the Forever Evolving Skill. Say almost nothing: paste what the script prints and stop.

1. Run `node scripts/update.mjs` from the skill's root folder (the folder that holds `VERSION`).
2. Paste its output exactly. It is one line with the version and channel, plus three lines on what got better when there was an update.
3. If it updated and the current project has a `fes-studio` folder, refresh only the files the skill owns: copy `skills/fes-setup/studio/src/kit/*`, `frames.mjs`, `fes.mjs`, `check.mjs`, `sound.mjs`, `objects.mjs`, `qa.mjs`, `finish.mjs`, `history.mjs`, `package.json` and `remotion.config.ts` over the ones in `fes-studio`. Never touch `fes-studio/src/my/`, `reel.json`, `profile.json`, `public/` or `out/`. If `package.json` dependencies changed, run `npm install` there.
4. If the skill was installed as a Claude Code plugin from a marketplace, also run `claude plugin marketplace update forever-evolving-skill` and `claude plugin update forever-evolving-skill@forever-evolving-skill`, and say in one line that a restart loads it.

Do not explain channels, do not mention premium unless the script did.
