---
description: Show your Forever Evolving Skill version, say how new versions reach you, and refresh your studio after you install a newer one
---

Say almost nothing: paste what the script prints and stop.

1. Find the skill's root folder: the folder that holds this file's `commands` folder (for an uploaded plugin it is `${CLAUDE_PLUGIN_ROOT}`; installed from a zip in the folder it is `.claude`).
2. From the user's project folder run `node "<skill root>/scripts/update.mjs" --studio fes-studio` (leave `--studio fes-studio` out if there is no `fes-studio` folder).
3. Paste its output exactly. It is the version, one line on how new versions arrive today, and one line about the studio.

The script downloads nothing: there is no download server yet. It only brings the `fes-studio` folder up to the version of the skill that is installed, code and props together, and it never touches the user's own beats, reels, settings or videos, and never moves anything to an older version. Do not delete, move or copy skill folders yourself, and do not promise an update the script did not report.
