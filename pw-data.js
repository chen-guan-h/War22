// ==========================================================================
// 植物戰爭：資料表（植物、怪物、波次、食材、料理、廚房配置）
// ==========================================================================
(function (root) {
  var PW = root.PW = root.PW || {};
  // ---------- 地圖：四層。上面兩層是廚房，下面兩層左邊種植物、右邊是怪物進攻區 ----------
  PW.W = 1500; PW.FL = { 4: 178, 3: 352, 2: 556, 1: 760 }; PW.H = 830;
  PW.LANE = [2, 1];   // 0＝第二層、1＝第一層
  PW.SX = function (i) { return 78 + (i % 10) * 62; }; PW.SL = function (i) { return i < 10 ? 0 : 1; };   // 種植格：每層 10 格
  PW.ROPES = [{ x: 850, a: 4, b: 3, k: 'rope' }, { x: 1478, a: 4, b: 3, k: 'ladder' }, { x: 22, a: 3, b: 1, k: 'rope' }];
  // 中間偏右的繩子連三、四樓；最左邊的繩子從三樓一路到二樓、一樓（植物區）
  // ---------- 食材 ----------
  PW.ING = {
    egg: ['雞蛋', 'egg'], eggK: ['煎蛋', 'eggCooked'], ban: ['香蕉', 'banana'], milk: ['牛奶', 'cartonSmall'], tom: ['番茄', 'tomato'], tomC: ['番茄片', 'tomatoSlice'], cab: ['高麗菜', 'cabbage'], cabC: ['菜絲', 'cabbage', 1],
    bread: ['吐司', 'bread'], chz: ['起司', 'cheese'], chzC: ['起司片', 'cheeseCut'], bac: ['生培根', 'baconRaw'], bacK: ['煎培根', 'bacon'], str: ['草莓', 'strawberry'], mus: ['香菇', 'mushroom'], musC: ['香菇片', 'mushroomHalf'], oni: ['洋蔥', 'onion'], oniC: ['洋蔥片', 'onionHalf'],
    bun: ['漢堡包', 'loafRound'], meat: ['生肉排', 'meatRaw'], meatK: ['煎肉排', 'meatPatty'], rice: ['白米', 'bag'], riceK: ['白飯', 'riceBall'], fish: ['鮭魚', 'fish'], fishC: ['鮭魚片', 'sushiSalmon'], flour: ['麵粉', 'bagFlat'], bag: ['長棍麵包', 'loafBaguette'], sau: ['香腸', 'sausage'], sauK: ['煎香腸', 'meatSausage'],
    tur: ['生雞', 'wholerHam'], turK: ['烤雞', 'turkey'], pap: ['甜椒', 'paprika'], papC: ['甜椒圈', 'paprikaSlice'],
    bmilk: ['香蕉牛奶', 'frappe'], smilk: ['草莓冰沙', 'soda'], soup: ['蘑菇濃湯', 'bowlSoup'], pizza: ['披薩', 'pizza'], stew: ['海鮮燉飯', 'panStew'], skew: ['烤串', 'skewerVegetables'], cake: ['蛋糕', 'cake'], pcake: ['鬆餅', 'pancakes'], burnt: ['燒焦的東西', 'burnt']
  };
  PW.CUT = { tom: 'tomC', cab: 'cabC', chz: 'chzC', mus: 'musC', oni: 'oniC', fish: 'fishC', pap: 'papC' };
  // 設備：做法 [需要的東西, 做出來的]；time：[可以拿, 最佳開始, 最佳結束, 燒焦]；ask：要動手的時間（翻面、攪拌）
  PW.DEV = {
    pan: { n: '平底鍋', make: [[['egg'], 'eggK'], [['bac'], 'bacK'], [['meat'], 'meatK'], [['sau'], 'sauK'], [['flour', 'milk'], 'pcake']], time: [6.5, 8.5, 11.5, 17], ask: [[3, 5.6, '翻面']] },
    pot: { n: '湯鍋', make: [[['musC', 'oniC'], 'soup'], [['rice'], 'riceK'], [['rice', 'fishC', 'papC'], 'stew']], time: [11, 14, 19, 28], ask: [[3.5, 6.5, '攪拌'], [8.5, 11.5, '攪拌']] },
    oven: { n: '烤箱', make: [[['flour', 'tomC', 'chzC'], 'pizza'], [['tur'], 'turK'], [['meat', 'papC', 'oniC'], 'skew'], [['flour', 'egg', 'milk'], 'cake']], time: [12, 15, 18.5, 25], ask: [] },
    blend: { n: '果汁機', make: [[['ban', 'milk'], 'bmilk'], [['str', 'milk'], 'smilk']] }
  };
  // 食材價錢（從食材箱拿出來就扣錢，沒動過放回去會退）
  PW.PR = { egg: 5, ban: 4, milk: 6, bread: 5, chz: 10, tom: 8, cab: 10, bag: 5, oni: 8, sau: 13, mus: 22, bun: 5, meat: 22, rice: 12, fish: 30, flour: 26, str: 20, tur: 34, pap: 30, bac: 25 };
  // ---------- 料理：全部一開始就開放。p＝哪一種植物的主食（只有它吃）；ty＝輔助料理（每種植物都能吃，一株總共 5 份）；tr 難度 ----------
  PW.TY = { atk: ['傷害', '#ff8a5a'], spd: ['攻擊速度', '#ffc933'], hp: ['生命', '#8be36a'], crit: ['爆擊率', '#ff8fc0'], skl: ['技能', '#8fc4ff'], grow: ['成長', '#bff5a0'] };
  PW.TR = [0, 1, 1.6, 2.5, 3.6, 5];
  PW.RE = [
    { n: '荷包蛋', i: 'eggCooked', c: ['eggK'], tr: 1, p: 'puff' }, { n: '香蕉牛奶', i: 'frappe', c: ['bmilk'], tr: 1, p: 'sun' }, { n: '起司三明治', i: 'sandwich', c: ['bread', 'chzC'], tr: 1, p: 'nut' }, { n: '蔬菜沙拉', i: 'salad', c: ['tomC', 'cabC'], tr: 1, p: 'pea' },
    { n: '熱狗堡', i: 'hotDog', c: ['bag', 'sauK', 'oniC'], tr: 2, p: 'spike' }, { n: '蘑菇濃湯', i: 'bowlSoup', c: ['soup'], tr: 2, p: 'scare' }, { n: '起司漢堡', i: 'burgerCheese', c: ['bun', 'meatK', 'chzC'], tr: 2, p: 'chomp' },
    { n: '鮭魚壽司', i: 'makiSalmon', c: ['riceK', 'fishC'], tr: 3, p: 'ice' }, { n: '瑪格麗特披薩', i: 'pizza', c: ['pizza'], tr: 3, p: 'torch' }, { n: '烤雞大餐', i: 'turkey', c: ['turK', 'cabC', 'tomC'], tr: 3, p: 'fume' },
    { n: '草莓蛋糕', i: 'cakeBirthday', c: ['cake', 'str'], tr: 4, p: 'hypno' }, { n: '烤串套餐', i: 'skewerVegetables', c: ['skew', 'riceK'], tr: 4, p: 'three' }, { n: '豪華雙層堡', i: 'burgerDouble', c: ['bun', 'meatK', 'meatK', 'bacK', 'chzC', 'tomC'], tr: 5, p: 'cherry' }, { n: '海鮮燉飯套餐', i: 'panStew', c: ['stew', 'eggK', 'tomC', 'cabC'], tr: 5, p: 'cat' },
    { n: '草莓聖代', i: 'sundae', c: ['smilk', 'ban'], tr: 2, ty: 'spd' }, { n: '培根蛋早餐', i: 'plateDinner', c: ['bacK', 'eggK'], tr: 2, ty: 'crit' }, { n: '潛艇堡', i: 'sub', c: ['bag', 'cabC', 'tomC', 'chzC'], tr: 3, ty: 'hp' }, { n: '墨西哥塔可', i: 'taco', c: ['meatK', 'cabC', 'tomC'], tr: 3, ty: 'atk' }, { n: '草莓鬆餅', i: 'pancakes', c: ['pcake', 'str'], tr: 3, ty: 'skl' }];
  PW.EAT = {}; PW.RE.forEach(function (r, i) { if (r.p) PW.EAT[r.p] = i; });
  // 品質：星數門檻與威力。完美（五星）一份＝一星 12 份
  PW.STAR = [0, 40, 62, 80, 93]; PW.POW = [0, 1, 2, 4, 7, 12]; PW.QN = ['', '普通', '不錯', '美味', '極品', '完美'];
  PW.starOf = function (q) { var s = 1; for (var i = 1; i < 5; i++) if (q >= PW.STAR[i]) s = i + 1; return s; };
  // ---------- 廚房配置 ----------
  var ST = PW.ST = [], C4 = ['egg', 'tom', 'cab', 'ban', 'milk', 'bread', 'chz', 'bac', 'str', 'mus', 'oni', 'bun', 'meat', 'rice'], C5 = ['fish', 'flour', 'bag', 'sau', 'tur', 'pap'];
  function add(t, x, f, o) { ST.push(Object.assign({ i: ST.length, t: t, x: x, f: f }, o || {})); }
  C4.forEach(function (k, i) { add('crate', 74 + i * 45, 4, { k: k }); }); add('board', 712, 4); [776, 914, 978].forEach(function (x) { add('board', x, 4); }); C5.forEach(function (k, i) { add('crate', 1042 + i * 45, 4, { k: k }); }); add('board', 1324, 4); add('trash', 1390, 4);
  [76, 144].forEach(function (x) { add('oven', x, 3); }); [212, 280].forEach(function (x) { add('pot', x, 3); }); [348, 416].forEach(function (x) { add('pan', x, 3); }); add('plates', 484, 3); [552, 588, 624, 660, 696].forEach(function (x) { add('pass', x, 3); });
  add('season', 918, 3); [984, 1050, 1116].forEach(function (x) { add('counter', x, 3); }); add('pan', 1182, 3); [1248, 1314].forEach(function (x) { add('blend', x, 3); }); add('counter', 1380, 3); add('trash', 1436, 3);
  // 每樣東西是怎麼來的、一份料理的食材費
  PW.SRC = (function () { var o = {}; Object.keys(PW.CUT).forEach(function (a) { o[PW.CUT[a]] = [a]; }); Object.keys(PW.DEV).forEach(function (d) { PW.DEV[d].make.forEach(function (m) { o[m[1]] = m[0]; }); }); return o; })();
  PW.raws = function (k) { return PW.SRC[k] ? [].concat.apply([], PW.SRC[k].map(PW.raws)) : [k]; }; PW.RE.forEach(function (r) { r.co = [].concat.apply([], r.c.map(PW.raws)).reduce(function (a, k) { return a + PW.PR[k]; }, 0); });
  // ---------- 植物 ----------
  //  g：進化階段圖；d 傷害、cd 間隔、hp、r 射程、b 子彈；kind 決定打法
  PW.PL = {
    pea: { n: ['豌豆射手', '雙發射手', '機槍射手', '狙擊射手'], c: 100, hp: 110, d: 12, cd: 1.35, b: 'b_pea', kind: 'shot', sk: 'multi', s: '直線射擊，進化後一次射更多發' },
    sun: { n: ['太陽花', '雙子太陽花', '堅果太陽花', '超級太陽花'], c: 75, hp: 100, d: 0, cd: 9, kind: 'sun', gv: 14, s: '定時產生金幣，吃得越好給越多' },
    nut: { n: ['堅果牆', '鐵堅果', '高堅果', '橄欖球堅果'], c: 75, hp: 900, d: 0, cd: 1, kind: 'wall', s: '血很厚，擋住怪物；進化後會反彈傷害' },
    ice: { n: ['寒冰射手', '寒冰大噴菇', '冰毀大噴菇', '終極冰噴菇'], c: 175, hp: 110, d: 11, cd: 1.45, b: 'b_ice', kind: 'shot', slow: 3, sk: 'pierce', s: '打中會減速，進化後穿透' },
    puff: { n: ['小噴菇', '雙重小噴菇', '機槍小噴菇'], c: 40, hp: 80, d: 9, cd: 1.1, r: 300, b: 'b_puff', kind: 'shot', sk: 'multi', s: '便宜，射程短' },
    chomp: { n: ['大嘴花', '豌豆大嘴花', '超級大嘴花', '櫻桃大嘴花'], c: 150, hp: 320, d: 130, cd: 5.5, r: 110, kind: 'melee', s: '一口大傷害，要慢慢嚼' },
    fume: { n: ['大噴菇', '毀滅大噴菇', '憂鬱菇', '火焰憂鬱菇'], c: 200, hp: 130, d: 12, cd: 1.5, r: 330, kind: 'fume', s: '噴霧一次打到範圍內全部怪物' },
    three: { n: ['三線射手', '暗影三線射手', '三線倭瓜'], c: 275, hp: 130, d: 12, cd: 1.4, b: 'b_pea', kind: 'both', s: '同時攻擊上下兩層' },
    spike: { n: ['地刺', '地刺王', '火焰地刺王', '黑曜石地刺'], c: 125, hp: 400, d: 14, cd: 0.9, kind: 'spike', s: '鋪在地上，怪物走過去一直受傷，也不會被咬' },
    scare: { n: ['膽小菇', '膽小大噴菇', '膽小毀滅菇'], c: 125, hp: 90, d: 20, cd: 1.6, b: 'b_puff', kind: 'shot', sk: 'pierce', s: '射程最遠、傷害高，但是很脆弱' },
    torch: { n: ['火炬樹樁', '精英火炬', '高級火炬', '史詩火炬'], c: 175, hp: 380, d: 0, cd: 1, kind: 'torch', s: '後面的豌豆、櫻桃子彈穿過去變火球，傷害加倍' },
    cherry: { n: ['櫻桃射手', '雙發櫻桃', '櫻桃機槍', '超級櫻桃射手'], c: 325, hp: 120, d: 20, cd: 1.7, b: 'b_red', kind: 'shot', aoe: 55, sk: 'multi', s: '子彈打中會爆炸，傷到旁邊' },
    hypno: { n: ['魅惑小噴菇', '魅惑大噴菇', '超級魅惑菇', '魅惑皇帝'], c: 225, hp: 110, d: 10, cd: 2.2, r: 380, b: 'b_love', kind: 'shot', charm: 1, s: '打中有機會讓怪物往回走' },
    cat: { n: ['香蒲', '寒冰香蒲', '火焰香蒲'], c: 350, hp: 120, d: 13, cd: 1.0, b: 'b_cactus', kind: 'home', s: '自動追蹤兩層的怪物，優先打飛行怪' },
    bomb: { n: ['櫻桃炸彈'], c: 150, use: 1, d: 260, r: 130, kind: 'bomb', s: '馬上爆炸，炸掉附近一整片' },
    jala: { n: ['火爆辣椒'], c: 175, use: 1, d: 220, kind: 'lane', s: '燒光這一層所有怪物' },
    frost: { n: ['寒冰菇'], c: 125, use: 1, d: 30, kind: 'freeze', s: '兩層怪物全部凍住 5 秒' },
    doom: { n: ['毀滅菇'], c: 350, use: 1, d: 700, r: 300, kind: 'bomb', s: '超大爆炸，這一格 30 秒不能種' },
    squash: { n: ['倭瓜'], c: 75, use: 1, d: 420, r: 120, kind: 'squash', s: '跳起來壓扁最近的怪物' },
    mine: { n: ['土豆地雷'], c: 40, use: 1, d: 380, r: 60, kind: 'mine', s: '埋 10 秒後，怪物踩到就爆炸' }
  };
  PW.PORD = ['puff', 'sun', 'nut', 'pea', 'spike', 'scare', 'chomp', 'ice', 'torch', 'fume', 'hypno', 'three', 'cherry', 'cat', 'mine', 'squash', 'frost', 'bomb', 'jala', 'doom'];   // 全部一開始就能種
  PW.EV = [1, 5, 11, 18];   // 進化等級
  PW.lvOf = function (n) { return Math.min(99, 1 + Math.floor(Math.pow(n / 1.6, 1 / 1.7))); }; PW.needOf = function (lv) { return 1.6 * Math.pow(lv - 1, 1.7); };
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
  PW.ZB = [['z_norm'], ['z_norm', 'z_cone'], ['z_norm', 'z_cone', 'z_pole'], ['z_cone', 'z_paper', 'z_pea'], ['z_bucket', 'z_pole', 'z_pea'], ['z_door', 'z_paper', 'z_nut'], ['z_bucket', 'z_foot', 'z_jack'], ['z_nut', 'z_foot', 'z_drive'], ['z_jack', 'z_drive', 'z_door'], ['z_foot', 'z_drive', 'z_jack', 'z_nut']];
  PW.BOSS = [['9500337', '紅蝸牛王'], ['9500338', '樹妖王'], ['mushmom', '菇菇王'], ['kingslime', '超級綠水靈'], ['6300005', '殭屍菇菇王'], ['9500342', '螃蟹王'], ['9500348', '九尾狐'], ['9500343', '阿里沙'], ['9500359', '馬農'], ['9500362', '帕普拉圖斯']];
})(typeof window !== 'undefined' ? window : globalThis);
