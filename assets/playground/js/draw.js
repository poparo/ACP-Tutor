// Choosing the chasers by hand, before a round: o-noi-ok (palm up or palm down, the smaller side is safe), then rock-paper-scissors when two are left for one place. No pages here, only the rules and the pictures of the hands.
G.DRAW = { pick: 7, soon: .7, alone: 1, show: 2.2, again: 1.6, done: 2.8, palm: ['หงาย', 'คว่ำ'], duel: ['ค้อน', 'กระดาษ', 'กรรไกร'] };
// who leaves the draw: hands = [[id, hand], ...]
G.drawOut = (hands, duel) => {
  if (duel) { const [[a, x], [b, y]] = hands, d = (x - y + 3) % 3; return d === 0 ? { res: 'tie', out: [] } : { res: 'win', out: [d === 1 ? a : b] }; }
  const up = hands.filter(h => h[1] === 0).map(h => h[0]), down = hands.filter(h => h[1] === 1).map(h => h[0]); if (!up.length || !down.length) return { res: 'same', out: [] }; if (up.length === down.length) return { res: 'even', out: [] }; return up.length < down.length ? { res: 'up', out: up } : { res: 'down', out: down };
};
// roster: [{ kind: 'me' | 'peer' | 'cpu' }]; k = how many chasers. Runs on the device that holds the round; the others get view().
G.Draw = class {
  constructor(roster, k, dice = Math.random) { Object.assign(this, { id: 1 + Math.floor(dice() * 1e6), r: roster, k, dice, in: roster.map((_, i) => i), no: 0, over: false }); this.deal(); }
  deal() { const D = G.DRAW; this.no++; this.ph = 'pick'; this.t = D.pick; this.duel = this.k === 1 && this.in.length === 2; this.h = {}; this.out = []; this.res = ''; this.soon = this.people().length ? D.soon : D.alone; }
  people() { return this.in.filter(i => this.r[i].kind !== 'cpu'); }
  pick(i, h) { if (this.ph === 'pick' && this.in.includes(i) && (h === 0 || h === 1 || h === 2 && this.duel)) this.h[i] = h; }
  // nobody has to hurry: as soon as every person has shown a hand it goes on; whoever has not when the time is up gets a hand by luck
  step(dt) { const D = G.DRAW; this.t -= dt; if (this.ph === 'pick') { if (this.people().every(i => i in this.h)) this.soon -= dt; if (this.t > 0 && this.soon > 0) return; for (const i of this.in) if (!(i in this.h)) this.h[i] = Math.floor(this.dice() * (this.duel ? 3 : 2)); Object.assign(this, G.drawOut(this.in.map(i => [i, this.h[i]]), this.duel)); this.ph = 'show'; this.t = this.out.length ? D.show : D.again; }
    else if (this.t > 0) return; else if (this.ph === 'done') this.over = true; else { this.in = this.in.filter(i => !this.out.includes(i)); if (this.in.length === this.k) { this.ph = 'done'; this.t = D.done; this.out = []; } else this.deal(); } }
  view() { const s = this.ph === 'show'; return { id: this.id, no: this.no, ph: this.ph, t: Math.max(0, this.t), duel: this.duel, in: this.in, out: this.out, res: this.res, h: this.r.map((_, i) => s && i in this.h ? this.h[i] : -1), ok: this.ph === 'pick' ? this.in.filter(i => this.r[i].kind !== 'cpu' && i in this.h) : [] }; }
};
// the hands, as drawings: up, down, rock, paper, scissors
{
  const box = (x, y, w, h, r, turn = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${turn && ` transform="rotate(${turn})"`}/>`, INK = '#23314f', SKIN = '#ffd3a1', lines = d => `<path d="${d}" fill="none" stroke="#c98a55" stroke-width="3" stroke-linecap="round"/>`;
  const draw = (parts, top = '', flip) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g${flip ? ' transform="matrix(-1 0 0 1 100 0)"' : ''}><g fill="${INK}" stroke="${INK}" stroke-width="8" stroke-linejoin="round">${parts}</g><g fill="${SKIN}">${parts}</g>${top}</g></svg>`;
  const open = box(25, 45, 46, 45, 16) + box(25, 21, 10, 44, 5) + box(37, 11, 10, 54, 5) + box(49, 10, 10, 54, 5) + box(61, 19, 10, 44, 5) + box(68, 44, 12, 36, 6, '38 74 74'), nail = (x, y) => `<rect x="${x}" y="${y}" width="6" height="9" rx="3" fill="#ff8fa3"/>`;
  const fist = box(15, 24, 68, 62, 20);
  G.HANDS = { up: draw(open, lines('M31 62 Q46 54 65 60 M33 74 Q44 62 62 78')), down: draw(open, nail(27, 24) + nail(39, 14) + nail(51, 13) + nail(63, 22) + lines('M29 53 h4 M40 51 h4 M52 51 h4 M63 53 h4'), true), rock: draw(fist, lines('M32 29 V53 M49 29 V53 M66 29 V53') + `<rect x="25" y="56" width="44" height="17" rx="7" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>`), paper: draw(open, lines('M31 62 Q46 54 65 60 M33 74 Q44 62 62 78')), scissors: draw(box(28, 50, 44, 38, 16) + box(31, 8, 12, 56, 6, '-13 37 60') + box(55, 8, 12, 56, 6, '13 61 60'), `<rect x="35" y="62" width="30" height="13" rx="6.5" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>`) };
  G.hand = (h, duel) => G.HANDS[(duel ? ['rock', 'paper', 'scissors'] : ['up', 'down'])[h]];
}
