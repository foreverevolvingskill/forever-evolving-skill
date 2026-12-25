![Forever Evolving Skill: Talk. Get a reel.](docs/banner.png)

# Forever Evolving Skill (free)

**Talk. Get a reel.**

You say one idea. The skill shows you a numbered frame for every scene. You say what to change, or just "love it". It makes a vertical reel in glowing lines, on your own computer.

<img src="docs/sketchboard.png" alt="A real preview from the skill: six numbered frames in glowing blue lines" width="360">

*A real preview the skill made.*

## Install (about 10 minutes, once)

1. Open the Claude desktop app. Go to **Plugins**, **Add**, **Upload plugin** and choose the zip.
   On a Mac, if Safari unzips the file, download it again with Chrome.
2. Start a Claude Code session in the folder where you want your videos.
3. Say: **set up the forever evolving skill**

You can also put the zip in a new empty folder, open that folder in Claude's **Code** tab and say: **install the skill in this folder**.

You need a paid Claude plan and Node.js, the LTS version from nodejs.org (Windows: the file that ends in `x64.msi`; Mac: the file that ends in `.pkg`). After installing Node.js, quit Claude fully and open it again (on a Mac: Cmd+Q). Setup tells you if anything is missing. The studio takes about 860 MB in that folder, so always open the same folder.

Windows laptops with an ARM chip (Snapdragon) are not supported by the video engine.

If you use Claude Code in a terminal, this line installs it from GitHub, with no zip:

`claude plugin install forever-evolving-skill --marketplace foreverevolvingskill/forever-evolving-skill`

Then start `claude` in the folder where you want your videos and go on with step 3.

## Make a reel

Say: **make a reel about why the first week of a habit is the hardest**

You get one picture with a numbered frame for every scene. Tap **Love it** or say what to change. About two minutes later the video is in `fes-studio/out/`, named after your idea and the date. Older videos are never overwritten.

## What you get

- Glowing-line reels in white or a colour you pick.
- Over 7,000 ready icons that draw themselves on, 32 small 3D props, seven animated beats.
- Four ready scenes for your own words and numbers: a number that counts up, huge words, a struck price and a line chart.
- Ten scenes that tell the story of a small business: a flower shop, a burger place, a furniture shop or an airport taxi, from the door with your name on it to a hand that taps Order.
- Music and sound effects, built in: twelve orchestra, string and piano recordings, picked to fit your business.
- Captions, or your own recording as the voice.
- No watermark.

**Premium** adds your brand: your fonts and tone, solid 3D and flat 2D looks, whole places such as a shop counter or a street, an optional AI voice, and new versions first.

## Update

Type `/update-skill`. It shows your version and how to get a newer one. If you installed from GitHub: type `/plugin`, open the **Installed** tab, pick this skill and choose **Update now**. If you used the zip: upload the new zip. If you installed it in a folder, put the new zip there and say **install the skill in this folder** again.

## Privacy

Your reels are made on your computer and nothing is uploaded: no story, no video, no analytics. The internet is used once, for the install (it downloads the video engine and a small browser).

## Licence

Free to use, including for your business. You may not sell or repackage the skill itself. See `LICENSE.md`.

- Remotion, the video engine, is free for individuals and for companies of up to three people. Larger companies need their own licence: remotion.dev/license
- Music, 3D props, icons and the caption font are free to reuse; see `THIRD_PARTY.md`.
- Reels made with AI tools may need an AI label on some platforms.

Tag **@foreverevolvingskill** on Instagram and your reel can be reposted on the showcase.

---

[foreverevolvingskill.com](https://foreverevolvingskill.com) · An independent product. Not made by or affiliated with Anthropic.
