---
name: fes-principles
description: The 12 classic animation principles as one-object beats, with the object that proves each one. Use when choosing an object for a reel beat, when the user asks "which animation principle", "why does this look stiff", "make it feel alive", wants to learn or teach animation, or wants a reel that shows the principles themselves.
---

# Forever Evolving Skill: animation principles

Motion is what makes a reel feel expensive. These twelve principles come from the classic hand-drawn animation tradition and are common knowledge among animators. Each beat in a reel should prove one of them, and you should be able to name which.

Before writing or changing any motion, read `craft.md` (next to this file): the twelve principles as frame-by-frame recipes, bounce and easing, walks and runs, depth, and the checklist.

## Built-in beats (use the name in `reel.json` as `obj`)

| `obj` | Principle | What you see |
|---|---|---|
| `Bounce` | Squash and stretch | a ball stretches in the air and flattens on contact, keeping its volume |
| `Hammer` | Anticipation | a hammer pulls back and holds before it strikes |
| `Track` | Slow in, slow out | a linear ball next to an eased ball, with a spacing chart of dots |
| `Pole` | Follow-through | a jointed pole where each joint lags and rings after the stop |
| `Arc` | Arcs | a thrown ball leaving fading dots along a curve |
| `Timing` | Timing | a heavy box drops fast, a light balloon floats and sways |
| `Flower` | Follow-through | a flower opens petal by petal, then sways |
| `CountUp` | Slow in, slow out | a number starts gently, races and eases into its final value |
| `BigWords` | Exaggeration | words come in far too big and slam into place |
| `Price` | Anticipation | the pen draws back, strikes the old price, and the new one pushes it away |
| `LineChart` | Staging | one line draws itself; only the leading dot asks for attention |
| `Shop` | Secondary action | flowers spring up in front of the shop while the awning ripplesand a cat watches a bee |
| `Bouquet` | Slow in, slow out | flowers rush out of the paper and settle; the bow ties last |
| `Burger` | Squash and stretch | bun, cheese and patties drop onto each other; each one squashes and springs back |
| `Sofa` | Follow-through | the sofa lands first, its tag swings after it |
| `Airport` | Secondary action | the cab pulls up to a waving traveller while a plane climbs behind them |
| `Ride` | Follow-through | the cab leads, the case on its roof rocks after it, the city goes by |
| `Meter` | Anticipation | the number races up, holds, and a padlock drops shut on it |
| `Board` | Anticipation | the chalk draws back, strikes the old price and writes the new one |
| `Delivery` | Follow-through | the bike moves first, the flowers on it swing after it |
| `Order` | Anticipation | a hand comes in, draws back and taps; the phone answers |

## The object library

Over 7,000 icons are ready as objects. `node fes.mjs plan <word> <word> ...` inside `fes-studio` lists the ones that fit each word; use a name exactly as listed (`"obj": "icon:scissors"`, `"obj": "icon:tabler/razor"`). An icon draws itself on, arrives with a small overshoot and breathes during the hold. There are also ready 3D props (`"obj": "model:couch"`), small real models that land and turn slowly. Use an icon when the idea is a thing or a symbol, a 3D prop when one fits, and the animated beats above for actions (a hit, a throw, a fall).

## Not built yet (write them in `src/my/` when a reel needs one)

| Principle | Object and proof |
|---|---|
| Straight ahead and pose to pose | a line drawing itself next to keyframe ghosts |
| Secondary action | a walking cube with a tail that wags on its own |
| Solid drawing | a rotating cube whose lines keep perspective |
| Appeal | a simple creature face that blinks, eyes leading the head |

## Using a principle to tell a story

A principle is also a meaning. Pick the object by what the beat has to say:

| The beat says | Reach for |
|---|---|
| pressure, impact, a hit | `Bounce` |
| something is about to happen | `Hammer` |
| slow start, fast middle, effort | `Track` |
| consequences that arrive late | `Pole` |
| a journey, a trajectory, growth | `Arc` |
| heavy against light, two outcomes | `Timing` |
| a number of theirs | `CountUp` |
| one line that must land | `BigWords` |
| a lower price | `Price` |
| change over time | `LineChart` |
| a shop, what it sells, how it gets to you | `Shop`, then `Bouquet`, `Burger` or `Sofa`, then `Delivery`, `Order` |
| a taxi, a transfer | `Airport`, `Ride`, `Meter` |

## Look rules (glowing lines)

- Black background, glowing lines in white or in the one colour the user chose. Gold appears on the sketchboard and the progress bar.
- The camera sits above and in front, so the floor rings read as 3D. A slow turn per beat gives depth.
- At a change of beat the old object and the new one scroll up together like a strip of film, always the same distance apart, so they never cross. No hard cuts.
- Objects that touch must rest on each other. Nothing passes through anything, and every exit needs a cause.
