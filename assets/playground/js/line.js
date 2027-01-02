// G.Line for a site of its own: the devices talk straight to each other (WebRTC, through lib/peerjs.min.js, loaded only when somebody opens or enters a room).
// PeerJS's free server is used once, to let them find each other: it sees a room number and nothing else. No names leave a device, only which character, where it stands and what it touched.
// Same four things as the other G.Line (me, all, tell, close), plus web, open() → the room's number, enter(number) and why(error). The device that opened the room is 'h'; the others talk only to it.
{
  const PRE = 'monster-playground-room-', VER = 6, KEYS = ['h', 'j', 'who', 'st', 'set', 'pl', 'rn', 's', 'b', 'cl', 'dr', 'dh', 'lo', 'lq'], room = G.Line, err = type => Object.assign(new Error(type), { type });
  let lib = null; const load = () => lib = lib || (window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js' + location.search; s.onload = ok; s.onerror = () => { lib = null; s.remove(); no(err('lib')); }; document.head.append(s); }));
  // No relay: PeerJS's free one was shut down at the end of 2023, so two devices that cannot reach each other directly (often different networks) get the 'apart' message. A relay of our own would go in iceServers.
  const options = () => ({ debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }, ...(window.PLAY_PEER || {}) }); // PLAY_PEER: another matching server, for the tests
  const read = d => { if (typeof d !== 'string' || d.length > 20000) return null; try { const m = JSON.parse(d); return m && typeof m === 'object' ? m : null; } catch (_) { return null; } };
  const WHY = { 'peer-unavailable': 'ไม่พบห้องนี้ ดูรหัสอีกครั้ง และให้เครื่องที่สร้างห้องเปิดหน้าห้องพักค้างไว้', full: 'ห้องนี้เต็มแล้ว เล่นได้ 4 เครื่อง', version: 'สองเครื่องเปิดเกมคนละรุ่น ปิดแล้วเปิดเกมใหม่ทั้งสองเครื่อง', apart: 'เจอห้องแล้ว แต่สองเครื่องต่อกันไม่ติด ลองต่อไวไฟเดียวกัน หรือแชร์เน็ตมือถือให้อีกเครื่อง', network: 'ต่อตัวจับคู่เครื่องไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่', lib: 'โหลดตัวเชื่อมเครื่องไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่' };

  G.Line = async changed => {
    if (window.claude) return room(changed); // on claude.ai the page's own room does it
    let peer = null, links = new Map(), mine = {}, timer = 0, beat = 0, last = 0, made = 0, nth = 0; // nth: goes up with every room, so that an answer that comes too late is not taken for a new one
    const send = (g, o) => { try { if (g.c.open) { g.c.send(JSON.stringify(o)); return true; } } catch (_) {} return false; };
    // at most 30 times a second, and only what has changed; a link that is still busy gets the newest state later instead of a queue of old ones
    const flush = () => { timer = 0; last = Date.now(); for (const g of links.values()) { if (!g.in || !g.q) continue; const d = g.c.dataChannel; if (d && d.bufferedAmount > 50000) { soon(); continue; } if (send(g, { k: 'p', p: g.q, t: last })) g.q = null; } }, soon = () => { if (!timer) timer = setTimeout(flush, Math.max(0, 33 - (Date.now() - last))); };
    const take = (g, p) => { if (!p || typeof p !== 'object') return; for (const k of KEYS) if (k in p) g.p[k] = p[k]; g.at = Date.now(); }, clock = (g, t) => { if (!Number.isFinite(t)) return; const d = Date.now() - t; g.off = g.off === undefined ? d : Math.min(g.off + .5, d); g.t = t + g.off; }; // clock: when it was sent, by our own clock, as if every message took the same time
    const drop = g => { if (links.get(g.id) !== g) return; links.delete(g.id); try { g.c.close(); } catch (_) {} changed(); };
    const pulse = () => { const n = Date.now(); for (const g of [...links.values()]) { send(g, { k: 'ping' }); if (n - g.heard > (L.me === 'h' ? 25000 : 60000)) drop(g); } };
    const hear = (g, m) => { g.heard = Date.now(); if (m.k === 'p') { const n = g.p.j; take(g, m.p); if (m.p && ('s' in m.p || 'b' in m.p)) clock(g, m.t); if (n !== g.p.j) changed(); } else if (m.k === 'bye') drop(g); };
    const start = (id, t) => new Promise((ok, no) => { const p = new Peer(id, options()), late = setTimeout(() => { p.destroy(); no(err('network')); }, 12000); if (t !== nth) { clearTimeout(late); p.destroy(); return no(err('left')); } peer = p; p.on('open', () => { clearTimeout(late); ok(); }); p.on('error', e => { clearTimeout(late); if (L.lost) L.lost(e); no(e); if (e.type === 'unavailable-id') p.destroy(); }); p.on('disconnected', () => { if (L.me === 'h') setTimeout(again, 1500); }); });
    // a phone that was put away loses the introducing server, and then nobody finds the room: come back at once when the page is looked at again
    const again = () => { try { if (L.me === 'h' && peer && peer.disconnected && !peer.destroyed) peer.reconnect(); } catch (_) {} }; document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); });
    // the device that opened the room: somebody is at the door
    const knock = c => {
      let g = null; const no = why => { try { c.send(JSON.stringify({ k: 'no', why })); } catch (_) {} setTimeout(() => c.close(), 400); };
      c.on('data', d => { const m = read(d); if (!m || L.me !== 'h') return; if (g) return hear(g, m); if (m.k !== 'hi') return; if (m.v !== VER) return no('version'); if (links.size >= G.DEVICES - 1) return no('full'); const id = 'g' + ++made; g = { id, c, p: {}, at: Date.now(), heard: Date.now(), in: true, q: null }; links.set(id, g); take(g, m.p); send(g, { k: 'hi', id, p: mine }); changed(); });
      c.on('close', () => { if (g) drop(g); });
    };
    const L = {
      web: true, me: null, code: '', lost: null, all: () => [...links.values()].filter(g => g.in).map(g => ({ id: g.id, p: g.p, at: g.at, t: g.t || g.at })),
      tell(o) { Object.assign(mine, o); for (const g of links.values()) g.q = { ...(g.q || {}), ...o }; if (links.size) soon(); },
      // the same, for one device only: nobody else is sent it
      to(id, o) { const g = links.get(id); if (g) { g.q = { ...(g.q || {}), ...o }; soon(); } },
      async open() { L.close(); const t = ++nth; await load(); for (let i = 0; ; i++) { const code = String(10000 + Math.floor(Math.random() * 90000)); try { await start(PRE + code, t); if (t !== nth) throw err('left'); L.code = code; break; } catch (e) { if (t !== nth) throw err('left'); if (e.type !== 'unavailable-id' || i > 4) { L.close(); throw e; } } } L.me = 'h'; peer.on('connection', knock); beat = setInterval(pulse, 1000); return L.code; },
      async enter(code) {
        L.close(); const t = ++nth; await load();
        try { await start(undefined, t); await new Promise((ok, no) => { const late = setTimeout(() => no(err('apart')), 14000), end = f => v => { clearTimeout(late); L.lost = null; f(v); }; L.lost = end(no); const c = peer.connect(PRE + code, { reliable: true, serialization: 'raw' }), g = { id: 'h', c, p: {}, at: 0, heard: Date.now(), in: false, q: null };
          c.on('open', () => send(g, { k: 'hi', v: VER, p: mine })); c.on('close', () => { end(no)(err('apart')); drop(g); });
          c.on('data', d => { const m = read(d); if (!m || t !== nth) return; if (g.in) return hear(g, m); if (m.k === 'no') end(no)(err(String(m.why))); else if (m.k === 'hi') { L.me = String(m.id); take(g, m.p); g.heard = Date.now(); g.in = true; links.set('h', g); g.q = { ...mine }; soon(); end(ok)(); } }); }); if (t !== nth) throw err('left'); } catch (e) { if (t !== nth) throw err('left'); L.close(); throw e; }
        L.code = code; beat = setInterval(pulse, 1000);
      },
      close() { nth++; clearInterval(beat); clearTimeout(timer); timer = 0; flush(); for (const g of links.values()) send(g, { k: 'bye' }); links = new Map(); const p = peer; peer = null; L.me = null; L.code = ''; L.lost = null; if (p) setTimeout(() => { try { p.destroy(); } catch (_) {} }, 200); },
      why: e => WHY[e.type] || 'ต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้ง'
    };
    return L;
  };
}
