// ==========================================================================
// 植物戰爭：地底左邊的兩隻棕白兔（圖改自 rabbit-desktop-pet，MIT 授權；轉成日系賽璐璐風）
//   照真的兔子過日子：大半時間在窩裡睡、醒來先伸懶腰再洗臉、餓了去廚房一樓找菜葉和水果吃、
//   吃飽亂跑亂跳、聽到腳步聲先站起來看、有人衝過來就逃回洞裡、有人安靜站在旁邊會過去聞
//   房主計算，其他人照著畫
// ==========================================================================
(function (G) {
  var PW = G.PW, F = PW.FL, HX = 184, AX = 14, W0 = 88, W1 = 152;   // HX＝廚房的洞；AX＝窩裡的洞；窩的座標：0–60 是通道，60–176 是房間
  // 每個動作平常做多久（秒）。速度照真的兔子：慢跳時後腳著地約 0.4 秒、整步 0.6 秒；奔跑每秒 3.6～3.8 步；嚼東西每秒 2 下；睡著時每分鐘呼吸 36 下
  var M = PW.WBM = { idle: 2.5, run: 99, hop: 0.55, beg: 1.8, doze: 4.6, stand: 3, paws: 2.6, ear: 2.4, wash: 4.6, str: 3.5, look: 2.6, sleep: 20, eat: 3, turn: 0.59, pet: 3, high: 3, lop: 0.6, wake: 1.4 };
  var MIN = { eat: 1.65, stand: 1.4, paws: 1.3, wash: 1.6, ear: 1.4, pet: 1.5, look: 1, beg: 1, str: 3.2 };   // 再趕也不能比這個快
  var VEG = { cab: 1, cabC: 1, tom: 1, tomC: 1, ban: 1, str: 1, pap: 1, papC: 1 };   // 兔子吃的：菜葉和水果（洋蔥、肉、麵包不吃）
  function rnd(a, b) { return a + Math.random() * (b - a); } function pick(L) { return L[Math.floor(Math.random() * L.length)]; }
  function make(i) { return { z: 0, x: i ? 138 : 104, f: i ? -1 : 1, an: i ? 'sleep' : 'idle', t: 0, l: i ? 14 : 3, n: 0, p: 0, L: [], en: i ? 0.3 : 0.75, hg: i ? 0.2 : 0.45, sc: 0, s: i ? 0.9 : 1, q: i ? 2 : 10, qo: 16 }; }
  // 換動作：n 每換一次加 1，隊友那邊才知道要從頭播
  function act(b, an, l) { b.an = an; b.t = 0; b.l = Math.max(MIN[an] || 0, l == null ? M[an] : l); b.n = (b.n + 1) % 100; }
  // 排一串要做的事：['go', x, 速度]、['a', 動作, 秒]、['in']、['out']
  function plan(b, L) { b.L = L; b.cur = b.hp = null; }
  function hops(b, x, v) { var L = [], a = b.x, d = x - a, n = Math.max(1, Math.round(Math.abs(d) / rnd(45, 80))); for (var i = 1; i <= n; i++) { L.push(['go', a + d * i / n, v || 78]); if (i < n) L.push(Math.random() < 0.6 ? ['a', 'idle', rnd(0.4, 1.3)] : ['a', pick(['look', 'eat', 'stand'])]); } return L; }
  // 理毛有固定順序：先舔前掌，再抹臉，最後理耳朵
  function groom(k) { var L = [['a', 'paws', rnd(1.8, 3)], ['a', 'wash', rnd(3.4, 6)]]; if (!k) L.push(['a', 'ear', rnd(1.8, 3)]); return L; }
  function boss(S) { return S.w % PW.RD === 0 && S.ph === 'wave'; }
  // ---------- 決定接下來做什麼 ----------
  function home(b) { b.vis = 0; plan(b, [['go', HX, 90], ['in'], ['go', rnd(W0, W1), 60]]); }
  function burrow(S, b, o) { if (b.x < W0 - 4) { plan(b, [['go', rnd(W0, W1), 60]]); return; } var r = Math.random(), mx = o.z === 0 ? o.x + (b.x > o.x ? 32 : -32) : b.x; mx = Math.max(W0, Math.min(W1, mx));
    if (b.en < 0.25) { var bx = o.z === 0 && o.x > 80 ? o.x + (o.x < 120 ? 28 : -28) : rnd(100, 140); plan(b, [['go', bx, 45], ['a', 'idle', 1.5]].concat(groom(1), [['a', 'idle', 1.5], ['a', 'doze'], ['a', 'sleep', rnd(18, 34)], ['a', 'wake'], ['a', 'str'], ['a', 'idle', 1.2]], groom())); return; }   // 累了：靠著另一隻，理一下毛，打瞌睡才慢慢睡著；醒來先抬頭、伸懶腰，再理毛
    if (b.q > b.qo && b.hg > 0.35 && !boss(S) && S.t > b.sc) { plan(b, [['a', 'idle', 1], ['go', AX, 60], ['out'], ['a', 'stand']]); return; }   // 餓了：出洞前先看一看，出去先站起來聞
    if (b.q > b.qo && b.en > 0.5 && !boss(S) && S.t > b.sc) { b.vis = 0; plan(b, [['go', AX, 80], ['out'], ['a', 'look']]); return; }   // 精神好：出去玩
    if (r < 0.34) plan(b, [['go', rnd(W0, W1), 60], ['a', 'idle', rnd(1, 3)]]); else if (r < 0.42) plan(b, groom()); else if (r < 0.54) plan(b, [['a', 'eat', rnd(1.5, 3)], ['a', 'idle', 1.5]]); else if (r < 0.62 && b.en > 0.55) plan(b, [['a', 'look'], ['a', 'turn'], ['a', 'idle', rnd(1.5, 3)]]); else if (r < 0.7) plan(b, [['go', mx, 50], ['a', 'pet', rnd(2, 4)]]);   // 互相靠著
    else if (r < 0.78) plan(b, [['a', 'eat', 2], ['a', 'idle', 1]]); else plan(b, [['a', 'idle', rnd(3, 7)]]); }
  function kitchen(S, b) { b.vis = (b.vis || 0) + 1; var r = Math.random(), g = food(S, b);
    if (g) { b.eat = g.i; plan(b, hops(b, g.x + (b.x < g.x ? -14 : 14), 110).concat([['face', g.x], ['a', 'eat', 1], ['bite', g.i], ['a', 'eat', 3], ['a', 'idle', 1]], Math.random() < 0.5 ? groom(1) : [])); return; }   // 地上有菜葉水果：過去吃掉
    if (boss(S) || b.q <= 3 || b.en < 0.2) { b.qo = rnd(12, 26); home(b); return; }
    if (b.hg > 0.25) { plan(b, hops(b, rnd(40, 560)).concat([['a', pick(['eat', 'look', 'stand'])], ['nib'], ['a', 'eat', rnd(1.2, 2.6)]])); return; }   // 沒東西就到處聞、啃碎屑
    if (r < 0.4 && b.en > 0.5) { var d = b.x < 300 ? 1 : -1, x = b.x + d * rnd(120, 240); plan(b, [['go', x, 190], ['a', 'hop'], ['a', 'turn'], ['go', x - d * rnd(60, 160), 190], ['a', 'hop'], ['a', 'look'], ['a', 'idle', rnd(1.5, 3)]]); return; }   // 開心：衝一段、跳起來、轉身再衝
    if (r < 0.7) plan(b, hops(b, rnd(40, 560)).concat([['a', pick(['stand', 'look'])]])); else plan(b, r < 0.9 ? [['a', 'idle', rnd(2, 4)]] : groom()); }
  function food(S, b) { return (S.gr || []).filter(function (g) { return g.f === 1 && g.x < PW.KX && g.h && VEG[g.h.k] && !(S.rt.H || []).some(function (o) { return o !== b && o.eat === g.i; }); }).sort(function (p, q) { return Math.abs(p.x - b.x) - Math.abs(q.x - b.x); })[0]; }
  // 在窩裡聞到廚房一樓地上有菜葉、水果：醒來出去吃（一份只派一隻）
  function smell(S, b) { if (b.z !== 0 || b.eat || b.fl || boss(S) || S.t < b.sc) return; var g = food(S, b), o = S.rt.H[0] === b ? S.rt.H[1] : S.rt.H[0]; if (!g || o.z === 2 && !o.eat || o.z === 0 && !o.eat && !(S.t < o.sc) && o.hg > b.hg) return; b.eat = g.i; plan(b, (b.an === 'sleep' || b.an === 'doze' ? [['a', 'wake', 0.9]] : []).concat([['go', AX, 75], ['out'], ['a', 'stand', 0.7]])); }
  // ---------- 有人靠近 ----------
  function people(S, b, dt) { if (b.z !== 2) return; var p = null, d = 1e9; (PW.ratCrew ? PW.ratCrew() : []).forEach(function (q) { if (!q || q.dead > 0 || Math.abs(q.y - F[1]) > 40 || q.x > PW.KX + 40) return; var e = Math.abs(q.x - b.x); if (e < d) { d = e; p = q; } }); if (!p) { b.nr = 0; return; }
    var run = p.mv && (b.x - p.x) * p.f > 0; b.nr = !p.mv && d < 60 ? (b.nr || 0) + dt : 0;
    if (run && d < 62 && !b.fl && S.t > (b.br || 0)) { b.fl = 1; b.sc = S.t + rnd(8, 15); plan(b, [['go', HX, 215], ['in'], ['go', rnd(120, W1), 120], ['a', 'look'], ['a', 'look']]); return; }   // 有人衝過來：逃回洞裡，躲一下才敢再出來
    if (run && d < 135 && !b.fl && S.t > (b.al || 0)) { b.al = S.t + 6; plan(b, [['face', p.x], ['a', 'stand'], ['a', 'idle', 0.8]]); return; }   // 聽到腳步聲：站起來看
    if (b.nr > 1.6 && S.t > (b.pt || 0) && !b.fl) { b.pt = S.t + 25; b.br = S.t + 5; plan(b, [['go', p.x + (b.x < p.x ? -24 : 24), 55], ['face', p.x], ['a', 'beg'], ['a', 'pet', rnd(3, 5)], ['a', 'idle', 1]]); } }   // 有人安靜站著：過去聞一聞、讓人摸
  // 看到老鼠就追（在前面看得到、或從背後靠近到 80 以內；牆上的不追）
  function chase(S, b, dt) { if (b.z !== 2 || b.fl) return false; var m = null, md = 260; S.rt.R.forEach(function (r) { if (r.dead || r.z !== 2 || r.wl || r.sc > S.t || Math.abs(r.y - F[1]) > 6) return; var d = Math.abs(r.x - b.x); if (b.on !== r.i && (r.x - b.x) * b.f < -8 && d > 80) return; if (d < md) { md = d; m = r; } }); if (!m) { if (b.on) { b.on = 0; plan(b, [['a', 'stand'], ['a', 'look']]); } return false; }
    if (!b.on) act(b, 'run', 99); b.on = m.i; if (md > 18) { b.f = m.x > b.x ? 1 : -1; b.x = Math.max(24, Math.min(572, b.x + b.f * 185 * dt)); } if (md < 34) PW.ratScare(S, m); return true; }
  // 平常走路：蹬一下、落地、停一下再跳下一步，不是等速滑過去
  function lop(b, c) { var d = c[1] - b.x, h = b.hp; if (!h) { var st = c[2] >= 100 ? 46 : c[2] >= 75 ? 38 : b.z ? 28 : 20, n = Math.max(1, Math.round(Math.abs(d) / st)); h = b.hp = { a: b.x, d: d / n, e: n === 1, w: c[2] >= 100 ? rnd(0, 0.08) : c[2] >= 75 ? rnd(0.08, 0.3) : rnd(0.2, 0.6) }; act(b, 'lop'); return; }
    if (h.r) { if (b.t >= h.w) b.hp = null; return; } var u = Math.max(0, Math.min(1, (b.t - 0.14) / 0.34)); b.x = h.a + h.d * u * (0.5 + u * (1.5 - u)); if (b.t < M.lop) return;   /* 後腳蹬完才往前飛，落地就停 */ b.x = h.a + h.d; if (h.e) { b.hp = b.cur = null; act(b, 'idle', 0.2); } else if (h.w < 0.05) b.hp = null; else { h.r = 1; act(b, 'idle', 9); } }
  // ---------- 一格 ----------
  function step(S, b, o, dt) { b.en = Math.max(0, Math.min(1, b.en + (b.an === 'sleep' ? 0.03 : b.an === 'run' ? -0.012 : -0.006) * dt)); b.hg = Math.min(1, b.hg + 0.007 * dt); b.t += dt; b.q = Math.max(-25, Math.min(40, b.q + (b.z === 0 ? 0.25 : -1) * dt));   /* 出門的額度：窩裡 4 秒換外面 1 秒 → 約八成時間在窩裡 */ if (b.eat && !(S.gr || []).some(function (g) { return g.i === b.eat; })) b.eat = 0; smell(S, b); people(S, b, dt); if (chase(S, b, dt)) return;
    if (b.z === 1) { b.p += (b.up ? dt : -dt) / 0.5; if (b.p >= 1 && b.up) { b.z = 2; b.x = HX; b.f = Math.random() < 0.5 ? 1 : -1; } else if (b.p <= 0 && !b.up) { b.z = 0; b.x = AX; b.fl = 0; } else return; }
    var c = b.cur; if (!c) { c = b.cur = b.L.shift(); if (!c) { if (b.z === 2) kitchen(S, b); else burrow(S, b, o); c = b.cur = b.L.shift(); if (!c) return; }
      if (c[0] === 'a') act(b, c[1], c[2]); else if (c[0] === 'go') { var lo = b.z ? 24 : c[1] === AX ? AX : W0, hi = b.z ? 572 : W1; c[1] = Math.max(lo, Math.min(hi, c[1])); var fx = c[1] > b.x ? 1 : -1; if (Math.abs(c[1] - b.x) < 5) { b.cur = null; return; } if (fx !== b.f && !(c[2] > 200)) { b.L.unshift(c); c = b.cur = ['a', 'turn']; act(b, 'turn'); } else { b.f = fx; b.hp = null; if (c[2] >= 150) act(b, 'run', 99); } } else if (c[0] === 'face') { if ((c[1] - b.x) * b.f < 0) { b.cur = ['a', 'turn']; act(b, 'turn'); } else { b.cur = null; return; } } }
    c = b.cur; if (c[0] === 'a') { if (b.t >= b.l) { b.cur = null; if (c[1] === 'turn') { b.f = -b.f; act(b, 'idle', 0.2); } } }
    else if (c[0] === 'go' && c[2] < 150 && !(b.z === 0 && b.x < W0 - 14)) lop(b, c);
    else if (c[0] === 'go') { if (b.an !== 'run') { b.hp = null; act(b, 'run', 99); } if (b.z === 0 && c[2] < 150) c[2] = 48; var v = c[2] * dt, d = c[1] - b.x; if (Math.abs(d) <= v) { b.x = c[1]; b.cur = null; if (!b.L.length || b.L[0][0] !== 'go') act(b, 'idle', 0.2); } else b.x += (d > 0 ? v : -v); }
    else if (c[0] === 'bite') { var g = (S.gr || []).filter(function (z) { return z.i === c[1]; })[0]; b.cur = null; if (g && Math.abs(g.x - b.x) < 40) { S.gr.splice(S.gr.indexOf(g), 1); b.hg = 0; S.ev.push({ k: 'wbeat', g: g.h.k }); } }
    else if (c[0] === 'nib') { b.hg = Math.max(0, b.hg - 0.16); b.cur = null; }
    else if (c[0] === 'in' || c[0] === 'out') { b.cur = null; if (c[0] === 'out' && S.rt.hole < 1) return; b.z = 1; b.up = c[0] === 'out' ? 1 : 0; b.p = b.up ? 0 : 1; } }
  PW.wbTick = function (S, dt, cli) { var rt = S.rt; if (!rt) return; if (cli) { (rt.H || []).forEach(function (b) { b.t += dt; if (b.z === 1) b.p = Math.max(0, Math.min(1, b.p + (b.up ? dt : -dt) / 0.5)); }); return; }
    if (!rt.H || !rt.H[0] || !rt.H[0].L) rt.H = [make(0), make(1)]; rt.H.forEach(function (b, i) { step(S, b, rt.H[1 - i], dt); }); };
  var KS = Object.keys(M);
  PW.wbFast = function (S) { return ((S.rt && S.rt.H) || []).map(function (b) { return [Math.round(b.x * 10) / 10, b.f, b.z * 2 + (b.up ? 1 : 0), KS.indexOf(b.an), b.n, Math.round(b.p * 100) / 100, b.s, Math.round(Math.min(99, b.l || 1) * 20) / 20]; }); };
  PW.wbUn = function (S, L) { var H = S.rt.H || []; S.rt.H = L.map(function (a, i) { var b = H[i] || { t: 0 }; if (b.L) b = { t: 0 }; b.x = a[0]; b.f = a[1]; b.z = a[2] >> 1; b.up = a[2] & 1; if (b.n !== a[4]) { b.n = a[4]; b.t = 0; } b.an = KS[a[3]]; b.p = a[5]; b.s = a[6]; b.l = a[7] || 1; return b; }); };

  if (!G.document) return;
  // ---------- 畫面 ----------
  // N＝關鍵姿勢（v18 原圖），E＝兩個姿勢之間補出來的格子；I 坐著、r0–7 跑、t 轉身、w 洗臉、p 舔前掌、e 理耳朵、s 站、l 張望、f 吃、x 伸懶腰、q 縮成一團、z 睡、g 討食、B 眨眼
  var N = null, E = null, I = null, la = PW.loadAll; PW.loadAll = function (p) { return la(p).then(function () { return PW.PK.get('pw-bun.bin?v=3', 940000, function () { }).then(function (b) { var P = PW.PK.open(b); N = P.j.n; E = P.j.e; I = PW.PK.img(P, P.j.t); }).catch(function (e) { console.warn('兔子圖沒載到', e); }); }); };
  // 時間表：[位置, 走到這裡花幾秒]；位置＝姿勢名，或 [甲, 乙, 比例]。i 開頭、c 中間重複、o 收尾，每個動作都從坐著開始、回到坐著
  var TL = {
    idle: { i: [], c: [['I', 1]], o: [] },
    turn: { i: [['t1', 0.15], ['t2', 0.11], ['~t2', 0.07], ['~t1', 0.11], ['~I', 0.15]] },
    lop: { i: [['r1', 0.13], ['r2', 0.09], ['r3', 0.1], ['r4', 0.12], ['I', 0.16]] }, hop: { i: [['r1', 0.12], ['r2', 0.08], ['r3', 0.1], ['r4', 0.11], ['I', 0.14]] },
    paws: { i: [['p1', 0.3], ['p2', 0.2]], c: [['p4', 0.17], ['p2', 0.17]], o: [['p1', 0.18], ['I', 0.26]] },
    wash: { i: [['w1', 0.28]], c: [['w2', 0.22], ['w3', 0.24], ['w3', 0.06], ['w2', 0.24], ['w1', 0.22], ['w1', 0.05]], o: [['I', 0.28]] },
    ear: { i: [['e4', 0.26], ['e3', 0.28]], c: [[['e4', 'e3', 0.62], 0.16], ['e3', 0.16]], o: [['e4', 0.26], ['I', 0.24]] },
    stand: { i: [['s0', 0.22], ['s1', 0.26], ['s2', 0.22]], c: [['s2', 0.7], [['s1', 's2', 0.7], 0.3], [['s1', 's2', 0.7], 0.5], ['s2', 0.3]], o: [['s1', 0.2], ['s0', 0.22], ['I', 0.2]] },
    look: { i: [['l1', 0.24], ['l2', 0.18]], c: [['l2', 1]], o: [['l1', 0.18], ['I', 0.24]] },
    str: { i: [['x1', 0.4], ['x2', 0.55], ['x3', 0.5]], c: [['x3', 0.7]], o: [['x2', 0.4], ['x1', 0.4], ['I', 0.35]] },
    pet: { i: [['q1', 0.4], ['q2', 0.35]], c: [['q2', 1]], o: [['q1', 0.3], ['I', 0.35]] },
    eat: { i: [['f1', 0.3], ['f2', 0.28]], c: [[['f1', 'f2', 0.72], 0.25], ['f2', 0.25]], o: [['f1', 0.26], ['I', 0.28]] },
    beg: { i: [['g', 0.35]], c: [['g', 0.6]], o: [['I', 0.32]] },
    doze: { i: [['q1', 1], ['q1', 0.7], ['q2', 0.7], ['q2', 0.8], ['z', 1.2]] }, sleep: { s: 'z', c: [['z', 1]] }, wake: { s: 'z', i: [['q2', 0.5], ['q1', 0.4], ['I', 0.4]] }
  }; TL.high = TL.stand;
  function P2(p) { return typeof p === 'string' ? [p, p, 0] : p; } function bare(n) { return n.replace('~', ''); }
  // 兩個位置放到同一段上：回傳 [甲, 乙, 起點比例, 終點比例]
  function span(p, q) { p = P2(p); q = P2(q); var n = p[0] !== p[1] ? p : q[0] !== q[1] ? q : [p[0], q[0]], f = function (z) { return z[0] !== z[1] ? (z[0] === n[0] ? z[2] : 1 - z[2]) : z[0] === n[0] ? 0 : 1; }; return [n[0], n[1], f(p), n[0] === n[1] ? 0 : f(q)]; }
  var CT = {}; function table(an, l) { var k = an + (l > 90 ? 0 : l), c = CT[k]; if (c) return c; var T = TL[an], L = (T.i || []).slice(), su = function (a) { return a.reduce(function (x, y) { return x + y[1]; }, 0); }, o = T.o || [];
    if (T.c) { var n = Math.max(/stand|look|pet|beg/.test(an) ? 0 : 1, Math.round((l - su(L) - su(o)) / su(T.c))); if (l > 90) n = 1; for (var i = 0; i < n; i++) L = L.concat(T.c); } L = L.concat(o); var sc = l > 90 ? 1 : l / su(L), pr = T.s || 'I', t = 0, R = [];
    L.forEach(function (z, i) { var g = span(pr, z[0]), nx = L[i + 1], pv = R[R.length - 1], d = z[1] * sc; g.t0 = t; g.d = d; g.a = !pv || pv[2] === pv[3] || !same(pv, g) ? 1 : 0; var h = nx ? span(z[0], nx[0]) : null; g.b = !h || h[2] === h[3] || (h[1] === g[0] || h[0] === g[1] && h[1] === g[0] || (h[0] === g[0] && h[1] === g[1] && (h[3] - h[2]) * (g[3] - g[2]) < 0)) ? 1 : 0; R.push(g); t += d; pr = z[0]; }); R.l = t; var ks = Object.keys(CT); if (ks.length > 160) CT = {}; return CT[k] = R; }
  function same(p, g) { return !(p[0] === g[1] && p[1] === g[0]) && !(p[0] === g[0] && p[1] === g[1] && (p[3] - p[2]) * (g[3] - g[2]) < 0); }
  function ease(u, a, b) { return a && b ? u * u * (3 - 2 * u) : a ? u * u * (2 - u) : b ? 1 - (1 - u) * (1 - u) * (1 + u) : u; }   // 起步慢慢加速、停下前慢慢減速，經過中間姿勢不停頓
  function loc(R, t) { t = Math.max(0, Math.min(R.l - 1e-4, t)); var i = 0; while (i < R.length - 1 && t >= R[i].t0 + R[i].d) i++; var g = R[i], u = ease(Math.min(1, (t - g.t0) / g.d), g.a, g.b); return [g[0], g[1], g[2] + (g[3] - g[2]) * u]; }
  var RUN = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r0'];
  function runAt(p) { p = (p - Math.floor(p)) * 8; var i = Math.floor(p) % 8; return [RUN[i], RUN[(i + 1) % 8], p - Math.floor(p)]; }
  // 被打斷時（例如洗臉洗到一半有人衝過來），從現在的姿勢走最短的路回去，不直接跳圖
  var NB = null; function way(st, go) { var pv = {}, n; st.forEach(function (z) { pv[z] = ''; }); while (st.length) { n = st.shift(); if (n === go) break; (NB[n] || []).forEach(function (m) { if (pv[m] == null) { pv[m] = n; st.push(m); } }); } var L = [go]; while (pv[L[0]]) L.unshift(pv[L[0]]); return L; }
  function route(p, go) { if (!NB) { NB = {}; Object.keys(E).forEach(function (k) { var z = k.split('>'); (NB[z[0]] = NB[z[0]] || []).push(z[1]); (NB[z[1]] = NB[z[1]] || []).push(z[0]); }); } p = P2(p); var fl = (p[0] + p[1]).indexOf('~') >= 0, a = bare(p[0]), b = bare(p[1]), st = a === b ? [a] : p[2] < 0.5 ? [a, b] : [b, a]; if (!fl) return way(st, go);
    var L = way(st, 't2').map(function (z) { return '~' + z; }).concat(way(['t2'], go)); L.fl = 1; return L; }   // 突然要往反方向衝：很快轉過正臉，不是整隻左右翻
  function pic(p) { var a = p[0], b = p[1], f = p[2], fl = (f < 0.5 ? a : b).charAt(0) === '~' ? -1 : 1; if (a !== b && bare(a) === bare(b)) { var m = E['t2>m'], j = Math.round((a === 't2' ? f : 1 - f) * (m.length + 1)); return j < 1 ? [N.t2, 1] : j > m.length ? [N.t2, -1] : [m[j - 1], 1]; } a = bare(a); b = bare(b); if (a === b || f <= 0) return [N[a], fl]; if (f >= 1) return [N[b], fl]; var e = E[a + '>' + b]; if (!e) { e = E[b + '>' + a]; f = 1 - f; if (!e) return [N[f < 0.5 ? b : a], fl]; var t = a; a = b; b = t; } var i = Math.round(f * (e.length + 1)); return [i < 1 ? N[a] : i > e.length ? N[b] : e[i - 1], fl]; }
  // 身體約 180 格寬 → 畫面上 38，所有動作、所有地方都一樣大；y 讓牠看起來在呼吸
  function one(b, X, Y, k, w) { if (!N) return; var D = PW.D, c = D.ctx(), now = performance.now() / 1000, v = b.v || (b.v = { bk: 20 + Math.random() * 40, ph: 0 }), dt = Math.min(0.1, now - (v.now || now)), an = w || b.an, key = w ? w : an + b.n, p; v.now = now; var wx = b.vx || 0; if (v.lx != null && !(v.of && now - v.t0 < v.of) && Math.abs(wx - v.lx) < 40) v.ph += Math.abs(wx - v.lx) / (104 * b.s); v.lx = wx;
    if (key !== v.key) { v.key = key; v.rt = null; v.of = 0; if (v.p && v.f && v.f !== b.f) v.p = P2(v.p).map(function (z, i) { return i > 1 ? z : z.charAt(0) === '~' ? z.slice(1) : '~' + z; }); if (v.p && now - v.seen < 0.4) { var st = an === 'run' ? 'r1' : an === 'low' ? 'r3' : TL[an].s || 'I', q = P2(v.p); if (!(q[q[2] < 0.5 ? 0 : 1] === st && (q[2] < 0.02 || q[2] > 0.98 || q[0] === q[1]))) { var L = route(v.p, st); v.rt = L; v.fr = v.p; v.t0 = now; v.of = Math.min(an === 'run' || an === 'lop' || an === 'low' ? 0.11 : 0.32, 0.09 * L.length + 0.03); if (L.fl) v.of = Math.max(v.of, 0.2); } } v.ph = an === 'low' ? 0.125 : 0; } v.f = b.f;
    var fresh = !(now - v.seen < 0.4); v.seen = now; var u = v.of ? (now - v.t0) / v.of : 1;
    if (u < 1) { var L2 = v.rt, q2 = P2(v.fr), x = u * L2.length, i = Math.min(L2.length - 1, Math.floor(x)); if (i === 0) p = [q2[0], q2[1], q2[2] + ((bare(q2[1]) === bare(L2[0]) ? 1 : 0) - q2[2]) * x]; else p = [L2[i - 1], L2[i], x - i]; }
    else if (an === 'run') p = runAt(v.ph); else if (an === 'low') { var f = v.ph * 4 % 2; f = f < 1 ? f : 2 - f; p = f < 0.5 ? ['r2', 'r3', 0.6 + f * 0.8] : ['r3', 'r4', (f - 0.5) * 0.8]; }
    else { var R = table(an, b.l || M[an]), t = b.t; if (v.of) t = Math.max(0, t - v.of) * R.l / Math.max(0.1, R.l - v.of); if (R.l <= 1.01 && TL[an].c) t = t % R.l; p = loc(R, t); }
    if (an === 'idle' && u >= 1) { v.bk -= dt; if (v.bk < 0) { p = ['I', 'B', Math.sin(Math.PI * Math.min(1, -v.bk / 0.16))]; if (v.bk < -0.16) v.bk = 25 + Math.random() * 50; } }   // 兔子很少眨眼
    v.p = p; var z = pic(p), r = z[0][0], s = 38 / (180 * K3) * k * b.s, fl = z[1] * b.f, y = an === 'sleep' ? 1 + 0.012 * Math.sin(now * 3.77) : an === 'run' || an === 'lop' || an === 'low' ? 1 : 1 + 0.005 * Math.sin(now * 5), up = an === 'hop' ? 9 * Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, (b.t - 0.14) / 0.3)))) : 0; 
    D.tr(X, Y - up * k, 1); c.scale(fl > 0 ? s : -s, s * y); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; v.lo = Math.max(0, Math.min(1, (v.lo || 0) + (an === 'low' ? dt : -dt) * 8)); if (fresh) v.lo = an === 'low' ? 1 : 0;   /* 通道矮：貼著地走 */ c.drawImage(I, r[0], r[1], r[2], r[3], z[0][1], z[0][2] - (r[3] + z[0][2]) * v.lo, r[2], r[3]); }
  var K3 = 0.5;
  PW.wbLab = { one: one, pic: pic, loc: loc, table: table, TL: TL, runAt: runAt, set: function (n, e) { N = n; E = e; } };
  function sm(b, dt) { b.vx = b.vx == null || Math.abs(b.vx - b.x) > 70 ? b.x : b.vx + (b.x - b.vx) * Math.min(1, dt * (b.L ? 40 : 11)); return b.vx; }
  // 窩裡（畫面座標由 pw-rat.js 算好傳進來）
  PW.wbUnder = function (S, dt, X, fy, k) { if (!N || !S.rt.H) return; S.rt.H.forEach(function (b) { if (b.z === 0) { sm(b, dt); one(b, X(b.vx), fy + 1, k, b.vx < 70 ? 'low' : ''); } else if (b.z === 1 && b.p < 0.4) { var c = PW.D.ctx(); c.save(); c.globalAlpha = 1 - b.p / 0.4; one(b, X(AX), fy + 1, k, 'low'); c.restore(); } }); };
  PW.wbTop = function (S, dt) { if (!N || !S.rt.H) return; S.rt.H.forEach(function (b) { if (b.z === 2) one(b, sm(b, dt), F[1] + 2, 1); else if (b.z === 1 && b.p > 0.6) { var c = PW.D.ctx(); c.save(); c.globalAlpha = (b.p - 0.6) / 0.4; one(b, HX, F[1] + 2, 1, 'idle'); c.restore(); } }); };
})(typeof window !== 'undefined' ? window : globalThis);
