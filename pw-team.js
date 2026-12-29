// ==========================================================================
// 植物戰爭：隊伍與紀錄
//   隊伍：預設「公開」，兩個公開的玩家連上線就自動配成私人隊伍，之後打開自動同隊、別人進不來；也可以傳連結或 4 碼數字邀請
//   紀錄：跟著「隊伍」走。全隊每個人的手機都存一份，誰先開都能接著打；進大廳時互相比對，自動補成最新的
// ==========================================================================
(function () {
  var PW = window.PW, T = PW.T = {}, A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', K = 'pw7_' + ((/[?&]ls=(\w+)/.exec(location.search) || [])[1] || ''), D = null, X = null, MAXT = 6, MAXR = 3;
  function LS(k, v) { try { if (v === undefined) return localStorage.getItem(K + k); if (v === null) localStorage.removeItem(K + k); else localStorage.setItem(K + k, v); return true; } catch (e) { return v === undefined ? null : false; } }
  function J(k) { try { return JSON.parse(LS(k) || 'null'); } catch (e) { return null; } }
  function code() { var s = '', a = new Uint32Array(8); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (x, i) { a[i] = Math.random() * 1e9; }); for (var i = 0; i < 8; i++) s += A[a[i] % A.length]; return s; }
  T.clean = function (s) { s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^[A-Z0-9]{8}$/.test(s) ? s : null; };
  function put() { LS('t', JSON.stringify(D)); } function putX() { LS('ix', JSON.stringify(X)); }
  function find(c) { return D.L.filter(function (t) { return t.c === c; })[0]; }
  // ---------- 隊伍 ----------
  T.init = function (link) { D = J('t') || { L: [] }; X = J('ix') || {}; T.uid = LS('uid') || (LS('uid', code()), LS('uid')) || code(); if (!D.L.length) { var c = code(); D.L.push({ c: c, ts: Date.now(), M: {} }); D.cur = c; put(); } if (!find(D.cur)) D.cur = D.L[0].c; old(); link = T.clean(link); if (link) T.use(link); return D.cur; };
  T.cur = function () { return D.cur; }; T.list = function () { return D.L.slice().sort(function (a, b) { return b.ts - a.ts; }); };
  // 公開＝還沒有任何隊友，也沒有按過邀請
  T.isPub = function () { var t = find(D.cur); return !Object.keys(t.M).length && !t.pv; };
  T.setPriv = function (v) { find(D.cur).pv = v ? 1 : 0; put(); };
  // 4 碼數字：由隊伍的密碼算出來，固定不變；隊伍有人在線時才問得到
  T.pin = function (c) { var h = 7; String(c || D.cur).split('').forEach(function (x) { h = (h * 31 + x.charCodeAt(0)) >>> 0; }); return String(h % 10000).padStart(4, '0'); };
  T.has = function (c) { return !!find(c); };
  T.use = function (c) { c = T.clean(c); if (!c) return false; var t = find(c); if (!t) { t = { c: c, ts: 0, M: {} }; D.L = D.L.filter(function (z) { return Object.keys(z.M).length || T.recs(z.c).length; }); D.L.push(t); T.list().slice(MAXT).forEach(function (o) { if (o !== t && !T.recs(o.c).length) T.leave(o.c, 1); }); } t.ts = Date.now(); D.cur = c; put(); return true; };
  T.leave = function (c, q) { T.recs(c).forEach(function (r) { T.del(r.rid); }); D.L = D.L.filter(function (t) { return t.c !== c; }); if (!D.L.length) D.L.push({ c: code(), ts: Date.now(), M: {} }); if (!find(D.cur) && !q) D.cur = T.list()[0].c; put(); };
  T.fresh = function () { var c = code(); T.use(c); return c; };
  T.member = function (h) { if (!h || !h.uid || h.uid === T.uid) return; var t = find(D.cur), m = t.M[h.uid]; if (m && m.n === h.nm && m.c === h.c && Date.now() - m.ts < 60000) return; t.M[h.uid] = { n: String(h.nm || (m && m.n) || ((PW.A.chr || [])[(h.c | 0) % 12] || {}).n || '隊友').slice(0, 8), c: (h.c | 0) % 12, ts: Date.now() }; put(); };
  T.members = function (c) { var t = find(c || D.cur); return t ? Object.keys(t.M).map(function (u) { return Object.assign({ uid: u }, t.M[u]); }).sort(function (a, b) { return b.ts - a.ts; }) : []; };
  T.drop = function (u) { delete find(D.cur).M[u]; put(); };
  T.url = function () { return location.origin + location.pathname + '?t=' + D.cur + '&openExternalBrowser=1'; };
  // ---------- 紀錄：每一隊最多留 3 份，每份都有「現在」和每一波開頭 ----------
  T.recs = function (c) { return Object.keys(X).filter(function (r) { return X[r].t === (c || D.cur); }).map(function (r) { return Object.assign({ rid: r }, X[r]); }).sort(function (a, b) { return b.ts - a.ts; }); };
  T.del = function (r) { var x = X[r]; if (!x) return; (x.W || []).forEach(function (w) { LS(r + '_' + w[0], null); }); LS(r, null); LS('me_' + r, null); delete X[r]; putX(); };
  // 不會自動刪：要開新的一局、而且已經滿 3 份時，這幾份要先問過玩家才刪；刪過的記住，隊友那邊的不會再補回來
  T.extra = function () { return T.recs().slice(MAXR - 1); };
  T.kill = function (r) { var d = J('dl') || []; d.push(r); LS('dl', JSON.stringify(d.slice(-40))); T.del(r); }; function killed(r) { return (J('dl') || []).indexOf(r) >= 0; }
  function set(k, v) { if (LS(k, v)) return true; var L = Object.keys(X).sort(function (a, b) { return X[a].ts - X[b].ts; }), r = L.filter(function (r) { return k.indexOf(r) !== 0; })[0]; T.full = r ? { r: r, w: X[r].w, ts: X[r].ts, nm: X[r].nm } : { r: null }; return false; }   // 手機空間滿了：不自己刪，請畫面去問玩家
  T.save = function (S, names) { var j = PW.save(S), x = X[S.rid] || { W: [] }; if (!set(S.rid, JSON.stringify(j))) return; X[S.rid] = { t: x.t || D.cur, w: S.w, hp: S.hp, ts: Date.now(), nm: names.concat((x.nm || []).filter(function (n) { return names.indexOf(n) < 0; })).slice(0, 6), W: x.W }; putX(); };
  T.snap = function (S, names) { T.save(S, names); var x = X[S.rid]; if (!x || !set(S.rid + '_' + S.w, JSON.stringify(PW.save(S)))) return; x.W = x.W.filter(function (w) { return w[0] !== S.w; }).concat([[S.w, S.hp]]).sort(function (a, b) { return a[0] - b[0]; }); putX(); };
  T.waves = function (r) { return X[r] ? X[r].W.slice() : []; };
  T.load = function (r, w) { var j = J(w ? r + '_' + w : r); try { return j && PW.load(j); } catch (e) { return null; } };
  // 自己吃過的技能：跟著那一份紀錄
  T.me = function (r, v) { if (v === undefined) return J('me_' + r); LS('me_' + r, JSON.stringify(v)); };
  // 舊版（v6 以前）的存檔搬進來一次
  function old() { if (LS('mig')) return; LS('mig', '1'); try { var d = JSON.parse(localStorage.getItem('pw6_save') || 'null'), W = {}; if (!d || !d.f || !d.s || !(d.f.w > 1)) return; var r = d.s.rid; LS(r, JSON.stringify(d)); ['b', 'a'].forEach(function (n) { var x = JSON.parse(localStorage.getItem('pw6_save_' + n) || 'null'); if (!x || x.rid !== r) return; Object.keys(x.w).forEach(function (w) { var s = localStorage.getItem('pw6_save_' + n + w); if (s && LS(r + '_' + w, s)) W[w] = x.w[w]; }); }); X[r] = { t: D.cur, w: d.f.w, hp: d.f.l, ts: Date.now(), nm: [], W: Object.keys(W).map(function (w) { return [+w, W[w]]; }) }; putX(); var m = JSON.parse(localStorage.getItem('pw6_me') || 'null'); if (m && m.rid === r) T.me(r, m); Object.keys(localStorage).filter(function (k) { return k.indexOf('pw6_save') === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { } }
  // ---------- 隊友之間補紀錄 ----------
  T.meta = function () { return T.recs().map(function (r) { return [r.rid, r.w, r.ts, r.W.length]; }); };
  var asked = {}; T.live = T.on = null;   // on＝我正在玩的那一份； live＝我正在當房主打的那一份，不能被蓋掉
  T.compare = function (L, ask) { (L || []).slice(0, 12).forEach(function (m) { var r = String(m[0]), x = X[r], now = Date.now(); if (killed(r) || !/^[a-z0-9]{1,12}$/.test(r) || r === T.live || now - (asked[r] || 0) < 4000) return; if (!x || m[2] > x.ts + 3000 && r !== T.on) { asked[r] = now; ask({ r: r }); } else if (m[3] > x.W.length) { asked[r] = now; ask({ r: r, h: x.W.map(function (w) { return w[0]; }) }); } }); };
  // 對方要資料：先給「現在」；h＝他已經有的波次，一次補 8 波
  T.answer = function (q) { var r = String(q.r), x = X[r]; if (!x || x.t !== D.cur) return null; if (!q.h) return { r: r, c: J(r), x: { w: x.w, hp: x.hp, ts: x.ts, nm: x.nm } }; var o = {}, n = 0; x.W.forEach(function (w) { if (n < 8 && q.h.indexOf(w[0]) < 0) { var s = J(r + '_' + w[0]); if (s) { o[w[0]] = [w[1], s]; n++; } } }); return n ? { r: r, W: o } : null; };
  T.accept = function (d) { var r = String(d.r), x = X[r]; if (killed(r) || r === T.live || !/^[a-z0-9]{1,12}$/.test(r)) return null; try { if (d.c) { PW.load(d.c); if (x && x.ts >= d.x.ts) return null; if (!set(r, JSON.stringify(d.c))) return null; X[r] = { t: D.cur, w: d.x.w | 0, hp: d.x.hp | 0, ts: Math.min(+d.x.ts, Date.now()), nm: d.x.nm || [], W: x ? x.W : [] }; } else if (d.W && x) Object.keys(d.W).forEach(function (w) { PW.load(d.W[w][1]); if (set(r + '_' + (+w), JSON.stringify(d.W[w][1]))) x.W = x.W.filter(function (z) { return z[0] !== +w; }).concat([[+w, d.W[w][0]]]); }); if (X[r]) X[r].W.sort(function (a, b) { return a[0] - b[0]; }); putX(); asked[r] = 0; return X[r] ? { r: r, h: X[r].W.map(function (w) { return w[0]; }) } : null; } catch (e) { return null; } };
  T.ago = function (ts) { var m = Math.floor((Date.now() - ts) / 60000); return m < 2 ? '剛剛' : m < 60 ? m + ' 分鐘前' : m < 1440 ? Math.floor(m / 60) + ' 小時前' : Math.floor(m / 1440) + ' 天前'; };
})();
