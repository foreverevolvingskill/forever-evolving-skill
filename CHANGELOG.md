# Changelog

Newest first.

## 1.6.1
- If your computer goes to sleep while a reel is being made, the studio notices when it wakes up and starts that reel again by itself. Before, it could wait for ever without a word.

## 1.6.0
- Music: eight new recordings with a real orchestra, a string quartet and a piano join the four piano tracks. The studio picks one that fits what the reel is about, and the last reels never share one. All are in the public domain, so you can use them in videos you post and sell.

## 1.5.0
- Three more small businesses can tell their story. A burger place: the bar, a burger that drops together layer by layer, and a hand that strikes the old price on a chalkboard. A taxi: the airport pick-up, the ride through the city and a meter that locks your price. A furniture shop: the showroom, a sofa with a sleeping cat, and two movers who carry it in.
- New scenes: `Burger`, `Board`, `Sofa`, `Airport`, `Ride` and `Meter`. `Shop`, `Delivery` and `Order` now draw what you sell.

## 1.4.0
- A second way to install: besides uploading it under Plugins, you can also put the zip in a new folder, open the folder in Claude and say "install the skill in this folder".
- Four new scenes that tell the story of a small shop: `Shop` (your shop front with your name on it and a cat in the window), `Bouquet` (flowers spring out of the paper and a bow ties itself), `Delivery` (a rider on a bike) and `Order` (a hand taps the button on a phone).
- They work for any shop: name the icons of what you sell.

## 1.3.2
- No change you can see. The version number stays in step with premium.

## 1.3.1
- Cars drive in, straight ahead, and stop.

## 1.3.0
- Every reel now loops: the end scrolls back into the opening picture, and the check looks at it. `"loop": false` turns it off.
- A finished check can no longer hold up your video if it is slow to close.

## 1.2.1
- On a Mac, the sound tool now starts from its own folder with its own libraries, the way the video engine starts it.
- If the sound tool cannot start, the message says so, instead of blaming your video or your recording.
- A studio folder copied from a PC to a Mac (or back) is noticed, and setup installs the right video engine. Your reels and settings stay.
- If your computer needs the software graphics path, setup remembers it for every reel.
- Clearer install guide: which Node.js file to take, restarting Claude after it, and the real size of the studio (about 860 MB).
- `/update-skill` names the right button: `/plugin`, **Installed**, **Update now**.

## 1.2.0
- Ready scenes that show your own thing. Say "we got 38 new clients", "it was 40, now it's 25" or "sales went from 3 to 9".
- `CountUp`: a number that counts up to its value and lands, written the way you say it (38%, €1,200, 4.9).
- `BigWords`: one to three huge words that fill the frame.
- `Price`: the old price is struck out and the new one pushes it away.
- `LineChart`: a simple line that draws itself, with a label at the start and at the end.
- A wrong value gets one plain line that says what to type instead, before anything is drawn.
- An object name that does not exist is now caught before the sketchboard, also when it starts with a capital letter.

## 1.1.0
- Ready objects now act instead of only turning. Six moves: a 3D prop can `hop`, `double`, `stack` or `drive`; an icon can `fly` or `beat`.
- Some objects move by themselves: a car drives, a plane or rocket lifts off, headphones and a heart keep time.
- A new ready beat, `Flower`: a flower that opens petal by petal.

## 1.0.0
- First public release. (Test builds before it were numbered up to 1.5.0; none of them was published.)
- Glowing-line reels in white or a colour you pick, over 7,000 ready icons, 3D props, piano music and sound effects.
- Big captions that stay on screen to the last frame. Long words shrink to fit.
- Clean scene changes: the old object leaves before the new one arrives.
- Every finished video keeps its own name. Nothing is overwritten.
- If a video fails to render, the skill tries again by itself and never shows you an old video as the new one.
- Setup asks one question. A reel takes three steps.
- "I have a recording" really puts your voice in the video.
- Plurals work when looking for objects ("dumbbells", "cars", "glasses").
