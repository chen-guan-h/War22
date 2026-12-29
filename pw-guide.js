// ==========================================================================
// 植物戰爭：開局備餐時間的導覽。看目前做到哪裡，算出「下一步去哪、按什麼」，用箭頭帶著玩家實際做一次；隨時可以跳過
//   只教做料理：1 荷包蛋（煎、翻面、轉小火、裝盤、調味、出菜）　2 蔬菜沙拉（切菜）
// ==========================================================================
(function () {
  var PW = window.PW, F = PW.FL, CH = { 1: { d: 0 }, 2: { d: 3 } }, done = {}, off = 0, rel = 0, cur = null, last = 0, G = PW.guide = {};
  function LS(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function load() { off = LS('pw_tut') ? 1 : 0; try { done = JSON.parse(LS('pw_tutd') || '{}'); } catch (e) { done = {}; } } load();
  // 導覽用掉備餐時間：做完或跳過時補到至少 30 秒，才來得及種植物、餵食
  function more() { var D = PW.dbg(), S = D.S; if (S && D.host && S.np === 1 && S.ph === 'prep' && S.pt < 30) S.pt = 30; }
  G.skip = function () { more(); off = 1; LS('pw_tut', 'skip'); cur = null;  };
  G.reset = function () { LS('pw_tut', null); LS('pw_tutd', null); done = {}; off = rel = 0; G.force = 1; };
  G.release = function () { rel = 1; };
  function fin(n) { if (done[n]) return; done[n] = 1; LS('pw_tutd', JSON.stringify(done)); PW.snd('quest', 0.7); if (done[1] && done[2]) { more(); off = 1; LS('pw_tut', 'done'); G.force = 0; PW.toast('導覽結束！其他料理的做法都在「食譜」'); } else PW.toast('第一道完成！再學切菜'); }
  // 現在是第幾步：只在開局備餐時出現（從設定按「重看導覽」則隨時可以）
  function chap(S) { if (off || S.ph === 'over' || S.ph === 'win' || S.ph !== 'prep' && !G.force) return 0; for (var i = 1; i <= 2; i++) if (!done[i]) return i; return 0; }
  G.ev = function (k, e) { var D = PW.dbg(), n = D.S ? chap(D.S) : 0; if (!n) return; if (k === 'dish' && CH[n].d === e.d) fin(n); };
  // 一個人玩：時間照常倒數，倒數完還沒做完就停在最後，做完或跳過怪物才來（多人時不拖住別人）
  G.hold = function () { var D = PW.dbg(), S = D.S; if (!S || !D.host || !D.hid) return false; return !!(chap(S) && S.np === 1 && !rel && S.ph === 'prep' && S.pt <= 5 && !(cur && cur.poor)); };
  // ---------- 找東西 ----------
  function near(L, me) { var b = null, bd = 1e9; L.forEach(function (i) { var s = PW.ST[i], d = Math.abs(s.x - me.x) + Math.abs(s.f - (me.fl || 1)) * 400; if (d < bd) { bd = d; b = i; } }); return b; }
  function st(S, me, f) { var L = []; PW.ST.forEach(function (D, i) { if (f(D, S.st[i])) L.push(i); }); return L.length ? near(L, me) : null; }
  function nm(k) { return PW.ING[k][0]; }
  function T(i, t, b, o) { return Object.assign({ x: PW.ST[i].x, f: PW.ST[i].f, i: i, t: t, b: b }, o || {}); }
  function made(S, me, k) { return st(S, me, function (D, s) { return D.t === 'board' ? s.o && s.o.k === k : D.t === 'rack' ? s.r[k] : D.t === 'counter' && s.it && s.it.k === k; }); }
  function devOf(k) { var r = null; Object.keys(PW.DEV).forEach(function (d) { PW.DEV[d].make.forEach(function (m) { if (m[1] === k) r = [d, m[0]]; }); }); return r; }
  function cooking(S, me, k) { var d = devOf(k); if (!d) return null; return st(S, me, function (D, s) { if (D.t !== d[0] || !s.c.length) return false; var a = PW.devState(D.t, s); return a >= 2 && a < 6 && PW.devOut(D.t, s) === k; }); }
  // 空手時：要做出 k，下一步是什麼（null＝已經好了或正在煮）
  function make(S, me, k) { var i, d; if (!PW.SRC[k] || made(S, me, k) != null || cooking(S, me, k) != null && PW.ST[cooking(S, me, k)].t !== 'blend') return null;
    d = devOf(k); if (!d) { var raw = PW.SRC[k][0]; i = st(S, me, function (D, s) { return D.t === 'board' && s.it && s.it.k === raw && (!s.o || s.o.k === k); }); if (i != null) return T(i, D0().q ? '白線走到綠色時按「切」，切滿 ' + PW.CUTN[raw] + ' 刀就好一份' : '按藍色的「切」開始切' + nm(raw), 'use'); return crate(S, raw); }
    i = cooking(S, me, k); if (i != null) return S.st[i].q != null ? null : T(i, D0().q ? '用搖桿一直畫圈' : '材料齊了，按「攪拌」，然後用搖桿畫圈', 'use');
    i = st(S, me, function (D, s) { return D.t === d[0] && s.c.length && PW.devState(D.t, s) === 1 && s.c.every(function (x) { return d[1].indexOf(x.k) >= 0; }); }); var have = i == null ? [] : S.st[i].c.map(function (x) { return x.k; }), miss = d[1].filter(function (x) { return have.indexOf(x) < 0; })[0], a = make(S, me, miss); if (a) return a; var m = made(S, me, miss); return m != null ? T(m, '拿切好的' + nm(miss), 'grab') : crate(S, miss); }
  function D0() { return PW.dbg(); }
  function crate(S, k) { var i = PW.ST.filter(function (D) { return D.t === 'crate' && D.k === k; })[0].i; return T(i, '拿' + nm(k) + '（' + PW.PR[k] + ' 元）', 'grab', { poor: S.gold < PW.PR[k] }); }
  function put(S, me, t) { var i = st(S, me, function (D, s) { return D.t === 'counter' && !s.it; }); return i == null ? T(st(S, me, function (D) { return D.t === 'trash'; }), '先丟掉手上的東西', 'grab') : T(i, t, 'grab'); }
  function trash(S, me, t) { return T(st(S, me, function (D) { return D.t === 'trash'; }), t, 'grab'); }
  // ---------- 一道料理從頭到尾 ----------
  function cook(S, me, d) { var R = PW.RE[d], h = me.hold, i, j;
    if (h && h.d != null) return put(S, me, '先把這份料理放到檯子');
    if (h && h.p) { var left = R.c.slice(), bad = h.c.some(function (x) { var z = left.indexOf(x.k); if (z < 0) return true; left.splice(z, 1); return false; }); if (bad) return trash(S, me, '這盤放錯材料了，丟掉重來'); if (!left.length) { if (h.s == null) return T(st(S, me, function (D) { return D.t === 'season'; }), D0().q ? '指針到中間時按「' + (D0().q.n ? '撒胡椒' : '撒鹽') + '」' : '按「調味」開始', 'use'); return T(st(S, me, function (D, s) { return D.t === 'pass' && !s.it; }) || 0, '放到出菜台，按「出菜」', 'grab'); }
      for (j = 0; j < left.length; j++) { i = made(S, me, left[j]); if (i != null) return T(i, '把' + nm(left[j]) + '裝進盤子', 'grab'); i = cooking(S, me, left[j]); if (i != null) return heat(S, i, left[j], 1); } for (j = 0; j < left.length; j++) if (!PW.SRC[left[j]]) return crate(S, left[j]); return put(S, me, '材料還沒好，盤子先放檯子'); }
    if (h && h.k === 'burnt') return trash(S, me, '燒焦了，丟掉重來');
    if (h) { var all = [], own = null; (function walk(L, par) { L.forEach(function (x) { all.push(x); if (x === h.k && own == null) own = par || 1; if (PW.SRC[x]) walk(PW.SRC[x], x); }); })(R.c, null); if (own == null) return h.q == null && PW.PR[h.k] ? T(PW.ST.filter(function (D) { return D.k === h.k && D.t === 'crate'; })[0].i, '這道菜用不到，按「放回」退回箱子', 'toss') : trash(S, me, '這道菜用不到，丟掉');
      if (own === 1 && h.z) return put(S, me, '多拿的先放到檯子');
      if (own === 1) return R.c.length === 1 || PW.SRC[h.k] ? T(st(S, me, function (D) { return D.t === 'plates'; }), '拿去裝盤，按「放下」', 'grab') : put(S, me, '先放到檯子');
      if (PW.CUT[h.k] === own) { i = st(S, me, function (D, s) { return D.t === 'board' && (!s.it || s.it.k === h.k) && (!s.o || s.o.k === own); }); return i == null ? put(S, me, '砧板滿了，先放檯子') : T(i, '放到砧板上', 'grab'); }
      var dv = devOf(own); i = st(S, me, function (D, s) { return D.t === dv[0] && s.c.length && PW.devState(D.t, s) === 1; }); if (i == null) i = st(S, me, function (D, s) { return D.t === dv[0] && !s.c.length; }); return i == null ? put(S, me, '先放到檯子') : T(i, '放進' + PW.DEV[dv[0]].n, 'grab'); }
    for (j = 0; j < R.c.length; j++) { var a = make(S, me, R.c[j]); if (a) return a; }
    for (j = 0; j < R.c.length; j++) { i = cooking(S, me, R.c[j]); if (i != null && PW.asks(PW.ST[i].t, S.st[i]).some(function (z, n) { return S.st[i].a[n] == null && S.st[i].p <= z[1]; })) return heat(S, i, R.c[j]); }
    return T(st(S, me, function (D) { return D.t === 'plates'; }), '去拿盤子', 'grab'); }
  function heat(S, i, k, pl) { var D = PW.ST[i], s = S.st[i], a = PW.askNow(D.t, s), v = PW.devState(D.t, s); if (a >= 0) return T(i, '現在按「' + PW.asks(D.t, s)[a][2] + '」！', 'use'); if (D.t === 'blend' || v >= 4) return T(i, '現在拿！' + (pl ? '直接裝進盤子' : ''), 'grab'); return T(i, pl ? '站在這裡等，指針走到綠色再按「拿」' : '站著等，藍色的「' + (PW.asks(D.t, s).filter(function (z, n) { return s.a[n] == null && s.p < z[0]; })[0] || [0, 0, '翻面'])[2] + '」滑到白線時按下去', null); }
  // ---------- 對外：現在這一步 ----------
  G.step = function () { var D = D0(), S = D.S, me = D.me, n = S && D.hid && !D.G.saveAsk ? chap(S) : 0; cur = null; if (!n || me.dead > 0) return null; var g;
    if (last !== n) D.G.pin = CH[n].d; last = n; g = cook(S, me, CH[n].d);
    if (g.x != null && !document.querySelector('#dlg').childNodes.length) { var fl = me.fl || (me.y < F[2] - 20 ? 3 : me.y < F[1] - 20 ? 2 : 1), out = me.x >= PW.KX; g.tx = g.x; g.tf = g.f;
      if (me.rope) { g.t = (g.f < me.rope.a ? '一直往下爬' : '一直往上爬'); g.b = null; g.tx = null; }
      else if (g.f !== fl) { var up = g.f > fl, L = PW.ROPES.filter(function (r) { return up ? r.b === fl : r.a === fl; }); L.sort(function (a, b) { var w = function (r) { return Math.abs(r.x - me.x) + Math.abs(r.x - g.x); }; return w(a) - w(b); }); g.tx = L[0].x; g.tf = fl; g.t = (up ? '走到繩子，按住上爬上去' : '走到繩子，按住下爬下去') + '（下一步：' + g.t + '）'; g.b = null; }
      else if (Math.abs(g.tx - me.x) > (out ? 48 : 22)) g.b = null; }
    g.n = n; cur = g; return g; };
  // 地圖上的箭頭
  G.draw = function (t) { if (!cur || cur.tx == null) return; var D = PW.D, c = D.ctx(), y = F[cur.tf] - 62 + Math.sin(t * 6) * 6; D.zoom(cur.tx, y, 1); D.tr(cur.tx, y, 1); c.beginPath(); c.moveTo(-9, -26); c.lineTo(9, -26); c.lineTo(9, -6); c.lineTo(20, -6); c.lineTo(0, 16); c.lineTo(-20, -6); c.lineTo(-9, -6); c.closePath(); c.fillStyle = '#ffe14d'; c.strokeStyle = '#a0261a'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); c.fill(); D.zoom(); };
})();
