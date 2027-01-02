// G.Line for a site of its own: the devices talk straight to each other (WebRTC, through lib/peerjs.min.js, loaded only when somebody opens or enters a room).
// PeerJS's free server is used once, to let them find each other: it sees a room number and nothing else. No names leave a device, only which character, where it stands and what it touched.
// Same four things as the other G.Line (me, all, tell, close), plus web, open() → the room's number, enter(number) and why(error). The device that opened the room is 'h'; the others talk only to it.
{
  const PRE = 'monster-playground-room-', VER = 6, KEYS = ['h', 'j', 'who', 'st', 'set', 'pl', 'rn', 's', 'b', 'cl', 'dr', 'dh', 'lo', 'lq'], room = G.Line, err = type => Object.assign(new Error(type), { type });
  let lib = null; const load = () => lib = lib || (window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js' + location.search; const bad = () => { clearTimeout(late); lib = null; s.remove(); no(err('lib')); }, late = setTimeout(bad, 15000); s.onload = () => { clearTimeout(late); ok(); }; s.onerror = bad; document.head.append(s); }));
  // No relay: PeerJS's free one was shut down at the end of 2023, so two devices that cannot reach each other directly (often different networks) get the 'apart' message. A relay of our own would go in iceServers.
  const options = () => ({ debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] }, ...(window.PLAY_PEER || {}) }); // PLAY_PEER: another matching server, for the tests
  const read = d => { if (typeof d !== 'string' || d.length > 20000) return null; try { const m = JSON.parse(d); return m && typeof m === 'object' ? m : null; } catch (_) { return null; } };
  const WHY = { 'peer-unavailable': 'ไม่พบห้องนี้ ดูรหัสอีกครั้ง และให้เครื่องที่สร้างห้องเปิดหน้าห้องพักค้างไว้', full: 'ห้องนี้เต็มแล้ว เล่นได้ 4 เครื่อง', version: 'สองเครื่องเปิดเกมคนละรุ่น ปิดแล้วเปิดเกมใหม่ทั้งสองเครื่อง', mute: 'เจอห้องแล้ว แต่เครื่องที่สร้างห้องไม่ตอบ เปิดหน้าห้องพักบนเครื่องนั้นค้างไว้ แล้วลองใหม่', nets: 'เจอห้องแล้ว แต่สองเครื่องออกเน็ตคนละเส้น ปิดเน็ตมือถือกับ VPN ทั้งสองเครื่อง แล้วลองใหม่', rings: 'เจอห้องแล้ว แต่สองเครื่องอยู่คนละวงของไวไฟ ต่อไวไฟใหม่ให้เป็นตัวเดียวกัน แล้วลองใหม่',
    apart: 'เจอห้องแล้ว แต่สองเครื่องคุยกันตรงๆ ไม่ได้ เครื่องไหนเป็น Android 17 ขึ้นไป ให้เปิด ตั้งค่า > แอป > Chrome > สิทธิ์ > อุปกรณ์ใกล้เคียง แล้วอนุญาต ถ้ายังไม่ได้ ให้มือถือเครื่องหนึ่งแชร์เน็ต แล้วทุกเครื่องมาต่อ', network: 'ต่อตัวจับคู่เครื่องไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่', lib: 'โหลดตัวเชื่อมเครื่องไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่' };

  // Android 17 keeps an app away from the other devices on the Wi-Fi till its owner allows it ("Nearby devices"), and Chrome does not ask for that by itself when two pages want to talk: both offer good addresses and nothing arrives.
  // The page cannot read that setting. It can only know that this is such an Android (Chrome's name tag always says 10; the hint tells the real one), and make Chrome ask by fetching something from the house. What comes back is thrown away.
  const droid = G.droid = { v: 0, held: () => droid.v >= 17, at: '', asked: false };
  try { const u = navigator.userAgentData; if (u && u.platform === 'Android') u.getHighEntropyValues(['platformVersion']).then(h => { droid.v = parseInt(h.platformVersion, 10) || 0; }).catch(() => {}); } catch (_) {}
  const PRIV = /^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./;
  droid.ask = async () => {
    droid.asked = true; const url = 'http://' + (PRIV.test(droid.at) ? droid.at : '192.168.1.1') + '/', o = { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }, cut = new AbortController(), late = setTimeout(() => cut.abort(), 30000);
    try { let q; try { q = new Request(url, { ...o, targetAddressSpace: 'local' }); } catch (_) { q = new Request(url, o); } await fetch(q, { signal: cut.signal }); } catch (_) {} clearTimeout(late);
  };
  const meet = pc => { try { const m = [...String(pc.remoteDescription.sdp).matchAll(/a=candidate:\S+ \d+ \S+ \d+ (\S+) \d+ typ host/g)].map(x => x[1]).find(ip => PRIV.test(ip)); if (m) droid.at = m; } catch (_) {} }; // the other device's address in the house: the one to ask about; kept in this page only

  // Why two devices did not reach each other, from the addresses each of them offered. Nothing of it is sent or kept; the page shows letters only: H an address in the house, M one hidden by the browser (.local), S the address on the internet, 6 IPv6, 0 none.
  G.lineLook = (a, b) => {
    const side = s => { const o = { H: [], M: 0, S: [], six: 0 }; for (const m of String(s || '').matchAll(/a=candidate:\S+ \d+ \S+ \d+ (\S+) \d+ typ (\w+)/g)) { const [, ip, t] = m; if (/\.local$/.test(ip)) o.M = 1; else if (ip.includes(':')) o.six = 1; else if (t === 'host') o.H.push(ip); else if (t === 'srflx') o.S.push(ip); } o.k = (o.H.length ? 'H' : '') + (o.M ? 'M' : '') + (o.S.length ? 'S' : '') + (o.six ? '6' : '') || '0'; return o; }, l = side(a), r = side(b), net = ip => ip.split('.').slice(0, 3).join('.'), apart = (x, y) => x.length && y.length && !x.some(i => y.includes(i));
    return { type: !b ? 'mute' : apart(l.S, r.S) ? 'nets' : apart(l.H.map(net), r.H.map(net)) ? 'rings' : 'apart', code: b ? l.k + '-' + r.k : '' };
  };

  G.Line = async changed => {
    if (window.claude) return room(changed); // on claude.ai the page's own room does it
    let peer = null, links = new Map(), mine = {}, timer = 0, beat = 0, last = 0, made = 0, nth = 0, away = 0; // nth: goes up with every room, so that an answer that comes too late is not taken for a new one
    const send = (g, o) => { try { if (g.c.open) { g.c.send(JSON.stringify(o)); return true; } } catch (_) {} return false; };
    // at most 30 times a second, and only what has changed; a link that is still busy gets the newest state later instead of a queue of old ones
    const flush = () => { timer = 0; last = Date.now(); for (const g of links.values()) { if (!g.in || !g.q) continue; const d = g.c.dataChannel; if (d && d.bufferedAmount > 50000) { soon(); continue; } if (send(g, { k: 'p', p: g.q, t: last })) g.q = null; } }, soon = () => { if (!timer) timer = setTimeout(flush, Math.max(0, 33 - (Date.now() - last))); };
    const take = (g, p) => { if (!p || typeof p !== 'object') return; for (const k of KEYS) if (k in p) g.p[k] = p[k]; g.at = Date.now(); }, clock = (g, t) => { if (!Number.isFinite(t)) return; const d = Date.now() - t; g.off = g.off === undefined ? d : Math.min(g.off + .5, d); g.t = t + g.off; }; // clock: when it was sent, by our own clock, as if every message took the same time
    const drop = g => { if (links.get(g.id) !== g) return; links.delete(g.id); try { g.c.close(); } catch (_) {} changed(); };
    const pulse = () => { const n = Date.now(); for (const g of [...links.values()]) { send(g, { k: 'ping' }); if (n - g.heard > (L.me === 'h' ? 25000 : 60000)) drop(g); } };
    const hear = (g, m) => { g.heard = Date.now(); if (m.k === 'p') { const n = g.p.j; take(g, m.p); if (m.p && ('s' in m.p || 'b' in m.p)) clock(g, m.t); if (n !== g.p.j) changed(); } else if (m.k === 'bye') drop(g); };
    const start = (id, t) => new Promise((ok, no) => { const p = new Peer(id, options()), late = setTimeout(() => { p.destroy(); no(err('network')); }, 12000); if (t !== nth) { clearTimeout(late); p.destroy(); return no(err('left')); } peer = p; let was = false; p.on('open', () => { clearTimeout(late); was = true; if (L.off) { L.off = false; changed(); } ok(); }); p.on('error', e => { clearTimeout(late); if (L.lost) L.lost(e); no(e); if (e.type === 'unavailable-id' && !was) p.destroy(); }); p.on('disconnected', () => { if (L.me === 'h' && p === peer) { L.off = true; changed(); setTimeout(again, 1500); } }); });
    // a phone that was put away loses the introducing server, and then nobody finds the room: come back at once when the page is looked at again
    const again = () => { try { if (L.me === 'h' && peer && peer.disconnected && !peer.destroyed) peer.reconnect(); } catch (_) {} }; 
    // after a sleep the line to that server can be dead without anybody having noticed: take a new one
    const fresh = () => { try { if (L.me === 'h' && peer && peer.open && !peer.destroyed) peer.disconnect(); } catch (_) {} again(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) { away = Date.now(); return; } if (away && Date.now() - away > 3000) fresh(); else again(); away = 0; }); addEventListener('online', fresh);
    // the device that opened the room: somebody is at the door
    const knock = c => {
      let g = null; const at = L.door = Date.now(), gone = () => { meet(c.peerConnection); if (!g && L.door === at) { L.door = 0; L.missed = Date.now(); changed(); } }, wait = setTimeout(gone, 14500); changed(); // door: somebody is trying to come in; missed: when somebody could not
      const no = why => { try { c.send(JSON.stringify({ k: 'no', why })); } catch (_) {} setTimeout(() => c.close(), 400); };
      c.on('data', d => { const m = read(d); if (!m || L.me !== 'h') return; if (g) return hear(g, m); if (m.k !== 'hi') return; if (m.v !== VER) return no('version'); if (links.size >= G.DEVICES - 1) return no('full'); clearTimeout(wait); L.door = L.missed = 0; const id = 'g' + ++made; g = { id, c, p: {}, at: Date.now(), heard: Date.now(), in: true, q: null }; links.set(id, g); take(g, m.p); send(g, { k: 'hi', id, p: mine }); changed(); });
      c.on('close', () => { clearTimeout(wait); if (g) drop(g); else gone(); });
    };
    const L = {
      web: true, me: null, code: '', lost: null, off: false, door: 0, missed: 0, step: '', look: '', all: () => [...links.values()].filter(g => g.in).map(g => ({ id: g.id, p: g.p, at: g.at, t: g.t || g.at })),
      tell(o) { Object.assign(mine, o); for (const g of links.values()) g.q = { ...(g.q || {}), ...o }; if (links.size) soon(); },
      // the same, for one device only: nobody else is sent it
      to(id, o) { const g = links.get(id); if (g) { g.q = { ...(g.q || {}), ...o }; soon(); } },
      async open() { L.close(); const t = ++nth; await load(); for (let i = 0; ; i++) { const code = String(10000 + Math.floor(Math.random() * 90000)); try { await start(PRE + code, t); if (t !== nth) throw err('left'); L.code = code; break; } catch (e) { if (t !== nth) throw err('left'); if (e.type !== 'unavailable-id' || i > 4) { L.close(); throw e; } } } L.me = 'h'; peer.on('connection', knock); beat = setInterval(pulse, 1000); return L.code; },
      async enter(code) {
        L.close(); const t = ++nth; await load();
        // one try: till the other device has said hello. The first address pair does not always work, so a second try takes new ones
        const dial = (wait) => new Promise((ok, no) => {
          const c = peer.connect(PRE + code, { reliable: true, serialization: 'raw' }), pc = c.peerConnection, g = { id: 'h', c, p: {}, at: 0, heard: Date.now(), in: false, q: null }; let over = false; const sdp = k => { try { return pc[k] ? pc[k].sdp : ''; } catch (_) { return ''; } };
          const end = f => v => { if (over) return; over = true; clearTimeout(late); clearInterval(met); L.lost = null; f(v); }, fail = e => { end(no)(e); if (!g.in) try { c.close(); } catch (_) {} }, apart = () => { const k = G.lineLook(sdp('localDescription'), sdp('remoteDescription')); L.look = k.code; meet(pc); fail(err(k.type)); };
          const late = setTimeout(apart, wait), t0 = Date.now(), met = setInterval(() => { if (L.step !== 'met' && sdp('remoteDescription')) { L.step = 'met'; changed(); } else if (!over && !sdp('remoteDescription') && Date.now() - t0 > 7000) apart(); }, 200); L.lost = fail;
          c.on('open', () => send(g, { k: 'hi', v: VER, p: mine })); c.on('close', () => { if (!g.in) apart(); drop(g); });
          c.on('data', d => { const m = read(d); if (!m || t !== nth) return; if (g.in) return hear(g, m); if (over) return; if (m.k === 'no') fail(err(String(m.why))); else if (m.k === 'hi') { L.me = String(m.id); take(g, m.p); g.heard = Date.now(); g.in = true; links.set('h', g); g.q = { ...mine }; soon(); end(ok)(); } });
        });
        L.step = L.look = ''; try { await start(undefined, t); try { await dial(14000); } catch (e) { if (t !== nth || !['mute', 'apart', 'nets', 'rings'].includes(e.type)) throw e; L.step = 'again'; changed(); await dial(12000); } if (t !== nth) throw err('left'); } catch (e) { if (t !== nth) throw err('left'); L.close(); throw e; }
        L.code = code; beat = setInterval(pulse, 1000);
      },
      close() { nth++; clearInterval(beat); clearTimeout(timer); timer = 0; flush(); for (const g of links.values()) send(g, { k: 'bye' }); links = new Map(); const p = peer; peer = null; L.me = null; L.code = ''; L.lost = null; L.off = false; L.door = L.missed = 0; if (p) setTimeout(() => { try { p.destroy(); } catch (_) {} }, 200); },
      why: e => (e.type === 'apart' && droid.held() ? 'เจอห้องแล้ว แต่สองเครื่องคุยกันไม่ได้ เครื่องนี้เป็น Android ' + droid.v + ' ต้องอนุญาตให้ Chrome คุยกับเครื่องอื่นในไวไฟก่อน แตะปุ่มด้านล่าง' : WHY[e.type] || 'ต่อกันไม่ได้ ลองใหม่อีกครั้ง (' + e.type + ')') + (L.look && ['apart', 'nets', 'rings'].includes(e.type) ? ' (รหัสอาการ ' + L.look + (droid.v ? ' A' + droid.v : '') + ')' : '')
    };
    return L;
  };
}
