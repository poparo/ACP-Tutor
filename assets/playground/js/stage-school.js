// "School Field": a school field on a sunny day, 80 x 80 metres, one floor. Same fields as stage-playground.js, drawn by G.World; "paint" adds the lines on the ground, "balls" the balls. An invented school: no name, no badge.
// North is -z. In the middle the football field, where everybody starts; the stands in the west, the basketball court in the east, the school building and its roofed walkway in the north; the long jump and a garden in the south-west, a playground in the south-east, the gate in the south.
// What is scattered comes from hash(), never from Math.random(), so it is the same on every device.
G.STAGES.push({ id: 'school', name: 'School Field', text: 'Football, basketball and stands' });
G.STAGE.school = () => {
  const st = { id: 'school', half: 40, solids: [], see: [], start: { x: .5, z: 4.5 }, sand: { x0: -36, x1: -31, z0: 18.5, z1: 23.5 } }, R = '#e8483f', Y = '#ffc62e', B = '#2f8fe0', GR = '#3fb25f', W = '#ffffff', CREAM = '#fff3dc', WOOD = '#b9763f', DK = '#8d5629', STEEL = '#8b95a8', WALL = '#ffe3b3', TRIM = '#d9734a';
  const see = (x0, y0, z0, x1, y1, z1, c) => st.see.push([x0, y0, z0, x1, y1, z1, c]), solid = (x0, y0, z0, x1, y1, z1, c) => { st.solids.push({ x0, y0, z0, x1, y1, z1 }); if (c) see(x0, y0, z0, x1, y1, z1, c); };
  st.who = { zones: [
    { name: 'Football field', jobs: [{ x: .5, z: -10.5, name: 'Paint the lines' }, { x: -18.5, z: .5, name: 'Fix the goal net' }, { x: 18.5, z: .5, name: 'Lift the goal', two: true }] },
    { name: 'Stands and school', jobs: [{ x: -25.5, z: 7.5, name: 'Wipe the stands' }, { x: -14.5, z: -35.5, name: 'Sweep the floor' }, { x: 9.5, z: -34.5, name: 'Lift the ping-pong table', two: true }] },
    { name: 'Basketball and slides', jobs: [{ x: 31.5, z: -2.5, name: 'Pick up the balls' }, { x: -28.5, z: 21.5, name: 'Rake the sand' }, { x: 26.5, z: 27.9, name: 'Push the spinner', two: true }] }
  ], door: { x: .5, z: 39, r: Math.PI } };

  // ---- the football field: two goals, and things to jump over or crawl under, away from the middle
  for (const s of [-1, 1]) { for (const z of [-3, 3]) solid(s * 22 - .09, 0, z - .09, s * 22 + .09, 2.3, z + .09, W); see(s * 22 - .09, 2.2, -3, s * 22 + .09, 2.36, 3, W); const b = s * 23.5; solid(b - .05, 0, -3, b + .05, 1.6, 3); for (let i = 0; i <= 12; i++) see(b - .03, 0, -3 + i * .5 - .02, b + .03, 1.6, -3 + i * .5 + .02, '#eef4f8'); for (let y = .2; y < 1.7; y += .46) see(b - .03, y, -3, b + .03, y + .04, 3, '#eef4f8'); for (const z of [-3, 3]) see(Math.min(b, s * 22), 1.56, z - .04, Math.max(b, s * 22), 1.64, z + .04, W); }
  for (const [x, z, d] of [[-13, -8, 0], [10, -8, 0], [-12, 8, 0], [9, 9, 0], [-9, -3, 1], [12, 1, 1]]) { const a = d ? [x - .08, z, x + .08, z + 3] : [x, z - .08, x + 3, z + .08]; solid(a[0], .78, a[1], a[2], 1.05, a[3], Y); for (const e of [.06, 2.86]) see(d ? x - .05 : x + e, 0, d ? z + e : z - .05, d ? x + .05 : x + e + .08, .78, d ? z + e + .08 : z + .05, STEEL); }
  for (const [x, z, c] of [[-6, -9, B], [6, 7, R], [-16, 4, GR], [15, -5, B], [-5, 9, Y], [6, -11, GR]]) solid(x, 0, z, x + 2, 1.15, z + 1, c);

  // ---- the stands: wide steps; the two upper ones are hollow, with a way to crawl through below
  for (let i = 0; i < 5; i++) { const x1 = -28 - i * 2, x0 = x1 - 2, h = .4 * (i + 1), c = i % 2 ? '#5aa9ea' : '#3d8fd8'; if (i < 3) solid(x0, 0, -13, x1, h, 13, c); else for (const [a, b] of [[-13, -1], [-1, 13]]) solid(x0, h - .2, a, x1, h, b, c); for (const z of [-4.5, 4.5]) see(x0, h, z - .5, x1, h + .02, z + .5, CREAM); }
  for (const z of [-13, -.1, 12.8]) for (const x of [-37.95, -36.1]) solid(x, 0, z, x + .2, 1.4, z + .2, STEEL); solid(-38.15, 0, -13, -38, 3, 13); see(-38.15, 2, -13, -38, 3, 13, STEEL); see(-38.15, 0, -13, -38, 2, 13, '#4d86c6');
  for (const z of [-12.6, -4.2, 4.2, 12.6]) { see(-38, 3, z - .1, -37.8, 5.4, z + .1, STEEL); } see(-38.4, 5.3, -13.6, -30, 5.5, 13.6, R); for (let z = -12; z < 13; z += 4) see(-38.4, 5.5, z, -30, 5.56, z + 2, CREAM);

  // ---- the basketball court with its two hoops
  for (const s of [-1, 1]) { const z = s * 11.4; solid(31.38, 0, z - .12, 31.62, 3.2, z + .12, STEEL); see(30.6, 2.8, z - s * .55 - .05, 32.4, 4, z - s * .55 + .05, W); see(31.15, 3.0, z - s * .55 - .07, 31.85, 3.5, z - s * .55 + .07, R); see(31.4, 3.1, z - s * .5, 31.6, 3.25, z, STEEL); const h = z - s * 1.05; for (const [a, b, c, d] of [[31.15, h - .35, 31.85, h - .29], [31.15, h + .29, 31.85, h + .35], [31.15, h - .35, 31.21, h + .35], [31.79, h - .35, 31.85, h + .35]]) see(a, 2.95, b, c, 3.02, d, '#ff7a2f'); }
  for (const [x, z, c] of [[26, -6, Y], [34, 4, B], [27, 6, R], [35, -8, GR]]) solid(x, 0, z, x + 2, 1.1, z + 1, c);

  // ---- the school: an open ground floor with pillars, classrooms above (only to look at), and the walkway in front of it
  solid(-30, 3.2, -39, 30, 8, -33); see(-30, 3.2, -39, 30, 3.5, -32.9, TRIM); see(-30, 3.5, -39, 30, 7.6, -33.4, WALL); see(-30.5, 7.6, -39.5, 30.5, 8, -32.6, TRIM); for (let k = 0; k < 3; k++) see(-30 + k * .2, 8 + k * .55, -39 + k * 1.1, 30 - k * .2, 8.55 + k * .55, -33 - k * 1.1, k % 2 ? '#c9603a' : '#b9532f');
  for (let i = 0; i < 20; i++) { const x = -28.9 + i * 3; if (i % 5 === 4) { see(x + .2, 3.5, -33.42, x + 1.4, 6, -33.3, '#7b4d2e'); see(x + 1.15, 4.6, -33.32, x + 1.25, 4.75, -33.26, Y); } else { see(x, 4.5, -33.42, x + 1.9, 6.1, -33.34, '#8fd0f2'); see(x - .1, 4.38, -33.42, x + 2, 4.5, -33.24, W); see(x + .9, 4.5, -33.36, x + 1, 6.1, -33.3, W); see(x, 5.25, -33.36, x + 1.9, 5.33, -33.3, W); } }
  see(-30, 4.4, -32.98, 30, 4.5, -32.9, W); for (let x = -30; x <= 30; x += 1) see(x - .03, 3.5, -32.97, x + .03, 4.4, -32.91, W); { see(-2, 6.7, -33.3, 3, 9.6, -33, CREAM); see(-.9, 7.2, -33, 1.9, 9.2, -32.96, W); see(.42, 8.2, -32.97, .52, 9, -32.92, '#23314f'); see(.42, 8.15, -32.97, 1.2, 8.25, -32.92, '#23314f'); }
  solid(-30, 0, -39.2, 30, 3.2, -39, WALL); for (let i = 0; i < 9; i++) { const x = -28 + i * 6.5; see(x, 1, -39.02, x + 4, 2.4, -38.96, i % 3 ? '#2f7f6a' : '#ffe9c9'); see(x - .1, .9, -39.02, x + 4.1, 1, -38.9, WOOD); }
  for (let x = -30; x <= 30; x += 6) for (const z of [-33.2, -36.2]) { const a = clamp(x, -29.8, 29.8); solid(a - .2, 0, z - .2, a + .2, 3.2, z + .2, CREAM); see(a - .24, 0, z - .24, a + .24, .7, z + .24, TRIM); }
  const pong = (x, z) => { solid(x, .78, z, x + 3, .88, z + 1.6, '#2f7f6a'); see(x + 1.48, .88, z, x + 1.52, 1.03, z + 1.6, W); see(x, .881, z + .78, x + 3, .886, z + .82, W); for (const e of [.1, 2.78]) for (const d of [.1, 1.4]) see(x + e, 0, z + d, x + e + .12, .78, z + d + .12, STEEL); }; pong(6, -38); pong(12, -37); pong(19, -38); pong(-22, -38);
  const table = (x, z) => { solid(x - 1.5, .86, z - .6, x + 1.5, .98, z + .6, WOOD); solid(x - 1.5, 0, z - .45, x - 1.32, .86, z + .45, DK); solid(x + 1.32, 0, z - .45, x + 1.5, .86, z + .45, DK); for (const k of [-1.55, 1.15]) solid(x - 1.4, .3, z + k, x + 1.4, .42, z + k + .4, WOOD); }; for (const [x, z] of [[-9, -37], [-3, -37], [-27, -25], [22, -24], [10, 23], [9, 33], [-9, 31]]) table(x, z);
  for (const [x, z, c] of [[-28, -36, B], [-18, -35, R], [1, -35, Y], [25, -36, GR]]) { solid(x, 0, z, x + 2, 1.9, z + .8, c); for (let i = 0; i < 4; i++) see(x + .06 + i * .5, .1, z + .8, x + .44 + i * .5, 1.8, z + .84, '#ffffff'); }
  solid(-26, 2.9, -30, 26, 3.05, -27, '#e06a4a'); for (let x = -26; x < 26; x += 2) see(x, 3.05, -30.15, x + 1, 3.1, -26.85, CREAM); for (let x = -25; x <= 26; x += 5) for (const z of [-29.8, -27.2]) solid(x - .1, 0, z - .1, x + .1, 2.9, z + .1, STEEL);
  for (let x = -22.5; x < 24; x += 10) { solid(x - 1.5, .38, -28.9, x + 1.5, .5, -28.3, WOOD); for (const e of [-1.4, 1.2]) see(x + e, 0, -28.85, x + e + .2, .38, -28.35, DK); }

  // ---- the south: the long jump, the flag, and a playground in the corner
  { const s = st.sand; for (const q of [[s.x0 - .3, s.z0 - .3, s.x1, s.z0], [s.x0 - .3, s.z1, s.x1, s.z1 + .3], [s.x0 - .3, s.z0, s.x0, s.z1]]) solid(q[0], 0, q[1], q[2], .2, q[3], W); see(-33.5, 0, 17.6, -33.4, .9, 17.7, R); see(-33.5, .6, 17.6, -32.9, .9, 17.66, Y); }
  solid(-9, 0, 17, -5, .4, 21, CREAM); solid(-8, .4, 18, -6, .8, 20, TRIM); solid(-7.08, .8, 18.92, -6.92, 9, 19.08, W); see(-6.92, 7.2, 18.97, -4.2, 8.8, 19.03, '#ff8a3c'); see(-6.92, 7.75, 18.96, -4.2, 8.25, 19.04, W);
  { const X = 32, Z = 19; solid(X, 1.82, Z, X + 3, 2, Z + 3, WOOD); for (const [x, z] of [[X, Z], [X + 2.76, Z], [X, Z + 2.76], [X + 2.76, Z + 2.76]]) { solid(x, 0, z, x + .24, 1.82, z + .24, B); see(x, 2, z, x + .24, 4.1, z + .24, B); } see(X - .3, 4.1, Z - .3, X + 3.3, 4.3, Z + 3.3, R); see(X + .2, 4.3, Z + .2, X + 2.8, 4.55, Z + 2.8, '#ff7a5c'); see(X + .8, 4.55, Z + .8, X + 2.2, 4.8, Z + 2.2, R);
    const rail = (x0, z0, x1, z1) => { st.solids.push({ x0, y0: 2, z0, x1, y1: 2.75, z1 }); see(x0, 2.62, z0, x1, 2.75, z1, Y); see(x0, 2.28, z0, x1, 2.38, z1, Y); }; rail(X, Z, X + 3, Z + .12); rail(X + 2.88, Z, X + 3, Z + 3); rail(X, Z, X + .12, Z + .9); rail(X, Z + 2.1, X + .12, Z + 3); rail(X, Z + 2.88, X + .8, Z + 3); rail(X + 2.2, Z + 2.88, X + 3, Z + 3);
    for (let i = 0; i < 4; i++) solid(X - 1 - i, 0, Z + .9, X - i, 1.6 - i * .4, Z + 2.1, i % 2 ? GR : Y); st.ramp = { x0: X + .9, x1: X + 2.1, z0: Z + 3, z1: Z + 8, y0: 2, y1: .12 }; st.slide = { c: GR, rim: Y }; }
  { const z = 34.5, x0 = 31, x1 = 37; st.pipe = { x0, x1, z }; solid(x0, 0, z - .74, x1, 1.14, z - .54); solid(x0, 0, z + .54, x1, 1.14, z + .74); solid(x0, .98, z - .74, x1, 1.14, z + .74); }
  for (const x of [16, 22.7]) { solid(x, 0, 18.3, x + .26, 3, 18.56); solid(x, 0, 20.4, x + .26, 3, 20.66); } st.swing = { x0: 16, x1: 22.96, z: 19.48, y: 3, seats: [17.6, 19.5, 21.4] };
  st.spin = { x: 26.5, z: 32.5, r: 2.5, h: .3, v: .9 }; solid(26.3, 0, 32.3, 26.7, 1.5, 32.7);
  solid(15, 0, 30, 20, .4, 35, B); solid(16, .4, 31, 20, .8, 35, Y); solid(17, .8, 32, 20, 1.2, 35, R); solid(18, 1.2, 33, 20, 1.6, 35, GR);

  // ---- green: hedges round the fields and a small garden in the south-west; then trees and bushes, one or none in every square of 6.5 metres, where there is room
  st.hedges = [[-20, -18, -12, -17.1], [-6, -18, 0, -17.1], [8, -18, 16, -17.1], [-26.9, -24, -26, -17], [25, -20, 31, -19.1], [-24, 15, -16, 15.9], [5, 15, 12, 15.9], [-34, 28, -26, 28.9], [-34, 29, -33.1, 35], [-23, 28, -16, 28.9], [-16.9, 29, -16, 35], [-31, 35, -19, 35.9], [-30, 31.5, -20, 32.4], [-3, 24, -2.1, 31], [4, 25, 4.9, 31], [24, 15, 29, 15.9], [35, 14.5, 38, 15.4]];
  for (const [x0, z0, x1, z1] of st.hedges) solid(x0, 0, z0, x1, 1.25, z1);
  const keep = [[-24, -14, 24, 14], [-39, -14, -24, 14], [24, -13, 39, 13], [-31, -40, 31, -26], [-38, 17, -11, 25], [-10, 16, -4, 22], [27, 17, 37, 29], [15, 17, 24, 22], [14, 29, 21, 36], [-2, 14, 4, 40], [30, 33, 38, 36]], jobs = st.who.zones.flatMap(z => z.jobs);
  const free = (x, z, r) => !keep.some(k => x > k[0] - r * .5 && x < k[2] + r * .5 && z > k[1] - r * .5 && z < k[3] + r * .5) && Math.hypot(x - st.spin.x, z - st.spin.z) > 3.5 + r && !jobs.some(j => Math.hypot(x - j.x, z - j.z) < 2.6 + r) && !st.solids.some(s => x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r);
  st.trees = []; st.bushes = []; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const x = -38 + i * 6.5 + hash(i, j, 11) * 3, z = -38 + j * 6.5 + hash(i, j, 12) * 3, k = hash(i, j, 13); if (Math.abs(x) > 38.4 || Math.abs(z) > 38.4) continue; if (k < .42) { if (free(x, z, 1.1)) st.trees.push([x, z]); } else if (k < .97 && free(x, z, 1.3)) st.bushes.push({ x, z, r: 1.25 }); }
  // bushes on the long sides of the fields, so that there is somewhere to hide near the middle too
  for (const [x, z] of [[-20, -15.2], [-9, -15.2], [3.5, -15.2], [18.5, -15.2], [-13.5, 15.4], [-2.5, 15.4], [14.5, 15.4], [20.5, 15], [25, -14.8], [37.5, -14.5], [25, 11.5], [37.8, 11.5], [-25.5, -12], [-25.5, 12.3]]) st.bushes.push({ x, z, r: 1.25 });
  for (const [x, z] of st.trees) solid(x - .32, 0, z - .32, x + .32, 3, z + .32);
  st.drops = [[-35.5, 0.5], [-31.5, -8.5]]; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = -34 + i * 8.5 + (hash(i, j, 15) - .5) * 3, z = -34 + j * 8.5 + (hash(i, j, 16) - .5) * 3; if (hash(i, j, 17) < .72 && !st.solids.some(s => s.y0 < 2 && x > s.x0 - .7 && x < s.x1 + .7 && z > s.z0 - .7 && z < s.z1 + .7)) st.drops.push([x, z]); }
  st.paths = [[[0, 14], [0, 40]], [[0, 26], [-14, 26], [-26, 26]], [[0, 26], [14, 26], [26, 26], [30, 30]], [[0, -14], [0, -26]], [[-25, -15], [-25, 15]], [[24.4, -15], [24.4, 15]], [[-25, -22], [25, -22]]];
  st.balls = [[2.6, .2, -6.4, .2, 0xffffff], [-17, .2, 9.5, .2, 0xffffff], [20.5, .2, -9, .2, 0xffffff], [29.5, .25, 1.5, .25, 0xff8a3c], [36.5, .25, -5, .25, 0xff8a3c], [-31.6, .2, 15.4, .2, 0xffe14a]];
  // the lines on the ground. c: the canvas, P: metres to its dots, s: dots in a metre
  st.paint = (c, P, s) => {
    const fill = (x0, z0, x1, z1, k) => { const [x, y] = P(x0, z0); c.fillStyle = k; c.fillRect(x, y, (x1 - x0) * s, (z1 - z0) * s); }, rect = (x0, z0, x1, z1) => { const [x, y] = P(x0, z0); c.strokeRect(x, y, (x1 - x0) * s, (z1 - z0) * s); }, ring = (x, z, r, a = 0, b = 7) => { c.beginPath(); c.arc(...P(x, z), r * s, a, b); c.stroke(); }, line = (x0, z0, x1, z1) => { c.beginPath(); c.moveTo(...P(x0, z0)); c.lineTo(...P(x1, z1)); c.stroke(); };
    fill(-30, -40, 30, -32, '#e7dcc8'); fill(-26.5, -30.5, 26.5, -26.5, '#dccfb8'); for (let i = 0; i < 12; i++) fill(-24 + i * 4, -14, -22 + i * 4, 14, 'rgba(255,255,255,.1)'); fill(24.6, -13, 38.6, 13, '#3f8fc9'); fill(28.5, -12.2, 34.5, -6.5, '#e2734a'); fill(28.5, 6.5, 34.5, 12.2, '#e2734a'); fill(-31, 20, -12, 22, '#d9694a');
    c.strokeStyle = '#fff'; c.lineWidth = .16 * s; c.lineCap = 'butt'; rect(-22, -13, 22, 13); line(0, -13, 0, 13); ring(0, 0, 5); ring(0, 0, .15); for (const e of [-1, 1]) { rect(Math.min(e * 22, e * 15), -7, Math.max(e * 22, e * 15), 7); rect(Math.min(e * 22, e * 19), -4.2, Math.max(e * 22, e * 19), 4.2); }
    rect(25.4, -12.2, 37.6, 12.2); line(25.4, 0, 37.6, 0); ring(31.5, 0, 1.8); rect(28.5, -12.2, 34.5, -6.5); rect(28.5, 6.5, 34.5, 12.2); ring(31.5, -6.5, 1.8, 0, Math.PI); ring(31.5, 6.5, 1.8, Math.PI, Math.PI * 2); for (const z of [20, 21, 22]) line(-31, z, -12, z);
  };
  return st;
};
