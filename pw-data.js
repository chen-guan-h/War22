// ==========================================================================
// 植物戰爭：資料表（植物、怪物、波次、食材、料理、廚房配置）
// ==========================================================================
(function (root) {
  var PW = root.PW = root.PW || {};
  // ---------- 地圖：整張一個畫面看完。左邊廚房三層、中間植物兩層（每層 9 格）、右邊怪物進攻區；廚房以右的寬度會依螢幕比例伸縮，剛好填滿；廚房一、二樓直接走得到植物區 ----------
  PW.W = 1950; PW.H = 388; PW.FL = { 3: 120, 2: 240, 1: 372 }; PW.KX = 600; PW.LEAK = 611; PW.NS = 9;   // NS＝每層幾格植物
  PW.LANE = [2, 1];   // 0＝第二層、1＝第一層
  PW.SX = function (i) { return 652 + (i % PW.NS) * 119.8; }; PW.SL = function (i) { return i < PW.NS ? 0 : 1; };
  PW.ROPES = [{ x: 394, a: 3, b: 2, k: 'rope' }, { x: 184, a: 2, b: 1, k: 'rope' }, { x: 618, a: 2, b: 1, k: 'ladder' }];
  // 戶外台階：h＝疊起來的稻草堆（兩階）；x＝中心（地圖座標）、dx＝畫面上往右偏多少、w＝畫面寬。從下面跳得上去，下＋跳可以往下
  PW.STAIR = [{ k: 'h', x: 740, y: 326, dx: 0, w: 140 }, { k: '', x: 740, y: 286, dx: 4, w: 82 }];
  PW.STAIR.forEach(function (s, i) { s.id = 4 + i; });
  // ---------- 食材 ----------
  PW.ING = {
    egg: ['雞蛋', 'egg'], eggK: ['煎蛋', 'eggCooked'], ban: ['香蕉', 'banana'], milk: ['牛奶', 'cartonSmall'], tom: ['番茄', 'tomato'], tomC: ['番茄片', 'tomatoSlice'], cab: ['高麗菜', 'cabbage'], cabC: ['菜絲', 'cabbage', 1],
    bread: ['吐司', 'bread'], chz: ['起司', 'cheese'], chzC: ['起司片', 'cheeseCut'], bac: ['生培根', 'baconRaw'], bacK: ['煎培根', 'bacon'], str: ['草莓', 'strawberry'], mus: ['香菇', 'mushroom'], musC: ['香菇片', 'mushroomHalf'], oni: ['洋蔥', 'onion'], oniC: ['洋蔥片', 'onionHalf'],
    bun: ['漢堡包', 'loafRound'], meat: ['生肉排', 'meatRaw'], meatK: ['煎肉排', 'meatPatty'], rice: ['白米', 'bag'], riceK: ['白飯', 'riceBall'], fish: ['鮭魚', 'fish'], fishC: ['鮭魚片', 'sushiSalmon'], flour: ['麵粉', 'bagFlat'], dough: ['麵團', 'dough'], bag: ['長棍麵包', 'loafBaguette'], sau: ['香腸', 'sausage'], sauK: ['煎香腸', 'meatSausage'],
    tur: ['生雞', 'wholerHam'], turK: ['烤雞', 'turkey'], pap: ['甜椒', 'paprika'], papC: ['甜椒圈', 'paprikaSlice'],
    bone: ['白骨', 'meatRaw'], bmilk: ['香蕉牛奶', 'frappe'], smilk: ['草莓冰沙', 'soda'], soup: ['蘑菇濃湯', 'bowlSoup'], pizza: ['披薩', 'pizza'], stew: ['海鮮燉飯', 'panStew'], skew: ['烤串', 'skewerVegetables'], cake: ['蛋糕', 'cake'], pcake: ['鬆餅', 'pancakes'], burnt: ['燒焦的東西', 'burnt']
  };
  PW.CUT = { tom: 'tomC', cab: 'cabC', chz: 'chzC', mus: 'musC', oni: 'oniC', fish: 'fishC', pap: 'papC', flour: 'dough' };   // 麵粉在砧板上揉成麵團
  // 設備：做法 [需要的東西, 做出來的]；time：[可以拿, 最佳開始, 最佳結束, 燒焦]；tm：每種食物自己的時間（沒寫的用 time）；ask：每種食物要動手的時間（調火、翻面、攪拌）
  PW.DEV = {
    pan: { n: '平底鍋', make: [[['egg'], 'eggK'], [['bac'], 'bacK'], [['meat'], 'meatK'], [['sau'], 'sauK'], [['dough', 'milk'], 'pcake']], time: [6.5, 8.5, 11.5, 17], tm: { eggK: [5, 6.5, 9, 13.5], bacK: [6, 7.5, 10, 15], pcake: [7, 9, 12, 17.5], sauK: [8.5, 10.5, 13.5, 20], meatK: [10, 12.5, 15.5, 23] },
      ask: { eggK: [[1.6, 3.4, '翻面'], [4, 5.9, '轉小火']], bacK: [[1.4, 3.3, '轉大火'], [4, 6, '翻面']], pcake: [[1.7, 3.7, '轉小火'], [4.7, 6.9, '翻面']], sauK: [[2.4, 4.6, '翻面'], [5.9, 8.2, '翻面']], meatK: [[1.6, 3.6, '轉大火'], [5, 7.2, '翻面'], [8.7, 11, '轉小火']] } },
    pot: { n: '湯鍋', make: [[['musC', 'oniC'], 'soup'], [['rice'], 'riceK'], [['rice', 'fishC', 'papC'], 'stew']], time: [11, 14, 19, 28], tm: { soup: [9, 11.5, 16, 24], riceK: [13, 16, 21, 31], stew: [17, 21, 27, 39] },
      ask: { soup: [[2.5, 5.5, '攪拌'], [6.7, 9.8, '攪拌']], riceK: [[4.5, 10, '攪拌']], stew: [[4, 8, '攪拌'], [11, 15.5, '攪拌']] } },
    oven: { n: '烤箱', make: [[['dough', 'tomC', 'chzC'], 'pizza'], [['tur'], 'turK'], [['meat', 'papC', 'oniC'], 'skew'], [['dough', 'egg', 'milk'], 'cake']], time: [12, 15, 18.5, 25] },
    blend: { n: '果汁機', make: [[['ban', 'milk'], 'bmilk'], [['str', 'milk'], 'smilk']] }
  };
  // 時間倍率：煎 ×2、燉煮 ×3、烤箱 ×2（上面寫的是基準秒數）
  PW.TK = { pan: 2, pot: 3, oven: 2 }; Object.keys(PW.TK).forEach(function (d) { var D = PW.DEV[d], k = PW.TK[d], m = function (v) { return Math.round(v * k * 10) / 10; }; D.time = D.time.map(m); if (D.tm) Object.keys(D.tm).forEach(function (o) { D.tm[o] = D.tm[o].map(m); }); if (D.ask) Object.keys(D.ask).forEach(function (o) { D.ask[o].forEach(function (a) { a[0] = m(a[0]); a[1] = m(a[1]); }); }); });
  // 食材價錢（從食材箱拿出來就扣錢，沒動過放回去會退）
  PW.PR = { egg: 5, ban: 4, milk: 6, bread: 5, chz: 10, tom: 8, cab: 10, bag: 5, oni: 8, sau: 13, mus: 22, bun: 5, meat: 22, rice: 12, fish: 30, flour: 26, str: 20, tur: 34, pap: 30, bac: 25 };
  // ---------- 料理：全部一開始就開放。p＝哪一種植物的主食（只有它吃）；ty＝輔助料理（每種植物都能吃，一株總共 5 份，滿了就不能再餵）；tr 難度 ----------
  PW.TY = { atk: ['傷害', '#ff8a5a'], spd: ['攻擊速度', '#ffc933'], hp: ['生命', '#8be36a'], crit: ['爆擊率', '#ff8fc0'], skl: ['技能', '#8fc4ff'], grow: ['成長', '#bff5a0'] };
  PW.TR = [0, 1, 1.6, 2.5, 3.6, 5];
  PW.RE = [
    { n: '荷包蛋', i: 'eggCooked', c: ['eggK'], tr: 1, p: 'puff' }, { n: '香蕉牛奶', i: 'frappe', c: ['bmilk'], tr: 1, p: 'sun' }, { n: '起司三明治', i: 'sandwich', c: ['bread', 'chzC'], tr: 1, p: 'nut' }, { n: '蔬菜沙拉', i: 'salad', c: ['tomC', 'cabC'], tr: 1, p: 'pea' },
    { n: '熱狗堡', i: 'hotDog', c: ['bag', 'sauK', 'oniC'], tr: 2, p: 'spike' }, { n: '蘑菇濃湯', i: 'bowlSoup', c: ['soup'], tr: 2, p: 'scare' }, { n: '起司漢堡', i: 'burgerCheese', c: ['bun', 'meatK', 'chzC'], tr: 2, p: 'chomp' },
    { n: '鮭魚壽司', i: 'makiSalmon', c: ['riceK', 'fishC'], tr: 3, p: 'ice' }, { n: '瑪格麗特披薩', i: 'pizza', c: ['pizza'], tr: 3, p: 'torch' }, { n: '烤雞大餐', i: 'turkey', c: ['turK', 'cabC', 'tomC'], tr: 3, p: 'fume' },
    { n: '草莓蛋糕', i: 'cakeBirthday', c: ['cake', 'str'], tr: 4, p: 'hypno' }, { n: '烤串套餐', i: 'skewerVegetables', c: ['skew', 'riceK'], tr: 4, p: 'three' }, { n: '豪華雙層堡', i: 'burgerDouble', c: ['bun', 'meatK', 'meatK', 'bacK', 'chzC', 'tomC'], tr: 5, p: 'cherry' }, { n: '海鮮燉飯套餐', i: 'panStew', c: ['stew', 'eggK', 'tomC', 'cabC'], tr: 5, p: 'cat' },
    { n: '草莓聖代', i: 'sundae', c: ['smilk', 'ban'], tr: 2, ty: 'spd' }, { n: '培根蛋早餐', i: 'plateDinner', c: ['bacK', 'eggK'], tr: 2, ty: 'crit' }, { n: '潛艇堡', i: 'sub', c: ['bag', 'cabC', 'tomC', 'chzC'], tr: 3, ty: 'hp' }, { n: '墨西哥塔可', i: 'taco', c: ['meatK', 'cabC', 'tomC'], tr: 3, ty: 'atk' }, { n: '草莓鬆餅', i: 'pancakes', c: ['pcake', 'str'], tr: 3, ty: 'skl' }];
  // ---------- 玩家投擲（楓之谷技能的投射物）。base＝沒吃東西時丟飛刀；最多同時保存兩種技能，同一種最多吃 5 次 ----------
  //  m 倍率、k 投射物、h 命中特效、u 音效、n 發數、pc 穿透、a 爆炸範圍、sl 減速、kb 撞退、ch 魅惑、gold 掉錢、r 第一次吃的射程；nm 按鍵名稱、ds 說明
  PW.ME = { base: { m: 1, k: 't_star', h: 'h_star', u: 'u_base', kb: 5, r: 600, nm: '飛刀', ds: '一次打 1 隻' }, puff: { m: 0.62, k: 't_two', h: 'h_star', u: 'u_star', n: 2, r: 700, nm: '飛鏢', ds: '連丟 2 發' }, sun: { m: 1, k: 't_coin', h: 'h_coin', u: 'u_coin', gold: 1, r: 700, nm: '楓幣', ds: '打中會掉金幣' }, nut: { m: 0.95, k: 'b_nut', h: 'h_nut', u: 'u_nut', kb: 34, shield: 1, r: 650, nm: '堅果', ds: '撞退怪物，自己少受 60% 傷害' }, pea: { m: 0.42, k: 't_arrow', h: 'h_arrow', u: 'u_pea', n: 3, r: 750, nm: '連箭', ds: '連射 3 箭' },
    spike: { m: 0.8, k: 't_mine', h: 'h_mine', u: 'u_mine', a: 95, sl: 1.5, r: 600, nm: '地雷', ds: '範圍爆炸＋減速' }, scare: { m: 0.85, k: 't_big', h: 'h_big', u: 'u_big', pc: 4, r: 800, nm: '手裏劍', ds: '貫穿' }, chomp: { m: 1.7, k: 't_magic', h: 'h_magic', u: 'u_magic', r: 460, nm: '重擊', ds: '射程短，單發最痛' }, ice: { m: 0.95, k: 'b_ice', h: 'h_ice', u: 'u_ice', sl: 3, pc: 1, r: 700, nm: '冰彈', ds: '減速 3 秒、貫穿' }, torch: { m: 1.05, k: 't_fire', h: 'h_fire', u: 'u_fire', a: 85, r: 700, nm: '火箭', ds: '小範圍爆炸' },
    fume: { m: 0.8, k: 't_poison', h: 'h_poison', u: 'u_poison', a: 150, sl: 1, r: 600, nm: '毒球', ds: '大範圍＋減速' }, hypno: { m: 1, k: 'b_love', h: 'h_love', u: 'u_love', ch: 0.55, r: 700, nm: '愛心', ds: '55% 讓怪物往回走' }, three: { m: 0.85, k: 't_holy', h: 'h_holy', u: 'u_holy', both: 1, r: 700, nm: '聖箭', ds: '同時打上下兩層' }, cherry: { m: 1.15, k: 't_bomb', h: 'h_bomb', u: 'u_bomb', a: 115, r: 750, nm: '炸彈', ds: '大爆炸' }, cat: { m: 0.62, k: 't_egg', h: 'h_egg', u: 'h_gun', n: 2, home: 1, r: 800, nm: '追蹤', ds: '2 發自動追蹤兩層' } };
  PW.EMAX = 5; PW.KMAX = 2;   // 同一種最多吃幾次、技能最多幾種
  PW.MP = [0, 0.05, 0.09, 0.13, 0.17, 0.22]; PW.MA = [0, 0.015, 0.025, 0.035, 0.05, 0.065]; PW.MR = 0.2; PW.MB = 0.1; PW.MZ = 10; PW.MF = 0.5; PW.ME2 = 0.2;   // 每吃一次：技能傷害、輔助加成（依星數）；射程、爆炸範圍；鬆餅每幾顆星多丟 1 發；MF 多貫穿的每一隻傷害剩多少、ME2 多丟的每發傷害比例
  // ---------- 頭目專屬技能（第 1～10 隻）：先舉手預告 1.4 秒，再放招 ----------
  PW.BSK = ['蝸牛衝撞', '樹根纏繞', '菇菇大跳', '黏液噴灑', '劇毒孢子', '硬殼防禦', '九尾狐火', '暗影步', '烈焰吐息', '時間停止'];
  PW.EAT = {}; PW.RE.forEach(function (r, i) { if (r.p) PW.EAT[r.p] = i; });
  // 品質：星數門檻與威力。完美（五星）一份＝一星 12 份
  PW.STAR = [0, 40, 62, 80, 93]; PW.POW = [0, 1, 2, 4, 7, 12]; PW.QN = ['', '普通', '不錯', '美味', '極品', '完美'];
  PW.starOf = function (q) { var s = 1; for (var i = 1; i < 5; i++) if (q >= PW.STAR[i]) s = i + 1; return s; };
  // ---------- 廚房配置：20 個食材箱，三樓 14 個、二樓 6 個 ----------
  var ST = PW.ST = []; function add(t, x, f, k, w) { ST.push({ i: ST.length, t: t, x: x, f: f, k: k, w: w || 44 }); }   // w＝櫃子寬
  ['egg', 'tom', 'cab', 'ban', 'milk', 'bread', 'chz', 'bac', 'str', 'mus', 'oni', 'bun', 'meat', 'rice'].forEach(function (k, i) { add('crate', 14 + i * 26.4, 3, k); }); [434, 491, 548].forEach(function (x) { add('board', x, 3, 0, 57); }); add('blend', 588, 3, 0, 24);
  ['fish', 'flour', 'bag', 'sau', 'tur', 'pap'].forEach(function (k, i) { add('crate', 16 + i * 27.5, 2, k); }); [['oven', 222], ['oven', 266], ['pot', 310], ['pot', 354], ['pan', 444], ['pan', 488], ['pan', 532], ['plates', 575]].forEach(function (a) { add(a[0], a[1], 2); });
  [['trash', 20], ['blend', 60], ['counter', 100], ['counter', 140], ['season', 220], ['counter', 260], ['counter', 300], ['counter', 340]].forEach(function (a) { add(a[0], a[1], 1, 0, 40); }); [434, 470, 506, 542, 578].forEach(function (x) { add('pass', x, 1); }); add('rack', 387, 1, 0, 50);   // 備料架：切好的 8 種各放 20 份（放在最後面，舊紀錄的編號才不會跑掉）
  // 一份要切幾刀：照食材大小；揉一份麵團要搖幾下
  PW.CUTN = { tom: 6, cab: 10, chz: 4, mus: 4, oni: 8, fish: 6, pap: 8 }; PW.KNN = 4;
  // 每樣東西是怎麼來的、一份料理的食材費
  PW.SRC = (function () { var o = {}; Object.keys(PW.CUT).forEach(function (a) { o[PW.CUT[a]] = [a]; }); Object.keys(PW.DEV).forEach(function (d) { PW.DEV[d].make.forEach(function (m) { o[m[1]] = m[0]; }); }); return o; })();
  PW.raws = function (k) { return PW.SRC[k] ? [].concat.apply([], PW.SRC[k].map(PW.raws)) : [k]; }; PW.RE.forEach(function (r) { r.co = [].concat.apply([], r.c.map(PW.raws)).reduce(function (a, k) { return a + PW.PR[k]; }, 0); });
  // ---------- 植物 ----------
  //  g：進化階段圖；d 傷害、cd 間隔、hp、r 射程、b 子彈；kind 決定打法
  PW.PL = {
    pea: { n: ['豌豆射手', '雙發射手', '機槍射手', '狙擊射手'], c: 100, hp: 110, d: 15, cd: 1.35, b: 'b_pea', kind: 'shot', sk: 'multi', s: '直線射擊，進化後一次射更多發' },
    sun: { n: ['太陽花', '雙子太陽花', '堅果太陽花', '超級太陽花'], c: 75, hp: 100, d: 0, cd: 9, kind: 'sun', gv: 14, s: '定時產生金幣，吃得越好給越多' },
    nut: { n: ['堅果牆', '鐵堅果', '高堅果', '橄欖球堅果'], c: 75, hp: 900, d: 0, cd: 1, kind: 'wall', s: '血很厚，擋住怪物；進化後會反彈傷害' },
    ice: { n: ['寒冰射手', '寒冰大噴菇', '冰毀大噴菇', '終極冰噴菇'], c: 200, hp: 110, d: 30, cd: 1.45, b: 'b_ice', kind: 'shot', slow: 3, sk: 'pierce', s: '打中會減速，進化後穿透' },
    puff: { n: ['小噴菇', '雙重小噴菇', '機槍小噴菇'], c: 40, hp: 80, d: 9, cd: 1.1, r: 400, b: 'b_puff', kind: 'shot', sk: 'multi', s: '便宜，射程短' },
    chomp: { n: ['大嘴花', '豌豆大嘴花', '超級大嘴花', '究極櫻桃戰神'], c: 175, hp: 320, d: 150, cd: 5.5, r: 150, kind: 'melee', s: '一口大傷害，要慢慢嚼' },
    fume: { n: ['大噴菇', '毀滅大噴菇', '憂鬱菇', '火焰憂鬱菇'], c: 300, hp: 130, d: 38, cd: 1.5, r: 430, kind: 'fume', s: '噴霧一次打到範圍內全部怪物' },
    three: { n: ['三線射手', '暗影三線射手', '三線倭瓜'], c: 450, hp: 130, d: 79, cd: 1.4, b: 'b_pea', kind: 'both', s: '同時攻擊上下兩層' },
    spike: { n: ['地刺', '地刺王', '火焰地刺王', '黑曜石地刺'], c: 125, hp: 400, d: 14, cd: 0.9, kind: 'spike', s: '鋪在地上，怪物走過去一直受傷，也不會被咬' },
    scare: { n: ['膽小菇', '膽小大噴菇', '膽小毀滅菇'], c: 150, hp: 90, d: 26, cd: 1.6, b: 'b_puff', kind: 'shot', sk: 'pierce', s: '射程最遠、傷害高，但是很脆弱' },
    torch: { n: ['火炬樹樁', '精英火炬', '高級火炬', '史詩火炬'], c: 225, hp: 380, d: 0, cd: 1, kind: 'torch', s: '後面的豌豆、櫻桃子彈穿過去變火球，傷害加倍' },
    cherry: { n: ['櫻桃射手', '雙發櫻桃', '櫻桃機槍', '超級櫻桃射手'], c: 600, hp: 120, d: 135, cd: 1.7, b: 'b_red', kind: 'shot', aoe: 70, sk: 'multi', s: '子彈打中會爆炸，傷到旁邊' },
    hypno: { n: ['魅惑小噴菇', '魅惑大噴菇', '超級魅惑菇', '魅惑皇帝'], c: 350, hp: 110, d: 107, cd: 2.2, r: 480, b: 'b_love', kind: 'shot', charm: 1, s: '打中有機會讓怪物往回走' },
    cat: { n: ['香蒲', '寒冰香蒲', '火焰香蒲'], c: 750, hp: 120, d: 110, cd: 1.0, b: 'b_cactus', kind: 'home', s: '自動追蹤兩層的怪物，優先打最靠近城牆的怪' },
    bomb: { n: ['櫻桃炸彈'], c: 150, use: 1, d: 260, r: 180, kind: 'bomb', s: '馬上爆炸，炸掉附近一整片' },
    jala: { n: ['火爆辣椒'], c: 175, use: 1, d: 220, kind: 'lane', s: '燒光這一層所有怪物' },
    frost: { n: ['寒冰菇'], c: 125, use: 1, d: 30, kind: 'freeze', s: '兩層怪物全部凍住 5 秒' },
    doom: { n: ['毀滅菇'], c: 350, use: 1, d: 700, r: 380, kind: 'bomb', s: '超大爆炸，這一格 30 秒不能種' },
    squash: { n: ['倭瓜'], c: 75, use: 1, d: 420, r: 170, kind: 'squash', s: '跳起來壓扁最近的怪物' },
    mine: { n: ['土豆地雷'], c: 40, use: 1, d: 380, r: 85, kind: 'mine', s: '埋 10 秒後，怪物踩到就爆炸' },
    // ---------- 融合植物（fu＝1）。數值以「同等級時不輸給兩株材料加起來」為準（用 build/fcmp.js 逐階比對過） ----------
    fgat: { fu: 1, n: ['究極櫻桃射手'], c: 1200, hp: 120, d: 225, cd: 1.5, b: 'b_red', kind: 'shot', aoe: 106, af: 1, ns: 4, s: '一次射 4 顆，爆炸範圍內傷害不減' },
    fsunp: { fu: 1, n: ['豌豆向日葵'], c: 175, hp: 110, d: 75, cd: 5, b: 'b_sun', kind: 'shot', sk: 'multi', gv: 14, gc: 9, gh: 0.2, s: '射陽光子彈，打中掉金幣；也會定時產生金幣' },
    frain: { fu: 1, n: ['魅惑膽小菇'], c: 500, hp: 110, d: 125, cd: 1.5, b: 'b_c1', kind: 'shot', charm: 1, far: 1, s: '隨機射 7 種顏色，7 色打滿一定魅惑' },
    fgloom: { fu: 1, n: ['寒冰憂鬱菇'], c: 425, hp: 145, d: 46, cd: 1.5, r: 430, kind: 'fume', ice: 20, s: '冰霧打到全部怪物並減速，打 5 次就結凍' },
    ftt: { fu: 1, n: ['三線火炬樹樁'], c: 675, hp: 420, d: 85, cd: 1.4, b: 'b_pea', aoe: 34, kind: 'torch', spl: 1, s: '自己也會射上下兩層；豌豆、櫻桃子彈穿過去，1 顆變 3 顆火球' },
    fsqt: { fu: 1, n: ['窩炬'], c: 300, hp: 380, d: 0, cd: 1, kind: 'torch', jmp: 60, s: '子彈穿過去變火球，每點燃一定數量就跳出火焰倭瓜，等級越高越快' },
    fgear: { fu: 1, n: ['三線地刺射手'], c: 575, hp: 400, d: 79, cd: 1.5, b: 'b_gear', kind: 'gear', s: '上下兩層射貫穿齒輪；地面會刺，不會被咬' },
    fpnut: { fu: 1, n: ['豌豆堅果'], c: 175, hp: 1000, d: 20, cd: 1.5, b: 'b_nut', kind: 'shot', sk: 'multi', pc: 99, wl: 1, s: '血很厚，同時射出會貫穿的堅果' },
    ffnut: { fu: 1, n: ['火焰高堅果'], c: 250, hp: 1050, d: 45, cd: 1, kind: 'wall', wl: 1, brn: 1, s: '血很厚，咬它的怪物會被燒傷' },
    fcch: { fu: 1, n: ['櫻桃大嘴花'], c: 325, hp: 320, d: 150, cd: 5.5, r: 150, kind: 'melee', bom: 1.6, s: '咬下去的時候發生櫻桃爆炸' },
    fidoom: { n: ['寒冰毀滅菇'], c: 475, use: 1, d: 700, kind: 'idoom', s: '炸全場再結凍 5 秒，10 秒內不出新怪；這格 30 秒不能種' },
    fjsq: { n: ['火爆窩瓜'], c: 250, use: 1, d: 420, r: 170, kind: 'squash', ln: 220, s: '壓扁最近的怪物，再燒光這一層' },
    gift: { n: ['驚喜禮盒'], c: 100, use: 1, kind: 'gift', s: '打開變成隨機一種植物，可能是高級植物' }
  };
  // 融合配方：[材料, 要第幾階, 材料, 要第幾階]。一次性植物當材料＝直接付它的價錢
  PW.FU = { fgat: ['cherry', 3, 'cherry', 2], fsunp: ['pea', 0, 'sun', 0], frain: ['hypno', 0, 'scare', 0], fgloom: ['fume', 2, 'frost', 0], ftt: ['three', 0, 'torch', 0], fsqt: ['torch', 0, 'squash', 0], fgear: ['spike', 0, 'three', 0], fpnut: ['pea', 0, 'nut', 0], ffnut: ['nut', 2, 'jala', 0], fcch: ['chomp', 0, 'bomb', 0] };
  PW.GIFT = ['pea', 'sun', 'bomb', 'nut', 'mine', 'chomp', 'puff', 'fume', 'hypno', 'scare', 'frost', 'doom', 'squash', 'three', 'jala', 'spike', 'torch'];   // 禮盒會開出的植物（同原包的基本植物）
  // 每種植物吃哪些主食：融合植物兩種材料的主食都吃
  PW.EATS = {}; Object.keys(PW.PL).forEach(function (k) { var F = PW.FU[k], L = F ? [F[0], F[2]] : [k]; PW.EATS[k] = L.filter(function (z, i) { return PW.EAT[z] != null && L.indexOf(z) === i; }).map(function (z) { return PW.EAT[z]; }); if (F) PW.EAT[k] = PW.EATS[k].slice().sort(function (a, b) { return PW.RE[b].tr - PW.RE[a].tr; })[0]; });
  PW.PORD = ['puff', 'sun', 'nut', 'pea', 'spike', 'scare', 'chomp', 'ice', 'torch', 'fume', 'hypno', 'three', 'cherry', 'cat', 'mine', 'squash', 'frost', 'bomb', 'jala', 'doom', 'fjsq', 'fidoom', 'gift'];   // 全部一開始就能種
  PW.EV = [1, 5, 11, 18]; PW.EVS = 3;   // 進化等級；18 級以後每 3 級再進化一次，沒有上限
  PW.rank = function (lv) { var s = 0; PW.EV.forEach(function (l, i) { if (lv >= l) s = i; }); return lv >= 18 ? 3 + Math.floor((lv - 18) / PW.EVS) : s; }; PW.evLv = function (r) { return r < 4 ? PW.EV[r] : 18 + PW.EVS * (r - 3); };
  // ---------- 進化技能：r＝進化幾次（二階＝1），沒有上限，越進化越強（機率、時間、距離有上限，才不會無限定住）。r<1 沒有；融合植物一融合就有（究極櫻桃射手除外） ----------
  function cap(v, m) { return Math.min(m, v); }
  PW.EVO = {
    puff: function (r) { return { sp: { n: 1 + r, r: 90 + 8 * r, m: cap(0.45 + 0.05 * r, 1) } }; },
    pea: function (r) { return { pc: r }; },
    cherry: function (r) { return { sn: { c: cap(0.15 + 0.05 * r, 0.6), t: cap(0.8 + 0.1 * r, 2) } }; },
    ice: function (r) { return { fr: { c: cap(0.12 + 0.04 * r, 0.5), t: cap(1.2 + 0.15 * r, 3) } }; },
    scare: function (r) { return { two: cap(0.55 + 0.08 * r, 1.5) }; },
    fume: function (r) { return { po: { d: 0.2 + 0.05 * r, t: cap(4 + 0.3 * r, 10) } }; },
    three: function (r) { return { cb: Math.floor((r + 1) / 2), m: 0.5 }; },
    spike: function (r) { return { kb: { c: cap(0.3 + 0.03 * r, 0.7), d: cap(24 + 5 * r, 90) } }; },
    hypno: function (r) { return { al: { t: cap(4 + 0.5 * r, 12), m: 1 + 0.15 * r } }; },
    cat: function (r) { return { nr: Math.floor(r / 3) }; },
    torch: function (r) { return { tk: { r: 36 + 5 * r, d: cap(12 + 3 * r, 60) } }; },
    sun: function (r) { return { au: cap(0.17 + 0.03 * r, 0.6), n: r > 4 ? 2 : 1 }; },
    nut: function (r) { return { ah: 0.35 + 0.05 * r, n: r > 4 ? 2 : 1, ps: { d: cap(50 + 10 * r, 200), t: Math.max(2, 5 - 0.25 * r) } }; },
    fgat: function (r) { return { ln: 1 + Math.floor((r - 1) / 3), m: 0.4, cr: 0.08 + 0.02 * r }; },
    fsunp: function (r) { return { tb: { t: 2.2, k: 1.2 + 0.2 * r, r: 70 + 6 * r } }; },
    ftt: function (r) { return { as: cap(0.08 * r, 1.2), cb: cap(Math.floor((r + 1) / 2), 6), nb: cap(3 + Math.ceil(r / 2), 10) }; },
    fsqt: function (r) { return { jm: Math.max(15, Math.round(60 / (1 + 0.12 * r))), cb: cap(1 + Math.floor((r + 1) / 2), 7) }; },
    fgear: function (r) { return { gk: { c: cap(0.2 + 0.04 * r, 0.7), d: cap(20 + 4 * r, 80), s: cap(1.5 + 0.2 * r, 5) } }; },
    fpnut: function (r) { return { pc: 3 + 2 * r, cb: cap(Math.floor((r + 1) / 2), 6) }; },
    ffnut: function (r) { return { bn: { c: cap(0.35 + 0.06 * r, 0.9), n: 1 + r, d: 0.5 + 0.1 * r, t: cap(4 + 0.3 * r, 10), k: cap(20 + 4 * r, 90) } }; },
    fcch: function (r) { return { bk: { n: 2 + r, d: cap(30 + 6 * r, 140) } }; },
    fgloom: function (r) { return { dz: { r: 60 + 8 * r, t: cap(6 + 0.8 * r, 16), h: cap(1 + 0.1 * r, 3) } }; }
  };
  var EC = {}; PW.evo = function (k, r) { var f = PW.EVO[k]; if (!f || r < 1 && (!PW.PL[k].fu || k === 'fgat')) return null; var id = k + r; return EC[id] || (EC[id] = f(r)); };
  // 說明文字（帶目前的數字）
  PW.evoT = function (k, r) { var e = PW.evo(k, r); if (!e) return ''; var p = function (v) { return Math.round(v * 100) + '%'; }, s = function (v) { return (+v.toFixed(1)) + ' 秒'; }; return { puff: function () { return '擴散：孢子再彈到 ' + e.sp.n + ' 隻，傷害 ' + p(e.sp.m); }, pea: function () { return '穿透：每發可打 ' + (e.pc + 1) + ' 隻'; }, cherry: function () { return '震暈：' + p(e.sn.c) + ' 機率，' + s(e.sn.t); }, ice: function () { return '冰凍：' + p(e.fr.c) + ' 機率，' + s(e.fr.t); }, scare: function () { return '同時打兩層，另一層傷害 ' + p(e.two) + '；最靠近城牆的是頭目時全部打牠'; }, ftt: function () { return '攻速 +' + p(e.as) + '，連擊多 ' + e.cb + ' 發，1 顆變 ' + e.nb + ' 顆火球'; }, fsqt: function () { return '每 ' + e.jm + ' 顆跳出倭瓜，連壓 ' + e.cb + ' 次'; }, fgear: function () { return p(e.gk.c) + ' 機率擊退並緩速 ' + s(e.gk.s); }, fpnut: function () { return '堅果貫穿 ' + (e.pc + 1) + ' 隻，連擊多 ' + e.cb + ' 發'; }, ffnut: function () { return '咬它的怪 ' + p(e.bn.c) + ' 機率被燒到跳開，波及 ' + e.bn.n + ' 隻，持續燒 ' + s(e.bn.t); }, fcch: function () { return '爆炸擊退 ' + e.bk.n + ' 隻'; }, fume: function () { return '中毒：每秒 ' + p(e.po.d) + ' 傷害，' + s(e.po.t); }, three: function () { return '連擊：每次多射 ' + e.cb + ' 發'; }, spike: function () { return '擊退：' + p(e.kb.c) + ' 機率'; }, hypno: function () { return '被魅惑的怪會反過來打怪物 ' + s(e.al.t); }, cat: function () { return '鎖定最靠近廚房的怪，越近發射越多（最多多 ' + (3 + e.nr) + ' 發）'; }, torch: function () { return '火球擊退附近怪物'; }, sun: function () { return '附近植物爆擊率、攻速 +' + p(e.au); }, nut: function () { return '附近植物生命 +' + p(e.ah) + '；每 ' + s(e.ps.t) + '推開怪物'; }, fgat: function () { return '連擊：每發多打 ' + e.ln + ' 次，爆擊 +' + p(e.cr); }, fsunp: function () { return '打中 2.2 秒後爆炸，' + p(e.tb.k) + ' 範圍傷害'; }, fgloom: function () { return '打 5 次結凍一小片，' + s(e.dz.t) + '內要靠其他怪物解凍'; } }[k](); };
  // 圖只到最終型態，之後用 +1、+2 表示：form＝哪一張圖、plus＝超過最終型態幾次
  PW.form = function (k, r) { return PW.PL[k].fu ? 0 : Math.min(r, PW.PL[k].n.length - 1); }; PW.plus = function (k, r) { return Math.max(0, r - PW.form(k, r)); }; PW.fname = function (k, r) { var u = PW.plus(k, r); return PW.PL[k].n[PW.form(k, r)] + (u ? '+' + u : ''); };
  PW.lvOf = function (n) { return 1 + Math.floor(Math.pow(n / 1.6, 1 / 1.7) + 1e-9); }; PW.needOf = function (lv) { return 1.6 * Math.pow(lv - 1, 1.7); };
  // ---------- 怪物：每 5 波換一批；[代號, 名稱, 血, 速度, 攻擊, 飛] ----------
  var m = PW.MOB = {}; function M(k, n, h, s, a, f) { m[k] = { n: n, h: h, s: s, a: a, f: f ? 1 : 0 }; }
  M('snail', '嫩寶', .8, 24, .7); M('bluesnail', '藍寶', 1, 26, .8); M('shroom', '菇菇寶貝', 1, 28, .9); M('redsnail', '紅寶', 1.2, 27, 1); M('stump', '木妖', 1.4, 24, 1); M('210100', '綠水靈', 1, 32, .9); M('mush', '菇菇仔', 1.1, 30, 1);
  M('pig', '肥肥', 1.2, 34, 1); M('ribbonpig', '緞帶肥肥', 1.3, 36, 1); M('1110101', '黑木妖', 1.8, 22, 1.1); M('greenmushroom', '綠菇菇', 1.2, 30, 1); M('1210103', '泡泡魚', 1, 36, 1); M('2220100', '藍菇菇', 1.3, 31, 1.1); M('2300100', '吸血蝙蝠', .6, 46, .8, 1);
  M('2130103', '小青蛇', .8, 48, 1); M('2110200', '刺菇菇', 1.4, 30, 1.3); M('1140100', '幽靈木妖', 1.7, 26, 1.1); M('2230101', '殭屍菇菇', 1.6, 27, 1.2); M('2230102', '野豬', 1.3, 44, 1.2); M('3230307', '啾啾鳥', .7, 50, .8, 1);
  M('2230100', '邪眼', 1.6, 30, 1.2); M('2230104', '綠色搗蛋精', 1.2, 40, 1); M('5200000', '小哨兵', .8, 46, 1); M('3000005', '褐色泰迪熊', 1.4, 32, 1.1); M('3230400', '打鼓兔', 1.2, 40, 1); M('3210206', '赫利', .8, 48, .9, 1);
  M('3210100', '火焰野豬', 1.4, 46, 1.3); M('3110100', '鱷魚', 2, 28, 1.4); M('3210800', '猴子', 1.1, 48, 1.1); M('3230100', '詛咒之眼', 1.7, 32, 1.3); M('3230200', '星光精靈', 1.2, 36, 1.2); M('5400000', '小企鵝', 1, 44, 1);
  M('3230305', '玩具木馬', 1.8, 40, 1.3); M('4230101', '殭屍猴子', 1.4, 48, 1.3); M('3230303', '普羅佩利', .8, 52, 1, 1); M('4230105', '食人花', 1.6, 26, 1.6); M('4130100', '銅飛龍', 2, 36, 1.4); M('4230103', '鐵甲豬', 2.2, 38, 1.3);
  M('4230106', '月光精靈', 1.4, 38, 1.3); M('4230125', '骷髏犬', 1.2, 56, 1.3); M('4230104', '克朗蟹', 2, 34, 1.4); M('5130101', '石巨人', 3.4, 22, 2); M('5120500', '灰熊', 2.2, 36, 1.6); M('5300100', '瑪勒迪', 1, 50, 1.1, 1);
  M('5150001', '骷髏士兵', 1.8, 38, 1.5); M('5130102', '黑石巨人', 3.6, 23, 2.1); M('5130100', '飛龍', 2, 40, 1.5); M('6130100', '紅飛龍', 2.1, 42, 1.6); M('6230602', '骷髏隊長', 2, 40, 1.7); M('6300000', '雪怪', 3.2, 30, 2);
  M('7130100', '牛魔王', 3, 34, 2); M('8140200', '時鐘怪', 2, 42, 1.6); M('6230601', '黑飛龍', 2.3, 44, 1.7); M('8140001', '哈普', 1.3, 54, 1.3, 1); M('7130101', '牛魔槍兵', 2.8, 38, 2); M('7130010', '死亡泰迪熊', 3, 34, 2);
  M('8141000', '幽靈維京人', 3.6, 32, 2.4); M('8143000', '冷酷幻影懷錶', 2.6, 42, 2); M('8150000', '蝙蝠魔', 3, 38, 1.8, 1); M('8170000', '塔納托斯', 4, 30, 2.4);
  M('z_norm', '殭屍', 1.4, 20, 1.4); M('z_cone', '路障殭屍', 2.6, 20, 1.4); M('z_bucket', '鐵桶殭屍', 4.4, 20, 1.4); M('z_door', '鐵門殭屍', 3.6, 18, 1.4); M('z_paper', '讀報殭屍', 2, 18, 1.6); M('z_pole', '撐竿跳殭屍', 1.8, 44, 1.3); M('z_foot', '橄欖球殭屍', 5, 40, 2); M('z_drive', '雪橇車殭屍', 4.5, 34, 40); M('z_jack', '舞王殭屍', 3, 26, 1.6); M('z_pea', '豌豆殭屍', 1.8, 20, 1.2); M('z_nut', '堅果殭屍', 5, 18, 1.2);
  PW.TIER = [['snail', 'bluesnail'], ['shroom', 'redsnail', 'bluesnail'], ['stump', '210100', 'mush'], ['pig', 'ribbonpig', '1110101'], ['greenmushroom', '1210103', '2220100', '2300100'], ['2130103', '2110200', '1140100', '2300100'], ['2230101', '2230102', '3230307'], ['2230100', '2230104', '5200000'], ['3000005', '3230400', '3210206'], ['3210100', '3110100', '3210800'], ['3230100', '3230200', '5400000'], ['3230305', '4230101', '3230303'], ['4230105', '4130100', '4230103'], ['4230106', '4230125', '4230104'], ['5130101', '5120500', '5300100'], ['5150001', '5130102', '5130100'], ['6130100', '6230602', '6300000'], ['7130100', '8140200', '6230601', '8140001'], ['7130101', '7130010', '8140001'], ['8141000', '8143000', '8150000', '8170000']];
  // 原著血量（Mob.wz maxHP；王用挑戰模式與本體的數值）。殭屍不是楓之谷怪物，血量跟著波次算
  PW.OHP = { 'snail': 8, 'bluesnail': 15, 'shroom': 20, 'redsnail': 40, 'stump': 40, '210100': 50, 'mush': 80, 'pig': 75, 'ribbonpig': 120, '1110101': 250, 'greenmushroom': 250, '1210103': 240, '2220100': 350, '2300100': 300, '2130103': 285, '2110200': 300, '1140100': 330, '2230101': 500, '2230102': 550, '3230307': 800, '2230100': 720, '2230104': 780, '5200000': 600, '3000005': 950, '3230400': 950, '3210206': 1350, '3210100': 1000, '3110100': 1200, '3210800': 1500, '3230100': 1250, '3230200': 1300, '5400000': 1400, '3230305': 1920, '4230101': 1800, '3230303': 1700, '4230105': 2100, '4130100': 2700, '4230103': 2200, '4230106': 2500, '4230125': 2450, '4230104': 3000, '5130101': 4000, '5120500': 4800, '5300100': 4000, '5150001': 4600, '5130102': 4800, '5130100': 3200, '6130100': 6000, '6230602': 7500, '6300000': 11000, '7130100': 15000, '8140200': 15000, '6230601': 13000, '8140001': 27000, '7130101': 18000, '7130010': 32000, '8141000': 50000, '8143000': 60000, '8150000': 100000, '8170000': 70000, '9500337': 2000, '9500338': 7000, 'mushmom': 20000, 'kingslime': 8000, '6300005': 35000, '9500342': 25000, '9500348': 89000, '9500343': 125000, '9500359': 3700000, '9500362': 23000000 };
  PW.ZB = [['z_norm'], ['z_norm', 'z_cone'], ['z_norm', 'z_cone', 'z_pole'], ['z_cone', 'z_paper', 'z_pea'], ['z_bucket', 'z_pole', 'z_pea'], ['z_door', 'z_paper', 'z_nut'], ['z_bucket', 'z_foot', 'z_jack'], ['z_nut', 'z_foot', 'z_drive'], ['z_jack', 'z_drive', 'z_door'], ['z_foot', 'z_drive', 'z_jack', 'z_nut']];
  PW.BOSS = [['9500337', '紅蝸牛王'], ['9500338', '樹妖王'], ['mushmom', '菇菇王'], ['kingslime', '超級綠水靈'], ['6300005', '殭屍菇菇王'], ['9500342', '螃蟹王'], ['9500348', '九尾狐'], ['9500343', '阿里沙'], ['9500359', '馬農'], ['9500362', '帕普拉圖斯']];
})(typeof window !== 'undefined' ? window : globalThis);
