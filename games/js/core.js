/* Shared: i18n, progress store, toast, sound, ad slots, piece art, level tables. */
(function (global) {
  'use strict';

  /* ---------------- i18n ---------------- */
  var STR = {
    ar: {
      site: 'ألعاب محمد',
      siteSub: 'شطرنج ودومينو',
      hubTitle: 'العب شطرنج ودومينو',
      hubLead: 'لعبتان كاملتان بمستويات، كل مستوى يفتح اللي بعده. العب على الموبايل أو الكمبيوتر، والتقدم بيتحفظ تلقائيًا.',
      chess: 'شطرنج',
      domino: 'دومينو',
      chessDesc: 'شطرنج كامل بالقواعد الرسمية: تبييت، أكل بالتجاوز، ترقية، كش مات، تعادل. عشر مستويات ضد ذكاء اصطناعي بيقوى مع كل مستوى.',
      dominoDesc: 'دومينو دبل-ستة بقواعد اللعب الرسمية: ٧ قطع لكل لاعب، السحب من المخزن، حساب النقاط، وعشر مستويات بمستوى ذكاء متزايد.',
      levels: 'مستويات',
      play: 'العب',
      continueGame: 'كمّل',
      progress: 'التقدم',
      levelN: 'المستوى',
      of: 'من',
      locked: 'مقفول',
      unlocked: 'مفتوح',
      back: 'رجوع',
      backToGames: 'كل الألعاب',
      newGame: 'لعبة جديدة',
      restart: 'من الأول',
      undo: 'تراجع',
      hint: 'تلميح',
      resign: 'استسلام',
      sound: 'الصوت',
      lang: 'EN',
      you: 'أنت',
      computer: 'الكمبيوتر',
      thinking: 'بيفكر…',
      yourTurn: 'دورك',
      level: 'المستوى',
      levelComplete: 'خلصت المستوى!',
      levelFailed: 'خسرت الجولة',
      win: 'كسبت!',
      lose: 'خسرت',
      draw: 'تعادل',
      checkmate: 'كش مات',
      stalemate: 'تعادل — مفيش حركات',
      drawFifty: 'تعادل — قاعدة الخمسين حركة',
      drawMaterial: 'تعادل — قطع غير كافية',
      drawRepeat: 'تعادل — تكرار الوضع',
      check: 'كش!',
      nextLevel: 'المستوى اللي بعده',
      tryAgain: 'جرّب تاني',
      replay: 'العب تاني',
      moves: 'الحركات',
      captured: 'القطع المأكولة',
      white: 'الأبيض',
      black: 'الأسود',
      promoTitle: 'ترقية البيدق',
      promoPick: 'اختار القطعة',
      q: 'وزير', r: 'رخ', b: 'فيل', n: 'حصان',
      stars3: 'أداء مثالي',
      stars2: 'أداء قوي',
      stars1: 'فوز',
      needWin: 'اكسب المستوى ده عشان تفتح اللي بعده',
      allDone: 'خلصت كل المستويات!',
      target: 'الهدف',
      score: 'النقاط',
      round: 'الجولة',
      boneyard: 'المخزن',
      tilesLeft: 'قطع متبقية',
      drawTile: 'اسحب قطعة',
      pass: 'باص',
      cantPlay: 'مفيش قطعة تنفع — اسحب أو باص',
      blocked: 'الجولة اتقفلت',
      roundWin: 'كسبت الجولة',
      roundLose: 'خسرت الجولة',
      roundTie: 'تعادل في الجولة',
      matchWin: 'كسبت الماتش!',
      matchLose: 'خسرت الماتش',
      pips: 'نقاط القطع',
      yourHand: 'قطعك',
      table: 'الطاولة',
      left: 'شمال',
      right: 'يمين',
      playLeft: 'شمال',
      playRight: 'يمين',
      pickEnd: 'فين تحطها؟',
      firstTile: 'ابدأ بأي قطعة',
      settings: 'إعدادات',
      privacy: 'الخصوصية',
      about: 'عن الألعاب',
      adsNote: 'المساحات دي جاهزة للإعلانات.',
      hintUsed: 'التلميح بيوضح لك حركة كويسة',
      noHints: 'مفيش تلميحات أكتر في المستوى ده',
      confirmResign: 'متأكد إنك عايز تستسلم؟',
      yes: 'أيوه',
      cancel: 'إلغاء',
      thinkingLong: 'بيفكر… ممكن ياخد لحظة',
      loadErr: 'حصلت مشكلة في التحميل، جرّب تحديث الصفحة.',
      statLevel: 'المستوى',
      statResult: 'النتيجة',
      statMoves: 'عدد الحركات',
      statTime: 'الوقت'
    },
    en: {
      site: "Mohamed's Games",
      siteSub: 'Chess & Dominoes',
      hubTitle: 'Play Chess & Dominoes',
      hubLead: 'Two complete games with levels, each one unlocking the next. Play on phone or desktop, and your progress saves automatically.',
      chess: 'Chess',
      domino: 'Dominoes',
      chessDesc: 'Full chess with real rules: castling, en passant, promotion, checkmate, draws. Ten levels against an engine that gets stronger each time.',
      dominoDesc: 'Double-six dominoes with real rules: seven tiles each, drawing from the boneyard, scoring, and ten levels of increasing skill.',
      levels: 'levels',
      play: 'Play',
      continueGame: 'Continue',
      progress: 'Progress',
      levelN: 'Level',
      of: 'of',
      locked: 'Locked',
      unlocked: 'Unlocked',
      back: 'Back',
      backToGames: 'All games',
      newGame: 'New game',
      restart: 'Restart',
      undo: 'Undo',
      hint: 'Hint',
      resign: 'Resign',
      sound: 'Sound',
      lang: 'AR',
      you: 'You',
      computer: 'Computer',
      thinking: 'Thinking…',
      yourTurn: 'Your turn',
      level: 'Level',
      levelComplete: 'Level cleared!',
      levelFailed: 'Round lost',
      win: 'You win!',
      lose: 'You lose',
      draw: 'Draw',
      checkmate: 'Checkmate',
      stalemate: 'Stalemate',
      drawFifty: 'Draw — fifty-move rule',
      drawMaterial: 'Draw — insufficient material',
      drawRepeat: 'Draw — threefold repetition',
      check: 'Check!',
      nextLevel: 'Next level',
      tryAgain: 'Try again',
      replay: 'Play again',
      moves: 'Moves',
      captured: 'Captured',
      white: 'White',
      black: 'Black',
      promoTitle: 'Promote pawn',
      promoPick: 'Choose a piece',
      q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight',
      stars3: 'Flawless',
      stars2: 'Strong',
      stars1: 'Win',
      needWin: 'Win this level to unlock the next',
      allDone: 'Every level cleared!',
      target: 'Target',
      score: 'Score',
      round: 'Round',
      boneyard: 'Boneyard',
      tilesLeft: 'tiles left',
      drawTile: 'Draw a tile',
      pass: 'Pass',
      cantPlay: 'Nothing fits — draw or pass',
      blocked: 'Round blocked',
      roundWin: 'You won the round',
      roundLose: 'You lost the round',
      roundTie: 'Round tied',
      matchWin: 'Match won!',
      matchLose: 'Match lost',
      pips: 'pips',
      yourHand: 'Your hand',
      table: 'Table',
      left: 'Left',
      right: 'Right',
      playLeft: 'Left',
      playRight: 'Right',
      pickEnd: 'Which end?',
      firstTile: 'Start with any tile',
      settings: 'Settings',
      privacy: 'Privacy',
      about: 'About',
      adsNote: 'These are the ad placements.',
      hintUsed: 'A good move is highlighted',
      noHints: 'No hints left this level',
      confirmResign: 'Resign this level?',
      yes: 'Yes',
      cancel: 'Cancel',
      thinkingLong: 'Thinking… this can take a moment',
      loadErr: 'Something failed to load. Try refreshing.',
      statLevel: 'Level',
      statResult: 'Result',
      statMoves: 'Moves',
      statTime: 'Time'
    }
  };

  var lang = 'ar';
  function t(key) { return (STR[lang] && STR[lang][key]) || STR.ar[key] || key; }
  function setLang(l) {
    lang = l === 'en' ? 'en' : 'ar';
    var html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body && document.body.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  }
  function getLang() { return lang; }

  /* ---------------- store ---------------- */
  var mem = {};
  var KEY = 'mih.games.v1';
  function readStore() {
    try {
      var raw = global.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return mem; }
  }
  function writeStore(data) {
    mem = data;
    try { global.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* sandboxed */ }
  }
  var Store = {
    get: function () { return readStore(); },
    set: function (path, value) {
      var d = readStore();
      var parts = path.split('.');
      var cur = d;
      for (var i = 0; i < parts.length - 1; i++) {
        if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
        cur = cur[parts[i]];
      }
      cur[parts[parts.length - 1]] = value;
      writeStore(d);
      return d;
    },
    game: function (game) {
      var d = readStore();
      if (!d[game]) d[game] = { unlocked: 1, stars: {}, best: {} };
      if (!d[game].stars) d[game].stars = {};
      if (!d[game].best) d[game].best = {};
      if (!d[game].unlocked) d[game].unlocked = 1;
      return d[game];
    },
    saveGame: function (game, obj) { return Store.set(game, obj); },
    setting: function (name, def) {
      var d = readStore();
      return d.settings && d.settings[name] !== undefined ? d.settings[name] : def;
    },
    setSetting: function (name, val) {
      var d = readStore();
      if (!d.settings) d.settings = {};
      d.settings[name] = val;
      writeStore(d);
    }
  };

  /* ---------------- sound ---------------- */
  var actx = null;
  function tone(freq, dur, type, gain) {
    if (!Store.setting('sound', true)) return;
    try {
      if (!actx) actx = new (global.AudioContext || global.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(gain || 0.08, actx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + dur + 0.02);
    } catch (e) { /* audio blocked */ }
  }
  var Sound = {
    move: function () { tone(320, 0.08, 'triangle', 0.05); },
    capture: function () { tone(180, 0.14, 'square', 0.05); },
    click: function () { tone(520, 0.05, 'sine', 0.04); },
    win: function () { tone(523, 0.12); setTimeout(function () { tone(659, 0.12); }, 110); setTimeout(function () { tone(784, 0.2); }, 230); },
    lose: function () { tone(300, 0.16, 'sawtooth', 0.05); setTimeout(function () { tone(200, 0.28, 'sawtooth', 0.05); }, 150); },
    draw: function () { tone(400, 0.14); setTimeout(function () { tone(380, 0.2); }, 130); }
  };

  /* ---------------- toast ---------------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'g-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------------- ads ---------------- */
  var AD = {
    // Fill these in after AdSense approves the site, then ads start serving.
    client: '', // e.g. 'ca-pub-1234567890123456'
    slots: {
      hubTop: '',
      hubBottom: '',
      gameSide: '',
      gameBottom: ''
    },
    showPlaceholders: /[?&]ads=1/.test(location.search) || !/^https?:/.test(location.protocol)
  };
  if (global.GAMES_ADS) {
    AD.client = global.GAMES_ADS.client || '';
    AD.slots = Object.assign(AD.slots, global.GAMES_ADS.slots || {});
  }

  function mountAds() {
    var nodes = document.querySelectorAll('.ad-slot');
    if (!nodes.length) return;
    if (AD.client && !global.__adsScript) {
      global.__adsScript = document.createElement('script');
      global.__adsScript.async = true;
      global.__adsScript.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + AD.client;
      global.__adsScript.crossOrigin = 'anonymous';
      document.head.appendChild(global.__adsScript);
    }
    Array.prototype.forEach.call(nodes, function (node) {
      var key = node.getAttribute('data-ad-key');
      var slot = AD.slots[key] || node.getAttribute('data-ad-slot') || '';
      if (AD.client && slot) {
        var ins = document.createElement('ins');
        ins.className = 'adsbygoogle';
        ins.style.display = 'block';
        ins.setAttribute('data-ad-client', AD.client);
        ins.setAttribute('data-ad-slot', slot);
        ins.setAttribute('data-ad-format', 'auto');
        ins.setAttribute('data-full-width-responsive', 'true');
        node.appendChild(ins);
        try { (global.adsbygoogle = global.adsbygoogle || []).push({}); } catch (e) {}
        node.classList.add('is-filled');
      } else if (AD.showPlaceholders) {
        var ph = document.createElement('div');
        ph.className = 'ad-ph';
        ph.textContent = t('adsNote');
        node.appendChild(ph);
      } else {
        node.style.display = 'none';
      }
    });
  }

  /* ---------------- piece art ---------------- */
  var PIECE_SVG = {
    p: '<circle cx="22.5" cy="12.6" r="5.4"/><path d="M17.4 18.4h10.2c1.5 4 3 8.2 4.2 12.1H13.2c1.2-3.9 2.7-8.1 4.2-12.1z"/><rect x="11.4" y="29.9" width="22.2" height="5" rx="2.5"/>',
    r: '<rect x="11.6" y="30.6" width="21.8" height="5.2" rx="2.6"/><path d="M15.4 30.4h14.2l-1.4-3.6H16.8z"/><rect x="15.8" y="15.4" width="13.4" height="11.6" rx="1.4"/><rect x="12.6" y="10.2" width="19.8" height="5.4" rx="1.6"/><rect x="12.6" y="6.4" width="4.8" height="4.6" rx="1"/><rect x="20.1" y="6.4" width="4.8" height="4.6" rx="1"/><rect x="27.6" y="6.4" width="4.8" height="4.6" rx="1"/>',
    n: '<path d="M10.6 18.4 15.3 11.9 16.7 7.2 20.7 10.1 24.5 9.1 28.7 12.3 30.7 18.3 31.1 24 30.4 32.9 14.6 32.9 15.8 28.5 16.5 25.1 13.5 24.3 11.2 21.6z"/><circle cx="17.9" cy="15.7" r="1.15" fill="#8b93a8" stroke="none"/><rect x="11.6" y="32.4" width="21.8" height="5.4" rx="2.7"/>',
    b: '<circle cx="22.5" cy="9.2" r="2.7"/><path d="M22.5 12.4c4.4 3.5 7.2 7.5 7.2 11.1 0 2.6-1.6 4.6-3.5 5.6h-7.4c-1.9-1-3.5-3-3.5-5.6 0-3.6 2.8-7.6 7.2-11.1z"/><rect x="16.2" y="29.2" width="12.6" height="3" rx="1.5"/><rect x="11.6" y="32.6" width="21.8" height="4.4" rx="2.2"/>',
    q: '<circle cx="22.5" cy="7.4" r="2.3"/><circle cx="10.8" cy="12.4" r="2.2"/><circle cx="34.2" cy="12.4" r="2.2"/><circle cx="14.6" cy="9.4" r="2"/><circle cx="30.4" cy="9.4" r="2"/><path d="M10.8 14.8 14.2 26h16.6l3.4-11.2-5.6 3.9-5.1-8.1-5.1 8.1z"/><rect x="13.4" y="26.2" width="18.2" height="3.2" rx="1.6"/><rect x="11.2" y="29.8" width="22.6" height="4.8" rx="2.4"/>',
    k: '<rect x="21.05" y="4.4" width="2.9" height="9.4" rx="1.3"/><rect x="17.8" y="7.6" width="9.4" height="2.9" rx="1.3"/><path d="M22.5 13.6c-4.8 2.6-8.2 6.8-8.2 10.8 0 2.6 1.4 4.4 3.5 5.4h9.4c2.1-1 3.5-2.8 3.5-5.4 0-4-3.4-8.2-8.2-10.8z"/><rect x="13.2" y="29.4" width="18.6" height="3.2" rx="1.6"/><rect x="10.8" y="32.9" width="23.4" height="4.8" rx="2.4"/>'
  };

  function pieceSvg(type, color) {
    var body = PIECE_SVG[type] || '';
    var cls = color === 'b' ? 'pc-b' : 'pc-w';
    return '<svg viewBox="0 0 45 45" class="' + cls + '" aria-hidden="true">' + body + '</svg>';
  }


  /* ---------------- UI icons (inline SVG: no emoji font needed) ---------------- */
  var ICONS = {
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v4.5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4.5V7a3.5 3.5 0 0 0 3 3.4"/><path d="M17 5.5h2.5V7a3.5 3.5 0 0 1-3 3.4"/><path d="M12 13.5V17"/><path d="M8.5 20.5h7"/><path d="M9.5 17h5l.7 3.5h-6.4z"/></svg>',
    crown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 8.5h11.6L21 8.5l-4.6 3.2L12 5.5 7.6 11.7z"/><path d="M6 20.5h12"/></svg>',
    lost: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20.5V4"/><path d="M6 5.5c3.2-1.6 6.4 1.6 9.6 0l2.4-1v8l-2.4 1c-3.2 1.6-6.4-1.6-9.6 0"/></svg>',
    draw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 10.5h7M8.5 13.5h7"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20.5V4"/><path d="M6 5h11l-2 3.5 2 3.5H6z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
  };
  function icon(name, size) {
    var svg = ICONS[name] || '';
    if (size) svg = svg.replace('<svg ', '<svg width="' + size + '" height="' + size + '" ');
    return svg;
  }

  /* ---------------- levels ---------------- */
  var CHESS_LEVELS = [
    { n: 1, ar: 'مبتدئ', en: 'Beginner', depth: 1, time: 400, rnd: 0 },
    { n: 2, ar: 'هاوي', en: 'Casual', depth: 1, time: 500, rnd: 70 },
    { n: 3, ar: 'لاعب', en: 'Club player', depth: 2, time: 700, rnd: 45 },
    { n: 4, ar: 'متوسط', en: 'Intermediate', depth: 2, time: 900, rnd: 25 },
    { n: 5, ar: 'متقدم', en: 'Advanced', depth: 3, time: 1100, rnd: 14 },
    { n: 6, ar: 'خبير', en: 'Expert', depth: 3, time: 1300, rnd: 8 },
    { n: 7, ar: 'محترف', en: 'Pro', depth: 4, time: 1500, rnd: 4 },
    { n: 8, ar: 'أستاذ', en: 'Master', depth: 4, time: 1900, rnd: 2 },
    { n: 9, ar: 'أستاذ دولي', en: 'International Master', depth: 5, time: 2400, rnd: 0 },
    { n: 10, ar: 'جراند ماستر', en: 'Grandmaster', depth: 5, time: 3200, rnd: 0 }
  ];

  var DOMINO_LEVELS = [
    { n: 1, ar: 'مبتدئ', en: 'Beginner', target: 30, ai: 1 },
    { n: 2, ar: 'هاوي', en: 'Casual', target: 40, ai: 2 },
    { n: 3, ar: 'لاعب', en: 'Club player', target: 50, ai: 3 },
    { n: 4, ar: 'متوسط', en: 'Intermediate', target: 60, ai: 4 },
    { n: 5, ar: 'متقدم', en: 'Advanced', target: 70, ai: 5 },
    { n: 6, ar: 'خبير', en: 'Expert', target: 85, ai: 6 },
    { n: 7, ar: 'محترف', en: 'Pro', target: 100, ai: 7 },
    { n: 8, ar: 'أستاذ', en: 'Master', target: 120, ai: 8 },
    { n: 9, ar: 'أستاذ دولي', en: 'International Master', target: 150, ai: 9 },
    { n: 10, ar: 'جراند ماستر', en: 'Grandmaster', target: 200, ai: 10 }
  ];

  function levelName(lv) { return getLang() === 'ar' ? lv.ar : lv.en; }

  /* ---------------- helpers ---------------- */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function fmt(n) { return String(n); }

  global.G = {
    t: t, setLang: setLang, getLang: getLang, Store: Store, Sound: Sound,
    toast: toast, AD: AD, mountAds: mountAds, pieceSvg: pieceSvg, icon: icon,
    CHESS_LEVELS: CHESS_LEVELS, DOMINO_LEVELS: DOMINO_LEVELS, levelName: levelName,
    el: el, fmt: fmt, STR: STR
  };
})(typeof window !== 'undefined' ? window : this);
