# Monster Playground

Freeze tag and zombie tag in 3D for a phone. Plain scripts, no build step. Two stages. It opens from the site at `#/game/playground`: `assets/playground.js` puts `index.html` in a frame, and `index.html` opened by itself goes back there. This folder is the source of the game.

## Files
- `js/modes.js` the rules of each way to play. `freeze` and `zombie`. A mode says what happens when a chaser touches a runner (`catch`), when two runners touch (`meet`), and who has won (`over`). A side can change in the middle of a round (`sim.turn`), which is how zombie works; hide-and-seek can be added here. All numbers of the zombie game are in `G.ZOMBIE`.
- `js/draw.js` โอน้อยออก, one of the two ways to choose the chasers before a round: the rules (`G.Draw`, times in `G.DRAW`) and the drawn hands. The page is `fill.draw` and `drawn` in `js/main.js`.
- `js/sim.js` a round: touching, items, clock, computer players. All numbers are in `G.RULES` and `G.LEVELS`. No drawing, so it runs in Node.
- `js/physics.js`, `js/nav.js` moving, jumping, crawling; ways for the computer players.
- `js/stage-playground.js` the stage as plain boxes. A new stage = one more file with the same fields, plus its line in `G.STAGES`. See `js/stage-school-night.js` for one with two floors and its own drawing.
- `js/world.js` draws a stage. `js/body.js` one character (glow, ice, shield). `js/play.js` a round on the screen. `js/main.js` pages, buttons, Back. `js/net.js` several devices, `js/line.js` how their messages travel. `site.js` the ties to the site: exit, Back, save key.
- `js/people.js`, `js/monsters.js`, `js/roach.js`, `js/util.js`, `lib/three.min.js` (three.js r160, MIT) copied from Rift in ACP-Tutor v2.56.0. Font: Mali (OFL).

## Chosen while building
- A human chaser runs 5.5, a human runner 5.2. Without it a chaser cannot catch a child who runs straight.
- The ice holds for 1 second before a touch thaws it, else two friends side by side can never be caught. 2 seconds of safety after a thaw.
- Chasers count 5 seconds first. Computer runners are "medium" unless a human chases; then they follow the chosen level.
- The draw: palm up or down, the smaller side is safe, an equal split or all the same is shown again, until as many are left as there are chasers. With two left for one place it is rock-paper-scissors and the loser chases. 7 seconds to press; after that the hand is chosen by luck. It goes on at once when every person has pressed. Someone who leaves is played by the computer.
- A shield is no use to a chaser, so chasers leave it.
- The picture gets simpler by itself when the phone is slow (sharpness, then shadows).

## Zombie
- Everybody runs for 10 seconds, then the clock starts and 1 player (2 from 7 players) turns. The first zombies are drawn by luck at that moment, not before, so no device can know. The page lets you choose 1 to 3.
- Whoever is still a person when the time is up wins. If everybody is caught, the last one caught is first and the first zombies are last.
- Every zombie walks slower (3.2 to 4.05) than the slowest person (4.2). The dash is 1 second, then 4 seconds of rest; both can be chosen on the page. A new zombie stands still for 1.5 seconds (the first ones 2), or it would catch everyone beside it at once.
- Zombies pick up nothing: shoes would make them faster than people.
- The balloon finds the nearest zombie within 11 metres by itself, because small thumbs cannot run and aim. A wet zombie can be hit again: it is always 3 seconds from the last hit. One balloon at a time.
- On a guest's device the dash runs there and only the sign that it is dashing is sent; the throw is asked for and the host does it. `VER` in `js/line.js` is 2, so a device with the older game is told to reload.
- Rounds of computer players only, 2 minutes: easy almost always leaves survivors, medium about half of the rounds with 5 players, hard seldom.

## School at night (`js/stage-school-night.js`, id `school-night`)
- 80 x 80 metres, two floors: three long buildings (west, north, east) around the football field and the sports court, joined on the 2nd floor by two bridges. 6 stairs. The floors above are only drawn. No real school's name, badge or photograph is used.
- One file holds the plain boxes and the drawing (`G.WORLDS['school-night']`). `on()` and `off()` of the drawing change the sky, fog and lights and put them back.
- Everything stands on whole metres, because `js/nav.js` looks at the middle of each square metre. Walls are 16 cm thick: a body needs 40 cm.
- About 540 solids. `st.at(x, z)` gives the 2 or 3 near a place, so a step does not look at all of them.
- The light of the lamps is worked out once, into the colours of the boxes and a small picture over the ground. Real lights: sky, moon and one soft lamp that follows the player.
- On the 2nd floor a player hides behind or under things: the rule for bushes counts only on the ground.

Changed in the shared files for it, each only for a stage that gives `floors` or `at`, unless it says otherwise:
- `physics.js`: uses `st.at(x, z)` when there is one.
- `nav.js`: nobody drops through the floor below (`st.floors`). `flood` runs over plain rows of numbers, for every stage: about 5 times faster, the same answer.
- `sim.js`: a drop may say its height, `[x, z, y]`; computer players may choose a goal on the 2nd floor (`st.floors`).
- `play.js`: the camera comes closer at once and may come nearer, and is lower when crawling (`st.floors`), so it never looks through a ceiling.
- `main.js`: `at(id)` builds a stage the first time and keeps it; the pages stand in the playground. `index.html`: one more file.
- Still to do when the stages are joined: `net.js` always tells a guest `stage: 'playground'`, so this stage is for one device for now; its picture on the page "เลือกด่าน"; the version number; the first start takes a moment (2 seconds with the processor slowed 4 times) and shows nothing meanwhile.

Tested at phone size in a desktop browser without a graphics card: every spot of both floors can be reached and left; 400 walks led like a computer player's, 223 of them between floors, none stuck; 36 rounds of computer players in Node; the stairs with the thumb stick; the camera over 25,000 pictures, never inside a wall or through a ceiling; the same luck gives the same 12 rounds in the playground before and after. Not tested: a real phone.

## Several devices
One device holds the round; the others send their own position and what they touched. In the draw the host collects the hands and sends them out only when all are turned.

`G.Line` in `js/line.js` is the only part that knows how messages travel: WebRTC through PeerJS, with no account. The host opens a room and gets 5 digits, the others type them, 4 devices at most. PeerJS's public server only introduces the devices to each other; after that they talk directly, so the same Wi-Fi is the safe way to play. No names or other details of the players are sent, only the character, positions and touches. `window.PLAY_PEER` points the game at another introducing server, for tests.

The cover `assets/games/playground.webp` is shot by `_tools/game-art/homemade-covers.js playground`.

## Tested
In a desktop browser without a graphics card, at phone size: tag, thaw, shield, both endings, computer and human chaser, 9 players with 3 chasers, pause, Back, leaving, the draw, and two pages in one room over WebRTC with an introducing server on the same computer (wrong number, a round, the draw, a guest who leaves and returns, a host who leaves). Zombie: a round on one device with the real buttons, both endings, the balloon, the dash, and two pages in one room over WebRTC; rounds of computer players in Node. Freeze tag gave exactly the same 24 rounds in Node before and after zombie was added. Not tested: a real phone, sound by ear, a room between real devices, PeerJS's public server.
