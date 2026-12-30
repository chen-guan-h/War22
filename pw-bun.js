// ==========================================================================
// 植物戰爭：地底左邊的兩隻棕白兔（圖改自 rabbit-desktop-pet，MIT 授權；轉成日系賽璐璐風）
//   照真的兔子過日子：大半時間在窩裡睡、醒來先伸懶腰再洗臉、餓了去廚房一樓找菜葉和水果吃、
//   吃飽亂跑亂跳、聽到腳步聲先站起來看、有人衝過來就逃回洞裡、有人安靜站在旁邊會過去聞
//   房主計算，其他人照著畫
// ==========================================================================
(function (G) {
  var PW = G.PW, F = PW.FL, HX = 184, AX = 14, W0 = 88, W1 = 152;   // HX＝廚房的洞；AX＝窩裡的洞；窩的座標：0–60 是通道，60–176 是房間
  // 動作：每格毫秒、loop＝一直重複
  var M = PW.WBM = { idle: [[2200, 90, 110, 420, 160, 1600], 1], run: [[80, 80, 80, 90, 80, 80, 80, 90], 1], hop: [[90, 100, 130, 110, 120]], beg: [[260, 220, 420, 300]], doze: [[500, 520, 620, 700, 700, 700]], stand: [[240, 260, 520, 520, 700, 260]], paws: [[160, 170, 170, 170, 170, 170], 2], ear: [[220, 260, 300, 320, 260, 220], 1], wash: [[150, 160, 185, 185, 160, 180], 2], str: [[180, 200, 520, 620, 240, 260]], look: [[180, 200, 1400, 110, 700, 260]], sleep: [[420, 420, 420, 420, 420, 420], 1], eat: [[150, 150, 170, 170, 150, 150], 2], turn: [[70, 80, 90, 80, 70, 60]], pet: [[260, 260, 420, 420, 300, 260], 1], high: [[320, 320, 420, 460, 380, 320]], lop: [[70, 60, 80, 90, 80, 90]] };
  Object.keys(M).forEach(function (k) { M[k].d = M[k][0].reduce(function (a, b) { return a + b; }, 0) / 1000; });
  var VEG = { cab: 1, cabC: 1, tom: 1, tomC: 1, ban: 1, str: 1, pap: 1, papC: 1 };   // 兔子吃的：菜葉和水果（洋蔥、肉、麵包不吃）
  function rnd(a, b) { return a + Math.random() * (b - a); } function pick(L) { return L[Math.floor(Math.random() * L.length)]; }
  function make(i) { return { z: 0, x: i ? 138 : 104, f: i ? -1 : 1, an: i ? 'sleep' : 'idle', t: 0, l: i ? 14 : 3, n: 0, p: 0, L: [], en: i ? 0.3 : 0.75, hg: i ? 0.2 : 0.45, sc: 0, s: i ? 0.9 : 1, q: i ? 2 : 10, qo: 16 }; }
  // 換動作：n 每換一次加 1，隊友那邊才知道要從頭播
  function act(b, an, l) { b.an = an; b.t = 0; b.l = l == null ? M[an].d * (M[an][1] === 2 ? 2 : 1) : l; b.n = (b.n + 1) % 100; }
  // 排一串要做的事：['go', x, 速度]、['a', 動作, 秒]、['in']、['out']
  function plan(b, L) { b.L = L; b.cur = b.hp = null; }
  function hops(b, x, v) { var L = [], a = b.x, d = x - a, n = Math.max(1, Math.round(Math.abs(d) / rnd(45, 80))); for (var i = 1; i <= n; i++) { L.push(['go', a + d * i / n, v || 78]); if (i < n) L.push(Math.random() < 0.6 ? ['a', 'idle', rnd(0.4, 1.3)] : ['a', pick(['look', 'eat', 'stand'])]); } return L; }
  function boss(S) { return S.w % PW.RD === 0 && S.ph === 'wave'; }
  // ---------- 決定接下來做什麼 ----------
  function home(b) { b.vis = 0; plan(b, [['go', HX, 90], ['in'], ['go', rnd(W0, W1), 60]]); }
  function burrow(S, b, o) { if (b.x < W0 - 4) { plan(b, [['go', rnd(W0, W1), 60]]); return; } var r = Math.random(), mx = o.z === 0 ? o.x + (b.x > o.x ? 32 : -32) : b.x; mx = Math.max(W0, Math.min(W1, mx));
    if (b.en < 0.25) { var bx = o.z === 0 && o.x > 80 ? o.x + (o.x < 120 ? 28 : -28) : rnd(100, 140); plan(b, [['go', bx, 45], ['a', 'ear', 1.5], ['a', 'doze'], ['a', 'sleep', rnd(18, 34)], ['a', 'str'], ['a', 'wash'], ['a', 'idle', 1.5]]); return; }   // 累了：靠著另一隻睡，醒來伸懶腰、洗臉
    if (b.q > b.qo && b.hg > 0.35 && !boss(S) && S.t > b.sc) { plan(b, [['a', 'idle', 1], ['go', AX, 60], ['out'], ['a', 'stand']]); return; }   // 餓了：出洞前先看一看，出去先站起來聞
    if (b.q > b.qo && b.en > 0.5 && !boss(S) && S.t > b.sc) { b.vis = 0; plan(b, [['go', AX, 80], ['out'], ['a', 'look']]); return; }   // 精神好：出去玩
    if (r < 0.34) plan(b, [['go', rnd(W0, W1), 60], ['a', 'idle', rnd(1, 3)]]); else if (r < 0.46) plan(b, [['a', 'wash'], ['a', 'ear'], ['a', 'paws']]); else if (r < 0.54) plan(b, [['a', 'eat', rnd(1.5, 3)], ['a', 'idle', 1.5]]); else if (r < 0.62 && b.en > 0.55) plan(b, [['a', 'turn'], ['a', 'str'], ['a', 'wash']]); else if (r < 0.7) plan(b, [['go', mx, 50], ['a', 'pet', rnd(2, 4)]]);   // 互相靠著
    else if (r < 0.78) plan(b, [['a', 'eat', 2], ['a', 'idle', 1]]); else plan(b, [['a', pick(['idle', 'idle', 'ear', 'paws']), rnd(2, 6)]]); }
  function kitchen(S, b) { b.vis = (b.vis || 0) + 1; var r = Math.random(), g = food(S, b);
    if (g) { b.eat = g.i; plan(b, hops(b, g.x + (b.x < g.x ? -14 : 14), 110).concat([['face', g.x], ['a', 'eat', 1], ['bite', g.i], ['a', 'eat', 2.4], ['a', 'wash']])); return; }   // 地上有菜葉水果：過去吃掉
    if (boss(S) || b.q <= 3 || b.en < 0.2) { b.qo = rnd(12, 26); home(b); return; }
    if (b.hg > 0.25) { plan(b, hops(b, rnd(40, 560)).concat([['a', pick(['eat', 'high', 'stand'])], ['nib'], ['a', 'eat', rnd(1.2, 2.6)]])); return; }   // 沒東西就到處聞、啃碎屑
    if (r < 0.4 && b.en > 0.5) { var d = b.x < 300 ? 1 : -1, x = b.x + d * rnd(120, 240); plan(b, [['go', x, 190], ['a', 'hop'], ['a', 'turn'], ['go', x - d * rnd(60, 160), 190], ['a', 'hop'], ['a', 'look']]); return; }   // 開心：衝一段、跳起來、轉身再衝
    if (r < 0.7) plan(b, hops(b, rnd(40, 560)).concat([['a', pick(['stand', 'look', 'beg', 'high'])]])); else plan(b, [['a', pick(['wash', 'ear', 'paws', 'str', 'idle']), rnd(2, 3.5)]]); }
  function food(S, b) { return (S.gr || []).filter(function (g) { return g.f === 1 && g.x < PW.KX && g.h && VEG[g.h.k] && !(S.rt.H || []).some(function (o) { return o !== b && o.eat === g.i; }); }).sort(function (p, q) { return Math.abs(p.x - b.x) - Math.abs(q.x - b.x); })[0]; }
  // 在窩裡聞到廚房一樓地上有菜葉、水果：醒來出去吃（一份只派一隻）
  function smell(S, b) { if (b.z !== 0 || b.eat || b.fl || boss(S) || S.t < b.sc) return; var g = food(S, b), o = S.rt.H[0] === b ? S.rt.H[1] : S.rt.H[0]; if (!g || o.z === 2 && !o.eat || o.z === 0 && !o.eat && !(S.t < o.sc) && o.hg > b.hg) return; b.eat = g.i; plan(b, (b.an === 'sleep' ? [['a', 'ear', 0.8]] : []).concat([['go', AX, 75], ['out'], ['a', 'stand', 0.7]])); }
  // ---------- 有人靠近 ----------
  function people(S, b, dt) { if (b.z !== 2) return; var p = null, d = 1e9; (PW.ratCrew ? PW.ratCrew() : []).forEach(function (q) { if (!q || q.dead > 0 || Math.abs(q.y - F[1]) > 40 || q.x > PW.KX + 40) return; var e = Math.abs(q.x - b.x); if (e < d) { d = e; p = q; } }); if (!p) { b.nr = 0; return; }
    var run = p.mv && (b.x - p.x) * p.f > 0; b.nr = !p.mv && d < 60 ? (b.nr || 0) + dt : 0;
    if (run && d < 62 && !b.fl && S.t > (b.br || 0)) { b.fl = 1; b.sc = S.t + rnd(8, 15); plan(b, [['go', HX, 215], ['in'], ['go', rnd(120, W1), 120], ['a', 'look'], ['a', 'look']]); return; }   // 有人衝過來：逃回洞裡，躲一下才敢再出來
    if (run && d < 135 && !b.fl && S.t > (b.al || 0)) { b.al = S.t + 6; plan(b, [['face', p.x], ['a', 'stand'], ['a', 'idle', 0.8]]); return; }   // 聽到腳步聲：站起來看
    if (b.nr > 1.6 && S.t > (b.pt || 0) && !b.fl) { b.pt = S.t + 25; b.br = S.t + 5; plan(b, [['go', p.x + (b.x < p.x ? -24 : 24), 55], ['face', p.x], ['a', 'high'], ['a', 'pet', rnd(3, 5)], ['a', 'ear']]); } }   // 有人安靜站著：過去聞一聞、讓人摸
  // 看到老鼠就追（在前面看得到、或從背後靠近到 80 以內；牆上的不追）
  function chase(S, b, dt) { if (b.z !== 2 || b.fl) return false; var m = null, md = 260; S.rt.R.forEach(function (r) { if (r.dead || r.z !== 2 || r.wl || r.sc > S.t || Math.abs(r.y - F[1]) > 6) return; var d = Math.abs(r.x - b.x); if (b.on !== r.i && (r.x - b.x) * b.f < -8 && d > 80) return; if (d < md) { md = d; m = r; } }); if (!m) { if (b.on) { b.on = 0; plan(b, [['a', 'stand'], ['a', 'look']]); } return false; }
    if (!b.on) act(b, 'run', 99); b.on = m.i; if (md > 18) { b.f = m.x > b.x ? 1 : -1; b.x = Math.max(24, Math.min(572, b.x + b.f * 185 * dt)); } if (md < 34) PW.ratScare(S, m); return true; }
  // 平常走路：蹬一下、落地、停一下再跳下一步，不是等速滑過去
  function lop(b, c) { var d = c[1] - b.x, h = b.hp; if (!h) { var st = c[2] >= 100 ? 46 : c[2] >= 75 ? 38 : b.z ? 28 : 20, n = Math.max(1, Math.round(Math.abs(d) / st)); h = b.hp = { a: b.x, d: d / n, e: n === 1, w: c[2] >= 100 ? rnd(0, 0.08) : c[2] >= 75 ? rnd(0.08, 0.3) : rnd(0.2, 0.6) }; act(b, 'lop'); return; }
    if (h.r) { if (b.t >= h.w) b.hp = null; return; } var u = Math.max(0, Math.min(1, (b.t - 0.1) / 0.28)); b.x = h.a + h.d * u * (2 - u); if (b.t < M.lop.d) return; b.x = h.a + h.d; if (h.e) { b.hp = b.cur = null; act(b, 'idle', 0.2); } else if (h.w < 0.05) b.hp = null; else { h.r = 1; act(b, 'idle', 9); } }
  // ---------- 一格 ----------
  function step(S, b, o, dt) { b.en = Math.max(0, Math.min(1, b.en + (b.an === 'sleep' ? 0.03 : b.an === 'run' ? -0.012 : -0.006) * dt)); b.hg = Math.min(1, b.hg + 0.007 * dt); b.t += dt; b.q = Math.max(-25, Math.min(40, b.q + (b.z === 0 ? 0.25 : -1) * dt));   /* 出門的額度：窩裡 4 秒換外面 1 秒 → 約八成時間在窩裡 */ if (b.eat && !(S.gr || []).some(function (g) { return g.i === b.eat; })) b.eat = 0; smell(S, b); people(S, b, dt); if (chase(S, b, dt)) return;
    if (b.z === 1) { b.p += (b.up ? dt : -dt) / 0.5; if (b.p >= 1 && b.up) { b.z = 2; b.x = HX; b.f = Math.random() < 0.5 ? 1 : -1; } else if (b.p <= 0 && !b.up) { b.z = 0; b.x = AX; b.fl = 0; } else return; }
    var c = b.cur; if (!c) { c = b.cur = b.L.shift(); if (!c) { if (b.z === 2) kitchen(S, b); else burrow(S, b, o); c = b.cur = b.L.shift(); if (!c) return; }
      if (c[0] === 'a') act(b, c[1], c[2]); else if (c[0] === 'go') { var lo = b.z ? 24 : c[1] === AX ? AX : W0, hi = b.z ? 572 : W1; c[1] = Math.max(lo, Math.min(hi, c[1])); var fx = c[1] > b.x ? 1 : -1; if (Math.abs(c[1] - b.x) < 5) { b.cur = null; return; } if (fx !== b.f && !(c[2] > 200)) { b.L.unshift(c); c = b.cur = ['a', 'turn']; act(b, 'turn'); } else { b.f = fx; b.hp = null; if (c[2] >= 150) act(b, 'run', 99); } } else if (c[0] === 'face') { if ((c[1] - b.x) * b.f < 0) { b.cur = ['a', 'turn']; act(b, 'turn'); } else { b.cur = null; return; } } }
    c = b.cur; if (c[0] === 'a') { if (b.t >= b.l) { if (c[1] === 'turn') b.f = -b.f; b.cur = null; } }
    else if (c[0] === 'go' && c[2] < 150 && !(b.z === 0 && b.x < W0 - 14)) lop(b, c);
    else if (c[0] === 'go') { if (b.an !== 'run') { b.hp = null; act(b, 'run', 99); } if (b.z === 0 && c[2] < 150) c[2] = 48; var v = c[2] * dt, d = c[1] - b.x; if (Math.abs(d) <= v) { b.x = c[1]; b.cur = null; if (!b.L.length || b.L[0][0] !== 'go') act(b, 'idle', 0.2); } else b.x += (d > 0 ? v : -v); }
    else if (c[0] === 'bite') { var g = (S.gr || []).filter(function (z) { return z.i === c[1]; })[0]; b.cur = null; if (g && Math.abs(g.x - b.x) < 40) { S.gr.splice(S.gr.indexOf(g), 1); b.hg = 0; S.ev.push({ k: 'wbeat', g: g.h.k }); } }
    else if (c[0] === 'nib') { b.hg = Math.max(0, b.hg - 0.16); b.cur = null; }
    else if (c[0] === 'in' || c[0] === 'out') { b.cur = null; if (c[0] === 'out' && S.rt.hole < 1) return; b.z = 1; b.up = c[0] === 'out' ? 1 : 0; b.p = b.up ? 0 : 1; } }
  PW.wbTick = function (S, dt, cli) { var rt = S.rt; if (!rt) return; if (cli) { (rt.H || []).forEach(function (b) { b.t += dt; if (b.z === 1) b.p = Math.max(0, Math.min(1, b.p + (b.up ? dt : -dt) / 0.5)); }); return; }
    if (!rt.H || !rt.H[0] || !rt.H[0].L) rt.H = [make(0), make(1)]; rt.H.forEach(function (b, i) { step(S, b, rt.H[1 - i], dt); }); };
  var KS = Object.keys(M);
  PW.wbFast = function (S) { return ((S.rt && S.rt.H) || []).map(function (b) { return [Math.round(b.x * 10) / 10, b.f, b.z * 2 + (b.up ? 1 : 0), KS.indexOf(b.an), b.n, Math.round(b.p * 100) / 100, b.s]; }); };
  PW.wbUn = function (S, L) { var H = S.rt.H || []; S.rt.H = L.map(function (a, i) { var b = H[i] || { t: 0 }; if (b.L) b = { t: 0 }; b.x = a[0]; b.f = a[1]; b.z = a[2] >> 1; b.up = a[2] & 1; if (b.n !== a[4]) { b.n = a[4]; b.t = 0; } b.an = KS[a[3]]; b.p = a[5]; b.s = a[6]; return b; }); };

  if (!G.document) return;
  // ---------- 畫面 ----------
  var A = null, I = null, TW = null, CR = null, la = PW.loadAll; PW.loadAll = function (p) { return la(p).then(function () { return PW.PK.get('pw-bun.bin?v=2', 660000, function () { }).then(function (b) { var P = PW.PK.open(b); A = P.j.a; TW = P.j.w; A.lop = A.run.slice(0, 6); TW.lop = TW.run.slice(0, 6); CR = [A.run[2]].concat(TW.run[2], [A.run[3]], TW.run[3], [A.run[4]]); CR = CR.concat(CR.slice(1, -1).reverse()); CR = CR.map(function (z) { return [z[0], z[1], -z[0][3]]; });   /* 通道裡貼著地走 */ I = PW.PK.img(P, P.j.t); K = P.j.k; return PW.PK.dec(I); }).catch(function () { A = null; }); }); }; var K = 0.54;
  function frame(b) { var m = M[b.an][0], T = M[b.an].d * 1000, t = b.t * 1000, i = 0; t = M[b.an][1] ? t % T : Math.min(t, T - 1); while (i < m.length - 1 && t >= m[i]) t -= m[i++]; var w = TW[b.an] && TW[b.an][i]; if (!w || !w.length) return A[b.an][i]; var z = m[i] < 200 ? m[i] : 210, s = m[i] - z, j = t < s ? 0 : Math.min(w.length, Math.floor((t - s) / z * (w.length + 1))); return j ? w[j - 1] : A[b.an][i]; }   // 換下一格前，先播補出來的中間格
  // 身體約 180 格寬 → 畫面上 38，所有動作、所有地方都一樣大（趴低剛好過得了通道）；睡覺時身體跟著呼吸微微起伏
  function one(b, X, Y, k, g) { g = g || frame(b); var D = PW.D, c = D.ctx(), s = 38 / (180 * K) * k * b.s, r = g[0], y = b.an === 'sleep' ? 1 + 0.025 * Math.sin(b.t * 2.2) : 1; D.tr(X, Y, 1); c.scale(b.f > 0 ? s : -s, s * y); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(I, r[0], r[1], r[2], r[3], g[1], g[2], r[2], r[3]); }
  function sm(b, dt) { b.vx = b.vx == null || Math.abs(b.vx - b.x) > 70 ? b.x : b.vx + (b.x - b.vx) * Math.min(1, dt * (b.L ? 40 : 11)); return b.vx; }
  // 窩裡（畫面座標由 pw-rat.js 算好傳進來）
  PW.wbUnder = function (S, dt, X, fy, k) { if (!A || !S.rt.H) return; S.rt.H.forEach(function (b) { if (b.z === 0) { sm(b, dt); one(b, X(b.vx), fy + 1, k, b.vx < 70 ? CR[Math.floor(b.vx / 3.2) % CR.length] : null); } else if (b.z === 1 && b.p < 0.4) { var c = PW.D.ctx(); c.save(); c.globalAlpha = 1 - b.p / 0.4; one(b, X(AX), fy + 1, k, CR[0]); c.restore(); } }); };
  PW.wbTop = function (S, dt) { if (!A || !S.rt.H) return; S.rt.H.forEach(function (b) { if (b.z === 2) one(b, sm(b, dt), F[1] + 2, 1); else if (b.z === 1 && b.p > 0.6) { var c = PW.D.ctx(); c.save(); c.globalAlpha = (b.p - 0.6) / 0.4; one(b, HX, F[1] + 2, 1, A.idle[0]); c.restore(); } }); };
})(typeof window !== 'undefined' ? window : globalThis);
