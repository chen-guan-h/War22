// ==========================================================================
// 植物戰爭：規則核心（跟畫面無關）——廚房、餵食、植物、怪物、100 波進攻、存檔
//   房主的手機負責計算，其他人送操作；房主離開時下一位接著算
// ==========================================================================
(function (root) {
  var PW = root.PW = root.PW || {}, FL = PW.FL, STs = PW.ST, R2 = function (v) { return Math.round(v * 100) / 100; };
  function ev(S, k, o) { S.ev.push(Object.assign({ k: k }, o || {})); }
  PW.EMPTY = 'e';
  // ---------- 開局 ----------
  PW.create = function () { var S = { t: 0, w: 1, ph: 'prep', pt: 120, rid: Math.random().toString(36).slice(2, 9), gold: 1000, hp: 20, m: [], pl: [], st: [], sq: [], b: [], id: 1, ul: [6, 6], bl: {}, ev: [], np: 1, sc: { k: 0, d: 0, p: 0, g: 0 } }; for (var i = 0; i < PW.NS * 2; i++) S.pl.push(null); STs.forEach(function (s) { S.st.push(s.t === 'pan' || s.t === 'pot' || s.t === 'oven' || s.t === 'blend' ? { c: [], p: 0, a: [] } : { it: null }); }); return S; };
  // ---------- 食物 ----------
  function sub(a, b) { var c = b.slice(); return a.every(function (x) { var i = c.indexOf(x); if (i < 0) return false; c.splice(i, 1); return true; }); }
  function same(a, b) { return a.length === b.length && sub(a, b); }
  function fits(S, c) { return PW.RE.some(function (r) { return sub(c, r.c); }); }
  PW.recOf = function (S, c) { for (var i = 0; i < PW.RE.length; i++) if (same(c, PW.RE[i].c)) return i; return -1; };
  function toPlate(S, pl, f) { if (!pl || !pl.p || f.k === 'burnt') return false; var c = pl.c.map(function (x) { return x.k; }).concat([f.k]); if (!fits(S, c)) return false; pl.c.push(f); return true; }
  function devFor(d, ks) { var D = PW.DEV[d]; for (var i = 0; i < D.make.length; i++) if (same(ks, D.make[i][0])) return D.make[i][1]; return null; }
  function devFits(S, d, ks) { return PW.DEV[d].make.some(function (m) { return sub(ks, m[0]) && fits(S, [m[1]]); }); }
  // 設備現在的狀態：0 空、1 材料不夠、2 加熱中、3 可以拿、4 最佳、5 過熟、6 燒焦
  PW.devState = function (t, s) { if (!s.c.length) return 0; var ks = s.c.map(function (x) { return x.k; }), o = devFor(t, ks); if (!o) return 1; if (t === 'blend') return s.q != null ? 4 : 2; var T = PW.DEV[t].time; return s.p < T[0] ? 2 : s.p < T[1] ? 3 : s.p <= T[2] ? 4 : s.p < T[3] ? 5 : 6; };
  PW.asks = function (t, s) { var A = PW.DEV[t] && PW.DEV[t].ask, o = A && s.c.length ? devFor(t, s.c.map(function (x) { return x.k; })) : null; return o && A[o] || []; };   // 這道食物要動手的時間
  PW.askNow = function (t, s) { if (!PW.DEV[t].ask || PW.devState(t, s) < 2) return -1; var A = PW.asks(t, s); for (var i = 0; i < A.length; i++) if (s.p >= A[i][0] && s.p <= A[i][1] && s.a[i] == null) return i; return -1; };
  function devQ(t, s) { if (t === 'blend') return s.q || 40; var T = PW.DEV[t].time, A = PW.asks(t, s), q = s.p < T[1] ? 45 + 55 * (s.p - T[0]) / (T[1] - T[0]) : s.p <= T[2] ? 100 : 100 - 70 * (s.p - T[2]) / (T[3] - T[2]), n = A.length, a = 0; if (n) { for (var i = 0; i < n; i++) a += s.a[i] || 20; q = q * 0.6 + a / n * 0.4; } var cq = s.c.filter(function (x) { return x.q != null; }); if (cq.length) q = q * 0.65 + 0.35 * cq.reduce(function (z, x) { return z + x.q; }, 0) / cq.length; return Math.round(q); }
  function hist(L) { return [].concat.apply([], L.map(function (x) { return x.h || []; })); }
  function stepQ(t, s) { if (t === 'blend') return [['mix', s.q || 40]]; var T = PW.DEV[t].time, o = [['heat', Math.round(s.p < T[1] ? 45 + 55 * (s.p - T[0]) / (T[1] - T[0]) : s.p <= T[2] ? 100 : 100 - 70 * (s.p - T[2]) / (T[3] - T[2]))]]; PW.asks(t, s).forEach(function (a, i) { o.push([t === 'pot' ? 'mix' : 'act', s.a[i] || 0]); }); return o; }
  function takeDev(S, t, s) { var o = devFor(t, s.c.map(function (x) { return x.k; })), st = PW.devState(t, s), r; if (st === 6) r = { k: 'burnt', q: 0 }; else if (st >= 3) r = { k: o, q: devQ(t, s), h: hist(s.c).concat(stepQ(t, s)) }; else if (s.c.length === 1 && s.p < 1.5) r = s.c[0]; else return null; return r; }
  function clr(s) { s.c = []; s.p = 0; s.a = []; s.q = null; }
  // 出菜成績單：切、揉、火候、動手（翻面調火）、攪拌、調味，各步驟平均
  PW.parts = function (p) { var o = {}, L = []; hist(p.c).concat([['salt', p.s == null ? 0 : p.s]]).forEach(function (z) { (o[z[0]] = o[z[0]] || []).push(z[1]); }); ['cut', 'knead', 'heat', 'act', 'mix', 'salt'].forEach(function (k) { if (o[k]) L.push([k, Math.round(o[k].reduce(function (a, b) { return a + b; }, 0) / o[k].length)]); }); return L; };
  // 整盤品質：每樣處理過的材料平均（沒調味最高 84 分），調味最多再加 16
  PW.plateQ = function (p) { var a = p.c.filter(function (x) { return x.q != null; }), q = a.length ? a.reduce(function (z, x) { return z + x.q; }, 0) / a.length : 70; return Math.max(1, Math.min(100, Math.round(q * 0.84 + (p.s == null ? 0 : 16 * p.s / 100)))); };
  // ---------- 拿／放／餵 ----------
  PW.grab = function (S, c, tg) {
    var h = c.hold, r = false, k = 'put'; if (!tg) return false;
    if (tg.t === 'slot') { if (h && h.d != null) return PW.feed(S, c, tg.i); return false; }
    var D = STs[tg.i], s = S.st[tg.i], t = D.t;
    if (t === 'crate') { var g = D.k, pr = PW.PR[g]; if (h && h.k === g && h.q == null) { c.hold = null; S.gold += pr; r = true; } else if (!h || h.p) { if (S.gold < pr) { ev(S, 'poor', { c: c.id, s: tg.i }); return false; } if (!h) { c.hold = { k: g, q: null }; r = true; } else if (toPlate(S, h, { k: g, q: null })) r = true; if (r) { S.gold -= pr; k = 'crate'; } } }
    else if (t === 'trash') { if (h) { if (h.p && h.c.length) { h.c = []; h.s = null; } else c.hold = null; r = true; k = 'trash'; } }
    else if (t === 'plates') { if (!h) { c.hold = { p: 1, c: [], s: null }; r = true; k = 'plate'; } else if (h.k && h.k !== 'burnt') { var np = { p: 1, c: [], s: null }; if (toPlate(S, np, h)) { c.hold = np; r = true; k = 'plate'; } } else if (h.p && !h.c.length) { c.hold = null; r = true; k = 'plate'; } }
    else if (t === 'season') return false;
    else if (PW.DEV[t]) {
      if (h && h.k) { var ks = s.c.map(function (x) { return x.k; }), nk = ks.concat([h.k]); if ((!s.c.length || s.p < 3 || !devFor(t, ks)) && s.q == null && devFits(S, t, nk)) { s.c.push(h); s.p = 0; s.a = []; c.hold = null; r = true; k = t === 'pan' ? 'sizz' : 'put'; } }
      else if (!h) { var o = takeDev(S, t, s); if (o) { c.hold = o; clr(s); r = true; k = 'pick'; if (o.q != null) ev(S, 'q', { c: c.id, q: o.q, s: tg.i }); } }
      else if (h.p) { var st = PW.devState(t, s); if (st >= 3 && st < 6) { var o2 = takeDev(S, t, s); if (toPlate(S, h, o2)) { clr(s); r = true; k = 'plate'; ev(S, 'q', { c: c.id, q: o2.q, s: tg.i }); } } } }
    else if (t === 'pass') {   // 出菜台：整盤檢查，合格就變成料理並評星
      if (!h) { if (s.it) { c.hold = s.it; s.it = null; r = true; k = 'pick'; } } else if (!s.it) { if (h.k && h.k !== 'burnt' && PW.recOf(S, [h.k]) >= 0) h = { p: 1, c: [h], s: null };   /* 只要一樣東西就完成的料理：忘了拿盤子也能直接出菜 */ if (h.d != null) { s.it = h; c.hold = null; r = true; } else if (h.p) { var ri = PW.recOf(S, h.c.map(function (x) { return x.k; })); if (ri < 0) return false; var q = PW.plateQ(h), sr = PW.starOf(q); s.it = { d: ri, q: q, st: sr }; c.hold = null; S.sc.d++; if (sr === 5) S.sc.p++; ev(S, 'dish', { c: c.id, s: tg.i, d: ri, q: q, st: sr, P: PW.parts(h), ns: h.s == null ? 1 : 0 }); return true; } } }
    else if (t === 'board') { if (!h) { if (s.it) { c.hold = s.it; s.it = null; r = true; k = 'pick'; } } else if (h.k && !s.it) { s.it = h; c.hold = null; r = true; } else if (h.p && s.it && toPlate(S, h, s.it)) { s.it = null; r = true; k = 'plate'; } }
    else if (t === 'counter') { if (!h) { if (s.it) { c.hold = s.it; s.it = null; r = true; k = 'pick'; } } else if (!s.it) { s.it = h; c.hold = null; r = true; } else if (h.k && s.it.p) { if (toPlate(S, s.it, h)) { c.hold = null; r = true; k = 'plate'; } } else if (h.p && s.it.k) { if (toPlate(S, h, s.it)) { s.it = null; r = true; k = 'plate'; } } else if (h.p && s.it.p && s.it.c.length && !h.c.length) { c.hold = s.it; s.it = h; r = true; } }
    if (r) ev(S, k, { c: c.id, s: tg.i }); return r; };
  // 需要動手的動作：切好、翻面、攪拌、打果汁、調味（分數由操作的人那邊算好）
  PW.work = function (S, c, i, w, q, n) {
    var D = STs[i], s = S.st[i]; q = Math.max(0, Math.min(100, Math.round(q)));
    if (w === 'cut' && D.t === 'board' && s.it && PW.CUT[s.it.k]) { s.it = { k: PW.CUT[s.it.k], q: q, h: [[s.it.k === 'flour' ? 'knead' : 'cut', q]] }; ev(S, 'cutd', { c: c.id, s: i, q: q }); return true; }
    if (w === 'ask' && PW.DEV[D.t]) { var a = n == null ? PW.askNow(D.t, s) : n, A = PW.asks(D.t, s)[a]; if (!A || s.a[a] || s.p < A[0] || PW.devState(D.t, s) > 5) return false;   /* 攪拌要花時間，開始時在時間內就算數 */ s.a[a] = q; for (var j = 0; j < a; j++) if (s.a[j] == null) s.a[j] = 0; ev(S, 'flip', { c: c.id, s: i, q: q, a: a }); return true; }
    if (w === 'blend' && D.t === 'blend' && PW.devState('blend', s) === 2) { s.q = q; ev(S, 'cutd', { c: c.id, s: i, q: q }); return true; }
    if (w === 'salt' && D.t === 'season' && c.hold && c.hold.p && c.hold.c.length && c.hold.s == null) { c.hold.s = q; ev(S, 'cutd', { c: c.id, s: i, q: q, salt: 1 }); return true; } return false; };
  // ---------- 植物的能力 ----------
  PW.stage = function (p) { var P = PW.PL[p.k], s = 0; PW.EV.forEach(function (l, i) { if (p.lv >= l && i < P.n.length) s = i; }); return s; };
  var SM = [1, 1.35, 1.8, 2.5];
  // 主食不限份數，但低階植物餵到一定量後傷害成長變慢（依主食難度）；高級植物（難度 4、5）一直全額成長
  PW.CAP = [0, 30, 50, 90, 1e9, 1e9]; PW.CK = 0.12; PW.nEff = function (p) { var R = PW.RE[PW.EAT[p.k]], c = R ? PW.CAP[R.tr] : 1e9; return p.n <= c ? p.n : c + (p.n - c) * PW.CK; };
  PW.stat = function (p) { var P = PW.PL[p.k], s = PW.stage(p), b = p.bf; return { s: s, d: P.d * PW.BD * SM[s] * (1 + 0.05 * (p.lv - 1)) * (1 + PW.NG * PW.nEff(p)) * (1 + 0.025 * b.atk), cd: P.cd / (1 + 0.022 * b.spd), hp: P.hp * SM[s] * (1 + 0.06 * (p.lv - 1)) * (1 + (p.k === 'nut' ? 0.05 : 0.025) * p.n) * (1 + 0.05 * b.hp), cr: Math.min(0.75, 0.04 + 0.008 * b.crit), sk: b.skl, r: (P.r || 0) * (1 + 0.08 * s) }; };
  // 主食：只有那一種植物吃，不限份數，永久變強。輔助料理：每種植物都能吃，一株總共 5 份，吃滿就不能再餵
  PW.MAXBUF = 5;
  PW.bfOf = function (z) { var b = { atk: 0, spd: 0, hp: 0, crit: 0, skl: 0 }; z.forEach(function (x) { b[PW.RE[x[0]].ty] += x[2]; }); return b; };
  // 能不能吃：0 可以、1 不是牠的主食、3 輔助料理吃滿
  PW.canEat = function (p, d, st) { if (!p || PW.PL[p.k].use) return 1; var R = PW.RE[d]; if (R.p) return R.p !== p.k ? 1 : 0; return p.bz.length < PW.MAXBUF ? 0 : 3; };
  PW.give = function (p, d, st, k) { var R = PW.RE[d], v = R2(PW.POW[st] * (R.p ? PW.TR[R.tr] : 1) * (k || 1)); if (R.p) { p.ate++; p.n = R2(p.n + v); p.lv = PW.lvOf(p.n); } else { p.bz = p.bz.concat([[d, st, v]]); p.bf = PW.bfOf(p.bz); } return v; };
  PW.feed = function (S, c, i) { var p = S.pl[i], h = c.hold; if (!p || !h || h.d == null || PW.PL[p.k].use) return false; var no = PW.canEat(p, h.d, h.st); if (no) { ev(S, 'full', { c: c.id, i: i, w: no, d: h.d }); return false; }
    var R = PW.RE[h.d], ol = p.lv, os = PW.stage(p), hr = p.hp / PW.stat(p).hp, v = PW.give(p, h.d, h.st, c.cl === 'farm' ? 1.15 : 1), T = PW.stat(p); p.hp = Math.min(T.hp, T.hp * (hr + (R.ty === 'hp' ? 0.6 : 0.2))); c.hold = null;
    ev(S, 'feed', { c: c.id, i: i, d: h.d, st: h.st, v: v, lv: p.lv, up: p.lv > ol ? 1 : 0, ev: T.s > os ? 1 : 0 }); return true; };
  // ---------- 種植、鏟掉、開格子 ----------
  PW.nOf = function (S, k) { return S.pl.filter(function (p) { return p && p.k === k; }).length; };
  PW.cost = function (S, k) { var P = PW.PL[k]; return P.use ? Math.round(P.c * (1 + 0.035 * (S.w - 1)) / 5) * 5 : Math.round(P.c * Math.pow(1.22, PW.nOf(S, k)) / 5) * 5; };
  PW.slotCost = function (S, ln) { var n = S.ul[ln]; return n >= PW.NS ? null : [0, 0, 0, 0, 0, 0, 200, 450, 900, 1600][n]; };
  PW.canSlot = function (S, i) { return i % PW.NS < S.ul[PW.SL(i)] && !(S.bl[i] > S.t); };
  PW.plant = function (S, c, i, k) { var P = PW.PL[k], co; if (!P || S.pl[i] || !PW.canSlot(S, i)) return false; co = PW.cost(S, k); if (S.gold < co) return false; S.gold -= co; var p = S.pl[i] = { k: k, n: 0, lv: 1, bz: [], bf: PW.bfOf([]), hp: P.hp || 100, cd: P.use ? (P.kind === 'mine' ? 10 : 1.1) : Math.min(1.5, P.cd * 0.5), ate: 0, f: 0, iv: co }; ev(S, 'plant', { c: c && c.id, i: i, p: k }); return true; };
  PW.dig = function (S, c, i) { var p = S.pl[i]; if (!p) return false; var g = Math.round(p.iv * 0.5); S.gold += g; S.pl[i] = null; ev(S, 'dig', { c: c && c.id, i: i, g: g }); return true; };
  PW.buySlot = function (S, c, ln) { var co = PW.slotCost(S, ln); if (co == null || S.gold < co) return false; S.gold -= co; S.ul[ln]++; ev(S, 'slot', { ln: ln }); return true; };
  // ---------- 波次 ----------
  PW.SPD = 0.855; PW.GG = 0.95; PW.BD = 0.5; PW.HG = 1.54; PW.H2 = 1.148; PW.AG = 1.15; PW.A2 = 1.1; PW.NG = 0.15;   /* 怪物血量、攻擊每階成長；主食每 1 點威力加多少傷害 */
  PW.tier = function (w) { return Math.min(19, Math.floor((w - 1) / 5)); };
  // 怪物血量固定用原著數值，難度改由「傷害」調整：植物、玩家的傷害乘上這一階的倍率，數字才跟原著血量同一個級距
  //   unit＝這一階小怪平均原著血量 ÷ 設計血量；頭目血量跟小怪比例差很多，另外有頭目倍率；多人時怪物血量不變，改成傷害除以人數係數
  // 依人數調整：小怪數量、怪物攻擊力（前 10 波比較溫和）；每隻掉的錢變少，總收入才不會跟著人數暴增
  PW.NC = 0.8; PW.NA = 1.3; PW.ND = 0.7; PW.DN = 0.3; PW.DA = 0.6; PW.dif = function (w) { return Math.min(1, Math.max(0, w - 10) / 60); };   /* 整體難度：第 10 波後慢慢加，第 70 波到頂；DN 數量、DA 攻擊力 */
  PW.npN = function (w, np) { return (1 + PW.DN / np * PW.dif(w)) * (1 + (0.2 + (PW.NC - 0.2) * Math.min(1, Math.max(0, w - 10) / 20)) * (np - 1)); }; PW.npA = function (w, np) { return (1 + PW.DA * PW.dif(w)) * (np < 2 ? 1 : 1 + PW.NA * (np < 5 ? Math.min(1, Math.max(0, w - 8) / 42) : Math.min(1, 0.12 * Math.min(1, w / 20) + 0.88 * Math.max(0, w - 20) / 35)) * Math.pow(np - 1, 1.15)); }; PW.npG = function (np, w) { return 1 / (1 + PW.DN / np * PW.dif(w || 1)) / (1 + PW.ND * (np - 1)); };
  var UN = null; PW.reU = function () { UN = null; }; PW.unit = function (w) { if (!UN) { var B = []; PW.TIER.forEach(function (L, t) { var o = 0, e = 0; L.forEach(function (k) { o += PW.OHP[k]; e += PW.MOB[k].h; }); B.push([Math.log(o / e / PW.mhp(t * 5 + 3)), 1]); while (B.length > 1 && B[B.length - 2][0] > B[B.length - 1][0]) { var b = B.pop(), a = B.pop(), n = a[1] + b[1]; B.push([(a[0] * a[1] + b[0] * b[1]) / n, n]); } }); UN = []; B.forEach(function (b) { for (var i = 0; i < b[1]; i++) UN.push(Math.exp(b[0])); }); } return UN[PW.tier(w)]; };   /* 只升不降：打到後面傷害數字不會突然變小 */
  PW.npK = function (w, np) { return 1 + 0.35 * (np - 1); };   // 植物傷害的人數係數
  PW.npH = function (np, w) { var f = Math.max(1, np - 1); return np < 5 ? f : 1 + (f - 1) * Math.min(1, PW.H0 + (1 - PW.H0) * Math.max(0, (w || 99) - 10) / PW.HR); }; PW.H0 = 0.05; PW.HR = 40;   // 怪物血量：1、2 人照原著，3 人 ×2、4 人 ×3、5 人 ×4、6 人 ×5（頭目、召喚的小怪都算）；5、6 人前期慢慢加上去
  PW.dmgK = function (S, m) { var np = S.np - 1; return m && m.B ? PW.OHP[m.k] / (PW.mhp(m.w) * (14 + PW.tier(m.w) * 0.5)) / (PW.npK(m.w, S.np) + 0.25 * np) : PW.unit(S.w) / PW.npK(S.w, S.np); };
  PW.mhp = function (w) { var t = PW.tier(w); return 34 * Math.pow(PW.HG, Math.min(t, 7)) * Math.pow(PW.H2, Math.max(0, t - 7)) * (1 + 0.035 * ((w - 1) % 5)) * (w > 10 ? 1.12 : 1); }; PW.matk = function (w) { var t = PW.tier(w); return 9 * Math.pow(PW.AG, Math.min(t, 7)) * Math.pow(PW.A2, Math.max(0, t - 7)); }; PW.mgold = function (w) { var t = PW.tier(w); return 7 * Math.pow(1.07, Math.min(t, 6)) * Math.pow(PW.GG, Math.max(0, t - 6)); };
  PW.waveList = function (w, np) { var t = PW.tier(w), L = [], T = PW.TIER[t], n = Math.round((3 + t * 0.95 + ((w - 1) % 5) * 0.7 + (w > 10 ? 2 : 0)) * PW.npN(w, np)), i, D = Math.max(16, 24 - t * 0.3), boss = w % 10 === 0, zb = w % 10 === 5; if (boss) n = Math.round(n * 1.7); if (zb) n = Math.max(3, Math.round(n * 0.75)); n *= 2;   /* 小怪數量兩倍，頭目還是一隻 */ var Z = PW.ZB[Math.min(9, Math.floor(w / 10))];
    for (i = 0; i < n; i++) { var k = (zb ? Z : T)[Math.floor(Math.random() * (zb ? Z : T).length)]; L.push([R2(1 + D * i / n + Math.random() * 1.2), k, Math.random() < 0.5 ? 0 : 1]); }
    for (i = 2; i < L.length; i++) if (L[i][2] === L[i - 1][2] && L[i][2] === L[i - 2][2]) L[i][2] = 1 - L[i][2];   // 不會連續三隻同一層
    if (boss) L.push([6, 'B' + (w / 10 - 1), Math.random() < 0.5 ? 0 : 1]); return L.sort(function (a, b) { return a[0] - b[0]; }); };
  function spawn(S, k, ln, x, w, sc) { var B = k[0] === 'B' ? PW.BOSS[+k.slice(1)] : null, M = B ? null : PW.MOB[k], h = PW.npH(S.np, w) * (PW.OHP[B ? B[0] : k] || Math.round(PW.unit(w) * PW.mhp(w) * M.h)), m = { i: S.id++, k: B ? B[0] : k, ln: ln, x: x == null ? 1976 + Math.random() * 40 : x, hp: h, mh: h, sp: PW.SPD * (B ? 13 : M.s) * (0.92 + Math.random() * 0.16), at: PW.matk(w) * PW.npA(w, S.np) * (B ? 5 : M.a), fl: M ? M.f : 0, cd: 0, st: 'w', g: PW.npG(S.np, w) * PW.mgold(w) * (B ? 12 : 0.6 + M.h * 0.4), w: w }; if (B) { m.B = +k.slice(1) + 1; m.ab = 7; ev(S, 'bossin', { n: B[1] }); } if (k === 'z_pole') m.jp = 1; S.m.push(m); return m; }
  function startWave(S) { S.ph = 'wave'; S.pt = 0; S.sq = PW.waveList(S.w, S.np); ev(S, 'wave', { w: S.w }); }
  // ---------- 傷害 ----------
  function hurt(S, m, d, p, o) { if (m.hp <= 0) return; o = o || {}; if (!o.pct) d *= PW.dmgK(S, m); var T = o.T, cr = T && Math.random() < T.cr; if (cr) d *= 2.2; if (m.sh > 0) d *= 0.15; d = Math.floor(d + Math.random());   /* 傷害一律整數，跟楓之谷一樣；零頭用機率進位，平均不變 */ if (!S.cli) m.hp -= d; if (o.slow) m.sl = Math.max(m.sl || 0, o.slow * (m.B ? 0.4 : 1)); if (o.fz) m.fz = Math.max(m.fz || 0, m.B ? o.fz * 0.3 : o.fz); if (o.charm && !m.B && Math.random() < o.charm) m.cf = Math.max(m.cf || 0, 1.6); if (d > 0 && S.dm.length < 14) S.dm.push([m.i, d, cr ? 1 : 0]); if (S.cli) return;
    if (m.k === 'z_paper' && !m.rg && m.hp < m.mh * 0.5) { m.rg = 1; m.sp *= 2.4; ev(S, 'paper', {}); }
    if (m.hp <= 0) { m.st = 'd'; S.sc.k++; var g = Math.max(1, Math.round(m.g)); S.gold += g; S.sc.g += g; ev(S, 'die', { m: m.i, g: g, b: m.B || 0, x: Math.round(m.x), ln: m.ln, mk: m.k }); } }
  function area(S, ln, x0, x1, f) { S.m.forEach(function (m) { if (m.hp > 0 && (ln == null || m.ln === ln) && m.x >= x0 && m.x <= x1) f(m); }); }
  function first(S, ln, x0, x1, air) { var b = null; S.m.forEach(function (m) { if (m.hp <= 0 || (ln != null && m.ln !== ln) || m.x < x0 || m.x > x1 || (air === 0 && m.fl)) return; if (!b || m.x < b.x) b = m; }); return b; }
  PW.BV = 620; PW.XR = 1890;   /* 植物看得到的最遠距離：怪物走進進攻區中段才會開打（膽小菇看得更遠） */
  function fire(S, i, p, P, T, m, ln, mul, dy) { var x = PW.SX(i) + 26, tor = 0, d = T.d * mul; if (/^b_(pea|red|puff|ice)$/.test(P.b)) for (var j = i + 1; j < (PW.SL(i) + 1) * PW.NS && PW.SL(i) === ln; j++) { var q = S.pl[j]; if (q && q.k === 'torch') tor = Math.max(tor, 0.9 + 0.35 * PW.stage(q) + 0.012 * (q.n + q.bf.atk)); } if (tor) d *= 1 + tor;
    S.b.push({ x: x, ln: ln, d: d, T: { cr: T.cr }, pc: P.sk === 'pierce' ? T.s + Math.floor(T.sk / 25) : 0, a: P.aoe ? P.aoe * (1 + 0.15 * T.s) : tor ? 34 : 0, sl: P.slow ? P.slow : 0, ch: P.charm ? Math.min(0.6, 0.16 + 0.08 * T.s + 0.004 * T.sk) : 0, h: P.kind === 'home' ? m.i : 0, mx: P.r ? x + T.r : 1990, hs: [], k: P.b, v: PW.BV * (P.kind === 'home' ? 1.2 : 1) }); }
  // ---------- 植物每一格 ----------
  function plants(S, dt) { S.pl.forEach(function (p, i) { if (!p) return; var P = PW.PL[p.k], T, x = PW.SX(i), ln = PW.SL(i), m, j; if (p.fz > S.t) return; p.cd -= p.sw > S.t ? dt * 0.5 : dt; if (p.po > S.t && !S.cli) { p.hp -= PW.stat(p).hp * 0.022 * dt; if (p.hp <= 0) { S.pl[i] = null; ev(S, 'pdie', { i: i, p: p.k }); return; } }
    if (P.use) { if (p.cd > 0 || S.cli) return; use(S, i, p, P, x, ln); return; } if (p.cd > 0) return; T = PW.stat(p);
    if (P.kind === 'sun') { p.cd = T.cd; if (S.cli) return; var g = Math.round(P.gv * (1 + 0.55 * T.s) * (1 + 0.016 * p.n + 0.012 * p.bf.atk + 0.02 * T.sk)); S.gold += g; S.sc.g += g; p.f++; ev(S, 'sun', { i: i, g: g }); return; }
    if (P.kind === 'wall') { p.cd = 1; p.hp = Math.min(T.hp, p.hp + T.hp * (0.004 + 0.0002 * T.sk)); return; } if (P.kind === 'torch') { p.cd = 1; return; }
    if (P.kind === 'spike') { var n = 0; area(S, ln, x - 50, x + 55, function (q) { if (q.fl) return; n++; hurt(S, q, T.d, p, { T: T, slow: T.s === 0 ? 0 : 0.6 }); if (q.k === 'z_drive' && q.hp > 0) hurt(S, q, q.mh * 0.3, p, { pct: 1 }); }); if (n) { p.cd = T.cd; p.f++; p.sa = S.t; } else p.cd = 0.15; return; }
    if (P.kind === 'fume') { m = first(S, ln, x - 10, x + T.r); if (!m) { p.cd = 0.12; return; } p.cd = T.cd; p.f++; p.sa = S.t; area(S, ln, x - 10, x + T.r, function (q) { hurt(S, q, T.d * (1 + 0.01 * T.sk), p, { T: T }); }); return; }
    if (P.kind === 'melee') { m = first(S, ln, x - 20, x + T.r); if (!m) { p.cd = 0.12; return; } p.cd = T.cd; p.f++; p.sa = S.t; hurt(S, m, T.d, p, { T: T }); if (T.s > 0) area(S, ln, m.x - 40 - 10 * T.s, m.x + 40 + 10 * T.s, function (q) { if (q !== m) hurt(S, q, T.d * (0.3 + 0.1 * T.s + 0.004 * T.sk), p, { T: T }); }); p.hp = Math.min(T.hp, p.hp + T.hp * 0.05); return; }
    var n1 = P.sk === 'multi' ? [1, 2, 3, 4][T.s] + Math.floor(T.sk / 30) : 1, mul = P.sk === 'multi' ? [1, 0.72, 0.62, 0.6][T.s] : 1;
    if (P.kind === 'both') { var a = first(S, 0, ln === 0 ? x : 630, PW.XR), b = first(S, 1, ln === 1 ? x : 630, PW.XR); if (!a && !b) { p.cd = 0.12; return; } p.cd = T.cd; p.f++; p.sa = S.t; [a, b].forEach(function (q, l) { if (q) for (j = 0; j < 1 + (T.s > 1 ? 1 : 0) + Math.floor(T.sk / 40); j++) { fire(S, i, p, P, T, q, l, j ? 0.6 : 1); S.b[S.b.length - 1].x -= j * 24; } }); return; }
    if (P.kind === 'home') { m = null; S.m.forEach(function (q) { if (q.hp <= 0 || q.x > PW.XR) return; var v = q.x - (q.fl ? 900 : 0); if (!m || v < m._v) { m = q; m._v = v; } }); if (!m) { p.cd = 0.12; return; } p.cd = T.cd; p.f++; p.sa = S.t; for (j = 0; j < 1 + T.s; j++) { fire(S, i, p, P, T, m, ln, j ? 0.55 : 1); var z = S.b[S.b.length - 1]; z.x -= j * 20; z.sl = T.s === 1 ? 1.5 : 0; if (T.s === 2) z.a = 40; } return; }
    m = first(S, ln, x - 6, P.r ? x + T.r : p.k === 'scare' ? 1975 : PW.XR); if (!m) { p.cd = 0.12; return; } p.cd = T.cd; p.f++; p.sa = S.t; for (j = 0; j < n1; j++) { fire(S, i, p, P, T, m, ln, mul); S.b[S.b.length - 1].x -= j * 22; } }); }
  function use(S, i, p, P, x, ln) { var k = 1 + 0.13 * (S.w - 1) + Math.pow(PW.mhp(S.w) / 34 - 1, 0.92); function boom(r, both) { S.pl[i] = null; area(S, both ? null : ln, x - r, x + r, function (q) { hurt(S, q, P.d * k, p, {}); }); }
    if (P.kind === 'mine') { var m = first(S, ln, x - 34, x + 42, 0); if (!m) { p.cd = 0; p.arm = 1; return; } boom(P.r); ev(S, 'boom', { i: i, r: P.r, u: p.k }); }
    else if (P.kind === 'bomb') { boom(P.r, p.k === 'doom'); if (p.k === 'doom') S.bl[i] = S.t + 30; ev(S, 'boom', { i: i, r: P.r, u: p.k }); }
    else if (P.kind === 'lane') { S.pl[i] = null; area(S, ln, 0, 2100, function (q) { hurt(S, q, P.d * k, p, {}); }); ev(S, 'boom', { i: i, r: 0, u: 'jala' }); }
    else if (P.kind === 'freeze') { S.pl[i] = null; area(S, null, 0, 2100, function (q) { hurt(S, q, P.d * k, p, { fz: 5 }); }); ev(S, 'boom', { i: i, r: 0, u: 'frost' }); }
    else if (P.kind === 'squash') { var q = first(S, ln, x - 80, x + P.r, 0); if (!q) { p.cd = 0.1; return; } S.pl[i] = null; var qx = q.x; area(S, ln, qx - 50, qx + 50, function (z) { hurt(S, z, P.d * k, p, {}); }); ev(S, 'boom', { i: i, r: 40, u: 'squash', x: Math.round(qx) }); } }
  function bullets(S, dt) { for (var i = S.b.length - 1; i >= 0; i--) { var b = S.b[i], x0 = b.x, m = null, t = null, L = b.v < 0; if (b.h) { S.m.forEach(function (q) { if (q.i === b.h) t = q; }); if (!t || t.hp <= 0) { t = first(S, null, 620, 1980); if (t) b.h = t.i; } if (!t) { S.b.splice(i, 1); continue; } b.x += Math.sign(t.x - b.x) * Math.min(Math.abs(t.x - b.x), b.v * dt); if (Math.abs(b.x - t.x) < 12) m = t; }
      else { b.x += b.v * dt; var lo = L ? b.x - 18 : x0 - 24, hi = L ? x0 + 24 : b.x + 18; S.m.forEach(function (q) { if (q.hp <= 0 || q.ln !== b.ln || b.hs.indexOf(q.i) >= 0 || q.x < lo || q.x > hi) return; if (!m || (L ? q.x > m.x : q.x < m.x)) m = q; }); }
      if (m) { if (b.hk) (S.hx = S.hx || []).push([b.hk, m.x, m.ln, m.fl, b.v]); if (b.gd && !S.cli) { var g = Math.max(1, Math.round(PW.mgold(S.w) * 0.12 * b.gd)); S.gold += g; S.sc.g += g; } hurt(S, m, b.d, null, { T: b.T, slow: b.sl, charm: b.ch }); if (b.kb && !m.B && !S.cli) m.x = Math.min(1990, m.x + b.kb); if (b.a) area(S, m.ln, m.x - b.a, m.x + b.a, function (q) { if (q !== m) hurt(S, q, b.d * 0.5, null, { slow: b.sl }); }); if (b.pc > 0) { b.pc--; b.hs.push(m.i); b.d *= b.pc < b.fo ? PW.MF : 0.8; if (b.h) { t = null; S.m.forEach(function (q) { if (q.hp > 0 && b.hs.indexOf(q.i) < 0 && Math.abs(q.x - b.x) < 320 && (!t || Math.abs(q.x - b.x) < Math.abs(t.x - b.x))) t = q; }); if (!t) { S.b.splice(i, 1); continue; } b.h = t.i; } } else { S.b.splice(i, 1); continue; } } if (b.x > b.mx || L && b.x < b.mx) S.b.splice(i, 1); } }
  // ---------- 怪物每一格 ----------
  function block(S, m, d) { var b = -1, bx = -1; for (var j = 0; j < PW.NS; j++) { var i = m.ln * PW.NS + j, p = S.pl[i]; if (!p || p.k === 'spike' || (p.k === 'mine')) continue; var x = PW.SX(i); if (x < m.x && m.x - x < d && x > bx) { bx = x; b = i; } } return b; }
  function bitten(S, i, d, m) { var p = S.pl[i]; if (!p) return; var T = PW.stat(p); p.hp -= d; p.hu = S.t; if (p.k === 'nut' && T.s > 0 && m) hurt(S, m, d * (0.4 + 0.3 * T.s) + T.hp * 0.004 * T.s, p, {}); if (p.hp <= 0) { S.pl[i] = null; ev(S, 'pdie', { i: i, p: p.k }); } }
  // 頭目專屬技能：fz 定住、sw 攻擊變慢、po 中毒（都記到哪個時間為止）
  PW.bossHit = function (S, e) { var u = S.t + e.d; e.L.forEach(function (i) { var p = S.pl[i]; if (p) { if (e.n === 2 || e.n === 10) { p.fz = u; p.fk = e.n === 10 ? 1 : 0; } else if (e.n === 4) p.sw = u; else if (e.n === 5 || e.n === 9) { p.po = u; p.br = e.n === 9; } } }); };
  function bossSkill(S, m) { var n = m.B, A = [], i, L, d = 0; for (i = 0; i < PW.NS * 2; i++) if (S.pl[i] && !PW.PL[S.pl[i].k].use) A.push(i); L = A.filter(function (i) { return PW.SL(i) === m.ln; }); function pick(k) { var o = A.slice(), z = []; while (o.length && z.length < k) z.push(o.splice(Math.floor(Math.random() * o.length), 1)[0]); return z; }
    if (n === 1) { m.ru = 1.3; L = []; } else if (n === 2) { L = pick(4); d = 5; } else if (n === 3) { m.ln = 1 - m.ln; L = A.filter(function (i) { return PW.SL(i) === m.ln && Math.abs(PW.SX(i) - m.x) < 260; }); L.forEach(function (i) { bitten(S, i, m.at * 0.9, null); }); } else if (n === 4) d = 8; else if (n === 5) d = 7; else if (n === 6) { m.sh = 5; L = []; }
    else if (n === 7) { L = A.sort(function (a, b) { return a % PW.NS - b % PW.NS; }).slice(0, 4); L.forEach(function (i) { bitten(S, i, m.at * 1.1, null); }); } else if (n === 8) { m.x = Math.max(PW.LEAK + 260, m.x - 280); L = []; } else if (n === 9) { d = 3; L.forEach(function (i) { bitten(S, i, m.at * 0.45, null); }); } else if (n === 10) { L = A; d = 3.5; }
    var e = { n: n, L: L, d: d, m: m.i, x: Math.round(m.x), ln: m.ln }; PW.bossHit(S, e); ev(S, 'bossk', e); }
  function mobs(S, dt) { S.m.forEach(function (m) { if (m.hp <= 0) return; if (m.fz > 0) { m.fz -= dt; m.st = 'f'; return; } if (m.sl > 0) m.sl -= dt; var v = m.sp * (m.sl > 0 ? 0.5 : 1); m.cd -= dt; if (m.cf > 0) { m.cf -= dt; m.x = Math.min(1990, m.x + v * dt); m.st = 'c'; return; }
      if (m.cs > 0) { m.cs -= dt; m.st = 'e'; if (m.cs <= 0) bossSkill(S, m); return; } if (m.ru > 0) v *= 7;
      var rng = m.B ? 80 : m.k === 'z_pea' ? 260 : 46, b = m.fl ? -1 : block(S, m, rng);
      if (b >= 0 && m.jp) { m.jp = 0; m.x = PW.SX(b) - 48; m.sp *= 0.55; ev(S, 'jump', { m: m.i }); return; }
      if (b >= 0 && m.ru > 0) { m.ru = 0; bitten(S, b, m.at * 2.2, m); ev(S, 'bite', { m: m.i, i: b, b: m.B }); }
      if (b >= 0) { m.st = 'e'; if (m.cd <= 0) { m.cd = m.B ? 1.6 : m.k === 'z_foot' ? 0.6 : 1; bitten(S, b, m.at * (m.sl > 0 ? 0.7 : 1), m); ev(S, 'bite', { m: m.i, i: b, b: m.B || 0 }); if (m.B) for (var j = 1; j < 3; j++) if (S.pl[b - j] && PW.SL(b - j) === m.ln) bitten(S, b - j, m.at * 0.4, null); } if (m.k === 'z_pea' && m.x - PW.SX(b) > 60) m.x -= v * 0.5 * dt; }
      else { m.st = 'w'; m.x -= v * dt; }
      if (m.B) { if (m.sh > 0) m.sh -= dt; if (m.ru > 0) m.ru -= dt; m.ab -= dt; if (m.ab <= 0) { m.ab = Math.max(7, 11.5 - m.B * 0.4); m.tg = m.tg ? 0 : 1; if (m.tg) { m.cs = 1.4; ev(S, 'bossw', { m: m.i, n: m.B, x: Math.round(m.x), ln: m.ln }); } else { for (j = 0; j < Math.round(1.4 * (2 + Math.floor(m.B / 3))); j++) spawn(S, PW.TIER[PW.tier(S.w)][j % 2], j % 2 ? 1 - m.ln : m.ln, m.x + 30 + j * 24, S.w, 0.6); ev(S, 'bossa', { m: m.i, a: 'call' }); } } }
      if (m.k === 'z_jack') { m.ab = (m.ab == null ? 4 : m.ab) - dt; if (m.ab <= 0 && m.x < 1900) { m.ab = 12; [0, 1, 2, 3].forEach(function (j) { spawn(S, 'z_norm', j % 2 ? 1 - m.ln : m.ln, m.x + (j % 2 ? 0 : -40) + (j > 1 ? 36 : 0), S.w, 0.5); }); ev(S, 'dance', { m: m.i }); } }
      if (m.x < PW.LEAK) { m.hp = 0; m.st = 'x'; var d = m.B ? 6 : 1; S.hp = Math.max(0, S.hp - d); ev(S, 'leak', { ln: m.ln, d: d }); } });
    S.m = S.m.filter(function (m) { return m.hp > 0; }); }
  // ---------- 玩家吃料理：sk＝[{ d 料理, L [每次的星數] }…] 最多兩種；ax＝{ 屬性: { d, L } }；同一種最多 5 次 ----------
  PW.skOf = function (k) { var E = k ? PW.ME[PW.RE[k.d].p] : PW.ME.base, n = k ? k.L.length : 1, m = 1; if (k) { k.L.forEach(function (s) { m += PW.MP[s]; }); m *= 1 + 0.03 * (PW.RE[k.d].tr - 1); } return { E: E, n: n, m: m, r: Math.round(E.r * (1 + PW.MR * (n - 1))), pc: E.a ? 0 : (E.pc || 0) + n - 1, a: E.a ? Math.round(E.a * (1 + PW.MB * (n - 1))) : 0 }; };
  PW.axOf = function (ax, ty) { var v = 0; if (ax[ty]) ax[ty].L.forEach(function (s) { v += ty === 'skl' ? s : PW.MA[s]; }); return ty === 'skl' ? Math.floor(v / PW.MZ) : ty === 'crit' ? v * 0.8 : ty === 'hp' ? v * 2 : v; };
  // 能不能吃：0 可以、1 已經有兩種技能、2 這種吃滿 5 次
  PW.mayEat = function (c, d) { var R = PW.RE[d], k = R.p ? c.sk.filter(function (z) { return z.d === d; })[0] : c.ax[R.ty]; return k ? k.L.length >= PW.EMAX ? 2 : 0 : R.p && c.sk.length >= PW.KMAX ? 1 : 0; };
  PW.addEat = function (c, d, st) { var R = PW.RE[d], k = R.p ? c.sk.filter(function (z) { return z.d === d; })[0] : c.ax[R.ty]; if (PW.mayEat(c, d)) return; if (k) k.L.push(st); else if (R.p) c.sk.push({ d: d, L: [st] }); else c.ax[R.ty] = { d: d, L: [st] }; };
  // 這一下攻擊的內容：a＝[層, x, 面向, 料理（-1 沒有）, 吃幾次, 傷害倍率, 爆擊加成, 多丟幾發, 星數]
  PW.atkOf = function (c, w, ln) { var k = c.sk[w], Q = PW.skOf(k); return [ln, Math.round(c.x), c.f, k ? k.d : -1, Q.n, +(Q.m * (1 + PW.axOf(c.ax, 'atk'))).toFixed(3), +PW.axOf(c.ax, 'crit').toFixed(3), PW.axOf(c.ax, 'skl'), k ? Math.max.apply(null, k.L) : 0]; };
  // 吃越多次：傷害、射程越高；單體技能多貫穿一隻，爆炸技能範圍變大
  PW.pdmg = function (w) { return 1.2 * (4 + 0.15 * PW.mhp(w)); };
  PW.hitMob = function (S, c, a) { var x = a[1], dir = a[2] < 0 ? -1 : 1, R = a[3] >= 0 && PW.RE[a[3]].p ? PW.RE[a[3]] : null, E = R ? PW.ME[R.p] : PW.ME.base, war = c.cl === 'war', nx = Math.max(0, Math.min(PW.EMAX, a[4] | 0) - 1), z = Math.min(5, Math.max(0, a[7] | 0)), i, rg = E.r * (1 + PW.MR * nx);
    var d = PW.pdmg(S.w) * PW.npK(S.w, S.np) * E.m * (war ? 1.5 : 1) * Math.max(0.5, Math.min(6, +a[5] || 1)), T = { cr: Math.min(0.8, 0.1 + (+a[6] || 0)) };
    function sh(ln, j, t) { S.b.push({ x: x + dir * (14 - j * 24), ln: ln, d: j < (E.n || 1) ? d : d * PW.ME2 * (E.n || 1), T: T, pc: E.a ? 0 : (E.pc || 0) + nx, fo: nx, a: E.a ? E.a * (1 + PW.MB * nx) : 0, sl: E.sl || 0, ch: E.ch || 0, kb: E.kb || 0, gd: E.gold ? a[8] || 1 : 0, h: t || 0, mx: t ? 2050 : dir > 0 ? Math.min(1990, x + rg) : Math.max(600, x - rg), hs: [], k: E.k, hk: E.h, v: 760 * (t ? 1 : dir), me: 1 }); }
    var n = (E.n || 1) + z; if (E.home) { var L = S.m.filter(function (m) { return m.hp > 0 && Math.abs(m.x - x) < rg; }).sort(function (p, q) { return p.x - q.x; }); for (i = 0; i < n; i++) if (L.length) sh(a[0], i, L[i % L.length].i); else if (i < 2) sh(a[0], i); } else for (i = 0; i < n; i++) { if (E.both) { sh(0, i); sh(1, i); } else sh(a[0], i); }
    if (!S.cli) ev(S, 'pa', { c: c.id, a: a, cl: c.cl }); return 1; };
  // 玩家吃掉手上的料理
  PW.eat = function (S, c) { var h = c.hold; if (!h || h.d == null) return false; c.hold = null; ev(S, 'eat', { c: c.id, d: h.d, st: h.st }); return true; };
  // ---------- 主迴圈 ----------
  PW.tick = function (S, dt, cli) {
    if (S.ph === 'over' || S.ph === 'win') return; S.t += dt; S.dm = S.dm || []; S.st.forEach(function (s, i) { var t = STs[i].t; if (s.c && s.c.length && t !== 'blend') { var a = PW.devState(t, s); if (a >= 2 && a < 6) { s.p += dt; if (!cli) { var b = PW.devState(t, s); if (b !== a && (b === 4 || b === 6)) ev(S, b === 4 ? 'ready' : 'burn', { s: i }); } } } });
    if (cli) { S.pt += S.ph === 'wave' ? dt : -dt; S.m.forEach(function (m) { if (m.st === 'w') m.x -= m.sp * (m.sl ? 0.5 : 1) * dt; else if (m.st === 'c') m.x += m.sp * dt; }); plants(S, dt); bullets(S, dt); return; }
    if (S.ph === 'prep' || S.ph === 'rest') { S.pt -= dt; if (S.pt <= 0) startWave(S); }
    else { S.pt += dt; while (S.sq.length && S.sq[0][0] <= S.pt) { var q = S.sq.shift(); spawn(S, q[1], q[2], null, S.w); }
      if (!S.sq.length) { var bo = S.m.some(function (m) { return m.B; }), lim = S.w % 10 === 0 ? 1e9 : Math.max(27, 33 - PW.tier(S.w) * 0.3); if ((!S.m.length || (S.pt > lim && !bo)) && !(S.w === 100 && S.m.length)) { ev(S, 'clear', { w: S.w }); if (S.w >= 100) { S.ph = 'win'; ev(S, 'win'); return; } var w = S.w++; S.ph = 'rest'; S.pt = w % 10 === 0 ? 25 : w % 5 === 0 ? 15 : 12; S.gold += Math.round(20 + 2 * PW.tier(w)); } } }
    plants(S, dt); bullets(S, dt); mobs(S, dt); if (S.hp <= 0) { S.ph = 'over'; ev(S, 'over', { w: S.w }); } };
  // ---------- 連線打包／存檔 ----------
  PW.packFast = function (S) { return { t: R2(S.t), w: S.w, h: S.ph, p: R2(S.pt), g: Math.round(S.gold), l: S.hp, m: S.m.map(function (m) { return [m.i, m.k, m.ln, Math.round(m.x), Math.round(m.hp), Math.round(m.mh), Math.round(m.sp), m.st, (m.sl > 0 ? 1 : 0) + (m.fl ? 2 : 0) + (m.sh > 0 ? 4 : 0) + (m.cs > 0 ? 8 : 0), m.B || 0]; }) }; };
  PW.packSlow = function (S) { return { pl: S.pl.map(function (p) { return p ? [p.k, p.n, p.bz, Math.round(p.hp), p.ate, p.iv, p.f, p.arm || 0] : 0; }), st: S.st.map(function (s) { return s.c ? (s.c.length ? [s.c, R2(s.p), s.a, s.q == null ? null : s.q] : 0) : s.it || 0; }), ul: S.ul, bl: S.bl, sc: S.sc, np: S.np, id: S.id, sq: S.sq, rid: S.rid }; };
  PW.unFast = function (S, d) { S.t = d.t; S.w = d.w; S.ph = d.h; S.pt = d.p; S.gold = d.g; S.hp = d.l; var o = {}; S.m.forEach(function (m) { o[m.i] = m; }); S.m = d.m.map(function (a) { var m = o[a[0]] || { i: a[0], x: a[3], cd: 0, ab: 6 }; m.k = a[1]; m.ln = a[2]; m.x = Math.abs(m.x - a[3]) > 60 ? a[3] : m.x + (a[3] - m.x) * 0.5; m.hp = a[4]; m.mh = a[5]; m.sp = a[6]; m.st = a[7]; m.sl = a[8] & 1; m.fl = a[8] & 2 ? 1 : 0; m.B = a[9]; m.sh = a[8] & 4 ? 0.5 : 0; m.cs = a[8] & 8 ? 0.5 : 0; m.w = S.w; m.at = PW.matk(S.w) * (m.B ? 5 : (PW.MOB[m.k] || { a: 1 }).a); m.g = PW.mgold(S.w) * (m.B ? 14 : 1); return m; }); };
  PW.unSlow = function (S, d) { S.pl = d.pl.map(function (a, i) { if (!a) return null; var o = S.pl[i], p = { k: a[0], n: a[1], bz: a[2], bf: PW.bfOf(a[2]), hp: a[3], ate: a[4], iv: a[5], f: a[6], arm: a[7], sa: o && o.sa, hu: o && a[3] < o.hp ? S.t : o && o.hu, cd: o && o.k === a[0] ? o.cd : 1, fz: o && o.fz, fk: o && o.fk, sw: o && o.sw, po: o && o.po, br: o && o.br }; p.lv = PW.lvOf(p.n); return p; }); d.st.forEach(function (a, i) { var s = S.st[i]; if (s.c) { if (!a) clr(s); else { s.c = a[0]; s.p = a[1]; s.a = a[2].map(function (x) { return x; }); s.q = a[3]; } } else s.it = a || null; }); S.ul = d.ul; S.bl = d.bl; S.sc = d.sc; S.np = d.np; S.id = d.id; S.sq = d.sq; S.rid = d.rid; };
  PW.save = function (S) { return { v: 2, f: PW.packFast(S), s: PW.packSlow(S) }; };
  // 讀檔：從那一波的開頭重新來（場上怪物清掉，多給 20 秒準備）
  PW.load = function (d) { var S = PW.create(); PW.unFast(S, d.f); PW.unSlow(S, d.s); S.m = []; S.sq = []; S.b = []; S.ph = 'rest'; S.pt = 20; return S; };
})(typeof window !== 'undefined' ? window : globalThis);
