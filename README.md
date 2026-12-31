# Multiplication practice

A calm, untimed app for learning the 0–12 times tables, in English and Hebrew. The whole app is one file, `index.html`. It works offline, needs nothing installed, and doesn't save or send anything.

## Open it

Double-click `index.html`. It opens in your web browser. Choose **English** or **עברית** at the top, then pick an activity from the main menu. The **Main menu** button brings you back at any time, and your place is kept.

At the top of every screen:

- **Play music**, which then becomes **Mute music** and **Unmute music**, with a volume slider. Music never starts by itself. The tune was written for this app and is played by the browser, so there is no audio file.
- **Motion on / off**, which holds the moving pictures still. It starts off if your device asks for reduced motion. In the walking game the characters still move when you move them.

## If music is silent

Tap **Play music**. During startup you can cancel. If the browser rejects playback or the audio clock stalls for about four seconds, use **Retry music**. Switching away pauses the music. Returning asks the browser to resume only if you had music on.

If the button says **Mute music** but you hear nothing, open **No sound?**. Check the game's volume slider, media volume, Silent mode on iPhone, and whether audio is routed to headphones or another device. For a link opened inside an app, try opening it directly in Safari and tap **Play music** again. The page can detect an advancing audio clock but cannot confirm sound at the speaker.

For an iPhone check, note the iOS version, browser or in-app viewer, exact button text after tapping and after four seconds, and whether headphones or speakers are in use. Try mute and unmute, then switch apps and return, and lock and unlock the screen. Check that manually muted music stays muted. Repeat in Hebrew and from the game's pause screen.

## What's inside

- **Practice:** Mello keeps you company while you choose one table or a mix, check answers, retry freely, and open a hint that builds the answer as repeated addition. Questions you needed help with come round again. A right answer gets a little dance.
- **Mello's World Adventure - Maths Edition:** a gentle 2D platform game (see below).
- **Self-test:** optional, 5 or 10 questions, no timer. The score comes at the end, with a way to work out each missed question and a button to try just those again.
- **Times tables:** the full 0–12 table, or one table as a list.

Progress lasts until you reload or close the page.

## How to play Mello's World Adventure

Mello travels from place to place. Each ends at a river such as "3 groups of 4 planks wide". Jump up into the bundle with the right total to bridge it. A wrong bundle or a fall in the water costs nothing. Stars are optional. The first time you open the game, a short **Tutorial** lets you try each move. Skip it if you like, and open it again with the **Tutorial** button.

**Three journeys.** Choose one above the game. Each starts with easier sums and builds up.

| Journey | Rivers | Sums |
|---|---|---|
| Short | 6 | Answers up to 20, such as 3 × 4 |
| Longer | 9 | Answers up to 50, such as 6 × 7 |
| Grand tour | 12 | Answers up to 144, such as 7 × 8 and 12 × 12 |

The game opens on the short journey. When Mello reaches home, a button offers the next journey up. If you change journey partway, choose the first one again, or use the button below the game, to go back to where you were. You can do that until you pick a bundle on the new journey.

Hints on the bigger sums use an easier fact: 7 groups of 8 is 5 groups of 8 and 2 more groups, and 9 groups is one less than 10 groups.

**Balloons (double jump).** Jump, then jump again in mid-air, and Mello floats on balloons. Hold the second press to rise and let go to drift down. Float up to the cloud marked **?** for a picture clue. Balloons can't cross a river until its bridge is ready, so the sum still matters.

**Pause and restart.** Press **Pause** on the scene, or P or Esc. From there you can resume, restart, mute the music or go to the main menu. A restart can be undone with the button below the game.

**One player**

| | Keyboard | Touch |
|---|---|---|
| Walk | ← → (or A, D) | ← → buttons |
| Jump | ↑, Space or W | Jump button |
| Balloons | Press jump again in the air, hold to rise | Tap Jump again in the air, hold to rise |
| Choose a bundle | Jump into it | Jump into it, or tap it |

**Two players, on this device.** You share one screen and keyboard, or one phone or tablet. This is not online play. Every river needs both players.

| | Player 1: Mello finds the right bundle | Player 2: Sunny the bird lays the bridge |
|---|---|---|
| Keyboard | A, D to walk, W to jump, W again for balloons | ← → to fly, ↓ to drop a group (or sing a hint before the bundle is found) |
| Touch | Left half of the controls | Right half of the controls |

**Step by step, no action.** The same journey with ordinary buttons, for one player or two taking turns. It's the best choice with a screen reader or switch device, and it's selected automatically if your device asks for reduced motion.

If the keyboard doesn't move Mello, click or tap the scene first.

## Share it

A file on your computer is **not a web link**. An address that starts with `file://` only works on your own device.

**Send the file.** Send `index.html` as an attachment, by AirDrop, or on a shared drive. You can rename it, for example to `multiplication.html`. If a mail or chat app blocks HTML files, zip it first.

**Send the web link.** Anyone with this link can open the game, without an account:

- English: <https://softerhello.github.io/multiplication-practice/>
- Hebrew: <https://softerhello.github.io/multiplication-practice/#he>

The website is published from the public GitHub repository [SofterHello/multiplication-practice](https://github.com/SofterHello/multiplication-practice). Read "Mello artwork" below before sharing it widely.

**Update the website.** Changing `index.html` on your computer does not change the website. Upload the new `index.html` to the `main` branch of that repository, replacing the old one. The website then updates by itself, usually within a minute or two. Replace `static-host/index.html` with the same file too: the website doesn't use it, but one of the tests checks that the two match.

**Take the website down.** In the repository on GitHub, open **Settings**, then **Pages**, and choose **Unpublish site** from the menu beside the site's address. The next change to `main` would publish it again. The files stay visible in the repository while it is public.

**The claude.ai copy.** The game was also shared as a [claude.ai page](https://claude.ai/artifact/GezXvcP7aj1Fxh5PR95Ah8) on 31 December 2026. GitHub updates don't reach it. To stop sharing it, open it while signed in to claude.ai, click **Shared**, and choose **Only people invited**.

**Or use another host.** `index.html` also works on any static web host, such as Netlify or Cloudflare Pages. Most need an account, and most free sites are public to anyone with the address. Upload `index.html` to the top folder, keep that name, and share the address the host gives you. The app needs no server, database or domain name.

Add `#he` or `#en` to the end of the address to open it in that language.

## Open it on a phone or tablet

Apps handle HTML attachments differently, and many show a preview in which buttons don't work. If that happens, save the file and open it in a browser:

- **Android:** save it to Downloads, open it from the Files app, and choose Chrome or another browser.
- **iPhone or iPad:** save it to the Files app, then try opening or sharing it to a browser. iOS often shows only a preview of local HTML files, so a hosted web link is the dependable way.

## Mello artwork

The idle, run, jump, balloon and dance sprites are copied unchanged from `games/mello/pixel` in the SofterHello project and embedded in `index.html`. That source within the project is known. **Independent rights to redistribute the artwork have not been verified**, so check that before sharing the app publicly. Sunny the bird and the scenery were drawn for this app. Place pictures are your device's own emoji.

## Test it

The app needs no tools. If you have Node.js, you can check the maths, scoring, game rules and wording with:

```bash
node --test tests/*.test.js
```

The music tests simulate browser states and check that `static-host/index.html` matches the game. They do not test speaker output.
