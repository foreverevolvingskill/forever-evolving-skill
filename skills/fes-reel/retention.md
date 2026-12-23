# What makes a reel held and sent (apply silently)

Tags: STRONG = a platform said it or peer-reviewed work shows it. MODERATE = several data sets agree. WEAK = craft advice with no proof. Treat WEAK and MODERATE rules as defaults the user's own results can overturn.

| # | Rule | How to check | Evidence |
|---|---|---|---|
| 1 | Before building, name who a viewer would send this to, and why. If there is no answer, change the idea | One line in your plan | STRONG |
| 2 | It must make sense with the sound off: every claim is on screen as words | Read the sheet without the voice | STRONG |
| 3 | Each reel differs from the last one in objects, order and opening | the "last reels" lines of `node fes.mjs plan` | STRONG |
| 4 | Keep the look clearly stylised. Never make something that could pass as real footage | Look at the sheet | STRONG |
| 5 | Judge a kind of reel on five or more, never on one | Results log | STRONG |
| 6 | Frame 0 shows the subject and it is already moving | First frame is not empty | STRONG that the first 3 seconds decide; WEAK on the fix |
| 7 | Captions for every spoken word | Captions exist | MODERATE |
| 8 | Text and subject inside the safe box | Sheet | MODERATE |
| 9 | As short as the idea allows, between 8 and 30 seconds | Sum of beat frames | MODERATE, sources disagree |
| 10 | The opening holds one concrete thing: a number, a place or an object | Beat 1 caption | WEAK |
| 11 | The payoff starts right after the opening | Beat 2 | WEAK |
| 12 | No outro. The last beat leads back into the first | Last frame against first | WEAK |

Facts behind the rules: Instagram's head called sends per reach one of the most important signals. In one large data set about two in three plays were swiped away within three seconds. About half of Instagram video is watched muted. Platforms act against videos that look made from one template, which is why rule 3 is a safety rule and not only taste.

Nothing reliable exists yet on cut speed, word-by-word caption highlights, trending against original sound, or posting time. Do not state rules about those as facts.

## The variation guard

`node fes.mjs plan` (inside `fes-studio`) prints the last five reels: what each opened with, its objects in order and its music. A new reel must not open with the same object, reuse the same order, or start with the same kind of caption. `node fes.mjs make` records every finished reel by itself.
