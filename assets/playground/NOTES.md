# Monster Playground

Freeze tag, zombie tag and Who's the Monster? in 3D for a phone. Plain scripts, no build step. Five stages, and every mode can be played on each: the playground (40 x 40 m), and the park, the school field, the school at night and the mansion (80 x 80 m each). It opens from the site at `#/game/playground`: `assets/playground.js` puts `index.html` in a frame, and `index.html` opened by itself goes back there. This folder is the source of the game.

## Files
- `js/modes.js` the rules of each way to play. `freeze` and `zombie`. A mode says what happens when a chaser touches a runner (`catch`), when two runners touch (`meet`), and who has won (`over`). A side can change in the middle of a round (`sim.turn`), which is how zombie works; hide-and-seek can be added here. All numbers of the zombie game are in `G.ZOMBIE`.
- `js/who.js` Who's the Monster?: its rules, its computer players, and the view each device gets. All its numbers are in `G.WTM` at the top. `js/who-play.js` draws it. They extend `G.Sim` and `G.Play`; the two older games do not use them. Jobs and door are in `st.who` of every stage.
- `js/draw.js` โอน้อยออก, one of the two ways to choose the chasers before a round: the rules (`G.Draw`, times in `G.DRAW`) and the drawn hands. The page is `fill.draw` and `drawn` in `js/main.js`.
- `js/sim.js` a round: touching, items, clock, computer players. All numbers are in `G.RULES` and `G.LEVELS`. No drawing, so it runs in Node.
- `js/skills.js` one skill for each of the 13 characters, all numbers in `G.SKILL` and `G.SKILLS`. See Skills.
- `js/physics.js`, `js/nav.js` moving, jumping, crawling; ways for the computer players.
- `js/stage-playground.js` the stage as plain boxes. See "Stages" below.
- `js/world.js` draws a stage. `js/body.js` one character (glow, ice, shield). `js/play.js` a round on the screen. `js/main.js` pages, buttons, Back. `js/net.js` several devices, `js/line.js` how their messages travel. `site.js` the ties to the site: exit, Back, save key.
- `js/people.js`, `js/monsters.js`, `js/roach.js`, `js/util.js`, `lib/three.min.js` (three.js r160, MIT) copied from Rift in ACP-Tutor v2.56.0. Font: Mali (OFL).

## Stages
- One file each, `js/stage-*.js`. It adds its card to `G.STAGES` and its boxes to the stages by id; the picture of the card is `img/<id>.webp` (252 x 186). A stage needs `who: { zones, door: { x, z, r }, time? }` for Who's the Monster?, `time` being the seconds of a job (9 in the two houses, because the ways are longer).
- `paint(c, P, s)` draws on the ground picture, `balls` are loose balls that are only drawn. A stage with a drawing of its own has `G.WORLDS[id]`, with `enter()` and `leave()` for its sky, fog and lights. `G.sky` in `js/main.js` darkens whatever light the stage has and puts the same light back.
- `useStage` in `js/main.js` builds a stage the first time it is chosen and keeps it. Meanwhile the page says "กำลังเตรียมฉาก" (`prepare`). The host sends the stage's name with the settings, and a guest builds the same one as soon as the round starts.
- `new G.Nav(st, strict)`: strict never leads a computer player down through a floor. All stages use it except the old playground, where freeze tag and zombie were left as they were; Who's the Monster? makes itself a strict one there.

## School field (`js/stage-school.js`, id `school`)
80 x 80 m, by day: football pitch in the middle, stands with a tunnel below in the west, basketball in the east, a school house with an open ground floor and a covered walk in the north, long jump, a garden and a small playground in the south. No real school's name, badge or photograph is used.

