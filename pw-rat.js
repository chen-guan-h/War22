// ==========================================================================
// 植物戰爭：地底的老鼠——一波一歲、核果、繁殖、挨餓、挖洞、偷食材、拖屍體、運白骨
//   房主計算，其他人照著畫；老鼠不是怪物：植物不打、不算擊殺、不會傷害玩家
// ==========================================================================
(function (G) {
  var PW = G.PW, F = PW.FL, HX = 363, WX = 588, UH = 280, PX = 690;   // HX＝洞口（一樓備料架左邊）、WX＝右牆、UH＝洞在地底的位置、PX＝屍堆中心（地底座標 0–900）
  var RT = PW.RAT = { from: 6, max: 12, kinds: 3, meals: 4, starve: 3, old: [20, 120], rot: 2, bones: 18, kb: 30, sp: 125 };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ev(S, k, d) { d = d || {}; d.k = k; S.ev.push(d); }
  function born(rt, b, a, x) { var r = { i: rt.id++, b: b, a: a, h: 0, hp: a < 5 ? 1 : 2, z: 0, x: x, y: 0, f: 1, tx: x, p: 0, c: null, q: null, w: rnd(0, 2) }; rt.R.push(r); return r; }
  PW.ratNew = function (S) { var rt = S.rt = { w: S.w, id: 1, R: [], P: [], K: [], F: [], N: [], cl: {}, sc: 0, hole: 0, tm: 6, hv: 2, co: 0, ch: 0 }; born(rt, 1, 1, 420); born(rt, 0, 1, 360); born(rt, 0, 1, 470); return rt; };
  // 大小：白老鼠長到 20 歲；黑老鼠一直長到 100 歲
  PW.ratSz = function (b, a) { return b ? 0.55 + 1.05 * Math.min(1, a / 100) : 0.45 + 0.55 * Math.min(1, a / 20); };
  PW.ratShut = function (S, k) { return !!(S.rt && S.rt.cl[k]); };
  function raws(d) { return [].concat.apply([], PW.RE[d].c.map(PW.raws)); }
  PW.ratNo = function (S, d) { return !!S.rt && raws(d).some(function (k) { return S.rt.cl[k]; }); };
  function live(rt) { return rt.R.filter(function (r) { return !r.dead; }); }
  function store(rt) { return rt.F.reduce(function (a, f) { return a + f[1]; }, 0); }
  function boss(w) { return w % PW.RD === 0; }
  function cap(S, w) { return S.np > 1 ? RT.kinds : w % 2 ? 1 : 2; }   // 一個人玩：平均 1.5 種，減半
  // ---------- 屍堆：圓形往下掉、沿著別的屍體滾到穩住為止 ----------
  function rad(o) { return o.t ? 6 : 5 + 5.5 * PW.ratSz(o.b, o.a); }
  function top(Q, x, r) { var h = r; Q.forEach(function (o) { var d = Math.abs(o.x - x), R = r + rad(o); if (d < R) h = Math.max(h, o.y + Math.sqrt(R * R - d * d) * 0.82); }); return h; }
  function drop(Q, o, a, b) { var r = rad(o), x = Math.max(a, Math.min(b, o.x)), h = top(Q, x, r), n = 0; while (n++ < 300) { var l = x > a ? top(Q, x - 1, r) : 1e9, q = x < b ? top(Q, x + 1, r) : 1e9; if (l < h - 0.4 && l <= q) { x--; h = l; o.rot -= 0.06; } else if (q < h - 0.4) { x++; h = q; o.rot += 0.06; } else break; } o.x = Math.round(x * 10) / 10; o.y = Math.round(h * 10) / 10; o.rot = Math.round(o.rot * 100) / 100; Q.push(o); }
  function settle(rt) { var L = rt.P.sort(function (a, b) { return a.y - b.y; }), Q = []; L.forEach(function (o) { drop(Q, o, 570, 860); }); rt.P = Q; rt.ch = 0; }
  function toPile(S, rt, c) { drop(rt.P, { i: rt.id++, x: PX + (Math.random() + Math.random() - 1) * 110, y: 0, t: 0, b: c[1], a: c[2], w: c[3], rot: rnd(-0.5, 0.5) }, 570, 860); rt.ch = S.t; }
  // ---------- 過一波＝過一年 ----------
  function die(S, rt, r) { if (r.z === 1) { r.z = 0; r.x = UH; } if (r.c && r.c[0] === 'f') lost(S, rt, r); else if (r.c && r.c[0] === 'd') body(rt, r); else if (r.c) kbone(S, rt, r); r.dead = 1; r.hp = 0; r.dw = rt.w; r.dt = S.t; r.hu = 0; r.q = null; r.wl = 0; rt.ch = S.t; }
  function year(S, rt) { var bs = boss(rt.w), L; rt.cl = {}; rt.sc = 0; live(rt).forEach(function (r) { r.a++; if (r.a === 5) r.hp++; });
    live(rt).forEach(function (r) { if (r.a > RT.old[r.b]) die(S, rt, r); });
    var nut = { i: rt.id++, x: Math.round(rnd(330, 510)), n: 2, t: S.t }; rt.N = rt.N.filter(function (n) { return n.n > 0; }); rt.N.push(nut);
    // 年紀大的先吃；同年紀的，比較餓的先吃
    L = live(rt).sort(function (a, b) { return b.a - a.a || b.h - a.h; }); L.forEach(function (r) { var n = rt.N.filter(function (z) { return z.n > 0; })[0], x = 0; if (n) { n.n--; if (!n.n) n.e = S.t + 7; x = n.x + (n.n ? -16 : 16); } else if (rt.F.length) { rt.F[0][1]--; if (rt.F[0][1] <= 0) rt.F.shift(); x = rnd(110, 200); } if (x) { r.h = 0; if (!r.q && !r.z) r.q = { k: 'eat', x: x, t: 3 }; else r.hp = r.a < 5 ? 1 : 2; } else if (!bs) r.h++; });
    live(rt).forEach(function (r) { if (r.h >= RT.starve) die(S, rt, r); });
    // 黑老鼠和白老鼠都滿 5 歲、相處滿一年：一波最多一窩 2～4 隻，媽媽要吃得飽
    L = live(rt); var bk = L.some(function (r) { return r.b && r.a >= 5; }), W = L.filter(function (r) { return !r.b && r.a >= 5; }); rt.co = bk && W.length ? rt.co + 1 : 0; W = W.filter(function (r) { return !r.h && !r.z; }); if (rt.co > 1 && W.length) { var m = W[Math.floor(Math.random() * W.length)], n = Math.min(RT.max - L.length, 2 + Math.floor(Math.random() * 3)); for (var i = 0; i < n; i++) born(rt, 0, 0, Math.max(300, Math.min(530, m.x + rnd(-25, 25)))); }
    rt.R = rt.R.filter(function (r) { if (!r.dead || r.z !== 2 || rt.w - r.dw < RT.rot) return true; r.c = ['b', r.i % 3 ? 1 : 2]; kbone(S, rt, r); return false; });   // 廚房裡沒人拖走的屍體，兩波後也變白骨
    rt.P.forEach(function (o) { if (!o.t && rt.w - o.w >= RT.rot) o.t = o.i % 3 ? 1 : 2; }); rt.w++; settle(rt); rt.ch = S.t; rt.tm = rnd(4, 9); }
  // ---------- 廚房裡 ----------
  function floorOf(y) { return y <= F[3] + 2 ? 3 : y <= F[2] + 2 ? 2 : 1; }
  function lost(S, rt, r) { var k = r.c[1]; r.c = null; delete rt.cl[k]; rt.ch = S.t; ev(S, 'ratlost', { g: k, x: Math.round(r.x), y: Math.round(r.y) }); }
  function body(rt, r) { var c = r.c, o = born(rt, c[1], c[2], r.x); r.c = null; o.dead = 1; o.hp = 0; o.dw = c[3]; o.dt = 0; o.z = r.z; o.y = r.y; o.f = r.f; }
  function kbone(S, rt, r) { var t = r.c[1]; r.c = null; var fl = r.z === 2 ? floorOf(r.y) : 1, Q = rt.K.filter(function (o) { return o.fl === fl; }), o = { i: rt.id++, x: r.z === 2 ? r.x : HX, y: 0, t: t, fl: fl, rot: rnd(-0.6, 0.6) }; drop(Q, o, 16, 572); rt.K.push(o); if (rt.K.length > RT.kb) rt.K.shift(); rt.ch = S.t; }
  function home(r) { r.z = 1; r.up = 0; r.p = 1; r.x = HX; r.y = F[1]; r.wl = 0; }
  function runX(r, x, v) { var d = x - r.x; if (Math.abs(d) <= v) { r.x = x; return true; } r.f = d > 0 ? 1 : -1; r.x += r.f * v; r.mv = 1; return false; }
  function runY(r, y, v) { var d = y - r.y; if (Math.abs(d) <= v) { r.y = y; return true; } r.f = d > 0 ? -1 : 1; r.y += (d > 0 ? 1 : -1) * v; r.mv = 1; return false; }
  // 走到某一層的某個位置：同一層用跑的，不同層先跑到右牆再爬
  function go(r, fl, x, v) { if (r.wl) { if (runY(r, F[fl], v * 0.85)) { r.wl = 0; r.f = -1; } return false; } if (floorOf(r.y) === fl) return runX(r, x, v); if (runX(r, WX, v)) r.wl = 1; return false; }
  function threat(r) { var b = null, bd = 92; (PW.ratCrew ? PW.ratCrew() : []).forEach(function (p) { if (!p || p.dead > 0 || p.x > PW.KX + 40 || Math.abs(p.y - r.y) > 62) return; var d = Math.abs(p.x - r.x); if (d < bd) { bd = d; b = p; } }); return b; }
  function flee(S, r, v) { var px = r.fx, py = r.fy, dh = HX - r.x; if (r.wl) { var up = Math.abs(py - r.y) < 6 ? r.y > F[2] : py > r.y; runY(r, up ? F[3] : F[1], v * 0.85); return; }
    if (floorOf(r.y) === 1 && Math.abs(dh) < 170 && (Math.abs(dh) < 26 || (px - r.x) * dh <= 0)) { if (runX(r, HX, v)) return 1; return; }   // 洞口附近：跑回洞裡
    if (WX - r.x < 150 && px <= r.x) { if (runX(r, WX, v)) r.wl = 1; return; }   // 牆邊：上牆躲
    var d = r.x >= px ? 1 : -1; r.x = Math.max(14, Math.min(WX, r.x + d * v)); r.f = d; r.mv = 1; if (r.x <= 15) { r.br = S.t + 1.6; r.fe = 0; } }   // 被逼到牆角：衝過去
  function kitchen(S, rt, r, dt) { var v = RT.sp * dt * (r.c && r.c[0] === 'd' ? 0.6 : 1), p = threat(r), q = r.q;
    if (p) { r.al = (r.al || 0) + dt; if (r.al > 0.3 && !(r.br > S.t)) { if (r.c && r.c[0] === 'd') { body(rt, r); rt.ch = S.t; } r.fe = S.t + 0.8; r.fx = p.x; r.fy = p.y; } } else r.al = 0;
    if (r.fe > S.t) { r.ft = (r.ft || 0) + dt; if (r.ft > 6) { r.ft = 0; r.fe = 0; r.br = S.t + 2; } if (flee(S, r, v)) { home(r); } return; }
    if (q && q.k === 'steal' && !r.c) { if (S.ph !== 'wave' || rt.cl[q.g]) { r.q = q = null; } else { var D = PW.ST[q.s]; if (go(r, D.f, D.x + 12, v)) { r.f = -1; q.t = (q.t || 0) + dt; if (q.t > 0.9) { r.c = ['f', q.g]; rt.cl[q.g] = 1; rt.ch = S.t; ev(S, 'ratgrab', { g: q.g, x: Math.round(r.x), y: Math.round(r.y) }); } } return; } }
    if (q && q.k === 'body' && !r.c) { var o = rt.R.filter(function (z) { return z.i === q.i && z.dead && z.z === 2; })[0]; if (!o) r.q = null; else { if (go(r, floorOf(o.y), o.x, v)) { r.c = ['d', o.b, o.a, o.dw]; rt.R.splice(rt.R.indexOf(o), 1); rt.ch = S.t; } return; } }
    if (q && q.k === 'bone' && r.c) { if (go(r, q.f, q.x, v)) { kbone(S, rt, r); r.q = null; } return; }
    if (go(r, 1, HX, v)) home(r); }
  // ---------- 地底 ----------
  function under(S, rt, r, dt) { var q = r.q, v = 70 * dt * (r.c && r.c[0] === 'd' ? 0.6 : 1), o;
    if (r.c && r.c[0] === 'f') { r.tx = 130 + (rt.F.length % 4) * 20; if (runX(r, r.tx, v)) { rt.F.push([r.c[1], RT.meals]); r.c = null; r.q = null; rt.ch = S.t; if (r.h > 0) { r.h = 0; eatNow(rt); r.q = { k: 'eat', x: r.x, t: 2.5 }; } } return; }
    if (r.c && r.c[0] === 'd') { r.tx = q && q.x || (q = r.q = { k: 'body', i: -1, x: rnd(600, 660) }).x; if (runX(r, r.tx, v)) { toPile(S, rt, r.c); r.c = null; r.q = null; } return; }
    if (q && q.k === 'eat') { r.tx = q.x; if (runX(r, q.x, v)) { q.t -= dt; r.et = 1; if (q.t <= 0) { r.hp = r.a < 5 ? 1 : 2; r.q = null; r.et = 0; } } return; } r.et = 0;
    if (q && q.k === 'steal') { r.tx = UH; if (S.ph !== 'wave') { r.q = null; return; } if (runX(r, UH, v) && rt.hole >= 1) { r.z = 1; r.up = 1; r.p = 0; } return; }
    if (q && q.k === 'body') { o = rt.R.filter(function (z) { return z.i === q.i && z.dead; })[0]; if (!o) { r.q = null; return; } r.tx = o.z ? UH : o.x; if (runX(r, r.tx, v)) { if (o.z) { if (rt.hole >= 1) { r.z = 1; r.up = 1; r.p = 0; } } else { r.c = ['d', o.b, o.a, o.dw]; rt.R.splice(rt.R.indexOf(o), 1); q.x = rnd(600, 660); rt.ch = S.t; } } return; }
    if (q && q.k === 'bone') { if (r.c) { r.tx = UH; if (runX(r, UH, v)) { r.z = 1; r.up = 1; r.p = 0; } return; } o = rt.P.filter(function (z) { return z.i === q.i; })[0]; if (!o) { r.q = null; return; } r.tx = o.x; if (runX(r, o.x, v)) { r.c = ['b', o.t]; rt.P.splice(rt.P.indexOf(o), 1); settle(rt); rt.ch = S.t; } return; }
    if (r.c) { rt.P.push({ i: rt.id++, x: r.x, y: 60, t: r.c[1], b: 0, a: 1, w: 0, rot: 0 }); r.c = null; settle(rt); }
    r.w -= dt; if (r.w <= 0) { r.w = rnd(1.5, 5); r.tx = Math.round(rnd(300, 530)); } runX(r, r.tx, v * 0.7); }
  function eatNow(rt) { if (rt.F.length) { rt.F[0][1]--; if (rt.F[0][1] <= 0) rt.F.shift(); } }
  function wantOf(S) { var o = {}; (S.od || []).forEach(function (q) { (q.d != null ? raws(q.d) : PW.raws(q.k)).forEach(function (k) { o[k] = 1; }); }); return o; }
  function jobs(S, rt, dt) { var L = live(rt), free = L.filter(function (r) { return !r.b && !r.q && !r.z && !r.c && r.a > 0; }).sort(function (a, b) { return b.a - a.a; }), nest = L.filter(function (r) { return !r.b && !r.z && !(r.q && r.q.k !== 'eat'); }).length, out = L.filter(function (r) { return r.q && r.q.k === 'steal'; }), hm = L.reduce(function (a, r) { return Math.max(a, r.h); }, 0);
    if (nest < 2) free = [];   // 窩裡至少留一隻白老鼠看家，才不會被打到絕種
    // 第 5 波後、戰鬥中、不是頭目波，而且存糧不夠全窩吃兩波，才出去偷；越餓出去越勤、一次越多隻
    var hunt = S.ph === 'wave' && S.w >= RT.from && !boss(S.w); if (hunt && rt.hole < 1) { var d0 = free[0] || L[0]; if (d0) { if (!rt.hole) ev(S, 'ratdig', {}); rt.hole = Math.min(1, rt.hole + dt / 4); rt.ch = S.t; d0.w = 1; d0.tx = UH; } return; }
    rt.tm -= dt; if (hunt && rt.tm <= 0) { rt.tm = Math.max(4, 13 - 4 * hm) * rnd(0.7, 1.3) * (S.np > 1 ? 1 : 1.5); if (free.length && store(rt) < 2 * L.length && out.length < Math.min(3, 1 + hm) && rt.sc + out.length < cap(S, S.w)) { var W = wantOf(S), C = PW.ST.filter(function (D) { return D.t === 'crate' && !rt.cl[D.k] && !W[D.k] && !out.some(function (r) { return r.q.g === D.k; }); }); if (C.length) { var D = C[Math.floor(Math.random() * C.length)], r = free.shift(); r.q = { k: 'steal', g: D.k, s: D.i }; r.ft = 0; } } }
    rt.hv -= dt; if (rt.hv > 0) return; rt.hv = 1.5; var dead = rt.R.filter(function (r) { return r.dead && (r.z === 0 || r.z === 2 && rt.hole >= 1) && S.t - r.dt > 2.5 && !L.some(function (q) { return q.q && q.q.k === 'body' && q.q.i === r.i; }); })[0];
    if (dead) { var h = !dead.z && free.length < 1 || !free.length ? null : free[0]; if (!h && !dead.z) h = L.filter(function (r) { return !r.q && !r.z && !r.c; })[0]; if (h) h.q = { k: 'body', i: dead.i }; return; }
    var B = rt.P.filter(function (o) { return o.t; }); if (B.length > RT.bones && rt.hole >= 1 && free.length && !L.some(function (r) { return r.q && r.q.k === 'bone'; })) { B.sort(function (a, b) { return b.y - a.y; }); free[free.length > 1 ? 1 : 0].q = { k: 'bone', i: B[0].i, f: 1 + Math.floor(Math.random() * 3), x: Math.round(rnd(40, 560)) }; } }
  PW.ratTick = function (S, dt, cli) { var rt = S.rt; if (!rt) { if (cli) return; rt = PW.ratNew(S); }
    if (cli) { rt.R.forEach(function (r) { if (r.dead) { if (r.z === 2) r.y = Math.min(F[floorOf(r.y)], r.y + 420 * dt); } else if (r.z === 0 && !r.dead) { r.mv = 0; runX(r, r.tx, 70 * dt); } else if (r.z === 1) r.p = Math.max(0, Math.min(1, r.p + (r.up ? dt : -dt) / 0.6)); }); return; }
    while (rt.w < S.w) year(S, rt); jobs(S, rt, dt); rt.N = rt.N.filter(function (n) { return n.n > 0 || n.e > S.t; });
    rt.R.slice().forEach(function (r) { r.mv = 0; if (r.dead) { if (r.z === 2) { var y = F[floorOf(r.y)]; if (r.y < y) r.y = Math.min(y, r.y + 420 * dt); } return; } if (r.hu > 0) { r.hu -= dt; return; }
      if (r.z === 0) under(S, rt, r, dt); else if (r.z === 1) { r.mv = 1; r.p += (r.up ? dt : -dt) / 0.6; if (r.p >= 1 && r.up) { r.z = 2; r.x = HX; r.y = F[1]; r.wl = 0; r.al = 0; r.fe = 0; } else if (r.p <= 0 && !r.up) { r.z = 0; r.x = UH; r.p = 0; if (r.c && r.c[0] === 'f') { rt.sc++; var ls = Math.min(Math.round(S.gold), PW.PR[r.c[1]] * RT.meals); S.gold -= ls; ev(S, 'ratin', { g: r.c[1], l: ls }); } else if (!r.c && r.q && r.q.k !== 'body') r.q = null; } } else kitchen(S, rt, r, dt); }); };
  // 玩家打老鼠：手上武器的普通攻擊，打面前最近的一隻
  PW.ratHit = function (S, c, a) { var rt = S.rt; if (!rt || S.cli) return true; var b = null, bd = 78; rt.R.forEach(function (r) { if (r.dead || r.z !== 2 || r.hu > 0.15) return; var d = (r.x - a[0]) * a[2]; if (d < -18 || d > 74 || Math.abs(r.y - a[1]) > 46) return; if (Math.abs(d) < bd) { bd = Math.abs(d); b = r; } }); if (!b) return true; b.hp--; b.hu = 0.35; if (!b.wl) b.x = Math.max(14, Math.min(WX, b.x + a[2] * 18)); ev(S, b.hp > 0 ? 'rath' : 'ratd', { i: b.i, b: b.b, x: Math.round(b.x), y: Math.round(b.y) }); if (b.c && b.c[0] === 'f') lost(S, rt, b); if (b.hp <= 0) die(S, rt, b); return true; };
  PW.ratOut = function (S) { return !!S.rt && S.rt.R.some(function (r) { return r.z === 2 && !r.dead; }); };
  // ---------- 連線、存檔 ----------
  function one(r) { return [r.i, r.b, r.a, r.h, r.hp, r.z, Math.round(r.x), Math.round(r.y), r.f, Math.round(r.tx), r.c || 0, r.dead ? r.dw || 1 : 0, Math.round(r.p * 100) / 100, (r.mv ? 1 : 0) + (r.wl ? 2 : 0) + (r.hu > 0 ? 4 : 0) + (r.up ? 8 : 0) + (r.et ? 16 : 0)]; }
  function set(r, a, t) { if (a[11] && !r.dead && r.b != null) r.dt = t; r.b = a[1]; r.a = a[2]; r.h = a[3]; r.hp = a[4]; if (r.z !== a[5] || Math.abs(r.x - a[6]) > 60 || r.x == null || a[5] === 2 || a[11]) { r.x = a[6]; } r.z = a[5]; r.y = a[7]; r.f = a[8]; r.tx = a[9]; r.c = a[10] || null; r.dead = a[11] ? 1 : 0; r.dw = a[11]; r.dt = r.dt || 0; r.p = a[12]; r.mv = a[13] & 1; r.wl = a[13] & 2 ? 1 : 0; r.hu = a[13] & 4 ? 0.2 : 0; r.up = a[13] & 8 ? 1 : 0; r.et = a[13] & 16 ? 1 : 0; return r; }
  PW.ratFast = function (S) { if (!S.rt) return undefined; var L = S.rt.R.filter(function (r) { return r.z && (!r.dead || S.t - r.dt < 2); }); return L.length ? L.map(one) : undefined; };
  PW.ratUnF = function (S, L) { var rt = S.rt; if (!rt) return; var on = {}; (L || []).forEach(function (a) { on[a[0]] = 1; var r = rt.R.filter(function (z) { return z.i === a[0]; })[0]; if (!r) rt.R.push(r = { i: a[0] }); set(r, a, S.t); }); rt.R = rt.R.filter(function (r) { if (r.z && !on[r.i]) { if (r.dead) return true; r.z = 0; r.x = UH; r.tx = 400; } return true; }); };
  PW.ratSlow = function (S) { var rt = S.rt; if (!rt) return undefined; var o = { w: rt.w, id: rt.id, R: rt.R.map(one), F: rt.F, N: rt.N.map(function (n) { return [n.i, n.x, n.n, Math.round(n.t), n.e || 0]; }), cl: rt.cl, sc: rt.sc, ho: Math.round(rt.hole * 100) / 100, co: rt.co }; if (!S.lite || S.t - rt.ch < 2.5) { o.P = rt.P.map(function (p) { return [p.i, p.x, p.y, p.t, p.b, p.a, p.w, p.rot]; }); o.K = rt.K.map(function (p) { return [p.i, Math.round(p.x), p.y, p.t, p.fl, p.rot]; }); } return o; };
  PW.ratUnS = function (S, d) { if (!d) { if (!S.cli) S.rt = null; return; } var rt = S.rt || (S.rt = { R: [], P: [], K: [], tm: 6, hv: 2, ch: 0 }), o = {}; rt.R.forEach(function (r) { o[r.i] = r; }); rt.w = d.w; rt.id = d.id; rt.R = d.R.map(function (a) { return set(o[a[0]] || { i: a[0], w: 1 }, a, S.t); }); rt.F = d.F; rt.N = d.N.map(function (n) { return { i: n[0], x: n[1], n: n[2], t: n[3], e: n[4] }; }); rt.cl = d.cl; rt.sc = d.sc; rt.hole = d.ho; rt.co = d.co; if (d.P) { rt.P = d.P.map(function (p) { return { i: p[0], x: p[1], y: p[2], t: p[3], b: p[4], a: p[5], w: p[6], rot: p[7] }; }); rt.K = d.K.map(function (p) { return { i: p[0], x: p[1], y: p[2], t: p[3], fl: p[4], rot: p[5] }; }); } };
  // 讀檔：外面的活老鼠回窩裡、手上的東西放掉，這一波的食材箱全部打開
  PW.ratLoad = function (S) { var rt = S.rt; if (!rt) return; rt.cl = {}; rt.sc = 0; rt.R.forEach(function (r) { r.q = null; r.hu = 0; r.dt = 0; if (r.c && r.c[0] === 'd') toPile(S, rt, r.c); r.c = null; if (!r.dead && r.z) { r.z = 0; r.x = UH; r.tx = 400; r.wl = 0; } }); };

  if (!G.document) return;
  // ======================================================================
  // 畫面
  // ======================================================================
  var A = null, I = null, la = PW.loadAll, seen = {}, gone = {}; PW.loadAll = function (p) { return la(p).then(function () { return PW.PK.get('pw-rat.bin?v=1', 18000, function () { }).then(function (b) { var P = PW.PK.open(b); PW.sndAdd(P.b, P.j.s, P.o); A = P.j.a; I = PW.PK.img(P, P.j.t); return PW.PK.dec(I); }).catch(function () { A = null; }); }); };
  function pic(a, s, id) { PW.D.ol(I, a[0], id, s, a[1], a[2], a[0][2], a[0][3], 1); }
  // 一隻老鼠：圖本來朝左；爬牆時整隻轉 90 度貼著右牆
  function rat(b, a, an, fr, X, Y, f, k, o) { var D = PW.D, c = D.ctx(), s = 0.8 * PW.ratSz(b, a) * k, g = A[b ? 'b' : 'w'][an]; g = g[fr % g.length]; D.tr(X, Y, 1); if (o && o.wl) { c.translate(5, 0); c.rotate(-Math.PI / 2); } if (o && o.rot) { c.translate(0, -8 * s); c.rotate(o.rot); c.translate(0, 8 * s); } c.scale(f > 0 ? -s : s, s); pic(g, s, 'rt'); }
  function bone(t, X, Y, rot, k) { var D = PW.D, c = D.ctx(), g = A[t === 2 ? 'skull' : 'bone'], s = 0.52 * k; D.tr(X, Y, 1); c.translate(0, -5 * k); c.rotate(rot || 0); c.translate(0, 6 * k); c.scale(s, s); pic(g, s, 'rt'); }
  function carry(r, X, Y, f, k) { if (!r.c) return; var D = PW.D, q = PW.ratSz(r.b, r.a) * k, hx = X + f * 17 * q; if (r.c[0] === 'f') D.food(r.c[1], hx, Y - 1, 17); else if (r.c[0] === 'b') bone(r.c[1], hx, Y - 2, 0.3, k); else rat(r.c[1], r.c[2], 'die', 5, X - f * 26 * q, Y, f, k); }
  PW.ratDraw = function (S, t, dt) { var rt = S.rt; if (!rt || !A) return; var D = PW.D, c = D.ctx(), v = D.vu(), HXs = D.mx(HX), UL = 10, UR = v[1] - 10, fy = v[2] - 7, cy = F[1] + 25, h = Math.max(24, fy - cy), k = Math.min(1.1, h / 56); D.raw(1); D.zoom();
    function X(u) { return u < UH ? UL + (HXs - UL) * u / UH : HXs + (UR - HXs) * (u - UH) / (900 - UH); } var PXs = X(PX); function PXx(x) { return PXs + (x - PX) * k; }
    // 洞穴：左邊放食物、中間鼠窩、右邊屍堆
    D.tr(0, 0, 1); var T = [[20, 0.35], [70, 0.8], [140, 0.95], [215, 0.7], [250, 0.5], [320, 0.78], [420, 1], [520, 0.8], [555, 0.5], [610, 0.85], [690, 1], [780, 0.92], [860, 0.6], [885, 0.3]]; c.beginPath(); c.moveTo(X(8), fy + 3); T.forEach(function (q, i) { var x = X(q[0]), y = fy - h * q[1], n = T[i + 1]; if (!i) c.lineTo(x, y); if (n) c.quadraticCurveTo(x, y, (x + X(n[0])) / 2, (y + fy - h * n[1]) / 2); else c.lineTo(x, y); }); c.lineTo(X(893), fy + 3); c.closePath(); c.fillStyle = '#2c1b10'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#4b2d17'; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#1a0e07'; c.stroke(); c.fillStyle = '#3d2615'; c.fillRect(X(10), fy - 1, X(891) - X(10), 5);
    if (rt.hole > 0) { var ty = fy - h * 0.55 - (fy - h * 0.55 - F[1]) * rt.hole; c.fillStyle = '#4b2d17'; c.fillRect(HXs - 16, ty, 32, fy - h * 0.5 - ty); c.fillStyle = '#2c1b10'; c.fillRect(HXs - 13, ty, 26, fy - h * 0.5 - ty); if (rt.hole >= 1) { c.fillStyle = '#6b3f1c'; c.beginPath(); c.moveTo(HXs - 20, F[1] + 1); [[-15, -4], [-10, 1], [-5, -3], [2, 1], [8, -4], [13, 0], [20, 1]].forEach(function (q) { c.lineTo(HXs + q[0], F[1] + q[1]); }); c.lineTo(HXs + 14, F[1] + 7); c.lineTo(HXs - 14, F[1] + 7); c.fill(); c.strokeStyle = '#2b1a10'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#1a0e07'; c.fillRect(HXs - 13, F[1] + 1, 26, 12); } }
    var n = 0; rt.F.forEach(function (q) { for (var j = 0; j < q[1] && n < 24; j++, n++) { var row = n % 12 < 7 ? 0 : 1, col = row ? n % 12 - 6.5 : n % 12; D.food(q[0], X(78) + (col * 17 + (n >= 12 ? 5 : 0)) * k, fy - (row * 12 + (n >= 12 ? 22 : 0)) * k, 17 * k); } });
    rt.N.forEach(function (q) { var g = Math.max(0.05, Math.min(1, (S.t - q.t) / 1.2)), s = 0.62 * k * g * (q.n > 0 ? 1 : Math.max(0.15, Math.min(1, (q.e - S.t) / 5))); D.tr(X(q.x), fy + 3 - 3 * g, 1); c.scale(s, s); pic(A.nut, s, 'rt'); });
    var now = {}; rt.P.forEach(function (p) { now[p.i] = 1; if (!seen[p.i]) seen[p.i] = dt > 0 && seen.on ? t : t - 9; var a = Math.min(1, (t - seen[p.i]) / 0.45), y = p.y + (1 - a * a) * 34, r = p.t ? 6 : 5 + 5.5 * PW.ratSz(p.b, p.a); if (p.t) bone(p.t, PXx(p.x), fy - (y - r) * k, p.rot, k); else rat(p.b, p.a, 'die', 5, PXx(p.x), fy - (y - r) * k, p.i % 2 ? 1 : -1, k, { rot: p.rot }); }); Object.keys(seen).forEach(function (i) { if (i !== 'on' && !now[i]) delete seen[i]; }); seen.on = 1;
    function hill(u) { var y = 0; if (u > 555) rt.P.forEach(function (p) { var d = Math.abs(p.x - u); if (d < 11) y = Math.max(y, p.y + 4 * (1 - d / 11)); }); return y * k; }
    rt.R.forEach(function (r) { if (r.z === 2) return; var x, y, an = 'stand', fr = 0; if (r.z === 1) { x = HXs; y = fy + (F[1] - fy) * r.p; rat(r.b, r.a, 'move', Math.floor(t * 12), x - 4, y, r.up ? 1 : -1, k, { wl: 1 }); return; } r.hy = r.hy == null ? hill(r.x) : r.hy + (hill(r.x) - r.hy) * Math.min(1, dt * 9); x = X(r.x); y = fy - r.hy; if (r.dead) { an = 'die'; fr = Math.min(5, S.t - r.dt < 1 ? Math.floor((S.t - r.dt) * 6) : 5); } else if (r.mv || Math.abs(r.x - r.tx) > 1.5) { an = 'move'; fr = Math.floor(t * 10 + r.i); } else if (r.et) y += Math.abs(Math.sin(t * 9)) * -1.6; rat(r.b, r.a, an, fr, x, y, r.f, k); carry(r, x, y, r.f, k); });
    D.raw(0);
    rt.K.forEach(function (p) { if (!gone[p.i]) gone[p.i] = 1; bone(p.t, p.x, F[p.fl] + 9 - (p.y - 6), p.rot, 1); });
    rt.R.forEach(function (r) { if (r.z !== 2) return; if (r.vx == null || Math.abs(r.vx - r.x) > 60 || Math.abs(r.vy - r.y) > 60) { r.vx = r.x; r.vy = r.y; } var q = Math.min(1, dt * (S.cli ? 11 : 40)); r.vx += (r.x - r.vx) * q; r.vy += (r.y - r.vy) * q; var an = r.dead ? 'die' : r.hu > 0 ? 'hit' : r.mv ? 'move' : 'stand', fr = r.dead ? S.t - r.dt < 1 ? Math.floor((S.t - r.dt) * 6) : 5 : r.mv ? Math.floor(t * 12 + r.i) : 0; rat(r.b, r.a, an, fr, r.vx, r.vy + 1, r.f, 1.15, { wl: r.wl }); if (!r.dead) carry(r, r.vx, r.vy + 1 - (r.wl ? 8 : 0), r.wl ? 0 : r.f, 1.15); }); D.zoom(); };
  PW.ratEv = function (e, X) { if (!/^rat/.test(e.k)) return false; var n = e.g && PW.ING[e.g] ? PW.ING[e.g][0] : '', sn = function (k, v) { if (PW.hasSnd(k)) PW.snd(k, v); };
    if (e.k === 'rath' || e.k === 'ratd') { PW.dmg(1, e.x, e.y - 26, 'red', 'rat' + e.i); PW.any(['hit1', 'hit2'], 0.4); sn((e.k === 'rath' ? 'rat_hit' : 'rat_die') + (e.b ? 'b' : ''), 0.6); } else if (e.k === 'ratgrab') { PW.snd('crate', 0.4, 1.4); X.toast('老鼠在偷' + n + '，打牠就會掉下來'); } else if (e.k === 'ratlost') { PW.snd('pick', 0.5); PW.burst(e.x, e.y - 10, ['#ffe14d', '#fff'], 8, 90); X.toast('搶回' + n + '了'); } else if (e.k === 'ratin') { PW.snd('err', 0.4); X.toast('老鼠偷走 ' + RT.meals + ' 份' + n + (e.l ? '，損失 ' + e.l + ' 元' : '') + '，這波不能再拿'); } else if (e.k === 'ratdig') { PW.snd('trash', 0.4); X.toast('老鼠在備料架旁邊挖出一個洞'); for (var i = 0; i < 4; i++) setTimeout(function () { PW.burst(HX, F[1] - 2, ['#8a5226', '#6e4322', '#4b2d17'], 9, 90); }, i * 900); } return true; };
})(typeof window !== 'undefined' ? window : globalThis);
