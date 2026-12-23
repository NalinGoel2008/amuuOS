# amuuOS

Birthday website starter. No build process or third-party dependencies.

## Run

Open index.html, or serve the folder locally (e.g. `python3 -m http.server 8000` from inside AmuuOS). Open http://localhost:8000. It also works with static hosting such as GitHub Pages. Use a local server for the most reliable media and notification persistence.

## Replace the three temporary icons

Ask Gemini for square PNGs with transparent backgrounds, then overwrite:

- assets/icons/edits.png
- assets/icons/letters.png
- assets/icons/arcade.png

No other code changes are needed.

## Project structure

- index.html — desktop and one reusable popup
- style.css — desktop, original popup artwork and responsive sizing
- frame-metrics.css — shared precise inner-frame alignment for the letter reader and Little Universe
- apps.js — app manifest and the notification revisions
- script.js — launch, back, close, popup scaling and notifications
- assets/ — original wallpaper, popup and font, plus temporary icons
- apps/arcade/whack-a-nalin/ — the original Whack-a-Nalin, locally bundled

## Blue notification dots

Each app and arcade entry has a revision in apps.js. Increase that revision (or add a new entry with revision: 1) when adding something new. An unread item shows a blue dot; opening it marks that revision as seen. Dots are remembered per browser using localStorage. Arcade's desktop dot also stays until its new game has been opened.

Edits still has an empty window. Letters now contains the new unread 15 Day Letter, with a separate scrollable reading pane.

Whack-a-Nalin retains the original website's game flow and artwork. Its frame is isolated in an iframe and unloaded on exit to stop its game timers. The soundtrack now belongs to the whole OS. The original ZIP had a 10-month slideshow in its working files; game code was recovered from the user's original public repository and game artwork from the ZIP's Git history. No slideshow videos or unrelated files are included. No live site has been published.

## Birthday countdown and global music

- `config.js` sets the countdown to January 7, 2027, 00:00 IST. It appears only above the apps on the home screen.
- The music is the **original track already supplied with Whack-a-Nalin**, identified by its embedded metadata as Animal Crossing: Let's Go To The City — "2 AM (Normal)". It was moved to `assets/music.mp3`, not downloaded anew. Replace that file with a track you have permission to host if desired.
- Music plays on the first permitted click or keypress and continues across apps, with a toggle on the home screen and popup toolbar. The embedded Whack-a-Nalin no longer plays a competing soundtrack. Browsers may restrict autoplay.
- Media hosted on public GitHub Pages is publicly accessible; only publish media you have permission to share.

## Amuu's Little Universe

The new Arcade game is in `apps/arcade/little-universe/`. Use WASD, all four arrow keys, or move the pointer to steer the animated ship around the lower part of the field. Hold Space, click and hold, or drag and hold on a touchscreen to shoot. Amuu has three hearts: collisions cost one heart and grant a brief invulnerability shield, so one impact cannot take multiple lives. At zero hearts, retry from the last unlocked memory with three hearts, or restart the whole journey. Flaming asteroids move faster, and some ordinary or flaming asteroids carry Nalin's original sprite. Shooting those asteroids triggers the original KABOOM artwork and a little rotating Nalin reaction. The game briefly allows the explosion to play, then pauses for each memory reveal, and a special final asteroid reveals the number of days left until Amuu's birthday, based on the same live date as the desktop.

Replace the five placeholder JPG files inside `apps/arcade/little-universe/assets/`:

| Hit | Filename | Suggested photo |
| --- | --- | --- |
| 3 | memory-03.jpg | Baby Amuu |
| 7 | memory-07.jpg | Little Amuu |
| 12 | memory-12.jpg | Primary school |
| 18 | memory-18.jpg | Ninth grade |
| 25 | memory-25.jpg | When we met |

Edit the captions/titles or hit thresholds in `memories.js`. At hit 30, the final pink asteroid bursts, the galaxy fades, and the days-to-go text grows out of the asteroid toward the centre. Its text updates based on the current time at the moment of the reveal, switching to a birthday greeting at midnight. The game icon can be replaced in `assets/icons/universe.png`.

The original Whack-a-Nalin and empty Edits window remain available.

## Write the 15 Day Letter

Open apps/letters/15-day-letter.js and paste your letter between the two backticks for LETTER_15_DAY_TEXT. The content is empty for now. Use normal paragraphs and line breaks, and the letter pane will wrap and scroll without resizing the outer popup. Escape any literal backticks or template-expression markers if you use them in the letter.

In apps.js, increment the 15-day-letter item's revision when you add or materially update its content. This brings back the small blue unread notification both on Letters and on the letter itself. Opening the letter clears its dot.

## Arcade sound effects

Nalin asteroids are rarer: the random chance is 22.2%, down from 37%, while the first cameo is still guaranteed. A pew plays on each twin-volley, a whoosh plays when asteroids enter the visible area (louder for flaming rocks), and a kaboom plays on destruction and ship impacts. Effects are local WAV files with separate SFX ON/OFF controls, independent of the global BGM. Asset credits and CC0 source details are in apps/arcade/little-universe/assets/sfx/CREDITS.txt.