## Chosen while building
- A human chaser runs 5.5, a human runner 5.2. Without it a chaser cannot catch a child who runs straight.
- The ice holds for 1 second before a touch thaws it, else two friends side by side can never be caught. 2 seconds of safety after a thaw.
- Chasers count 5 seconds first. Computer runners are "medium" unless a human chases; then they follow the chosen level.
- The draw: palm up or down, the smaller side is safe, an equal split or all the same is shown again, until as many are left as there are chasers. With two left for one place it is rock-paper-scissors and the loser chases. 7 seconds to press; after that the hand is chosen by luck. It goes on at once when every person has pressed. Someone who leaves is played by the computer.
- A shield is no use to a chaser, so chasers leave it.
- A shield runs out by itself 10 seconds after it is picked up (`G.RULES.shield`; the owner's wish, Jan 2 2027); a touch before that is still blocked and uses it up. Another one starts the 10 seconds again. For the last 3 seconds it blinks slowly (`G.shieldOn`), on the other devices too: the host sends the blink as the shield's own yes or no, so the messages are as before. Checked in Node.
- The picture gets simpler by itself when the phone is slow (sharpness, then shadows).

## The cockroach
- It always crawls, with a low body everywhere (`G.bug` in `js/physics.js`): it goes through tunnels and under tables and hides in bushes without a button. It is as fast as the others are on their feet. The crawl button is its button to fly.
- `G.FLY`: 2 seconds in the air, then 5 of rest. It flies about 1.1 m over the floor, lower than a jump, so a hand still reaches it. The thumb only turns it slowly, and it is thrown to one side and the other (`veer`, every 0.2 to 0.4 seconds), 22 to 36 degrees off its way on average. It cannot be stopped or dropped early.
- A flight ends when it is frozen, wet, sits down or is a demon. A zombie cockroach cannot dash while it flies. Computer cockroaches fly too, mostly when somebody is close.
- The flight runs on the player's own device like walking does; one bit says that it is in the air. The camera follows slowly then and does not turn.
- Checked in Node: 400 flights on each stage, 2.00 seconds each, 5 to 8 m, every one landed, none stuck or outside. Rounds of computer players with and without a cockroach end alike in the three modes.

## Zombie
- Everybody runs for 10 seconds, then the clock starts and 1 player (2 from 7 players) turns. The first zombies are drawn by luck at that moment, not before, so no device can know. The page lets you choose 1 to 3.
- Whoever is still a person when the time is up wins. If everybody is caught, the last one caught is first and the first zombies are last.
- Every zombie walks slower (3.2 to 4.05) than the slowest person (4.2). The dash is 1 second, then 5 seconds of rest. A new zombie stands still for 1.5 seconds (the first ones 2), or it would catch everyone beside it at once.
- Chosen on the page by whoever opens the room, the same for everyone: the dash (.5 to 3 seconds) and the rest (1 to 5, or Auto: 5 at the start, 4 at the end, `G.restOf`). What the owner found best from playing has a star and the word recommended (`G.ZOMBIE.good`).
- Each catch makes the dash of the zombie who made it .25 seconds longer, at most .5 on top of the chosen one (`G.dashOf`). The rest and the walking do not change with it.
- A zombie does not see everybody (`G.ZOMBIE.see`, `sight` and `G.sees`): in the open up to 15 metres when the clock starts, growing evenly to 40 at the end; crouched in a bush 3 growing to 8. Half of that in the small playground, but never below 2. People see zombies as before. On a zombie's screen whoever he cannot see is not drawn, has no arrow, and his shoes, balloon or wings make no sign (`eyes` in `js/play.js`). Under the number of people he reads how far he sees. A balloon in the air and the line that says who was caught are still there for all.
- A computer zombie follows the same numbers, and a wall or a tree between the two hides as well as a bush does. It remembers for 2 seconds whom it saw, and with nobody in sight it walks from place to place and looks into bushes.
- Every device gets every place from the host and leaves out what it must not show; only Who's the Monster? keeps secrets in what is sent.
- Things to pick up come faster as the clock runs out: one every 4 seconds and 5 on the field at the start, one every 2 and 10 at the end (`G.ZOMBIE.more`), spread over the field.
- Zombies pick up nothing: shoes would make them faster than people.
- The balloon finds the nearest zombie within 11 metres by itself, because small thumbs cannot run and aim. A wet zombie can be hit again: the time counts anew. It stops for 1 to 1.5 seconds, drawn by the host at each hit (`G.ZOMBIE.wet`). One balloon at a time.
- On a guest's device the dash runs there and only the sign that it is dashing is sent; the throw is asked for and the host does it. `VER` in `js/line.js` went up, so a device with the older game is told to reload.
- Rounds of computer players only, 6 players, 2 minutes, 14 on each of the 5 stages (v2.63.0): with 5 seconds of rest the people win 58 of 70 on medium and 23 on hard, with 4.5 seconds 65 and 30, with 4 seconds 62 and 29; the game before (rest 4, balloon 3 seconds, no limit to what a zombie sees) gave 60 and 26. So the balance stayed, and among computer players the rest makes no clear difference: that shows with people.

## Who's the Monster?
- Always 6 players, at most 4 people; 2 of the 6 are drawn by luck, each with the same chance.
- Nobody is told who is infected until the end, not even the other infected one. Every screen, also the host's, is drawn from `sim.view(id)`, which leaves out whatever that player may not know. A guest's view goes to that guest only (`to` in `js/line.js`), so it cannot be read on another guest's device. The host's device does hold the whole round in its memory, but never shows it.
- All demons look the same (a big purple imp) and are sent without the player's id. In the dark a device hears only of those within `sight`. A demon turns back 1.5 seconds before the light and is not shown until then. What is secret makes no sound.
- One drink is one blackout. A demon passes through the other infected one. At the end everybody gets points of his own (`G.WTM.score`): 3 for getting away; each infected one gets 1 for every other person who did not, voted out or not. The points start again every round (the owner's choice, Jan 2 2027; until v2.63.0 they added up until the room was left). The winning sound is for whoever has the most.
- Blackouts are counted from the start of one to the start of the next. Each lasts 12 seconds.
- The park has 7 potions and 12 balloons at most at once. Arrows lead to the jobs and the door, and for an infected one to the nearest potion.
- Zones are parts of the same field, one after the other, without walls. Anybody standing in a circle works, infected or not, or a bar that stands still would give them away. A job for two can be done by one when 3 or fewer are left inside: the last person could never finish it otherwise.
- A vote needs 2 voices from within 5 metres (1 when only two players are left). It is not said whether the one voted out was infected.
- `js/nav.js` has a flaw: computer players on top of the tower aim for the ground straight below the deck and stand there. This game uses a strict one (see Stages).
- Rounds of computer players only, in the park: the people win 23 of 24 on easy, 13 on medium, 11 on hard, in about 3 minutes. All 72 came to an end. On the other stages, 12 rounds each on easy, medium and hard: playground 10, 11, 9; school field 10, 7, 7; school at night 8, 7, 4; mansion 8, 8, 6.

## Skills (`js/skills.js`)
The owner's order, Jan 2 2027 (the idea is a child's): every character has one skill that fits it, and skills can be left out. On / Off is on the page where the stage is chosen (`me.skills`, preset On), goes with the round as `set.skills` and holds for every device in the room. Balance comes later: change only the table `G.SKILL`.
- With skills off nothing in `skills.js` does anything: computer rounds of all modes on all stages gave exactly the same results as before skills. The cockroach still flies then: flying is how it gets off the floor (`G.FLY`), not a skill.
- The device that holds the round does them (`G.skill.use`); a guest asks with the claim `skill`. Only Warp and Rocket start at once on the guest's own device, since they move the player himself. A push (Muay Thai) is carried out on the pushed one's device (`hitn` counts, `sync` notices).
- Nobody is put anywhere: Warp, Rocket and the push are quick walks through `G.drive`, so they end at whatever a walk ends at.
- After one stop by a skill nobody can be stopped by a skill again for `G.SKILLS.calm` seconds. Muay Thai does not push when a chaser uses it. Sure Shot works like a water balloon.
- Computer players think of it only when it would help (`cpu`), and do not see who is hidden (`lost`).
- Who's the Monster?: a skill must not tell who is infected. It works on everybody, whoever they are; the infected and the others use it for the same reasons; whoever cannot see the user hears nothing of it (`no` in the news). What is sent to the others is the same whether the user is infected or not. A demon has no skill.
- Static: still grey snow that drifts slowly over the picture, no flashing and no change of brightness; it stands still with reduced motion.

Another mode gets skills by itself when it goes through `G.Sim` and has sides `r` and `c`. With sides that are secret it sets `private` (then everybody else is a target) and its own `view` has to send `G.skill.pack(me)` and `packIce`, as `js/who.js` does. A mode that must not have them passes `skills: false` in its `set`. A mode with its own `Sim.step` calls, as `who.js` does: `G.skill.melt`, `tick`, `cpu`, `way` and `pace`. `VER` in `js/line.js` went up to 8, so a device with the older game is asked to reload.

## The mansion (`js/stage-mansion.js`, id `mansion`), and what a stage with floors needs
- 80 x 80 m, a house of 60 x 48 m on two floors, 18 rooms, each with two ways out or more. Ways up: the big stairs (left and right), a small stair at each end. A slide goes down from the terrace. 56 places to hide and 43 places for items, on both floors. 430 solids.
- Spots of the computer players are in the middle of each square metre, so doors begin at whole metres, walls are 16 cm, and a step has to lie across a .5 (steps of 20 cm, half a metre deep, moved by 25 cm).
- No lamps are worked out while playing: their light is in the colours of the boxes. Shadows fall straight down, from just below the floor above the player. The ceiling upstairs is not solid and only seen from below, so the camera may rise through it.
- `up: true` in a stage switches on what only a house needs: the computer wanders upstairs, does not walk down through a floor, does not run at somebody behind a wall, steps off a table; a hand does not go through a wall; the player is not drawn when the camera is closer than 1.75. Without `up` nothing changes: the same 24 rounds on the playground in Node gave exactly the same numbers before and after.
- Changed in the shared files: `physics.js` `G.around` (solids in squares of 2 m, for every stage) and `G.bushAt` with a height; `nav.js` the ways as plain lists (about 5 times faster) and the `up` rules; `sim.js` `up` rules and `drops` as [x, z, y]; `play.js` hiding upstairs; `main.js` `useStage`; `net.js` positions up to 40 m instead of 20, and the stage's name is read; `index.html` one more file.
- Tested at phone size in a desktop browser: all stairs both ways, also slowly and at 20 pictures a second, the slide, a ring through the rooms of each floor, tunnels and tables, every place to hide; about 30 rounds of computer players in Node. Messages between devices only by reading them back in Node. Not tested: a real phone, two devices.

## School at night (`js/stage-school-night.js`, id `school-night`)
- 80 x 80 metres, two floors: three long buildings (west, north, east) around the football field and the sports court, joined on the 2nd floor by two bridges. 6 stairs. The floors above are only drawn. No real school's name, badge or photograph is used.
- One file holds the plain boxes and the drawing (`G.WORLDS['school-night']`). `enter()` and `leave()` of the drawing change the sky, fog and lights and put them back.
- Everything stands on whole metres, because `js/nav.js` looks at the middle of each square metre. Walls are 16 cm thick: a body needs 40 cm.
- About 540 solids.
- The light of the lamps is worked out once, into the colours of the boxes and a small picture over the ground. Real lights: sky, moon and one soft lamp that follows the player.
- On the 2nd floor a player hides behind or under things: the rule for bushes counts only on the ground.

Tested at phone size in a desktop browser without a graphics card: every spot of both floors can be reached and left; 400 walks led like a computer player's, 223 of them between floors, none stuck; 36 rounds of computer players in Node; the stairs with the thumb stick; the camera over 25,000 pictures, never inside a wall or through a ceiling; the same luck gives the same 12 rounds in the playground before and after. Not tested: a real phone.

## Sound

Effects are in `js/sound.js`, music in `js/music.js`: three short tunes written for this game and played by the browser's own sound system, no files. `menu` on the pages and in the waiting room, `day` on the daytime stages, `night` in the mansion and the school at night; 1.28 times as fast for the last 20 seconds of a round with a clock. Silent on the pause page and after the round, and everything stops while the page is hidden. The music steps back for the warning heartbeat. `tunes()` in `js/main.js` decides which one; two buttons (sound, music) on the first page and the pause page are remembered.

Sound may start only inside a finished touch, so `G.wake` listens to pointerup and click too: until v2.60.0 it listened to pointerdown alone, which an iPhone does not count. `navigator.audioSession` is set to `playback` so the iPhone's silent switch does not mute the game. The heartbeat has a higher part as well, since a phone's speaker cannot play the low one. Not tested: a real phone, and how it sounds to an ear.

## Several devices
One device holds the round; the others send their own position and what they touched. In the draw the host collects the hands and sends them out only when all are turned.

`G.Line` in `js/line.js` is the only part that knows how messages travel: WebRTC through PeerJS, with no account. The host opens a room and gets 5 digits, the others type them, 4 devices at most. PeerJS's public server only introduces the devices to each other; after that they talk directly, so the same Wi-Fi is the safe way to play. No names or other details of the players are sent, only the character, positions and touches. `window.PLAY_PEER` points the game at another introducing server, for tests.

There is no relay: PeerJS's free one was shut down at the end of 2023, and another needs an account. Two devices that cannot reach each other directly (two networks, a guest Wi-Fi that keeps devices apart) are told so in plain words. The host's device registers again at once when its screen comes back on, or nobody finds the room.

Joining never waits without an end: every try has a time limit, a second try with a new connection follows by itself, the page counts the seconds, and a failure gives a reason and a button to try again. The reason comes from the two connection descriptions (`G.lineLook`): the host's device did not answer, two different internet connections, two different local networks, or one network that does not let the two reach each other. The letters after it tell what each side offered: H a local address, M a local address hidden by the browser, S an internet address, 6 IPv6. No address is shown, sent or kept. When the host's page comes back after a sleep it registers at the introducing server again, because the old line can be dead without a sign. The waiting room shows the version and tells when somebody tried to get in and could not.

Android 17 keeps Chrome away from the other devices on the Wi-Fi till it is allowed to ("Nearby devices" in the app's permissions), and nothing asks for it while two pages try to connect: both offer good addresses and no packet arrives. The page cannot read that setting, so on Android 17 and up (`G.droid`, from the browser's client hints) the page of fixes (`fix` in `js/main.js`) has, below the steps, a button that fetches something from the house (`ask`: the other device's address, else 192.168.1.1; the answer is thrown away). That is meant to make Chrome and then Android ask; the path in the settings comes first, since that is what made real devices join. The host's waiting room offers the same page for 5 minutes after somebody failed to come in, because one device that is not allowed stops both. `A17` after the reason's letters is the Android version. The button has not been seen at work on a real device; the settings path has (Android version not noted).

The page of fixes shows the steps for the kind of device it is opened on, the other kind one tap away. iPhone and iPad: Apple's technical note TN3179 says Safari needs no permission for the local network, and its support page 102229 gives the path for any other app (Settings, Privacy & Security, Local Network; the Thai names are from the Thai page). Not tried on a real one.

Public message servers without an account (MQTT brokers of EMQX and HiveMQ) were looked at as a way round: their owners offer them for short tests, not for a game that is in use.

The waiting room (page `wait`) is the same page for everybody: the number, who is in, the characters, a ready button. Nobody brings a character along; it is chosen there. The host alone decides who gets one (`seat`, `want`, `ask`, `pick` in `js/net.js`): a guest asks with a numbered wish (`lq`), the host sends the whole list (`lo`) with the number of the last wish it answered, so two who press the same one at the same moment get one yes and one no. Whoever leaves frees the character and holds nobody up. Only the host starts, and only with 2 devices or more that are all ready; ready is cleared after every round. Computer friends take what is left. The host's Back asks first, since it closes the room.

Others are drawn 100 ms late between two known places (`G.Trail` in `js/util.js`), by the sender's own clock, so they glide when messages come unevenly. The rules still use the last place known. `VER` in `js/line.js` is 6.

The cover `assets/games/playground.webp` is shot by `_tools/game-art/homemade-covers.js playground`.

## Tested
The waiting room: three pages with real buttons only (wrong number, the same character at once, start refused until all are ready, one who leaves, one who comes during a round, a second round, the host closing), and two pages inside the real site page. Not tested: two real phones.

In a desktop browser without a graphics card, at phone size: tag, thaw, shield, both endings, computer and human chaser, 9 players with 3 chasers, pause, Back, leaving, the draw, and two pages in one room over WebRTC with an introducing server on the same computer (wrong number, a round, the draw, a guest who leaves and returns, a host who leaves). Zombie: a round on one device with the real buttons, both endings, the balloon, the dash, and two pages in one room over WebRTC; rounds of computer players in Node. Freeze tag gave exactly the same 24 rounds in Node before and after zombie was added. Who's the Monster?: each rule in Node; on one device and with 4 pages in one room over WebRTC, reading what was really sent to each; freeze tag and zombie once more on one and on two pages. After the park was added, freeze tag and zombie still gave exactly the same 12 rounds in Node as before this game. All five stages together: 6 rounds of computer players for each mode on each stage in Node; in the browser each stage opened and looked at, the blackout by day and by night, points over two rounds, and two pages in one room over WebRTC that go from one stage to another in each mode (freeze tag, zombie, Who's the Monster?). Not tested: a real phone, sound by ear, a room between real devices, PeerJS's public server.

Skills: each skill on one device at phone size; on / off, a push, a warp and the static with two pages in one room over a stand-in for the line, in all three modes; 60 rounds of computer players in Node over every mode and stage, nobody in a wall or outside. Not tested: a real phone, real devices in one room, the sounds by ear, balance.
