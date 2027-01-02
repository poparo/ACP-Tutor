// The first stage: a playground in the sun. Everything solid is a plain box that is also drawn; "see" boxes are only drawn.
// To add a stage: one more file like this with a new id, and its card in G.STAGES shows by itself.
G.STAGES = [{ id: 'playground', name: 'สนามเด็กเล่น', text: 'สไลเดอร์ ชิงช้า อุโมงค์' }, { id: 'school', name: 'สนามโรงเรียน', soon: true }, { id: 'indoor', name: 'ในบ้าน', soon: true }];
G.STAGE = {};
G.STAGE.playground = () => {
  const st = { id: 'playground', half: 20, solids: [], see: [], start: { x: .5, z: 4.5 }, sand: { x0: -2, x1: 3, z0: -2, z1: 3 } }, R = '#e8483f', Y = '#ffc62e', B = '#2f8fe0', GR = '#3fb25f', W = '#fff7e6', WOOD = '#b9763f', DK = '#8d5629';
  const see = (x0, y0, z0, x1, y1, z1, c) => st.see.push([x0, y0, z0, x1, y1, z1, c]), solid = (x0, y0, z0, x1, y1, z1, c) => { st.solids.push({ x0, y0, z0, x1, y1, z1 }); if (c) see(x0, y0, z0, x1, y1, z1, c); };
  // the tower: a deck to stand under, steps up on the west, the slide down to the south
  solid(-10, 1.82, -11, -7, 2, -8, WOOD); for (const [x, z] of [[-10, -11], [-7.24, -11], [-10, -8.24], [-7.24, -8.24]]) { solid(x, 0, z, x + .24, 1.82, z + .24, R); see(x, 2, z, x + .24, 4.1, z + .24, R); }
  see(-10.3, 4.1, -11.3, -6.7, 4.3, -7.7, B); see(-9.8, 4.3, -10.8, -7.2, 4.55, -8.2, '#4aa6f0'); see(-9.2, 4.55, -10.2, -7.8, 4.8, -8.8, B);
  const rail = (x0, z0, x1, z1) => { st.solids.push({ x0, y0: 2, z0, x1, y1: 2.75, z1 }); see(x0, 2.62, z0, x1, 2.75, z1, Y); see(x0, 2.28, z0, x1, 2.38, z1, Y); const n = 6, lx = x1 - x0, lz = z1 - z0; for (let i = 1; i < n; i++) { const a = i / n; lx > lz ? see(x0 + lx * a - .04, 2, z0 + .02, x0 + lx * a + .04, 2.62, z1 - .02, Y) : see(x0 + .02, 2, z0 + lz * a - .04, x1 - .02, 2.62, z0 + lz * a + .04, Y); } };
  rail(-10, -11, -7, -10.88); rail(-7.12, -11, -7, -8); rail(-10, -11, -9.88, -10.1); rail(-10, -8.9, -9.88, -8); rail(-10, -8.12, -9.2, -8); rail(-7.8, -8.12, -7, -8);
  for (let i = 0; i < 4; i++) solid(-11 - i, 0, -10.1, -10 - i, 1.6 - i * .4, -8.9, i % 2 ? Y : GR);
  st.ramp = { x0: -9.1, x1: -7.9, z0: -8, z1: -3, y0: 2, y1: .12 }; st.slide = { c: Y, rim: R };
  // the pipe to crawl through
  { const z = -11.5, x0 = 3, x1 = 9; st.pipe = { x0, x1, z }; solid(x0, 0, z - .74, x1, 1.14, z - .54); solid(x0, 0, z + .54, x1, 1.14, z + .74); solid(x0, .98, z - .74, x1, 1.14, z + .74); }
  // swings: they move by themselves and nobody bumps into them
  for (const x of [-14, -7.3]) { solid(x, 0, 7.3, x + .26, 3, 7.56); solid(x, 0, 9.4, x + .26, 3, 9.66); } st.swing = { x0: -14, x1: -7.04, z: 8.48, y: 3, seats: [-12.4, -10.5, -8.6] };
  // the merry-go-round: it carries whoever stands on it
  st.spin = { x: 8.5, z: 5.5, r: 2.5, h: .3, v: .9 }; solid(8.3, 0, 5.3, 8.7, 1.5, 5.7);
  // the sandpit
  const s = st.sand; for (const q of [[s.x0 - .3, s.z0 - .3, s.x1 + .3, s.z0], [s.x0 - .3, s.z1, s.x1 + .3, s.z1 + .3], [s.x0 - .3, s.z0, s.x0, s.z1], [s.x1, s.z0, s.x1 + .3, s.z1]]) solid(q[0], 0, q[1], q[2], .26, q[3], WOOD);
  for (const [x, z] of [[-1.3, -1.3], [-.5, -1.3], [-1.3, -.5]]) { see(x - .25, 0, z - .25, x + .25, .5, z + .25, '#e0b264'); see(x - .15, .5, z - .15, x + .15, .68, z + .15, '#d6a553'); } see(1.9, 0, 1.9, 2.3, .34, 2.3, R); see(1.2, .02, 2.2, 1.3, .1, 2.8, B);
  // picnic tables: crawl under them
  for (const [x, z] of [[13, -5], [4, 13]]) { solid(x - 1.5, .86, z - .6, x + 1.5, .98, z + .6, WOOD); solid(x - 1.5, 0, z - .45, x - 1.32, .86, z + .45, DK); solid(x + 1.32, 0, z - .45, x + 1.5, .86, z + .45, DK); for (const k of [-1.55, 1.15]) solid(x - 1.4, .3, z + k, x + 1.4, .42, z + k + .4, WOOD); for (const k of [-1.5, 1.2]) for (const q of [-1.3, 1.1]) see(x + q, 0, z + k, x + q + .2, .3, z + k + .3, DK); }
  // steps of coloured cubes
  solid(11, 0, 11, 16, .4, 16, B); solid(12, .4, 12, 16, .8, 16, Y); solid(13, .8, 13, 16, 1.2, 16, R); solid(14, 1.2, 14, 16, 1.6, 16, GR);
  // hedges: too tall to see over when small, low enough to jump over
  st.hedges = [[-5, 6, 1, 6.9], [14, .1, 18, 1], [-16.9, -3, -16, 2], [5, -7, 5.9, -2.5], [-3.9, -7, 0, -6.1], [-4, 11, -3.1, 15]]; for (const [x0, z0, x1, z1] of st.hedges) solid(x0, 0, z0, x1, 1.25, z1);
  // trees: only the trunk is solid
  st.trees = [[-16.5, -16.5], [-1.5, -15.5], [16.5, -15.5], [-17.5, 5.5], [17.5, 7.5], [-6.5, 14.5], [8.5, 16.5], [-15.5, 15.5], [11.5, -9.5], [-3.5, 1.5]]; for (const [x, z] of st.trees) solid(x - .32, 0, z - .32, x + .32, 3, z + .32);
  // bushes to hide in
  st.bushes = [[-13, -14.5], [-4.5, -12], [11, -15], [17, -7], [-13.5, 3.5], [-9.5, 17], [4.5, 9], [17, 3.5], [-1, 9.2], [1, 17.3], [7.5, -4.5]].map(([x, z]) => ({ x, z, r: 1.25 }));
  st.drops = [[0, -4.5], [-8.5, -9.5], [6, -9.5], [15.5, -11.5], [-16, -8], [-10.5, 11.5], [8.5, 10], [15, 15], [0.5, .5], [13, 2.5], [-15, 9.5], [1, 14.5], [-5, -3.5], [9.5, 0]];
  // Who's the Monster?: the jobs of the three zones (two = for two people) and the last door, in the fence
  st.who = { zones: [
    { name: 'บ่อทราย', jobs: [{ x: .5, z: .5, name: 'ก่อปราสาททราย' }, { x: 1.5, z: 11.5, name: 'รดน้ำต้นไม้' }, { x: 8.5, z: 1.2, name: 'เข็นม้าหมุน', two: true }] },
    { name: 'สไลเดอร์กับชิงช้า', jobs: [{ x: -15.5, z: -6.5, name: 'เก็บลูกบอล' }, { x: -10.5, z: 12, name: 'ซ่อมชิงช้า' }, { x: -8.5, z: -1.5, name: 'ยกที่กั้นสไลเดอร์', two: true }] },
    { name: 'อุโมงค์กับบันไดสี', jobs: [{ x: 6, z: -14, name: 'ทาสีอุโมงค์' }, { x: 12.5, z: 9.5, name: 'ต่อบล็อกสี' }, { x: 13, z: -1.8, name: 'ยกโต๊ะปิกนิก', two: true }] }
  ], door: { x: 2, z: -19 } };
  return st;
};
