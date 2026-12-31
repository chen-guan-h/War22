// ==========================================================================
// 植物戰爭：地底左邊的兩隻棕白兔（圖：玩家提供的動作圖）
//   照真的兔子過日子：大半時間在窩裡睡、醒來先伸懶腰再洗臉、餓了去廚房一樓找菜葉和水果吃、
//   吃飽亂跑亂跳、聽到腳步聲先站起來看、有人衝過來就逃回洞裡、有人安靜站在旁邊會過去聞
//   房主計算，其他人照著畫
// ==========================================================================
(function (G) {
  var PW = G.PW, F = PW.FL, HX = 184, AX = 14, W0 = 88, W1 = 152;   // HX＝廚房的洞；AX＝窩裡的洞；窩的座標：0–60 是通道，60–176 是房間
  // 每個動作平常做多久（秒）。不照分解圖上寫的秒數，照真兔子（有實測的用實測，沒有的由體型相近的動物推算）。速度照真的兔子：慢跳時後腳著地約 0.4 秒、整步 0.6 秒；奔跑每秒 3.6～3.8 步；嚼東西每秒 2 下；睡著時每分鐘呼吸 36 下
  var M = PW.WBM = { idle: 2.5, beg: 1.8, doze: 4.6, stand: 3, paws: 2.6, ear: 2.4, wash: 4.6, str: 4, look: 2.6, sleep: 20, eat: 3, turn: 1, pet: 3, wake: 2.2, dn: 0.45, sn: 1.2, up: 0.42, cr: 0.4, lop: 0.6, hop: 0.7, sA: 0.4, sG: 0.4, gS: 0.6, gB: 0.3, e4: 0.17, shf: 0.5, lick: 5, scr: 1.9, dig: 1.9, flop: 1.25, side: 24, wakeY: 2.3 };
  var MIN = { eat: 1.65, stand: 1.4, paws: 1.3, wash: 1.6, ear: 1.4, pet: 1.5, look: 1, beg: 1 };   // 再趕也不能比這個快
  var VEG = { cab: 1, cabC: 1, tom: 1, tomC: 1, ban: 1, str: 1, pap: 1, papC: 1 };   // 兔子吃的：菜葉和水果（洋蔥、肉、麵包不吃）
  function rnd(a, b) { return a + Math.random() * (b - a); } function pick(L) { return L[Math.floor(Math.random() * L.length)]; } function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // bo＝膽子：一隻大膽、一隻膽小
  function make(i) { return { z: 0, x: i ? 138 : 104, f: i ? -1 : 1, an: i ? 'sleep' : 'idle', po: i ? 'z' : 'I', t: 0, l: i ? 14 : 3, n: 0, p: 0, L: [], en: i ? 0.3 : 0.75, hg: i ? 0.2 : 0.45, sc: 0, s: i ? 0.9 : 1, q: i ? 2 : 10, qo: 16, bo: i ? 0.3 : 0.8, no: {}, wa: {}, li: i ? ['cab', 'tom'] : ['str', 'ban'], di: i ? 'ban' : 'cab' }; }   // li＝愛吃的、di＝不愛吃的
  // ---------- 腳帶動身體 ----------
  // 兔子不會走，移動都是用跳的，全部用正側面。後腳一起蹬、騰空、前腳先落地、後腳再往前收到前腳旁邊：
  //   慢跳 gS：前腳撐著、後腳收上來 → 後腳蹬 → 騰空（離地 3～7、約 0.2 秒，照重力算） → 前腳落地。每一跳的遠近高低都不一樣，連著跳時不坐下來、不停頓
  //   奔跑 gB：一樣的順序，騰空時整個拉長，跳得更遠更快
  //   小跳 shf：只移動一點點時，前腳先離地、輕輕蹬一下，四隻腳一起落地
  // 每段：[姿勢甲, 姿勢乙, 種類, 身體前進多少, 頭前進多少, 快慢, 緩動]。前進多少＝踩著地的那隻腳在圖上往後移多少（逐張量的），所以腳釘在地上，剩下的距離都在空中完成
  var STOP = [['r4', 'r0', 'w', 7, 4.8, 0.8], ['r0', 'I', 'w', 4, 2, 0.3, 'o']], UP = [['I', 't1', 'y', 0.6], ['t1', 'P', 'q', 8.4]], JUMP = [['P', 'L', 'j', 0], ['L', 'r4', 'f', 11.6]],
    AIR = [['P', 'X', 'u', 0], ['X', 'L', 'n', 0], ['L', 'r4', 'l', 11.6]], GT = { sA: UP.concat(JUMP), gS: [['r4', 'r0', 'h', 7], ['r0', 'P', 'z', 12.7]].concat(JUMP), e4: STOP,
      sG: [['I', 'P', 'p', 9]].concat(AIR), gB: [['r4', 'r0', 'g', 5], ['r0', 'P', 'k', 12.7]].concat(AIR), hop: [['I', 'P', 'p', 9]].concat(AIR, STOP), shf: [] }; GT.lop = GT.sA.concat(STOP);
  var SUM = {}; Object.keys(GT).forEach(function (k) { SUM[k] = GT[k].reduce(function (a, g) { return a + g[3]; }, 0); }); SUM.shf = 26;
  var GC = {}, GN = 0;
  // 算出這一步每一段的時間、前進多少、離地多高。d＝這一步的距離，v＝速度，lw＝在通道裡，跳低一點
  function gait(an, d, v, sz, lw) { var k = an + d + '|' + v + '|' + sz + (lw || ''), R = GC[k]; if (R) return R; if (++GN > 300) { GC = {}; GN = 1; } R = { L: [] }; var t = 0, x = 0;
    if (an === 'cr') { var T = v, u = clamp(0.6 + 0.04 * (d / sz - 8), 0.5, 0.86), m = d * 0.6; R.L = [{ a: 'f2', b: 'f4', u0: 0, u1: u, t0: 0, d: T * 0.5, x0: 0, dx: m, h: 0, e: 's' }, { a: 'f2', b: 'f4', u0: u, u1: 0, t0: T * 0.5, d: T * 0.5, x0: m, dx: d - m, h: 0, e: 's' }]; R.T = T; return GC[k] = R; }   // 低著頭往前挪一點點
    if (an === 'shf') { var u1 = clamp(0.2 + 0.02 * d / sz, 0.25, 0.7), p1 = Math.min(d * 0.55, (0.6 + 8.4 * u1) * sz), hs = lw ? 1.3 : clamp(1.6 + 0.14 * d, 2, 7), qs = Math.max(Math.sqrt(8 * hs / 981), (d - p1) / 145), kv = clamp(70 / v, 0.55, 1.4), o = [['I', 't1', 0, 1, 0.09 * kv, 0.6 / (0.6 + 8.4 * u1) * p1, 'a'], ['t1', 'P', 0, u1, clamp(p1 / (v * 0.8), 0.05, 0.16), 8.4 * u1 / (0.6 + 8.4 * u1) * p1, 'a'], ['t1', 'P', u1, 0, qs * 0.45, (d - p1) * 0.45, '', 0, 0.45], ['I', 't1', 1, 0, qs * 0.55, (d - p1) * 0.55, '', 0.45, 1], ['I', 'f1', 0, 0.16, 0.05, 0, ''], ['I', 'f1', 0.16, 0, 0.07 * kv, 0, 'o']];
      o.forEach(function (g) { R.L.push({ a: g[0], b: g[1], u0: g[2], u1: g[3], t0: t, d: g[4], x0: x, dx: g[5], h: g[8] ? hs : 0, a0: g[7] || 0, a1: g[8] || 0, e: g[6], air: g[8] ? 1 : 0 }); t += g[4]; x += g[5]; }); R.T = t; R.X = d; return GC[k] = R; }
    var gr = SUM[an] * sz, slw = an === 'gS' || an === 'sA' || an === 'lop', ks = an === 'e4' ? d / gr : Math.min(1, d / gr), air = Math.max(0, d - gr), big = an === 'hop', slow = big || an === 'sG', qa = big ? 0.27 : clamp(air / (v * (slow ? 1.12 : 1)), 0.07, 0.34), h = slw ? lw ? 1.8 : clamp(2.4 + 0.21 * air, 2.8, 7.2) : lw ? 1.8 : big ? 11 : clamp(130 * qa * qa * (slow ? 1.6 : 1), 1.2, 9);
    if (slw) qa = Math.max(Math.sqrt(8 * h / 981), air / (v * 1.35));   // 離地多高就飛多久，跟真的掉下來一樣
    GT[an].forEach(function (g) { var c = g[2], dx = g[3] * sz * ks, q = dx / v, e = '', a0 = 0, a1 = 0;
      if (c === 'w') { q = clamp(Math.max(0.5, ks) * g[4] * sz / ((big ? 70 : Math.min(v, 95)) * g[5]), g[1] === 'I' ? 0.1 : 0.045, 0.4); e = g[6] || ''; }
      else if (c === 'j') { dx = air; q = qa; a1 = 1; } else if (c === 'y') q = clamp(6 / v, 0.05, 0.12); else if (c === 'q') { q = dx / (v * 0.72); e = 'a'; } else if (c === 'z') { q = dx / (v * 0.8); e = 'b'; } else if (c === 'h') q = dx / (v * 0.95); else if (c === 'f') { q = dx / (v * 1.1); e = 'c'; }
      else if (c === 'u') { dx = air * 0.42; q = qa * 0.42; a1 = 0.42; } else if (c === 'n') { dx = air * 0.58; q = qa * 0.58; a0 = 0.42; a1 = 1; }
      else if (c === 'p') { q = clamp(dx / (v * 0.62), 0.075, 0.3); e = 'a'; } else if (c === 'l' && big) { q = clamp(dx / (v * 0.86), 0.05, 0.26); e = 'd'; }
      q = Math.max(0.026, q); R.L.push({ a: g[0], b: g[1], u0: 0, u1: 1, t0: t, d: q, x0: x, dx: dx, h: a1 ? h : 0, a0: a0, a1: a1, e: e, air: a1 ? 1 : 0 }); t += q; x += dx; }); R.T = t; R.X = x; return GC[k] = R; }
  function gAt(R, t) { t = clamp(t, 0, R.T - 1e-5); var i = 0, L = R.L; while (i < L.length - 1 && t >= L[i].t0 + L[i].d) i++; var g = L[i], u = (t - g.t0) / g.d, w = u; if (g.e === 's') u = u * u * (3 - 2 * u); else if (g.e === 'a') u = u * (0.35 + 0.65 * u); else if (g.e === 'd') u = u * (1.4 - 0.4 * u); else if (g.e === 'b') u = u * (0.62 + 0.38 * u); else if (g.e === 'c') u = u * (1.12 - 0.12 * u); else if (g.e === 'o') u = 1 - (1 - u) * (1 - u); if (g.air) w = g.a0 + (g.a1 - g.a0) * w; return { p: [g.a, g.b, g.u0 + (g.u1 - g.u0) * u], x: g.x0 + g.dx * u, y: g.air ? -4 * g.h * w * (1 - w) : 0, air: g.air }; }
  function gOf(b) { return gait(b.an, b.d, b.v, b.s, b.z === 0 && b.a < 96 ? 1 : 0); }   // 通道裡用一樣的跳法，只是跳得低
  function isG(an) { return an === 'cr' || !!GT[an]; }
  // ---------- 換動作 ----------
  var END = { sA: 'r4', sG: 'r4', gS: 'r4', gB: 'r4', cr: 'f2', dn: 'f2', sn: 'f2', sleep: 'z', doze: 'z', flop: 'y', side: 'y' };   // 做完停在什麼姿勢（沒列的都是坐著）；y＝側躺
  function dn(b) { return b.po === 'z' || b.po === 'y'; } function wk(b) { return b.po === 'y' ? 'wakeY' : 'wake'; }   // 躺著、怎麼起來
  // 動作快慢（1＝平常，越大越慢）：膽大的從容、膽小的俐落；累了變慢、有精神變快；受驚後一陣子都急促；體型小的動作快；每次再差一點點
  function tempo(b) { var k = (0.86 + 0.3 * b.bo) * Math.sqrt(b.s) * (1.16 - 0.32 * clamp(b.en, 0, 1)); if (b.fl) k *= 0.74; else if (b.sf > 0) k *= 0.84; return Math.round(clamp(k, 0.68, 1.35) * rnd(0.93, 1.07) * 100) / 100; }
  // 會重複的動作（抓、舔、嚼）每一下的速度固定，做久一點就多做幾下；不是把同樣幾下拉長
  function fit(an, l, k) { var T = TL[an]; if (!T || /^(idle|sleep|side)$/.test(an)) return l; var a = su(T.i) + su(T.o), c = su(T.c); return c ? (a + c * Math.max(HOLD.test(an) ? 0 : 1, Math.round((l - a * k) / (c * k)))) * k : l; }
  function act(b, an, l) { b.x += b.f * ofs(b); if (an === 'wake' || an === 'wakeY') b.cz = 0; var o = b.t - b.l, q = l; b.an = an; b.t = o > 0 && o < 0.06 ? o : 0; b.n = (b.n + 1) % 100; b.k = isG(an) || an === 'idle' || an === 'sleep' ? 1 : tempo(b); if (l == null) q = M[an] * b.k; else if (l <= 0.5) b.k = 1; else if (/^(turn|dn|up|wake|wakeY|flop|str)$/.test(an)) q = l * b.k; b.l = Math.max(MIN[an] || 0, q); b.a = b.x; b.d = 0; b.v = 0; b.l = fit(vary(b, an), b.l, b.k); b.po = END[an] || 'I'; }   // n 每換一次加 1，隊友那邊才知道換了
  function go(b, an, d, v) { act(b, an, 1); b.d = Math.round(d * 10) / 10; b.v = Math.round(v * 100) / 100; b.l = gOf(b).T; }
  // 排一串要做的事：['go', x, 走法]、['a', 動作, 秒]、['face', x]、['in']、['out']。qk＝嚇到，馬上收
  function plan(b, L, qk) { b.L = L; b.cur = null; if (isG(b.an) || b.t >= b.l) return; if (dn(b)) { act(b, wk(b), qk ? rnd(0.24, 0.36) : null); return; } if (b.an === 'turn') return; if (b.po === 'f2') { act(b, 'up', qk ? 0.2 : 0.4); return; } if (b.an !== 'idle' && b.an !== 'wake' && b.an !== 'wakeY') act(b, 'idle', qk ? 0.2 : 0.36); else if (b.an === 'idle') b.l = b.t; }   // 做到一半被打斷：先收回坐姿；腳在空中就等落地
  // 走法：[速度, 一步多長]。身體 38 單位≈真兔子 38 公分：慢跳每秒約 1.6 跳、小跑 2.6、奔跑 3.4、逃命 3.9（靠步伐拉長變快，不是腳踩得更快）
  var WK = { walk: [72, 44], trot: [116, 44], dash: [178, 58], run: [250, 74], flee: [390, 100] };
  // 每隻的速度也看個性和狀態：膽大的步伐大、膽小的步伐小但逃得快；累了走慢
  function pace(b, st) { var w = WK[st] || WK.walk, fast = st === 'flee' || st === 'run', e = clamp(b.en, 0, 1); return [w[0] * (fast ? 1.08 - 0.12 * b.bo : 0.8 + 0.2 * b.bo + 0.18 * e), w[1] * (fast ? 1 : 0.88 + 0.2 * b.bo)]; }
  // ---------- 實體 ----------
  // 兩隻兔子中心至少隔 CB（身體剛好貼著），兔子和玩家至少隔 CP；R0–R1＝房間裡能待的範圍；側躺時比較長
  var R0 = 82, R1 = 156; function hw(b) { return (b.po === 'y' ? 25 : 19) * b.s; } function CB(b, o) { return hw(b) + hw(o); } function CP(b, p) { return hw(b) + (p && (b.x - p.x) * p.f > 0 ? 32 : 15); }   /* 玩家面向的那邊手上有東西，多留一點 */
  function here() { return crew().filter(function (p) { return Math.abs(p.y - F[1]) <= 6 && !p.rope; }); }
  function endX(o) { return isG(o.an) && o.v && o.t < o.l ? o.a + o.f * (gOf(o).X || o.d) : o.x; }
  // 前面最近的東西：g＝還能走多遠才碰到
  function front(S, b, o, dir) { var B = null; function see(x, ct, k, w) { var q = (x - b.x) * dir; if (q <= 2) return; if (!B || q - ct < B.g) B = { g: q - ct, ct: ct, k: k, w: w }; }
    if (b.z === 2 && !(b.sq > S.t)) here().forEach(function (p) { see(p.x, CP(b, p), 'p', p); });
    if (o && o.z === b.z && !(b.pr > S.t)) { var e = endX(o); see((e - o.x) * dir < 0 ? e : o.x, CB(b, o), 'r', o); } return B; }
  // 兩隻碰到時怎麼反應：看膽子、睡著沒、趕不趕時間、累不累，每次都不一樣
  // y 對方讓一下　w 停一下再擠過去　s 先聞聞對方　a 對方往前挪開　b 不過去了、改做別的　c 靠在一起
  function meet(b, o, must, st, dir) { var D = b.bo - o.bo, zz = dn(o), q = Math.random, hurry = st === 'trot' || st === 'run', nx = o.x + dir * 60, free = !zz && !o.v && !o.eat && !o.on && !o.fl && (b.z ? nx > 30 && nx < 566 : nx > R0 && nx < R1), W = { y: zz ? 0 : 0.26 + 0.3 * D, w: hurry ? 0.5 : 0.25, s: hurry ? 0 : 0.22, a: free ? 0.2 + 0.2 * D : 0, b: must ? 0 : 0.2 - 0.25 * D, c: must || hurry || o.v || zz ? 0 : 0.12 + (b.en < 0.5 ? 0.12 : 0) }, t = 0, k; for (k in W) t += W[k] = Math.max(0, W[k]); t *= q(); for (k in W) if ((t -= W[k]) <= 0) return k; return 'w'; }
  // 靠多近：照圖上鼻子、額頭、身體的位置算。LK＝舔的時候嘴巴碰到對方額頭；SL＝靠著睡，毛貼毛、中間沒有空隙
  // 這些是「剛好碰到」的基準；實際每次都不一樣：舔額頭、耳根或臉頰，睡覺有時擠很緊、有時只輕輕靠著、有時隔一小段
  function lkO() { return Math.random() < 0.55 ? rnd(-3.5, -0.5) : rnd(-0.8, 1.2); } function slO(b, o) { var u = Math.random(), t = b.en < 0.2 ? 0.15 : 0; return u < 0.45 + t ? rnd(-3, -0.5) : u < 0.8 + t ? rnd(-0.5, 1.8) : rnd(3, 11); }
  // 停在玩家旁邊多近：越熟越近，很熟的會貼到腳邊，不熟的隔一段距離伸長脖子聞；每次都不同
  function PD(b, p, k) { return CP(b, p) + (k > 0.8 ? rnd(-6, 4) : k > 0.45 ? rnd(-3, 13) : rnd(8, 36)); }
  // 今天有多敏感：每十幾秒變一次，影響多遠就注意到、多近就跑開
  function rd(S, b) { if (S.t > (b.rt || 0)) { b.rt = S.t + rnd(8, 20); b.rk = rnd(0.75, 1.3) * (1.12 - 0.2 * b.bo) * (1 + 0.25 * (S.rt.hb || 0)); } return b.rk; }
  // 圖上量的：舔的時候嘴巴伸到 12.3；對方縮著時頭頂在 12.5、背在 9。縮成一團時前面 13.8、後面 15.4；坐著時前面 17.4、後面 19
  function LK(b, o) { return 12.3 * b.s + (o.po === 'z' && (b.x - o.x) * o.f < 0 ? 9 : 12.5) * o.s; } function SL(b, o) { var d = o.x > b.x ? 1 : -1; return (b.f === d ? 13.8 : 15.4) * b.s + (o.po === 'y' ? 24 : o.po === 'z' || o.an === 'pet' || o.an === 'doze' ? (o.f === -d ? 13.8 : 15.4) : o.f === -d ? 17.4 : 19) * o.s; }
  function busy(o) { return o.z === 1 || o.z === 0 && o.x < 80; }
  function pass(S, b, o) { b.pr = o.pr = Math.max(b.pr || 0, S.t + 2); }   // 兩隻互相可穿過，直到完全分開
  // 停下來：後腳往前收、坐好；身體會再往前帶一點（前面沒位置就少帶）
  function halt(S, b, o, v, ar) { go(b, 'e4', clamp(Math.min(ar == null ? 99 : ar, gapF(S, b, o, b.f)), 2, 11 * b.s), v); return 0; }
  // 走下一步。回傳 1＝到了
  function move(b, c, S, o) { var x = c[1], st = c[2], r = x - b.x, ar = Math.abs(r), dir = r > 0 ? 1 : -1, w = pace(b, st), up = b.po === 'r4', fast = st === 'run' || st === 'flee', tun = b.z === 0 && (b.x < 76 || x < 76);
    if (ar < (tun ? 4 : 6) || c[3] && ar < c[3]) { if (up) { halt(S, b, o, w[0], ar); return 0; } return 1; }
    if (dn(b)) { act(b, wk(b), fast ? rnd(0.24, 0.36) : null); return 0; }
    if (dir !== b.f) { if (up) halt(S, b, o, w[0], ar); else if (b.po === 'f2') act(b, 'up', fast ? 0.22 : 0.4); else act(b, 'turn', fast ? rnd(0.26, 0.38) : st === 'trot' || st === 'dash' ? rnd(0.42, 0.6) : rnd(0.62, 1.4)); return 0; }
    var ob = front(S, b, o, dir), tg = ar, must = c.m || x === HX || x === AX;
    if (ob && ob.k === 'r' && tg > ob.g) { if (tg < ob.g + ob.ct * 2 && !must) { if (ob.g < 7) { if (up) { halt(S, b, o, w[0], ar); return 0; } return 1; } ar = ob.g; }   // 要去的地方有另一隻：停在牠旁邊，身體貼著
      else if (st === 'flee') { pass(S, b, o); ob = null; }   // 逃命時不等
      else { var mm = b.mm; if (!mm || S.t - mm.t > 7) mm = b.mm = { m: meet(b, o, must, st, dir), t: S.t, k: 0 };
        if (mm.m === 'y' && ob.g < 26) { o.hold = S.t + rnd(0.5, 1.5); b.mm = null; pass(S, b, o); ob = null; }
        else if (ob.g >= 7) ar = ob.g;
        else { if (up) { halt(S, b, o, w[0], ar); return 0; } if (mm.m !== 's' && b.po === 'f2') { act(b, 'up'); return 0; } var k0 = mm.k++;
          if (mm.m === 's') { if (b.po !== 'f2') { act(b, 'dn'); return 0; } if (!mm.c) { mm.c = 1; var w8 = ob.g - (Math.random() < 0.5 ? rnd(-1.5, 1) : rnd(1, 7)); if (w8 > 1.5) { go(b, 'cr', w8, rnd(0.4, 0.6)); return 0; } } if (!mm.s) { mm.s = 1; act(b, 'sn', rnd(0.5, 1.8)); return 0; } b.mm = null; if (!must && Math.random() < 0.45) return 1; pass(S, b, o); ob = null; }   // 有時鼻子碰鼻子，有時隔一點點聞
          else if (mm.m === 'b') { if (!k0) { act(b, 'idle', rnd(0.3, 1.1)); return 0; } b.mm = null; return 1; }
          else if (mm.m === 'c') { b.mm = null; b.L.unshift(['lick', rnd(2.5, 5), Math.random() < 0.5 ? 1 : 0]); return 1; }
          else if (mm.m === 'a' && !k0) { plan(o, [['go', o.x + dir * rnd(45, 90), 'walk'], ['a', 'idle', rnd(0.6, 2.5)]]); act(b, 'idle', rnd(0.4, 1)); return 0; }
          else if (!k0) { act(b, 'idle', st === 'trot' || st === 'run' ? rnd(0.15, 0.5) : rnd(0.4, 1.1)); return 0; } else { b.mm = null; pass(S, b, o); ob = null; } } } }
    if (ob && ob.k === 'p' && tg > ob.g) { if (ob.g < 7) { if (up) { halt(S, b, o, w[0], ar); return 0; }   // 碰到玩家：停住，不穿過去
        if (tg <= ob.g + ob.ct + 8 && !must) { b.wt = 0; return 1; }
        if (!must) { if (b.wt) { b.wt = 0; return 1; } b.wt = 1; if (b.po === 'f2') act(b, 'up'); else act(b, 'idle', rnd(0.4, 1)); return 0; }   // 等一下，還是不通就改做別的
        b.wt = (b.wt || 0) + 0.5; if (b.wt > 3 || tg < 34 && fast) { b.wt = 0; b.sq = S.t + 2.5; } else { act(b, 'idle', 0.5); return 0; } }   // 一定要過去（回窩、吃東西）又一直被擋著：等 3 秒後從後面鑽過
      else ar = ob.g; } else b.wt = 0;
    if (b.po === 'f2') { act(b, 'up', fast ? 0.22 : 0.4); return 0; }
    var sz = b.s, V = (b.z ? w[0] : Math.min(w[0], fast ? 150 : 66)) * (fast ? rnd(0.94, 1.06) : rnd(0.88, 1.12)), L = b.z ? w[1] : fast ? 40 : 28, gal = fast || b.z && (WK[st] || WK.walk)[0] > 100, k, d;
    if (!gal) { var A0 = clamp(w[1] / 44, 0.8, 1.15) * (b.z ? 14.5 : 11), G = SUM.gS * sz, lo = SUM.lop * sz;   // A0＝一跳在空中飛多遠；G＝一跳裡腳踩著地時前進的；整段路分成幾跳，剛剛好到
      if (!up) { if (ar < 27 * sz || st === 'cr') { var m = Math.max(1, Math.ceil(ar / (27 * sz) - 0.05)); go(b, 'shf', ar / m, V); return 0; }   // 只移動一點點：小跳一下
        if (ar < 38 * sz) { go(b, 'shf', ar * rnd(0.42, 0.58), V); return 0; }   // 兩個小跳，一大一小不固定
        if (ar < 55 * sz) { go(b, 'lop', ar, V); return 0; } if (ar < lo + G + 13) { go(b, 'shf', clamp(ar - rnd(42, 50) * sz, 12 * sz, 27 * sz), V); return 0; }   // 一跳不夠、兩跳太多：先小跳再跳
        k = Math.max(1, Math.round((ar - lo - A0) / (G + A0))); d = (ar - lo - G * k) / (k + 1); go(b, 'sA', SUM.sA * sz + clamp(d * rnd(0.85, 1.12), 5, 23), V); return 0; }
      k = Math.round((ar - SUM.e4 * sz) / (G + A0)); if (k < 1 || ar - SUM.e4 * sz < G + 4) return halt(S, b, o, V, ar); d = (ar - SUM.e4 * sz - G * k) / k; go(b, 'gS', G + clamp(d * (k > 1 ? rnd(0.75, 1.25) : 1), 4, 24), V); return 0; }
    var min = SUM.gB * sz + 1.5, E5 = 11 * sz; k = Math.max(1, Math.round((ar - E5) / L)); d = Math.max(min, (ar - E5) / k * (k > 1 ? rnd(0.92, 1.08) : 1)); V *= clamp(d / L, 0.62, 1.1);   // 步伐小的時候速度跟著慢，不會變成腳亂踩
    if (!up) { if (ar < (fast ? 38 : 30) * sz) { go(b, 'shf', ar, fast ? 115 : 90); return 0; }
      if (ar < 38 * sz) { go(b, 'lop', ar, fast ? 105 : 80); return 0; }
      var d0 = ar - E5; if (ar > 72 * sz && d0 > 0.95 * L) { k = Math.max(1, Math.round((d0 - 0.68 * L) / L)); d0 = Math.max(27 * sz, 0.68 * L * d0 / (0.68 * L + k * L)); } go(b, 'sG', Math.max(26 * sz, d0), V * clamp(0.5 + 0.35 * d0 / L, 0.68, 0.9)); return 0; }   // 第一步小、還在加速；只要一步就到的話，一次跳過去
    if (ar - E5 < min * 0.92) return halt(S, b, o, w[0], ar);
    go(b, 'gB', Math.min(d, ar), V); return 0; }
  // 理毛有固定順序：先舔前掌，再抹臉，最後理耳朵
  // 癢了就用後腳抓一下：多半夾在理毛前後，有時單獨抓
  function groom(k) { var L = [['a', 'paws', rnd(1.8, 3)], ['a', 'wash', rnd(2.4, 5)]]; if (!k) L.push(['a', 'ear', rnd(1.8, 3.4)]); if (Math.random() < 0.38) L.splice(Math.random() < 0.5 ? 0 : L.length, 0, ['a', 'scr', rnd(1.2, 3)], ['a', 'idle', rnd(0.3, 1)]); return L; }
  // 側躺要有地方：前後都不能碰到另一隻、牆或玩家
  function roomY(S, b, o, x) { return (b.z === 0 ? x >= R0 + 5 && x <= R1 - 6 : x > 52 && x < 548) && !(o.z === b.z && Math.abs(x - o.x) < 25 * b.s + hw(o) - 1) && !(b.z === 2 && here().some(function (p) { return Math.abs(p.x - x) < 46; })); }
  function flopP(b) { return 0.26 + 0.4 * b.bo; }   // 側躺＝很放心：膽大的常側躺，膽小的多半縮著睡（真兔子躺著的時間約三分之一是側躺）
  // 挖土：一陣一陣，挖幾下停下來聞一聞、抖抖前掌，再挖
  function digs() { var L = [], n = 1 + Math.floor(Math.random() * 2.6); for (var i = 0; i < n; i++) { L.push(['a', 'dig', rnd(2.1, 3.8)]); if (i < n - 1) L.push(['a', 'idle', rnd(0.3, 1.6)]); } return L; }
  // 前面（後面）還有多少空位
  function gapF(S, b, o, dir) { var w = b.z ? dir > 0 ? 572 - b.x : b.x - 24 : dir > 0 ? R1 + 4 - b.x : b.x - (b.x < R0 + 4 ? AX - 2 : R0 - 4), B = front(S, b, o, dir); return Math.min(w, B ? B.g : 999); }
  function boss(S) { return S.w % PW.RD === 0 && S.ph === 'wave'; }
  function wait(a, m) { return a + (m - a) * Math.pow(Math.random(), 2.6); }   // 停頓：大多很短，偶爾很久
  // 找東西聞：小跳過去（遠近不一，遠的就連著跳），低頭聞一陣子；每輪最多三處，不會一直「跳一下停一下」
  function browse(b, n) { var L = [], x = b.x, d = Math.random() < 0.75 ? b.f : -b.f; for (var i = 0; i < n; i++) { var q = i && Math.random() < 0.3 ? rnd(14, 30) : rnd(45, 120); if (x + d * q < 34 || x + d * q > 562) d = -d; x = clamp(x + d * q, 30, 566); L.push(['go', x, q < 32 ? 'cr' : 'walk'], ['a', 'sn', wait(0.8, 5)]); if (Math.random() < 0.35) L.push(['a', 'idle', wait(0.4, 3)]); } return L; }
  // ---------- 受驚、互相影響、記性、口味 ----------
  function rest(S) { return S.ph === 'rest' || S.ph === 'prep'; }   // 備餐時較活躍，打怪時多休息
  function bolt(S, b, o) { b.fl = 1; b.sf = rnd(6, 14); b.eat = 0; b.sc = S.t + rnd(8, 15); plan(b, [['a', 'idle', rnd(0.12, 0.35)], ['go', HX, 'flee'], ['in'], ['go', rnd(120, W1), 'flee'], ['a', 'look'], ['a', 'idle', rnd(2, 4)]], 1); warn(S, b, o); }
  // 一隻逃，另一隻也會警覺：晚一點點才反應，膽小的多半跟著逃
  function warn(S, b, o) { if (!o || o.fl || o.on || o.al || S.t < (o.ac || 0)) return; if (o.z === 2 && Math.abs(o.x - b.x) < 260 * rd(S, o) || o.z === 0) o.al = { t: S.t + rnd(0.15, 0.7), x: b.x, r: o.z === 2 && Math.random() < (o.bo > 0.5 ? 0.3 : 0.7) }; }
  // 大聲響：爆炸、頭目出場、老鼠衝出去。聽久了會習慣，越遠越小聲
  var LOUD = { bossin: 1, boom: 0.75, bossk: 0.6, ratgo: 0.6, ratbom: 0.5 }; PW.wbHear = function (S, k, e) { var v = LOUD[k], rt = S.rt; if (!v || !rt || !rt.H || S.cli) return; var x = k === 'bossin' ? 700 : e && e.x != null ? e.x : e && e.i != null ? PW.SX(e.i) : 900; v *= clamp(1.15 - Math.max(0, x - 600) / 900, 0.25, 1) * (1 - 0.8 * (rt.hb || 0)); rt.hb = Math.min(1, (rt.hb || 0) + 0.12); rt.H.forEach(function (b) { if (v > 0.18 + 0.3 * b.bo && !(b.al && b.al.v > v)) b.al = { t: S.t + rnd(0.05, 0.25), x: x, v: v, r: v > 0.4 + 0.45 * b.bo && Math.random() < 1 - b.bo }; }); };
  function alarm(S, b, o) { var a = b.al; if (!a || S.t < a.t || b.z === 1) return; b.al = null; if (b.fl || b.on || S.t < (b.ac || 0)) return; b.ac = S.t + rnd(5, 9); b.sf = Math.max(b.sf || 0, rnd(3, 7)); var bed = b.an === 'sleep' || b.an === 'doze' || b.po === 'y';
    if (b.z === 0) { if (bed && !(a.v > 0.5)) return; var bk = bed ? [['a', 'doze', rnd(4, 7)], ['a', 'sleep', rnd(8, 18)], ['a', 'wake']] : []; if (b.L.some(function (q) { return q[0] === 'out' || q[0] === 'go'; })) return; plan(b, [['a', 'idle', rnd(0.3, 0.9)], ['a', 'look', rnd(1.2, 2.2)], ['a', 'idle', rnd(0.6, 2)]].concat(bk), 1); return; }   // 在窩裡：停下來抬頭聽
    if (a.r) { bolt(S, b, o); return; }   // 膽小的：僵住一下就回窩
    var up = S.t > (b.sa || 0); if (up) b.sa = S.t + 18; b.eat = 0; plan(b, [['a', 'idle', rnd(0.35, 1.1)], ['face', a.x], ['a', up && b.bo < 0.9 ? 'stand' : 'look', rnd(1.2, 2.6)], ['a', 'idle', rnd(0.5, 2)]], 1); }   // 膽大的：僵住、抬頭看清楚就繼續
  // 記得哪裡常被餵、哪裡被追過（60 一格；備餐和打怪分開記），會慢慢忘掉
  function mem(S) { var m = S.rt.bm; if (!m || !m.r) m = S.rt.bm = { r: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], w: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], s: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }; return m; } function cell(x) { return clamp(Math.floor(x / 60), 0, 9); }
  function note(S, k, x, v) { var m = mem(S)[k], i = cell(x); m[i] = Math.min(6, m[i] + v); } function like(S, x) { var m = mem(S), i = cell(x); return m[rest(S) ? 'r' : 'w'][i] * 0.45 - m.s[i] * 0.8; }
  function spotK(S, b, f) { var B = null, bv = -1e9; for (var i = 0; i < 6; i++) { var x = f(), v = like(S, x) + 1.6 * Math.random(); if (v > bv) { bv = v; B = x; } } return B; }
  function haunt(S) { var m = mem(S)[rest(S) ? 'r' : 'w'], i = m.reduce(function (a, v, j) { return v > m[a] ? j : a; }, 0); return m[i] > 1.4 && mem(S).s[i] < 1.5 ? i * 60 + rnd(12, 48) : 0; }
  // 口味：愛吃的跑得快、吃完會跳一下；不愛的聞一聞就走，真的餓了才吃
  function base(g) { return g.h.k.replace('C', ''); } function fav(b, g) { var k = base(g); return b.li.indexOf(k) >= 0 ? 1 : b.di === k ? -1 : 0; } function want(b, g) { return b.hg + 0.3 * fav(b, g); }
  function watch(b, g) { var sd = b.x < g.x ? -1 : 1; return [['go', clamp(g.x + sd * rnd(52, 72), 30, 566), 'trot'], ['face', g.x], ['a', 'idle', rnd(2.5, 4.5)], ['go', clamp(g.x + sd * rnd(13, 24), 30, 566), 'walk', 8], ['a', 'sn', rnd(0.8, 1.6)], ['nib']]; }   // 在旁邊等，等對方吃完再去聞聞剩下的
  function dine(b, g) { var v = fav(b, g); return [['go', g.x + (b.x < g.x ? -1 : 1) * rnd(12, v < 0 ? 24 : 17), v > 0 ? 'dash' : v < 0 ? 'walk' : 'trot', 6], ['face', g.x], ['a', 'dn'], ['a', 'sn', v > 0 ? 0.35 : v < 0 ? 1.5 : 0.7], ['bite', g.i]]; }
  // 互相理毛：靠過去輕輕舔對方，對方趴低享受；常常會換過來
  function pals(b, o) { return [['go', o.x + (b.x > o.x ? 1 : -1) * CB(b, o), 'walk'], ['lick', rnd(2, 5), 0]].concat(Math.random() < 0.6 ? [['a', 'idle', rnd(0.2, 0.7)], ['lick', rnd(2, 4.5), Math.random() < 0.65 ? 1 : 0]] : []); }
  // ---------- 決定接下來做什麼 ----------
  function home(b) { plan(b, [['go', HX, 'walk'], ['in'], ['go', rnd(R0, R1), 'walk']]); }   // 回窩：一路直接回去
  function burrow(S, b, o) { if (b.x < R0 - 8) { plan(b, [['go', rnd(R0, R1), 'walk']]); return; } var r = Math.random(), mx = o.z === 0 ? o.x + (b.x > o.x ? 1 : -1) * CB(b, o) : b.x; mx = clamp(mx, R0, R1);
    if (b.en < (rest(S) ? 0.16 : 0.36)) { var bx = o.z === 0 && o.x > 80 ? o.x + (b.x > o.x ? 1 : -1) * CB(b, o) : pick([rnd(88, 100), rnd(138, 150)]); if (Math.random() < flopP(b)) { var ys = [rnd(R0 + 6, 97), rnd(140, R1 - 7)].filter(function (x) { return roomY(S, b, o, x); }).sort(function (p, q) { return Math.abs(p - b.x) - Math.abs(q - b.x); }); if (ys.length) { plan(b, [['go', ys[0], 'walk'], ['a', 'idle', rnd(0.6, 2)]].concat(groom(1), [['lie', rnd(18, 34)], ['a', 'str'], ['a', 'idle', rnd(0.6, 1.8)]], groom())); return; } }   // 很放鬆：直接側翻躺平睡
      plan(b, [['go', bx, 'walk'], ['a', 'idle', 1.5]].concat(groom(1), [['close'], ['a', 'idle', 1.5], ['a', 'doze', rnd(4, 8)], ['a', 'sleep', rnd(18, 34)], ['a', 'wake'], ['a', 'str'], ['a', 'idle', 1.2]], groom())); return; }   // 累了：靠著另一隻，理一下毛，打瞌睡才慢慢睡著；醒來先抬頭、伸懶腰，再理毛
    if (b.q > b.qo * (rest(S) ? 0.45 : 1.25) && !boss(S) && S.t > b.sc && (b.hg > 0.35 || b.en > 0.5)) { plan(b, [['a', 'idle', rnd(0.5, 1.2)], ['go', AX, 'walk'], ['out'], ['a', b.bo < 0.5 || Math.random() < 0.6 ? 'stand' : 'look', rnd(1.6, 3)]]); b.sa = S.t + 20; if (o.z === 0 && o.po !== 'z' && !o.fl && S.t > o.sc && o.q > 0 && Math.random() < 0.3) o.fo = S.t + rnd(1.5, 6); return; }   // 餓了或精神好：出去；剛出洞先看一看
    if (b.fo && S.t > b.fo) { var fo = S.t - b.fo < 8 && o.z && !boss(S); b.fo = 0; if (fo && (!b.fu || Math.random() < 0.5)) { plan(b, [['go', AX, 'walk'], ['out'], ['a', 'look', rnd(1, 2)]]); return; } }   // 看到另一隻出去，有時也跟著去
    if (Math.random() < 0.1 + 0.08 * b.bo && S.t > (b.dg || 0)) { b.dg = S.t + rnd(25, 60); var dx = o.z === 0 && o.x > 128 ? b.x : rnd(145, R1 - 1); plan(b, [['go', dx, 'walk']].concat(dx === b.x ? [] : [['face', 400]], digs(), [['a', Math.random() < 0.5 ? 'paws' : 'idle', rnd(1.4, 2.6)], ['a', 'idle', rnd(0.5, 2)]])); return; }   // 整理窩：多半挖最裡面那面牆
    if (o.z === 0 && o.x > 78 && o.po !== 'y' && S.t > (b.lt || 0) && Math.random() < (rest(S) ? 0.12 : 0.2)) { b.lt = o.lt = S.t + rnd(15, 40); plan(b, pals(b, o).concat([['a', 'idle', rnd(1, 3)]])); return; }
    if (r < 0.3) plan(b, [['go', rnd(R0, R1), 'walk'], ['a', 'idle', rnd(1, 4)]]); else if (r < 0.35) plan(b, [['a', 'scr', rnd(1.2, 3.2)], ['a', 'idle', rnd(0.8, 3)]]); else if (r < 0.44) plan(b, groom()); else if (r < 0.54 && !b.fu) { b.hg = Math.max(0, b.hg - 0.05); plan(b, [['a', 'eat', rnd(1.8, 4)], ['a', 'idle', 1.5]]); } else if (r < 0.62 && b.en > 0.55) plan(b, [['a', 'look'], ['a', 'turn'], ['a', 'idle', rnd(1.5, 3)]]); else if (r < 0.7) plan(b, [['go', mx, 'walk'], ['close'], ['a', 'pet', rnd(3, 7)]]);   // 互相靠著
    else plan(b, [['a', 'idle', rnd(3, 8)]]); }
  function kitchen(S, b) { var r = Math.random(), g = food(S, b);
    if (g) { var w = shy(S, b, g); if (w) { b.eat = g.i; plan(b, [['face', w.x], ['a', 'idle', rnd(1, 2)]]); return; } b.eat = g.i; plan(b, dine(b, g)); return; }   // 地上有菜葉水果：過去吃掉；跟旁邊的人不熟就等他走開
    var o = S.rt.H[0] === b ? S.rt.H[1] : S.rt.H[0], g2 = o.eat && o.z === 2 && !b.wa[o.eat] && (S.gr || []).filter(function (z) { return z.i === o.eat && Math.abs(z.x - b.x) < 320 && !b.no[z.i]; })[0];
    if (g2 && !b.fu) { b.wa[g2.i] = 1; var nr = Math.abs(b.x - g2.x) + 35 < Math.abs(o.x - g2.x); if (Math.random() < (b.bo > o.bo ? 0.65 : nr ? 0.5 : 0.08) && o.L.some(function (q) { return q[0] === 'bite'; }) && Math.abs(o.x - g2.x) > 8) { b.eat = g2.i; o.eat = 0; o.wa[g2.i] = 1; plan(b, dine(b, g2)); plan(o, watch(o, g2)); } else plan(b, watch(b, g2)); return; }   // 搶食：膽大的多半先吃，膽小的離得近才搶得到，不然在旁邊等
    if (boss(S) || b.q <= (rest(S) ? -9 : 3) || b.en < (rest(S) ? 0.12 : 0.22)) { b.qo = rnd(12, 26); home(b); return; }
    if (S.t > (b.hw || 0) && b.lk !== 'h') { var hx = haunt(S); b.hw = S.t + rnd(25, 60); if (hx && b.hg > 0.35 && Math.random() < 0.75) { b.lk = 'h'; plan(b, [['go', hx, 'walk'], ['a', 'look', rnd(1.2, 2.4)], ['a', 'idle', rnd(2.5, 7)]].concat(Math.random() < 0.4 ? [['a', 'sn', rnd(0.8, 2)]] : [])); return; } }   // 去常被餵的地方等
    var last = b.lk; if (r < 0.36 || last === 'g' && r < 0.55) { b.lk = 'n'; plan(b, browse(b, 1 + Math.floor(Math.random() * 3)).concat(b.fu ? [] : [['nib']], !b.fu && Math.random() < 0.35 ? [['a', 'eat', rnd(1.7, 3)]] : [])); return; }   // 邊走邊聞
    if (r < 0.74) { b.lk = 'g'; var d = rnd(110, 340) * (b.bo > 0.5 ? 1.15 : 0.8), x = b.x + (b.x < 300 ? 1 : -1) * d * (Math.random() < 0.8 ? 1 : -1); if (x < 40 || x > 560) x = rnd(60, 540); if (like(S, x) < 0.3) x = spotK(S, b, function () { return rnd(50, 550); }); var L = [['go', x, 'walk'], ['a', 'idle', wait(0.3, 3.5)]]; if (d > 210 && Math.random() < 0.35) L.unshift(['go', b.x + (x - b.x) * rnd(0.35, 0.65), 'walk'], ['a', 'idle', wait(0.25, 1.6)]); plan(b, L); return; }   // 有目的地：連著跳過去，中間多半不停
    if (r < (rest(S) ? 0.88 : 0.79) && b.en > 0.45 && last !== 'p') { b.lk = 'p'; var e = b.x < 300 ? 1 : -1, y = b.x + e * rnd(110, 210); plan(b, [['go', y, 'run'], ['a', 'hop'], ['go', y - e * rnd(60, 150), 'run']].concat(Math.random() < 0.6 ? [['a', 'hop']] : [], [['a', 'idle', rnd(3, 7)]])); return; }   // 玩：短衝、急轉、跳起，玩完休息
    b.lk = 'r'; if (rest(S) && r > 0.88 && r < 0.88 + 0.07 * b.bo && !crew(200).some(function (p) { return tr(S, p) < 0.45; }) && roomY(S, b, o, b.x)) { plan(b, [['lie', rnd(6, 14)], ['a', 'str'], ['a', 'idle', rnd(1, 3)]]); return; }   // 備餐時沒有陌生人在：在廚房地上側翻躺一下
    plan(b, r < 0.92 ? [['a', 'idle', wait(1.5, 9)]] : r < 0.95 ? [['a', 'scr', rnd(1.2, 3)], ['a', 'idle', wait(0.6, 4)]] : groom()); }
  function food(S, b) { return b.fu ? undefined : (S.gr || []).filter(function (g) { return g.f === 1 && g.x < PW.KX && g.h && VEG[g.h.k] && !b.no[g.i] && !(S.rt.H || []).some(function (o) { return o !== b && o.eat === g.i; }); }).sort(function (p, q) { return Math.abs(p.x - b.x) * (1 - 0.5 * fav(b, p)) - Math.abs(q.x - b.x) * (1 - 0.5 * fav(b, q)); })[0]; }
  // 在窩裡聞到廚房一樓地上有菜葉、水果：醒來出去吃（一份只派一隻）
  function smell(S, b) { if (b.z !== 0 || b.eat || b.fl || boss(S) || S.t < b.sc) return; var g = food(S, b), o = S.rt.H[0] === b ? S.rt.H[1] : S.rt.H[0]; if (!g || !o.no[g.i] && (o.z === 2 && !o.eat || o.z === 0 && !o.eat && !o.fu && !(S.t < o.sc) && want(o, g) > want(b, g))) return; b.eat = g.i; plan(b, [['go', AX, 'walk'], ['out'], ['a', 'look', 1]]); }
  // ---------- 和玩家相處 ----------
  // 熟悉度 0～1，每位玩家分開記，跟紀錄一起存。餵食、安靜陪著會增加，追趕會減少
  function crew(far) { return (PW.ratCrew ? PW.ratCrew() : []).filter(function (q) { return q && !(q.dead > 0) && Math.abs(q.y - F[1]) <= 40 && q.x <= PW.KX + (far || 40); }); }
  function tr(S, p) { return p.uid && S.rt.bt && S.rt.bt[p.uid] || 0; } function add(S, p, v) { if (!p || !p.uid) return; var T = S.rt.bt = S.rt.bt || {}; T[p.uid] = clamp((T[p.uid] || 0) + v, 0, 1); }
  function kn(S, b, p) { return tr(S, p) + (b.bo - 0.5) * 0.3; }   // 大膽的那隻比較快熟
  function shy(S, b, g) { if (S.t - (b.w0 || -99) > 24) b.w0 = S.t; if (S.t - b.w0 > 12) return null; return crew().filter(function (p) { return Math.abs(p.x - g.x) < 95 * rd(S, b) && kn(S, b, p) < 0.4; })[0]; }
  // 每位玩家最近的動向：ap＝正朝兔子靠近多快，st＝站著不動多久
  function track(S, dt) { var W = S.rt.pw = S.rt.pw || {}; crew(400).forEach(function (p, i) { var k = p.id || 'me' + i, w = W[k] = W[k] || { x: p.x, v: 0, st: 0 }; w.v += ((p.x - w.x) / Math.max(dt, 0.001) - w.v) * Math.min(1, dt * 5); w.x = p.x; w.st = p.mv ? 0 : w.st + dt; p.bw = w; });
    var G = S.rt.gw = S.rt.gw || {}; (S.gr || []).forEach(function (g) { if (G[g.i] || g.f !== 1 || !g.h || !VEG[g.h.k]) return; var n = crew().sort(function (a, c) { return Math.abs(a.x - g.x) - Math.abs(c.x - g.x); })[0]; G[g.i] = n && Math.abs(n.x - g.x) < 260 && n.uid || '-'; }); }
  function nudge(x) { var L = [], n = Math.floor(Math.random() * 3.4), i; for (i = 0; i < n; i++) L.push(['push', x, rnd(2, 5)], ['a', 'sn', rnd(0.4, 1.4)]); return L.length ? L : [['a', 'sn', rnd(0.6, 1.6)]]; }   // 用鼻子頂 0～3 下，輕重不一
  function people(S, b, dt, o) { if (b.z !== 2) return; var p = null, d = 1e9; crew().forEach(function (q) { var e = Math.abs(q.x - b.x); if (e < d) { d = e; p = q; } }); if (!p || !p.bw) return;
    var w = p.bw, k = kn(S, b, p), ap = w.v * (b.x > p.x ? 1 : -1), away = b.x > p.x ? 1 : -1, fam = k >= 0.45, R = rd(S, b), veg = !b.fu && p.hold && VEG[p.hold.k]; if (w.st > 1 && d < 120) add(S, p, 0.004 * dt);
    var pu = d < CP(b, p) + 4 && (b.x - p.x) * p.f > 0; b.pw = pu && p.mv ? (b.pw || 0) + dt : 0;   // 被玩家頂著走多久了：熟的會多忍一下
    if (b.fl) return;
    if (p.mv && (ap > 70 && d < (fam ? 57 - 14 * k : 86) * R || pu && b.pw > (b.pq == null ? 0.3 : b.pq))) { b.pq = fam ? rnd(0.05, 0.85) : rnd(0, 0.2); b.pw = 0; if (S.t < (b.br || 0)) return; b.br = S.t + (fam ? 5 : 2.5); add(S, p, fam ? -0.01 : -0.03); if (!fam) note(S, 's', b.x, 0.7);
      if (!fam && (p.x - b.x) * (HX - b.x) > 0) { b.eat = 0; b.sc = S.t + rnd(8, 15); warn(S, b, o); plan(b, [['a', 'idle', rnd(0.12, 0.35)], ['go', clamp(b.x + away * rnd(110, 200), 30, 566), 'flee'], ['face', p.x], ['a', 'idle', rnd(1, 2)], ['go', HX, 'trot'], ['in'], ['go', rnd(120, W1), 'walk'], ['a', 'idle', rnd(2, 4)]], 1); return; }   // 洞口在玩家那一邊：先往反方向逃，等一下再回窩
      if (!fam) { bolt(S, b, o); return; }   // 不熟：僵住一瞬，逃回洞，躲一下才敢再出來
      var x = b.x + away * rnd(55, 110); x = clamp(x, 30, 566); plan(b, [['go', x, 'run'], ['face', p.x], ['a', 'idle', rnd(0.8, 2)]], 1); return; }   // 熟了：跳開幾步，回頭看
    if (b.on || b.eat && !fam && d > 60 || S.t < (b.ig || 0) || b.po === 'y') return;
    if (!fam) {
      if (d < 52 * R && b.lk !== 'c') { b.ig = S.t + 3; b.lk = 'a'; plan(b, [['go', clamp(b.x + away * rnd(45, 85), 30, 566), 'walk'], ['face', p.x], ['a', 'idle', rnd(1, 3)]]); return; }   // 太近就退開
      if (p.mv && ap > 25 && d < 145 * R) { b.ig = S.t + rnd(5, 9); var up = S.t > (b.sa || 0); if (up) b.sa = S.t + 25; plan(b, [['face', p.x], ['a', up ? 'stand' : 'idle', rnd(1.2, 2.4)]]); return; }   // 聽到腳步聲：停下來盯著看
      if (veg && d < 220 * R) { b.ig = S.t + rnd(6, 11); plan(b, [['face', p.x], ['a', 'idle', rnd(2, 5)]]); return; }   // 遠遠看著你手上的菜
      if (w.st > 2 && d < 175 * R && d > 50 && S.t > (b.pt || 0)) { b.pt = S.t + rnd(18, 32); b.ig = S.t + 9; b.lk = 'c'; var q = p.x + away * PD(b, p, k), m = b.x + (q - b.x) * rnd(0.4, 0.6); plan(b, [['go', m, d > 110 ? 'walk' : 'cr'], ['a', 'idle', rnd(0.6, 1.8)], ['go', q, 'cr'], ['a', 'sn', rnd(1, 2)], ['trust', 0.02], ['go', clamp(q + away * rnd(40, 70), 30, 566), 'walk'], ['face', p.x], ['a', 'idle', rnd(1, 2)]]); }   // 走幾步停一下，聞一聞就退
      return; }
    if (veg) { if (d > 66 && d < 330) { b.ig = S.t + 0.25; if (!b.L.length || b.lk !== 'f' || Math.abs((b.fx || 0) - p.x) > 30) { b.lk = 'f'; b.fx = p.x; plan(b, [['go', clamp(p.x + away * PD(b, p, k), 30, 566), 'trot', 8], ['face', p.x], ['a', 'idle', 0.5]]); } return; }   // 拿著菜：跟在腳邊
      if (d <= 66 && b.t >= b.l - 0.1) { b.ig = S.t + rnd(1.5, 3); if (k > 0.8 && S.t > (b.ci || 0)) { b.ci = S.t + 45; b.ig = S.t + 6; plan(b, [['go', clamp(p.x + away * rnd(75, 105), 30, 566), 'trot'], ['a', 'hop'], ['go', clamp(p.x + away * PD(b, p, k), 30, 566), 'trot', 8], ['face', p.x], ['a', 'beg', 1.8]]); } else plan(b, [['face', p.x], ['a', Math.random() < 0.5 ? 'beg' : 'idle', rnd(1.2, 2.4)]]); } return; }   // 討食；很熟才會興奮地跑開又跑回來
    if (p.mv && ap > 25 && d < 110 * R && S.t > (b.gl || 0)) { b.gl = S.t + rnd(12, 22); if (Math.random() < 0.5 && b.t < b.l && b.an === 'idle') plan(b, [['face', p.x], ['a', 'look', 1.3]]); return; }   // 看一眼，繼續做自己的事
    if (w.st > 1.6 && d < 190 * R && !b.eat && S.t > (b.pt || 0)) { b.pt = S.t + rnd(22, 40); b.ig = S.t + 8; b.lk = 'c'; var c = [['go', p.x + away * PD(b, p, k), 'walk', 6], ['face', p.x]];
      if (k > 0.75 && w.st > 4 && rest(S) && Math.random() < 0.18 + 0.2 * b.bo) { plan(b, [['go', p.x + away * rnd(50, 64), 'walk', 4], ['a', 'idle', rnd(0.6, 1.6)], ['lie', rnd(6, 13)], ['trust', 0.03], ['a', 'str']]); return; }   // 很熟：在你旁邊翻倒躺平
      plan(b, c.concat(w.st > 5 && Math.random() < 0.5 ? [['a', 'idle', rnd(1, 2)]].concat(groom(1), [['a', 'pet', rnd(4, 8)], ['trust', 0.02]]) : [['a', 'dn']].concat(nudge(p.x), [['a', 'pet', rnd(3, 6)], ['trust', 0.03], ['a', 'idle', 1]]))); } }   // 過來用鼻子頂你、低頭討摸；你在忙就在旁邊理毛休息
  // 看到老鼠就追（在前面看得到、或從背後靠近到 80 以內；牆上的不追）
  function chase(S, b) { if (b.z !== 2 || b.fl) return; var m = null, md = 260; S.rt.R.forEach(function (r) { if (r.dead || r.z !== 2 || r.wl || r.sc > S.t || Math.abs(r.y - F[1]) > 6) return; var d = Math.abs(r.x - b.x); if (b.on !== r.i && (r.x - b.x) * b.f < -8 && d > 80) return; if (d < md) { md = d; m = r; } }); if (!m) { if (b.on) { b.on = 0; b.sa = S.t + 25; plan(b, [['a', 'stand', 2], ['a', 'idle', rnd(1, 3)]]); } return; }
    if (b.on !== m.i) { b.on = m.i; plan(b, [], 1); } b.L = []; b.cur = ['go', clamp(m.x + (b.x < m.x ? -13 : 13), 24, 572), 'run', 5]; if (md < 34) PW.ratScare(S, m); }
  // ---------- 一格 ----------
  function next(S, b, o) { var dx = b.x - o.x, same = b.z === o.z; if (b.hold > S.t && b.po === 'I' && !b.fl) { act(b, 'idle', 0.3); return; }
    if (!b.cur && (!b.L.length || b.L[0][0] === 'a') && !dn(b) && !b.fl) { if (same && b.z !== 1 && Math.abs(dx) < (b.cz > S.t ? 19 : CB(b, o) - 9) && (dn(o) || !o.v)) { var A0 = b.z ? 26 : R0, A1 = b.z ? 570 : R1, sd = dx || b.s - o.s < 0 ? (dx < 0 ? -1 : 1) : -1, tx = o.x + sd * CB(b, o); if (tx < A0 - 2 || tx > A1 + 2) tx = o.x - sd * CB(b, o); var g0 = ['go', clamp(tx, A0, A1), 'cr']; g0.m = 1; if (Math.abs(g0[1] - b.x) > 6) { b.L.unshift(g0); } }
      else if (b.z === 2) { var pp = here().filter(function (p) { return Math.abs(p.x - b.x) < CP(b) - 13; })[0]; if (pp) { var s2 = b.x >= pp.x ? 1 : -1, t2 = pp.x + s2 * (CP(b) + 3); if (t2 < 26 || t2 > 570) t2 = pp.x - s2 * (CP(b) + 3); b.L.unshift(['go', t2, 'cr']); b.L[0].m = 1; } } }   // 不小心疊到了：挪開
    for (var i = 0; i < 12; i++) { var c = b.cur; if (!c) { c = b.cur = b.L.shift(); if (!c) { if (b.z === 2) kitchen(S, b); else burrow(S, b, o); if (b.t < b.l) return; c = b.cur = b.L.shift(); if (!c) return; } }
      if (c[0] === 'go') { var lo = b.z ? 24 : c[1] < 76 ? AX : R0, hi = b.z ? 572 : R1; c[1] = clamp(c[1], lo, hi);
        if (!b.fl && busy(o) && (b.z === 0 ? c[1] < 76 && b.x >= R0 - 4 : c[1] === HX && Math.abs(b.x - HX) < 80 && Math.abs(b.x - HX) > 20)) { if (c.w == null) c.w = Math.random() < (b.bo > 0.5 ? 0.3 : 0.65) ? S.t + rnd(1.5, 5) : 0; if (S.t < c.w) { if (b.po === 'r4') halt(S, b, o, 60); else act(b, 'idle', 0.5); return; } }   // 通道有另一隻：膽小的多半等一下，膽大的多半直接鑽
        if (b.z === 0 && c[1] >= R0 && o.z === 0 && o.x > 76) { var ct = CB(b, o); if (Math.abs(c[1] - o.x) < ct) { var q1 = o.x - ct >= R0 - 1, q2 = o.x + ct <= R1 + 1, lf = q1 && q2 ? b.x < o.x : q1 || !q2 && o.x > 119; c[1] = clamp(lf ? o.x - ct : o.x + ct, R0, R1); if ((c[1] - o.x) * (b.x - o.x) < 0) c.m = 1; } else if ((c[1] - o.x) * (b.x - o.x) < 0 && b.x > 78 && !c.m) { b.cur = null; continue; } }   // 窩裡：待在自己那一側，貼著不疊住
        if (!move(b, c, S, o)) return; if (b.on) { act(b, 'idle', 0.12); return; } b.cur = null; continue; }
      if (c[0] === 'nib') { b.hg = Math.max(0, b.hg - 0.06); b.cur = null; continue; }
      if (c[0] === 'bite') { var g = (S.gr || []).filter(function (z) { return z.i === c[1]; })[0]; b.cur = null; if (g && Math.abs(g.x - b.x) < 40) { var fv = fav(b, g); if (fv < 0 && b.hg < 0.6) { b.no[g.i] = 1; b.eat = 0; b.L = [['go', clamp(b.x + (b.x < g.x ? -1 : 1) * rnd(40, 90), 30, 566), 'walk'], ['a', 'idle', rnd(0.8, 2)]]; continue; }   // 不愛吃：聞聞就走，留給另一隻
          S.gr.splice(S.gr.indexOf(g), 1); b.hg = Math.max(0, b.hg - 0.45); S.ev.push({ k: 'wbeat', g: g.h.k }); var u = S.rt.gw && S.rt.gw[g.i]; if (u && u !== '-') { add(S, { uid: u }, 0.12); note(S, rest(S) ? 'r' : 'w', g.x, 1); } b.L = [['a', 'eat', 3.4]].concat(fv > 0 && Math.random() < 0.6 ? [['a', 'hop']] : [], [['a', 'idle', 0.8]], Math.random() < 0.4 ? groom(1) : []); } b.eat = 0; continue; }
      if (c[0] === 'lick' || c[0] === 'close') { var lk = c[0] === 'lick', gp; if (b.po === 'r4') { halt(S, b, o, 60); return; } if (c.o == null) c.o = lk ? lkO() : slO(b, o); gp = Math.abs(b.x - o.x) - (lk ? LK(b, o) : SL(b, o)) - c.o; if (b.z !== o.z || gp > 18 || lk && gp < -5 || o.v || o.fl || lk && (o.eat || o.po === 'y')) { b.cur = null; continue; }
        if (!lk && gp < -2) { if ((o.x - b.x) * b.f > 0) { act(b, b.po === 'f2' ? 'up' : 'turn', b.po === 'f2' ? 0.4 : rnd(0.7, 1.4)); return; } if (b.f < 0 ? b.x + gp > R0 - 6 : b.x - gp < R1 + 6) { if (b.po !== 'f2') act(b, 'dn'); else go(b, 'cr', -gp, 0.5); return; } }   // 剛舔完靠太近：轉過身挪一點，背靠背睡
        if ((o.x - b.x) * b.f < 0 && (lk || gp > 0.8)) { act(b, b.po === 'f2' ? 'up' : 'turn', b.po === 'f2' ? 0.4 : rnd(0.7, 1.4)); return; }
        if (gp > 0.8) { if (b.po !== 'f2') { if (gp > 8 && b.po === 'I') go(b, 'shf', gp - 2, 60); else act(b, 'dn'); } else go(b, 'cr', gp, 0.5); return; } if (b.po === 'f2') { act(b, 'up'); return; }   // 往前挪到真的碰到
        b.cur = null; b.cz = o.cz = S.t + (lk ? 8 : 60); if (!lk) continue; act(b, 'lick', c[1]); if (!dn(o)) plan(o, [['face', b.x], ['a', 'pet', Math.max(1.5, c[1] - 0.7)]].concat(c[2] ? [['a', 'idle', rnd(0.3, 1)], ['lick', rnd(3, 6), 0]] : [['a', 'idle', rnd(0.5, 2)]])); if (c[2]) b.L = [['a', 'idle', 0.3], ['a', 'pet', rnd(3.5, 6)]].concat(b.L); return; }   // 舔毛
      if (c[0] === 'trust') { b.cur = null; var q = crew().filter(function (p) { return Math.abs(p.x - b.x) < 80; })[0]; add(S, q, c[1]); continue; }
      // 以下都要先停好、坐好
      if (b.po === 'r4') { halt(S, b, o, 60); return; }
      if (c[0] === 'push') { b.cur = null; if (b.po === 'f2' && (c[1] - b.x) * b.f > CP(b) - 8) { go(b, 'cr', c[2] || 3, rnd(0.32, 0.5)); return; } continue; }
      if (b.po === 'z' && c[1] !== 'wake' && c[1] !== 'sleep' || b.po === 'y' && c[1] !== 'wakeY' && c[1] !== 'side') { act(b, wk(b)); return; }
      if (c[0] === 'lie') { b.cur = null; if (b.po === 'f2') { b.cur = c; act(b, 'up'); return; } if (!roomY(S, b, o, b.x)) { b.L.unshift(['a', 'doze', rnd(4, 7)], ['a', 'sleep', c[1]], ['a', 'wake']); continue; } b.L.unshift(['a', 'side', c[1]], ['a', 'wakeY']); act(b, 'flop'); return; }   // 側翻 → 側睡 → 起來；沒地方躺就縮著睡
      if (b.po === 'f2' && c[1] !== 'sn' && c[0] !== 'in' && c[0] !== 'out') { if (c[1] === 'dn') { b.cur = null; continue; } act(b, 'up'); return; }
      if (c[0] === 'face') { if ((c[1] - b.x) * b.f < 0) act(b, 'turn', b.sf > 0 ? rnd(0.42, 0.58) : rnd(0.62, 1.4)); b.cur = null; if (b.t < b.l) return; continue; }
      if (c[0] === 'in' || c[0] === 'out') { if (c[0] === 'out' && S.rt.hole < 1) { b.cur = null; continue; }
        if (c[0] === 'out' && here().some(function (p) { return Math.abs(p.x - HX) < CP(b) - 4; })) { b.ow = (b.ow || 0) + 0.6; if (b.ow > 6) { b.ow = 0; b.eat = 0; b.sc = S.t + 5; plan(b, [['go', rnd(R0, R1), 'walk']]); continue; } act(b, 'idle', 0.6); return; } b.ow = 0;   /* 洞口外有人站著：等一下再出去 */ b.cur = null; act(b, 'idle', 0.05); b.z = 1; b.up = c[0] === 'out' ? 1 : 0; b.p = b.up ? 0 : 1; b.fx = 0; return; }
      if (c[1] === 'sn' && b.po !== 'f2') { act(b, 'dn'); return; }
      if (c[1] === 'str' && gapF(S, b, o, b.f) < 21) { if (gapF(S, b, o, -b.f) >= 21) { act(b, 'turn'); return; } b.cur = null; act(b, 'idle', 1); return; }   /* 伸懶腰會往前伸一大步：前面沒位置就轉過去 */
      b.cur = null; if (c[1] === 'hop') { var fo = front(S, b, o, b.f); go(b, 'hop', clamp(Math.min(b.f > 0 ? 572 - b.x : b.x - 24, fo ? fo.g : 99), 4, 34), 90); } else act(b, c[1], c[2]); return; } }
  function step(S, b, o, dt) { b.sf = Math.max(0, (b.sf || 0) - dt); b.en = clamp(b.en + (b.an === 'sleep' || b.an === 'side' ? 0.03 : b.v > 150 ? -0.012 : -0.006) * dt, 0, 1); b.hg = Math.min(1, b.hg + 0.0045 * dt); if (b.hg <= 0.15) b.fu = 1; else if (b.hg > 0.4) b.fu = 0;   /* 吃飽了（fu）就不再吃，過一陣子消化了才會餓 */ b.t += dt; b.q = clamp(b.q + (b.z === 0 ? 0.25 : -1) * dt, -25, 40);   /* 出門的額度：窩裡 4 秒換外面 1 秒 → 約八成時間在窩裡 */ if (b.eat && !(S.gr || []).some(function (g) { return g.i === b.eat; })) b.eat = 0;
    if (b.z === 1) { b.p += (b.up ? dt : -dt) / 0.5; if (b.up && b.p >= 0.5 && !b.fx) { b.fx = 1; var nb = here().concat(o.z === 2 ? [o] : []).sort(function (p, q) { return Math.abs(p.x - HX) - Math.abs(q.x - HX); })[0]; b.f = nb && Math.abs(nb.x - HX) < 90 ? nb.x > HX ? -1 : 1 : Math.random() < 0.5 ? 1 : -1; b.n = (b.n + 1) % 100; b.t = 0; }   /* 還沒露臉就先決定朝哪邊，出來後不會突然翻面 */ if (!b.up && b.p <= 0.5 && !b.fx) { b.fx = 1; b.f = 1; b.n = (b.n + 1) % 100; b.t = 0; }
      if (b.p >= 1 && b.up) { b.z = 2; b.x = HX; if (o.z === 2 && Math.abs(o.x - HX) < CB(b, o)) pass(S, b, o); act(b, 'idle', 0.15); } else if (b.p <= 0 && !b.up) { b.z = 0; b.x = AX; if (o.z === 0 && Math.abs(o.x - AX) < CB(b, o)) pass(S, b, o); b.f = 1; b.fl = 0; act(b, 'idle', 0.05); } return; }
    smell(S, b); alarm(S, b, o); people(S, b, dt, o); chase(S, b);
    if (isG(b.an) && b.v) { b.x = b.a + b.f * gAt(gOf(b), b.t).x; if (b.pr > S.t && Math.abs(b.x - o.x) < CB(b, o)) b.pr = o.pr = Math.max(b.pr, S.t + 0.5);
      if (b.z === 2 && b.d > 4 && !(b.sq > S.t)) { var hit = here().filter(function (p) { var q = (p.x - b.x) * b.f; return q > 2 && q < CP(b, p) - 4 && (p.x - b.a) * b.f >= CP(b, p) - 4; })[0]; if (hit) { b.x -= b.f * Math.min(1.5, Math.max(0, CP(b, hit) - 3 - (hit.x - b.x) * b.f)); act(b, 'idle', 0.36); return; } } }   // 跳到一半撞上走過來的玩家：就地停下來，不能瞬間往後移
    if (b.t < b.l) return;
    if (b.an === 'turn' && !b.td) { b.f = -b.f; b.an = 'idle'; } next(S, b, o); if (isG(b.an) && b.v) b.x = b.a + b.f * gAt(gOf(b), b.t).x; }   // 換步的那一格也要前進，不然每一步都會頓一下
  PW.wbTick = function (S, dt, cli) { var rt = S.rt; if (!rt) return; if (cli) { var J = rt.J; if (J) J.ck += dt; (rt.H || []).forEach(function (b) { wbCli(b, dt, J); }); return; }
    if (!rt.H || !rt.H[0] || !rt.H[0].L || rt.H[0].bo == null) rt.H = [make(0), make(1)]; rt.hb = Math.max(0, (rt.hb || 0) - dt / 60); var fk = Math.pow(0.5, dt / 1500), mm = mem(S); ['r', 'w', 's'].forEach(function (k) { var a = mm[k], f = k === 's' ? fk * fk * fk : fk; for (var i = 0; i < 10; i++) a[i] *= f; }); track(S, dt); rt.H.forEach(function (b, i) { step(S, b, rt.H[1 - i], dt); if (b.n !== b.hn) { b.hn = b.n; b.hh = (b.hh || []).slice(-2); b.hh.push([S.t - b.t, snap(b)]); } }); };
  var KS = Object.keys(M);
  // 隊友那邊不追位置，而是照主機的時間晚一點點播「同一步」：從哪裡起跳、跳多遠、多快都一樣，所以腳一樣踩得住。
  // 晚多少看網路：平常約 0.2 秒，網路抖得厲害就自動拉長（最多 0.55 秒），所以封包晚到也不會停格或瞬移
  function snap(b) { var g = isG(b.an) && b.v; return [Math.round((g ? b.a : b.x) * 10) / 10, b.f, b.z * 2 + (b.up ? 1 : 0), KS.indexOf(b.an), b.n, Math.round(b.p * 100) / 100, b.s, Math.round(Math.min(99, b.l || 1) * 100) / 100, g ? b.d : 0, g ? b.v : 0, Math.round(Math.min(99, b.t) * 100) / 100, Math.round((b.k || 1) * 100)]; }
  PW.wbFast = function (S) { return ((S.rt && S.rt.H) || []).map(function (b) { var a = snap(b), o = (b.hh || []).filter(function (h) { return h[1][4] !== b.n && S.t >= h[0] && S.t - h[0] < 1.2 && S.t - b.t > S.t - 0.6; }).map(function (h) { var q = h[1].slice(); q[5] = Math.round((q[5] + (q[2] >> 1 === 1 ? (q[2] & 1 ? 1 : -1) * (S.t - h[0] - q[10]) * 2 : 0)) * 100) / 100; q[10] = Math.round((S.t - h[0]) * 100) / 100; return q; }); if (o.length) a.push(o); return a; }); };   // 順便帶上剛做完的一兩步，掉一包也接得起來
  PW.wbUn = function (S, L) { var rt = S.rt, H = rt.H || [], J = rt.J, h = S.t, of; if (!J) J = rt.J = { ck: 0, A: [], h: h }; of = J.ck - h;
    if (J.A.length && Math.abs(of - J.A[J.A.length - 1][2]) > 1) { J.A = []; J.h = h; }   /* 暫停過、換過主機：重新對時 */ J.A.push([J.ck, J.ck - J.h, of]); J.h = h; while (J.A.length > 2 && J.ck - J.A[0][0] > 6) J.A.shift();
    var hi = -1e9, lo = 1e9; J.A.forEach(function (q) { hi = Math.max(hi, q[1]); lo = Math.min(lo, q[2]); }); J.d = Math.max(lo + 0.18, Math.min(hi + 0.03, lo + 0.55));
    rt.H = L.map(function (a, i) { var b = H[i]; if (!b || b.L || !b.Q) b = { t: 0, Q: [], n: -1 }; (a[12] || []).concat([a]).forEach(function (a, i, all) { var q = b.Q[b.Q.length - 1] || b, st = h - (a[10] || 0); if (b.n < 0 && i < all.length - 1) return; if (q.n === a[4] && q.z === a[2] >> 1 || q.hs != null && st < q.hs - 0.004 || b.Q.some(function (z) { return z.n === a[4]; }) || b.n === a[4] && b.z === a[2] >> 1) return; b.Q.push({ n: a[4], x: a[0], f: a[1], z: a[2] >> 1, up: a[2] & 1, an: KS[a[3]], p: a[5] - (a[2] & 1 ? 2 : -2) * (a[10] || 0), l: a[7] || 1, d: a[8] || 0, v: a[9] || 0, k: (a[11] || 100) / 100, hs: st }); }); b.s = a[6]; if (b.n < 0) { b.ph = J.ck - J.d; b.Q[0].hs = Math.min(b.Q[0].hs, b.ph); wbCli(b, 0, J, 1); } return b; }); };
  function wbCli(b, dt, J, st) { if (!b.Q || !J) { b.t = Math.min(b.t + dt, b.l || 1); return; }   /* 剛從主機變成隊友，還沒收到第一包：先停在原地 */
    var er = J.ck - J.d - b.ph; b.ph = Math.abs(er) > 1.2 ? J.ck - J.d : b.ph + dt * (1 + clamp(er * 1.5, -0.3, 0.3));   /* 落後就稍微快一點、太前面就稍微慢一點，看不出來 */
    if (!b.Q.length && b.hs != null && b.l < 90 && b.ph > b.hs + b.l) b.ph = Math.max(b.hs + b.l, b.ph - dt * 1.4);   /* 下一步還沒收到：停在這一步的結尾等 */
    while (b.Q.length && b.ph >= b.Q[0].hs - 1e-6) { var q = b.Q.shift(), ox = b.x == null ? null : b.x + b.f * ofs(b), oz = b.z; ['n', 'f', 'z', 'up', 'an', 'l', 'd', 'v', 'k', 'hs'].forEach(function (k) { b[k] = q[k]; }); if (!st && !b.Q.length && b.ph - b.hs < 0.7) b.ph = Math.min(b.ph, b.hs + dt); b.p0 = q.p; b.a = b.x = q.x; b.e = ox != null && oz === q.z && Math.abs(ox - q.x) < 40 ? ox - q.x : 0; }
    b.t = Math.max(0, b.ph - b.hs); b.p = b.z === 1 ? clamp(b.p0 + (b.up ? 2 : -2) * b.t, 0, 1) : b.z === 2 ? 1 : 0; if (b.e) b.e *= Math.max(0, 1 - dt * 9); if (isG(b.an) && b.v) b.x = b.a + b.f * gAt(gOf(b), b.t).x; }
  // 玩家往兔子走：先擋 0.75 秒，之後照楓葉世界直接走過去；放開方向就重算，完全離開後才會再擋。跳起來、衝刺、被打飛不擋
  PW.wbWall = function (S, m, nx, dir, dt) { var H = S.rt && S.rt.H; m.bk = 0; if (!H) return nx; var P = m.wp = m.wp || [{}, {}], low = m.fl === 1 && !m.knock && !(m.dt > 0); H.forEach(function (b, i) { var w = P[i] || (P[i] = {}), ct = CP(b, m), d = b.x - m.x, a = Math.abs(d); if (b.z !== 2 || a > ct + 4) { w.ok = 0; if (b.z !== 2 || a > ct + 14) w.t = 0; return; } if (!low) { if (a < ct) w.ok = 1; return; } if (w.ok || a < 6) return; var sd = d > 0 ? 1 : -1; if (dir !== sd) w.t = 0;
      if ((nx - m.x) * sd > 0 && (b.x - nx) * sd < ct) { if (dir === sd) { w.t = (w.t || 0) + dt; m.bk = 1; if (w.t >= 0.75) { w.ok = 1; w.t = 0; m.bk = 0; return; } } nx = a >= ct ? b.x - sd * ct : m.x; } }); return nx; };
  // 熟悉度跟著紀錄走
  var rs = PW.ratSlow, ru = PW.ratUnS; if (rs) { PW.ratSlow = function (S) { var o = rs(S), T = S.rt && S.rt.bt; if (o && T) { o.bt = {}; Object.keys(T).forEach(function (k) { o.bt[k] = Math.round(T[k] * 1000) / 1000; }); } if (o && S.rt.bm) { o.bm = {}; Object.keys(S.rt.bm).forEach(function (k) { o.bm[k] = S.rt.bm[k].map(function (v) { return Math.round(v * 10) / 10; }); }); } return o; }; PW.ratUnS = function (S, d) { ru(S, d); if (S.rt && d) { S.rt.bt = d.bt || S.rt.bt || {}; S.rt.bm = d.bm || S.rt.bm; } }; }
  // ---------- 畫面 ----------
  // N＝關鍵姿勢，E＝兩個姿勢之間補出來的格子；I 坐著、U 抬頭、t/b 從背面轉身、a/F 從正面轉身、j 急轉、w 洗臉、p 舔前掌、e 理耳朵、s 站、l 張望、f 低頭（f5、f6 只有頭動）、k 嚼草、P/X/L/r4/r0 慢跳和奔跑、x 伸懶腰、g 抓癢、d 挖土、v 側翻、y 側睡、q 縮成一團、z 睡、lk 舔對方、n1 動鼻子
  var N = null, E = null, I = null, la = PW.loadAll; PW.loadAll = function (p) { return la(p).then(function () { return PW.PK.get('pw-bun.bin?v=10', 1604000, function () { }).then(function (b) { var P = PW.PK.open(b); N = P.j.n; E = P.j.e; I = PW.PK.img(P, P.j.t); }).catch(function (e) { console.warn('兔子圖沒載到', e); }); }); };
  // 時間表：[位置, 走到這裡花幾秒]；位置＝姿勢名，或 [甲, 乙, 比例]。i 開頭、c 中間重複、o 收尾，每個動作都從坐著開始、回到坐著
  var TL = {
    idle: { i: [], c: [['I', 1]], o: [] },
    turn: { i: [['t1', 0.17], ['t2', 0.15], ['t3', 0.12], ['b', 0.11], ['~t3', 0.11], ['~t2', 0.12], ['~t1', 0.14], ['~I', 0.17]] }, turnP: { i: [['t1', 0.17], ['t1', 0.26], ['t2', 0.13], ['t3', 0.1], ['b', 0.1], ['~t3', 0.1], ['~t2', 0.12], ['~t2', 0.18], ['~t1', 0.13], ['~I', 0.17]] },   // 放鬆時 0.6～1.4 秒，有時轉到一半停一下再把後腳挪過去
    turnF: { i: [['a1', 0.18], ['a2', 0.16], ['F', 0.14], ['~a2', 0.14], ['~a1', 0.16], ['~I', 0.18]] }, turnFP: { i: [['a1', 0.18], ['a2', 0.16], ['F', 0.14], ['F', 0.4], ['~a2', 0.14], ['~a1', 0.16], ['~I', 0.18]] }, turnJ: { i: [['j1', 0.06], ['j2', 0.07], ['b', 0.08], ['~j2', 0.08], ['~j1', 0.07], ['~I', 0.06]] },   // 逃跑急轉 0.26～0.38 秒（野兔實測最快 180 度約 0.4 秒，家兔體型小、又是從停著轉）
    dn: { i: [['f1', 0.2], ['f2', 0.22]] }, up: { s: 'f2', i: [['f1', 0.2], ['I', 0.2]] }, sn: { s: 'f2', c: [['f5', 0.2], ['f6', 0.3], ['f6', 0.16], ['f5', 0.24], ['f2', 0.2], ['f6', 0.26]] },
    paws: { i: [['p1', 0.26]], c: [['p2', 0.135], ['p1', 0.135]], o: [['I', 0.26]] },   // 舔前掌每秒 3～4 下
    wash: { i: [['p1', 0.26], ['w2', 0.14]], c: [['w3', 0.11], ['w2', 0.11], ['w3', 0.11], ['w2', 0.11], ['w3', 0.1], ['w4', 0.12], ['w5', 0.16], ['w4', 0.12], ['w3', 0.1], ['w2', 0.11]], o: [['p1', 0.16], ['I', 0.26]] },   // 先在鼻子邊快速小抹兩下（每秒約 4.5 下），再從頭頂大抹一下（約 0.7 秒）
    ear: { i: [['U', 0.14], ['l2', 0.09], ['l3', 0.14], ['e1', 0.24], ['e2', 0.24]], c: [['e3', 0.26], ['e4', 0.24], ['e3', 0.2], ['e2', 0.25]], o: [['e1', 0.22], ['l3', 0.22], ['l2', 0.14], ['U', 0.09], ['I', 0.18]] }, ear2: { i: [['p1', 0.26], ['e6', 0.18]], c: [['e5', 0.3], [['e5', 'e6', 0.35], 0.2], ['e5', 0.2], ['e6', 0.26]], o: [['p1', 0.18], ['I', 0.26]] },   // 夾著耳朵順下來，一下約 1 秒
    stand: { i: [['s0', 0.13], ['s1', 0.18], ['s2', 0.1]], c: [['s2', 0.7], ['s3', 0.3], ['s3', 0.6], ['s2', 0.3]], o: [['s1', 0.12], ['s0', 0.18], ['I', 0.16]] },   // 站起來很快，站著時一動也不動地聽
    look: { i: [['U', 0.16], ['l2', 0.1], ['l3', 0.16]], c: [['l3', 1]], o: [['l2', 0.18], ['U', 0.12], ['I', 0.2]] }, look2: { i: [['U', 0.18]], c: [['U', 0.7], ['l2', 0.14], ['l2', 0.6], ['U', 0.16]], o: [['I', 0.24]] },
    str: { i: [['x1', 0.5, 0.7], ['x2', 0.4, 6.7], ['x2', 0.55, 6.7], ['P', 0.45, 7.7], ['x4', 0.55, 7.4]], c: [['x4', 0.35, 7.4]], o: [['x7', 0.42, 20.4], ['I', 0.36, 19.3]] },   // 慢慢來：壓低往前伸、停一下，再把後腿往後拉直、停一下，最後後腳跟上（3～5 秒）；第三個數字＝身體往前移多少，腳才不會滑
    scr: { i: [['g0', 0.14], ['g1', 0.15], ['g2', 0.1]], c: [['g3', 0.09], ['g2', 0.09], ['g3', 0.09], ['g4', 0.09], ['g5', 0.09], ['g4', 0.09], ['g3', 0.09], ['g2', 0.09]], o: [['g3', 0.09], ['g4', 0.09], ['g5', 0.09], ['g6', 0.16], ['I', 0.24]] },   // 後腳抓癢每秒約 5.5 下（貓實測 3～5.5 下，兔子小一點、快一點）
    dig: { i: [['f1', 0.16], ['f2', 0.13], ['d0', 0.12], ['d1', 0.1]], c: [['d2', 0.05], ['d3', 0.05], ['d4', 0.05], ['d5', 0.05], ['d4', 0.05], ['d3', 0.05], ['d2', 0.05], ['d1', 0.06]], o: [['d7', 0.26], ['d7', 0.2], ['d8', 0.09], ['d7', 0.07], ['d8', 0.07], ['d7', 0.12], ['I', 0.24]] },   // 左右前爪輪流快速刨，每秒約 10 下（由會挖洞的齧齒類實測依體重推算）；最後抖掉土
    flop: { i: [['v1', 0.16], ['v2', 0.13], ['v3', 0.12], ['v4', 0.08], ['v5', 0.34], ['v6', 0.42]] },   // 倒下去是一瞬間（約 0.2 秒，跟自由落下差不多），之後才慢慢把腿伸直
    side: { s: 'v6', c: [['y3', 0.8], ['y3', 3.6], ['y2', 0.8], ['y2', 4.2], ['y3', 0.8], ['y4', 0.7], ['y4', 3.4], ['y5', 0.6], ['y5', 2.4], ['y6', 0.7], ['y6', 3.6], ['y5', 0.7], ['y4', 0.6], ['y3', 0.7]] },   // 側睡：偶爾調整一下手腳
    wakeY: { s: 'y3', i: [['y4', 0.3], ['y9', 0.35], ['y9', 0.8], ['v2', 0.3], ['v1', 0.22], ['I', 0.3]] }, wakeYQ: { s: 'y3', i: [['y4', 0.03], ['y9', 0.04], ['v2', 0.12], ['v1', 0.05], ['I', 0.06]] },   // 平常先抬頭看一下才翻起來；受驚時 0.3 秒內就彈起來
    pet: { i: [['q1', 0.36], ['q2', 0.32]], c: [['q3', 0.6], ['q4', 0.5], ['q4', 1.1], ['q3', 0.5]], o: [['q2', 0.22], ['q1', 0.22], ['I', 0.32]] },
    eat: { i: [['f1', 0.2], ['f2', 0.2]], c: [['f5', 0.125], ['f2', 0.125]], o: [['f1', 0.22], ['I', 0.22]] },   // 在外面：低頭吃地上的，每秒嚼 4 下
    hay: { i: [['f1', 0.2], ['f2', 0.2], ['f2', 0.2], ['k1', 0.26]], c: [['k2', 0.125], ['k1', 0.125]], o: [['k2', 0.06], ['k3', 0.1], ['k4', 0.24], ['k5', 0.18], ['I', 0.24]] },   // 在窩裡：叼起乾草慢慢嚼
    lick: { i: [['U', 0.2], ['lk', 0.22]], c: [[['U', 'lk', 0.7], 0.15], ['lk', 0.15]], o: [['U', 0.2], ['I', 0.2]] },   // 一下一下地舔
    beg: { i: [['s0', 0.14], ['s1', 0.18], ['s4', 0.1]], c: [['s4', 0.4], [['s1', 's4', 0.5], 0.2], ['s4', 0.2]], o: [['s1', 0.1], ['s0', 0.18], ['I', 0.16]] },
    doze: { i: [['q1', 0.8], ['q2', 0.7], ['q3', 0.8], ['q3', 0.7], ['q4', 0.7], ['q3', 0.4], ['q4', 0.5], ['q4', 0.7], ['z', 0.7]] }, sleep: { s: 'z', c: [['z', 1]] }, wake: { s: 'z', i: [['q4', 0.4], ['q3', 0.35], ['q3', 0.5], ['q2', 0.28], ['q1', 0.3], ['I', 0.4]] }, wakeQ: { s: 'z', i: [['q4', 0.05], ['q3', 0.04], ['q2', 0.05], ['q1', 0.07], ['I', 0.09]] }
  };
  function P2(p) { return typeof p === 'string' ? [p, p, 0] : p; } function bare(n) { return n.replace('~', ''); }
  // 兩個位置放到同一段上：回傳 [甲, 乙, 起點比例, 終點比例]
  function span(p, q) { p = P2(p); q = P2(q); var n = p[0] !== p[1] ? p : q[0] !== q[1] ? q : [p[0], q[0]], f = function (z) { return z[0] !== z[1] ? (z[0] === n[0] ? z[2] : 1 - z[2]) : z[0] === n[0] ? 0 : 1; }; return [n[0], n[1], f(p), n[0] === n[1] ? 0 : f(q)]; }
  function vary(b, an) { var h = (b.n * 7 + 3) % 5; return an === 'turn' ? (b.l < 0.41 ? 'turnJ' : h < 2 ? (h && b.l > 0.85 ? 'turnFP' : 'turnF') : h === 3 && b.l > 0.85 ? 'turnP' : 'turn') : /^wakeY?$/.test(an) && b.l < 0.5 ? an + 'Q' : an === 'ear' && h > 2 ? 'ear2' : an === 'look' && h > 1 ? 'look2' : an === 'eat' && b.z !== 2 ? 'hay' : an; }
  var MID = { F: 1, b: 1 };   // 正面、背面：左右對稱，從這裡換邊
  var HOLD = /stand|look|pet|beg|hay/; function su(a) { return (a || []).reduce(function (x, y) { return x + y[1]; }, 0); }
  var CT = {}; function table(an, l, tk) { tk = tk || 1; var k = an + (l > 90 ? 0 : l) + '|' + tk, c = CT[k]; if (c) return c; var T = TL[an], L = (T.i || []).slice(), o = T.o || [];
    if (T.c) { var n = Math.max(HOLD.test(an) ? 0 : 1, Math.round((l / tk - su(L) - su(o)) / su(T.c))); if (l > 90) n = 1; for (var i = 0; i < n; i++) L = L.concat(T.c); } L = L.concat(o); var sc = l > 90 ? 1 : l / su(L), pr = T.s || 'I', t = 0, R = [], x0 = 0;
    L.forEach(function (z, i) { var g = span(pr, z[0]), nx = L[i + 1], pv = R[R.length - 1], d = z[1] * sc; g.t0 = t; g.d = d; g.x0 = x0; g.x1 = x0 = z[2] || 0; g.a = !pv || pv[2] === pv[3] || !same(pv, g) ? 1 : 0; var h = nx ? span(z[0], nx[0]) : null; g.b = !h || h[2] === h[3] || (h[1] === g[0] || h[0] === g[1] && h[1] === g[0] || (h[0] === g[0] && h[1] === g[1] && (h[3] - h[2]) * (g[3] - g[2]) < 0)) ? 1 : 0; R.push(g); t += d; pr = z[0]; }); R.l = t; var ks = Object.keys(CT); if (ks.length > 160) CT = {}; return CT[k] = R; }
  function same(p, g) { return !(p[0] === g[1] && p[1] === g[0]) && !(p[0] === g[0] && p[1] === g[1] && (p[3] - p[2]) * (g[3] - g[2]) < 0); }
  function ease(u, a, b) { return a && b ? u * u * (3 - 2 * u) : a ? u * u * (2 - u) : b ? 1 - (1 - u) * (1 - u) * (1 + u) : u; }   // 起步慢慢加速、停下前慢慢減速，經過中間姿勢不停頓
  function loc(R, t) { t = Math.max(0, Math.min(R.l - 1e-4, t)); var i = 0; while (i < R.length - 1 && t >= R[i].t0 + R[i].d) i++; var g = R[i], u = ease(Math.min(1, (t - g.t0) / g.d), g.a, g.b); return [g[0], g[1], g[2] + (g[3] - g[2]) * u]; }
  // 身體離開原位多少（只有伸懶腰會往前移；做完就真的在前面）
  function ofs(b) { if (b.an !== 'str' || !TL.str) return 0; var R = table('str', b.l, b.k), t = clamp(b.t, 0, R.l - 1e-4), i = 0; while (i < R.length - 1 && t >= R[i].t0 + R[i].d) i++; var g = R[i], u = ease(Math.min(1, (t - g.t0) / g.d), g.a, g.b); return (g.x0 + (g.x1 - g.x0) * u) * b.s; }
  // 被打斷時（例如洗臉洗到一半有人衝過來），從現在的姿勢走最短的路回去，不直接跳圖
  var NB = null; function way(st, go) { var pv = {}, n; st.forEach(function (z) { pv[z] = ''; }); while (st.length) { n = st.shift(); if (n === go) break; (NB[n] || []).forEach(function (m) { if (pv[m] == null) { pv[m] = n; st.push(m); } }); } var L = [go]; while (pv[L[0]]) L.unshift(pv[L[0]]); return L; }
  function route(p, go) { if (!NB) { NB = {}; Object.keys(E).forEach(function (k) { var z = k.split('>'); (NB[z[0]] = NB[z[0]] || []).push(z[1]); (NB[z[1]] = NB[z[1]] || []).push(z[0]); }); } p = P2(p); var fl = (p[0] + p[1]).indexOf('~') >= 0, a = bare(p[0]), b = bare(p[1]), st = a === b ? [a] : p[2] < 0.5 ? [a, b] : [b, a]; if (!fl) return way(st, go);
    var A = way(st.slice(), 'F'), B = way(st.slice(), 'b'), L = B.length < A.length ? B : A, c = L[L.length - 1]; L = L.map(function (z) { return '~' + z; }).concat(way([c], go).slice(1)); L.fl = 1; return L; }   // 突然要往反方向衝：很快轉過正面或背面，不是整隻左右翻
  function pic(p) { var a = p[0], b = p[1], f = p[2], fa = a.charAt(0) === '~', fb = b.charAt(0) === '~', fl = (MID[bare(a)] ? MID[bare(b)] ? fa : fb : MID[bare(b)] ? fa : f < 0.5 ? fa : fb) ? -1 : 1; a = bare(a); b = bare(b); if (a === b || f <= 0) return [N[a], fl]; if (f >= 1) return [N[b], fl]; var e = E[a + '>' + b]; if (!e) { e = E[b + '>' + a]; f = 1 - f; if (!e) return [N[f < 0.5 ? b : a], fl]; var t = a; a = b; b = t; } var i = Math.round(f * (e.length + 1)); return [i < 1 ? N[a] : i > e.length ? N[b] : e[i - 1], fl]; }
  // 身體約 180 格寬 → 畫面上 38，所有動作、所有地方都一樣大；y 讓牠看起來在呼吸
  function one(b, X, Y, k, w) { if (!N) return; var D = PW.D, c = D.ctx(), now = performance.now() / 1000, v = b.vw || (b.vw = { bk: Math.random() * 2, nz: 1, br: 0, ph: 0 }), dt = Math.min(0.1, now - (v.now || now)), an = w || b.an, g = !w && isG(an) && b.v ? gAt(gOf(b), b.t) : null, key = w ? w : an + b.n, p; v.now = now; if (v.p && v.f && v.f !== b.f) v.p = P2(v.p).map(function (z, i) { return i > 1 ? z : z.charAt(0) === '~' ? z.slice(1) : '~' + z; });
    if (key !== v.key) { if (v.p && v.p[1] === 'n1') v.p = 'I'; v.key = key; v.rt = null; v.of = 0; if (v.p && now - v.seen < 0.4) { var st = g ? (b.t < 0.05 ? g.p[0] : g.p[2] < 0.5 ? g.p[0] : g.p[1]) : TL[vary(b, an)].s || 'I', q = P2(v.p), q3 = q[q[2] < 0.5 ? 0 : 1]; if (!(q3 === st && (g || q[2] < 0.12 || q[2] > 0.88 || q[0] === q[1]))) { var L = route(v.p, st); v.rt = L; v.fr = v.p; v.t0 = now; v.of = Math.min(g ? 0.07 : 0.42, 0.09 * L.length + 0.03, (b.l || 1) * (an === 'turn' ? 0.3 : 0.85)); if (L.fl && !g) v.of = Math.max(v.of, 0.2); } } } v.f = b.f;
    v.seen = now; var u = v.of ? (now - v.t0) / v.of : 1;
    if (u < 1) { var L2 = v.rt, q2 = P2(v.fr), x = u * L2.length, i = Math.min(L2.length - 1, Math.floor(x)); if (i === 0) p = [q2[0], q2[1], q2[2] + ((bare(q2[1]) === bare(L2[0]) ? 1 : 0) - q2[2]) * x]; else p = [L2[i - 1], L2[i], x - i]; }
    else if (g) p = g.p; else { var R = table(vary(b, an), b.l || M[an], b.k), t = b.t; if (v.of) t = Math.max(0, t - v.of) * R.l / Math.max(0.1, R.l - v.of); if (w) t = 0; p = loc(R, t); }
    if ((an === 'idle' || w) && u >= 1) { v.bk -= dt; if (v.bk < 0) { var nh = v.nh || 1.6; p = ['I', 'n1', ((now * nh) % 1) < 0.36 ? 1 : 0]; if (v.bk < -v.nz) { v.nh = b.sf > 0 || v.br > 0.3 ? rnd(2, 2.5) : rnd(1, 1.9); v.bk = rnd(0.3, 2.8); v.nz = rnd(1, 3.5); } } }   // 鼻子一陣一陣地動：放鬆時每秒 1～2 下，緊張或剛跑完 2～2.5 下，睡著不動
    v.br = g && b.v > 150 ? Math.min(1, v.br + dt * 0.7) : Math.max(0, v.br - dt * 0.14); v.ph += dt * Math.PI * 2 * (dn(b) ? 0.6 : 0.8 + 1.5 * v.br);   // 呼吸：睡著每分鐘 36 下、醒著 48 下，跑完會喘
    v.p = p; var z = pic(p), r = z[0][0], s = 38 / (180 * K3) * k * b.s, fl = z[1] * b.f, y = g ? 1 : 1 + (dn(b) ? 0.012 : 0.005 + 0.007 * v.br) * Math.sin(v.ph), gy = g ? g.y * b.s : 0; v.y = v.y == null ? gy : g ? gy : v.y * Math.max(0, 1 - dt * 20);
    var ox = b.f * ofs(b) * k; if (b.z === 0 && N.mud) mud(b, v, X, Y, k, an, dt, u, now); D.tr(X + ox + (b.e || 0) * k, Y + v.y * k, 1); c.scale(fl > 0 ? s : -s, s * y); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(I, r[0], r[1], r[2], r[3], z[0][1], z[0][2], r[2], r[3]); }
  // 挖土時腳邊的小土堆和噴出來的土屑；挖完慢慢不見
  function mud(b, v, X, Y, k, an, dt, u, now) { var D = PW.D, c = D.ctx(), m = v.mud, dg = an === 'dig' && u >= 1 && b.t > 0.4 * (b.k || 1) && b.t < b.l - 0.8 * (b.k || 1); if (dg && !m) m = v.mud = { x: b.x + 14 * b.f * b.s, f: b.f, a: 0, P: [], q: 0 }; if (!m) return; if (dg) { m.a = Math.min(1, m.a + dt * 0.9); m.w = now + 4; m.q -= dt; if (m.q < 0) { m.q = rnd(0.05, 0.12); m.P.push({ x: 0, y: -1, vx: m.f * rnd(4, 34), vy: -rnd(26, 58), r: rnd(0.4, 0.95) }); } } else if (now > m.w) m.a -= dt * 0.16;
    var s = 38 / (180 * K3) * k, r = N.mud[0], x0 = X + (m.x - b.x) * k; if (m.a <= 0) { v.mud = null; return; } c.save(); c.globalAlpha = Math.min(1, m.a * 1.6); D.tr(x0, Y, 1); c.scale(m.f * s * (0.55 + 0.45 * m.a), s * (0.4 + 0.6 * m.a)); c.drawImage(I, r[0], r[1], r[2], r[3], N.mud[1], N.mud[2], r[2], r[3]); D.tr(x0, Y, 1); c.fillStyle = '#a07a58'; m.P = m.P.filter(function (q) { q.vy += 190 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 0) return 0; c.fillRect((q.x - q.r) * k, (q.y - q.r) * k, q.r * 2 * k, q.r * 2 * k); return 1; }); c.restore(); }
  var K3 = 0.7;
  PW.wbLab = { M: M, vary: vary, table: table, act: act, ofs: ofs, dn: dn, gait: gait, gAt: gAt, isG: isG, plan: plan, make: make, kn: kn };
  // 窩裡（畫面座標由 pw-rat.js 算好傳進來）
  PW.wbUnder = function (S, dt, X, fy, k) { if (!N || !S.rt.H) return; S.rt.H.slice().sort(function (p, q) { return (p.v || p.an === 'lick' ? 1 : 0) - (q.v || q.an === 'lick' ? 1 : 0); }).forEach(function (b) { if (b.z === 0) one(b, X(b.x), fy + 1, k); else if (b.z === 1 && b.p < 0.4) { var c = PW.D.ctx(); c.save(); c.globalAlpha = 1 - b.p / 0.4; one(b, X(AX), fy + 1, k, 'idle'); c.restore(); } }); };
  PW.wbTop = function (S, dt) { if (!N || !S.rt.H) return; S.rt.H.slice().sort(function (p, q) { return (p.v || p.an === 'lick' ? 1 : 0) - (q.v || q.an === 'lick' ? 1 : 0); }).forEach(function (b) { if (b.z === 2) one(b, b.x, F[1] + 2, 1); else if (b.z === 1 && b.p > 0.6) { var c = PW.D.ctx(); c.save(); c.globalAlpha = (b.p - 0.6) / 0.4; one(b, HX, F[1] + 2, 1, 'idle'); c.restore(); } }); };
})(typeof window !== 'undefined' ? window : globalThis);
