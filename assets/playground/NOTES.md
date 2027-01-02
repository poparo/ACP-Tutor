# Monster Playground

Freeze tag in 3D for a phone. Plain scripts, no build step. One stage so far. It opens from the site at `#/game/playground`: `assets/playground.js` puts `index.html` in a frame, and `index.html` opened by itself goes back there. This folder is the source of the game.

## Files
- `js/modes.js` the rules of each way to play. Only `freeze`. A mode says what happens when a chaser touches a runner (`catch`), when two runners touch (`meet`), and who has won (`over`). A side can change in the middle of a round (`sim.turn`), so hide-and-seek and zombie land (a tagged runner becomes a chaser, the last one left wins) can be added here.
- `js/draw.js` โอน้อยออก, one of the two ways to choose the chasers before a round: the rules (`G.Draw`, times in `G.DRAW`) and the drawn hands. The page is `fill.draw` and `drawn` in `js/main.js`.
- `js/sim.js` a round: touching, items, clock, computer players. All numbers are in `G.RULES` and `G.LEVELS`. No drawing, so it runs in Node.
- `js/physics.js`, `js/nav.js` moving, jumping, crawling; ways for the computer players.
- `js/stage-playground.js` the stage as plain boxes. A new stage = one more file with the same fields, plus its line in `G.STAGES`. `js/main.js` still builds only the playground.
- `js/world.js` draws a stage. `js/body.js` one character (glow, ice, shield). `js/play.js` a round on the screen. `js/main.js` pages, buttons, Back. `js/net.js` several devices, `js/line.js` how their messages travel. `site.js` the ties to the site: exit, Back, save key.
- `js/people.js`, `js/monsters.js`, `js/roach.js`, `js/util.js`, `lib/three.min.js` (three.js r160, MIT) copied from Rift in ACP-Tutor v2.56.0. Font: Mali (OFL).

## Chosen while building
- A human chaser runs 5.5, a human runner 5.2. Without it a chaser cannot catch a child who runs straight.
- The ice holds for 1 second before a touch thaws it, else two friends side by side can never be caught. 2 seconds of safety after a thaw.
- Chasers count 5 seconds first. Computer runners are "medium" unless a human chases; then they follow the chosen level.
- The draw: palm up or down, the smaller side is safe, an equal split or all the same is shown again, until as many are left as there are chasers. With two left for one place it is rock-paper-scissors and the loser chases. 7 seconds to press; after that the hand is chosen by luck. It goes on at once when every person has pressed. Someone who leaves is played by the computer.
- A shield is no use to a chaser, so chasers leave it.
- The picture gets simpler by itself when the phone is slow (sharpness, then shadows).

## Several devices
One device holds the round; the others send their own position and what they touched. In the draw the host collects the hands and sends them out only when all are turned.

`G.Line` in `js/line.js` is the only part that knows how messages travel: WebRTC through PeerJS, with no account. The host opens a room and gets 5 digits, the others type them, 4 devices at most. PeerJS's public server only introduces the devices to each other; after that they talk directly, so the same Wi-Fi is the safe way to play. No names or other details of the players are sent, only the character, positions and touches. `window.PLAY_PEER` points the game at another introducing server, for tests.

The cover `assets/games/playground.webp` is shot by `_tools/game-art/homemade-covers.js playground`.

## Tested
In a desktop browser without a graphics card, at phone size: tag, thaw, shield, both endings, computer and human chaser, 9 players with 3 chasers, pause, Back, leaving, the draw, and two pages in one room over WebRTC with an introducing server on the same computer (wrong number, a round, the draw, a guest who leaves and returns, a host who leaves). Not tested: a real phone, sound by ear, a room between real devices, PeerJS's public server.
