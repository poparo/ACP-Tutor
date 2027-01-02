// The big park, 80 x 80 metres, for Who's the Monster? Same fields as stage-playground.js. Zone 1 in the south, zone 2 in the west, zone 3 in the east, the last door in the north; everybody starts in the middle.
// The same on every device: what is scattered comes from hash(), never from Math.random().
G.STAGE.park = () => {
  const st = { id: 'park', name: 'สวนสนุกใหญ่', half: 40, solids: [], see: [], start: { x: .5, z: 4.5 }, sand: { x0: -2.5, x1: 2.5, z0: 20, z1: 25 } }, R = '#e8483f', Y = '#ffc62e', B = '#2f8fe0', GR = '#3fb25f', WOOD = '#b9763f', DK = '#8d5629';
  const see = (x0, y0, z0, x1, y1, z1, c) => st.see.push([x0, y0, z0, x1, y1, z1, c]), solid = (x0, y0, z0, x1, y1, z1, c) => { st.solids.push({ x0, y0, z0, x1, y1, z1 }); if (c) see(x0, y0, z0, x1, y1, z1, c); };
  st.who = { zones: [
    { name: 'สวนดอกไม้ ทางใต้', jobs: [{ x: 0, z: 22.5, name: 'ก่อปราสาททราย' }, { x: 23, z: 26, name: 'รดน้ำในเขาวงกต' }, { x: -21, z: 24.5, name: 'ยกโต๊ะปิกนิก', two: true }] },
    { name: 'ลานสไลเดอร์ ตะวันตก', jobs: [{ x: -19, z: -28, name: 'เก็บของเล่นในป้อม' }, { x: -28.5, z: 11, name: 'ซ่อมชิงช้า' }, { x: -28.5, z: -8.5, name: 'ยกที่กั้นสไลเดอร์', two: true }] },
    { name: 'ลานม้าหมุน ตะวันออก', jobs: [{ x: 26, z: -30.5, name: 'ทาสีอุโมงค์' }, { x: 29, z: 12.5, name: 'ต่อบล็อกสี' }, { x: 26, z: .4, name: 'เข็นม้าหมุน', two: true }] }
  ], door: { x: 2, z: -39 } };
  // the tower and its slide
  { const X = -30, Z = -19; solid(X, 1.82, Z, X + 3, 2, Z + 3, WOOD); for (const [x, z] of [[X, Z], [X + 2.76, Z], [X, Z + 2.76], [X + 2.76, Z + 2.76]]) { solid(x, 0, z, x + .24, 1.82, z + .24, R); see(x, 2, z, x + .24, 4.1, z + .24, R); } see(X - .3, 4.1, Z - .3, X + 3.3, 4.3, Z + 3.3, B); see(X + .2, 4.3, Z + .2, X + 2.8, 4.55, Z + 2.8, '#4aa6f0');
    const rail = (x0, z0, x1, z1) => { st.solids.push({ x0, y0: 2, z0, x1, y1: 2.75, z1 }); see(x0, 2.62, z0, x1, 2.75, z1, Y); see(x0, 2.28, z0, x1, 2.38, z1, Y); }; rail(X, Z, X + 3, Z + .12); rail(X + 2.88, Z, X + 3, Z + 3); rail(X, Z, X + .12, Z + .9); rail(X, Z + 2.1, X + .12, Z + 3); rail(X, Z + 2.88, X + .8, Z + 3); rail(X + 2.2, Z + 2.88, X + 3, Z + 3);
    for (let i = 0; i < 4; i++) solid(X - 1 - i, 0, Z + .9, X - i, 1.6 - i * .4, Z + 2.1, i % 2 ? Y : GR); st.ramp = { x0: X + .9, x1: X + 2.1, z0: Z + 3, z1: Z + 8, y0: 2, y1: .12 }; st.slide = { c: Y, rim: R }; }
  { const z = -27.5, x0 = 23, x1 = 29; st.pipe = { x0, x1, z }; solid(x0, 0, z - .74, x1, 1.14, z - .54); solid(x0, 0, z + .54, x1, 1.14, z + .74); solid(x0, .98, z - .74, x1, 1.14, z + .74); }
  for (const x of [-32, -25.3]) { solid(x, 0, 5.3, x + .26, 3, 5.56); solid(x, 0, 7.4, x + .26, 3, 7.66); } st.swing = { x0: -32, x1: -25.04, z: 6.48, y: 3, seats: [-30.4, -28.5, -26.6] };
  st.spin = { x: 26, z: -4, r: 2.5, h: .3, v: .9 }; solid(25.8, 0, -4.2, 26.2, 1.5, -3.8);
  { const s = st.sand; for (const q of [[s.x0 - .3, s.z0 - .3, s.x1 + .3, s.z0], [s.x0 - .3, s.z1, s.x1 + .3, s.z1 + .3], [s.x0 - .3, s.z0, s.x0, s.z1], [s.x1, s.z0, s.x1 + .3, s.z1]]) solid(q[0], 0, q[1], q[2], .26, q[3], WOOD); for (const [x, z] of [[-1.8, 20.7], [-1, 20.7], [-1.8, 21.5]]) { see(x - .25, 0, z - .25, x + .25, .5, z + .25, '#e0b264'); see(x - .15, .5, z - .15, x + .15, .68, z + .15, '#d6a553'); } }
  const tables = [[-21, 27], [-13, 31], [-29, 32], [9, 31], [13, -13], [34, -16], [-13, 12]]; for (const [x, z] of tables) { solid(x - 1.5, .86, z - .6, x + 1.5, .98, z + .6, WOOD); solid(x - 1.5, 0, z - .45, x - 1.32, .86, z + .45, DK); solid(x + 1.32, 0, z - .45, x + 1.5, .86, z + .45, DK); for (const k of [-1.55, 1.15]) solid(x - 1.4, .3, z + k, x + 1.4, .42, z + k + .4, WOOD); }
  // steps of coloured cubes
  solid(31, 0, 10, 36, .4, 15, B); solid(32, .4, 11, 36, .8, 15, Y); solid(33, .8, 12, 36, 1.2, 15, R); solid(34, 1.2, 13, 36, 1.6, 15, GR);
  // forts to hide in: walls without a roof, two ways in
  const forts = [[-19, -28, R], [-11, -14, B], [12, -25, Y], [13, 10, GR], [-34, 22, B], [35, -33, R]]; for (const [x, z, c] of forts) { const w = (a, b, d, e) => { solid(x + a, 0, z + b, x + d, 1.9, z + e, c); see(x + a, 1.9, z + b, x + d, 2.05, z + e, '#fff7e6'); }; w(-3, -3, 3, -2.7); w(-3, -2.7, -2.7, -1); w(-3, 1, -2.7, 3); w(2.7, -2.7, 3, 3); w(-2.7, 2.7, -1, 3); w(1, 2.7, 2.7, 3); }
  // hedges: a small maze in the south-east, and rows all over
  st.hedges = [[15, 18, 22, 18.9], [24, 18, 31, 18.9], [15, 19, 15.9, 26], [15, 28, 15.9, 34], [30.1, 19, 31, 30], [16, 33.1, 28, 34], [18.5, 21.5, 27.5, 22.4], [18.5, 24, 19.4, 30.5], [26.6, 24, 27.5, 30.5], [21, 29.6, 25, 30.5], [-9, 7, -3, 7.9], [5, -9, 11, -8.1], [-9, -5, -8.1, 1], [9, 1, 9.9, 7], [-5, -21, 3, -20.1], [-20, -4, -19.1, 4], [18, -18, 18.9, -11], [-36, -3, -31, -2.1], [-11, 18, -10.1, 25], [8, 17, 8.9, 24], [-6, -32, -5.1, -26], [33, -10, 38, -9.1], [-38, -30, -32, -29.1]];
  for (const [x0, z0, x1, z1] of st.hedges) solid(x0, 0, z0, x1, 1.25, z1);
  // trees and bushes, one or none in every square of 7 metres, where there is room
  st.trees = []; st.bushes = []; const jobs = st.who.zones.flatMap(z => z.jobs), free = (x, z, r) => Math.hypot(x, z) > 8 && Math.hypot(x - 2, z + 39) > 5 && Math.hypot(x - st.spin.x, z - st.spin.z) > 3.5 + r && !jobs.some(j => Math.hypot(x - j.x, z - j.z) < 2.6 + r) && !(x > -35 && x < -26 && z > -20 - r && z < -9) && !(x > st.sand.x0 - r && x < st.sand.x1 + r && z > st.sand.z0 - r && z < st.sand.z1 + r) && !forts.some(f => Math.abs(x - f[0]) < 4 + r && Math.abs(z - f[1]) < 4 + r) && !st.solids.some(s => x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r);
  for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) { const x = -37 + i * 7.2 + hash(i, j, 1) * 3, z = -37 + j * 7.2 + hash(i, j, 2) * 3, k = hash(i, j, 3); if (Math.abs(x) > 38 || Math.abs(z) > 38) continue; if (k < .36) { if (free(x, z, 1.1)) st.trees.push([x, z]); } else if (k < .8 && free(x, z, 1.3)) st.bushes.push({ x, z, r: 1.25 }); }
  for (const [x, z] of st.trees) solid(x - .32, 0, z - .32, x + .32, 3, z + .32);
  st.drops = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = -34 + i * 8.5 + (hash(i, j, 5) - .5) * 3, z = -34 + j * 8.5 + (hash(i, j, 6) - .5) * 3; if (hash(i, j, 7) < .75 && !st.solids.some(s => x > s.x0 - .7 && x < s.x1 + .7 && z > s.z0 - .7 && z < s.z1 + .7)) st.drops.push([x, z]); }
  st.paths = [[[0, 0], [0, 19]], [[0, 12], [-13, 15], [-21, 24]], [[0, 12], [12, 15], [23, 18], [23, 26]], [[0, 0], [-14, 1], [-24, -2], [-28.5, -8]], [[-24, -2], [-23, 11], [-28.5, 11]], [[-14, 1], [-15, -18], [-19, -25]], [[0, 0], [14, -2], [22, 1], [29, 8], [29, 12]], [[14, -2], [20, -20], [26, -31]], [[0, 0], [2, -12], [5, -22], [2, -39]]];
  // the solids by squares of 2 metres, half a metre wider for the bodies: 158 of them are too many to go through at every step
  const n = st.half, none = [], cells = Array.from({ length: n * n }, () => []); for (const s of st.solids) for (let i = Math.max(0, Math.floor((s.x0 - .5 + n) / 2)); i <= Math.min(n - 1, Math.floor((s.x1 + .5 + n) / 2)); i++) for (let j = Math.max(0, Math.floor((s.z0 - .5 + n) / 2)); j <= Math.min(n - 1, Math.floor((s.z1 + .5 + n) / 2)); j++) cells[i * n + j].push(s);
  st.grid = (x, z) => { const i = Math.floor((x + n) / 2), j = Math.floor((z + n) / 2); return i >= 0 && j >= 0 && i < n && j < n ? cells[i * n + j] : none; };
  return st;
};
