// ==========================================================================
// 植物戰爭：音樂 15 首、音效 96 種（全部是真實錄音）。手機要碰一下螢幕才能出聲
// ==========================================================================
(function () {
  var PW = window.PW = window.PW || {}, C = null, mg, sg, B = {}, raw = null, more = [], el = null, src = null, cur = null, want = null, loops = {}, lastT = {}, opt = { m: 0.15, s: 0.15 };
  try { Object.assign(opt, JSON.parse(localStorage.getItem('pw_vol2') || '{}')); } catch (e) { }
  PW.vol = function (k, v) { if (v != null) { opt[k] = v; try { localStorage.setItem('pw_vol2', JSON.stringify(opt)); } catch (e) { } if (C) { mg.gain.value = opt.m; sg.gain.value = opt.s; } } return opt[k]; };
  PW.sndLoad = function (buf, J, off) { raw = { b: buf, J: J, o: off }; if (C) decode(); };
  PW.sndAdd = function (buf, J, off) { more.push({ b: buf, J: J, o: off }); if (C) dec2(); };
  function dec2() { more.splice(0).forEach(function (r) { Object.keys(r.J).forEach(function (k) { var a = r.J[k]; C.decodeAudioData(r.b.slice(r.o + a[0], r.o + a[0] + a[1]), function (b) { B[k] = b; }, function () { }); }); }); }
  function decode() { dec2(); if (!raw || raw.d) return; raw.d = 1; Object.keys(raw.J).forEach(function (k) { var a = raw.J[k]; C.decodeAudioData(raw.b.slice(raw.o + a[0], raw.o + a[0] + a[1]), function (b) { B[k] = b; }, function () { }); }); }
  function unlock() { try { if (!C) { C = new (window.AudioContext || window.webkitAudioContext)(); mg = C.createGain(); sg = C.createGain(); mg.gain.value = opt.m; sg.gain.value = opt.s; mg.connect(C.destination); sg.connect(C.destination); el = new Audio(); el.loop = true; el.playsInline = true; el.crossOrigin = 'anonymous'; src = C.createMediaElementSource(el); src.connect(mg); decode(); } if (C.state !== 'running') C.resume(); if (want && want !== cur) play(want); else if (el && cur && el.paused && !document.hidden) el.play().catch(function () { }); } catch (e) { console.warn(e); } }
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(function (k) { window.addEventListener(k, unlock, true); });
  document.addEventListener('visibilitychange', function () { if (!C) return; if (document.hidden) { el.pause(); C.suspend && C.suspend(); } else { C.resume && C.resume(); if (cur) el.play().catch(function () { }); } });
  function play(k) { cur = k; el.src = 'bgm-' + k + '.mp3?v=1'; el.loop = !/^(end)$/.test(k); el.play().catch(function () { cur = null; }); }
  PW.bgm = function (k) { if (want === k) return; want = k; if (C) play(k); };
  // 音效：g 音量、r 音高；同一個音效 60 毫秒內不重複
  PW.snd = function (k, g, r) { if (!C || !B[k] || opt.s <= 0) return; var n = performance.now(); if (lastT[k] && n - lastT[k] < 60) return; lastT[k] = n; var s = C.createBufferSource(), a = C.createGain(); s.buffer = B[k]; s.playbackRate.value = r || 1; a.gain.value = g == null ? 0.8 : g; s.connect(a).connect(sg); s.start(); };
  PW.hasSnd = function (k) { return !!B[k]; };
  PW.any = function (L, g) { PW.snd(L[Math.floor(Math.random() * L.length)], g, 0.94 + Math.random() * 0.12); };
  PW.loop = function (k, v) { if (!C || !B[k]) return; var L = loops[k]; if (v > 0) { if (!L) { L = loops[k] = { s: C.createBufferSource(), g: C.createGain() }; L.s.buffer = B[k]; L.s.loop = true; L.g.gain.value = 0; L.s.connect(L.g).connect(sg); L.s.start(); } L.g.gain.setTargetAtTime(v, C.currentTime, 0.1); } else if (L) { delete loops[k]; L.g.gain.setTargetAtTime(0, C.currentTime, 0.08); setTimeout(function () { try { L.s.stop(); } catch (e) { } }, 500); } };
  PW.sndInfo = function () { return { n: Object.keys(B).length, st: C && C.state, bgm: cur }; };
})();
