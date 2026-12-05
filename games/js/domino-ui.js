/* Domino UI: table layout, hand, turns, scoring, levels. */
(function (global) {
  'use strict';
  var D = global.DominoEngine, G = global.G;
  if (!D || !G) return;

  var TABLE_W = 1000, TABLE_H = 700, TL = 104, TT = 52;

  function pickDims(wrap) {
    var w = wrap ? wrap.clientWidth : 1000;
    if (w && w < 560) { TABLE_W = 620; TABLE_H = 520; }
    else if (w && w < 780) { TABLE_W = 800; TABLE_H = 580; }
    else { TABLE_W = 1000; TABLE_H = 700; }
  }

  function pipGrid(v) {
    // 3x3 positions for each value
    var MAP = {
      0: [],
      1: [[1, 1]],
      2: [[0, 0], [2, 2]],
      3: [[0, 0], [1, 1], [2, 2]],
      4: [[0, 0], [0, 2], [2, 0], [2, 2]],
      5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
      6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]]
    };
    var cells = MAP[v] || [];
    var html = '<div class="dom-pips">';
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        var on = cells.some(function (p) { return p[0] === r && p[1] === c; });
        html += '<div class="dom-pip">' + (on ? '<i></i>' : '') + '</div>';
      }
    }
    return html + '</div>';
  }

  function tileHtml(v1, v2, vertical) {
    var a = pipGrid(v1), b = pipGrid(v2);
    if (vertical) return '<div class="dom-half">' + b + '</div><div class="dom-half">' + a + '</div>';
    return '<div class="dom-half">' + a + '</div><div class="dom-half">' + b + '</div>';
  }

  function init() {
    var tableEl = document.getElementById('table');
    if (!tableEl) return;

    var g, level, levelDef, originIdx, over, aiThinking, selected, busy;
    var LEVELS = G.DOMINO_LEVELS;

    var handEl = document.getElementById('hand');
    var endsEl = document.getElementById('endChooser');
    var scoreEl = document.getElementById('scoreBoard');
    var levelEl = document.getElementById('levelMap');
    var chipEl = document.getElementById('levelChip');
    var statusEl = document.getElementById('statusLine');
    var actionsEl = document.getElementById('tableActions');
    var tableWrap = document.getElementById('tableWrap');
    var scaleBox = document.getElementById('tableScale');

    /* ---------- layout ---------- */
    function layoutChain(chain, origin) {
      var out = new Array(chain.length);
      if (!chain.length) return out;
      var cx = TABLE_W / 2, cy = TABLE_H / 2;
      var MARGIN = 26;
      var dirs = [[1, 0], [0, -1], [-1, 0], [0, 1]];

      out[origin] = { x: cx, y: cy, dir: 0, t: chain[origin] };

      function walk(from, to, step, order) {
        var joint = { x: cx + (step > 0 ? TL / 2 : -TL / 2), y: cy };
        var oi = 0, dirIdx = order[0];
        var cur = step > 0 ? from : to;
        var idx = from;
        while (idx >= 0 && idx < chain.length) {
          var d = dirs[dirIdx];
          var along = Math.abs(d[0]) ? TL : TL;
          // would the tile leave the table?
          var farX = joint.x + d[0] * TL;
          var farY = joint.y + d[1] * TL;
          var outX = farX < MARGIN || farX > TABLE_W - MARGIN;
          var outY = farY < MARGIN || farY > TABLE_H - MARGIN;
          if (outX || outY) {
            oi = (oi + 1) % order.length;
            dirIdx = order[oi];
            d = dirs[dirIdx];
          }
          var cxx = joint.x + d[0] * (TL / 2);
          var cyy = joint.y + d[1] * (TL / 2);
          out[idx] = { x: cxx, y: cyy, dir: dirIdx, t: chain[idx] };
          joint = { x: joint.x + d[0] * TL, y: joint.y + d[1] * TL };
          idx += step;
        }
      }
      // right side: right, up, left, down
      walk(origin + 1, chain.length - 1, 1, [0, 1, 2, 3]);
      // left side: left, down, right, up
      walk(origin - 1, 0, -1, [2, 3, 0, 1]);
      return out;
    }

    function renderTable() {
      pickDims(tableWrap);
      if (scaleBox) { scaleBox.style.width = TABLE_W + 'px'; scaleBox.style.height = TABLE_H + 'px'; }
      var pos = layoutChain(g.chain, originIdx);
      var frag = document.createDocumentFragment();
      for (var i = 0; i < g.chain.length; i++) {
        var p = pos[i];
        if (!p) continue;
        var t = g.chain[i];
        var along = (p.dir === 0 || p.dir === 2); // horizontal travel
        var vertical = !along;
        var w = vertical ? TT : TL;
        var h = vertical ? TL : TT;
        if (t.isDouble) { var tmp = w; w = h; h = tmp; }
        var reverse = (p.dir === 1 || p.dir === 2);
        var v1 = reverse ? t.right : t.left;
        var v2 = reverse ? t.left : t.right;
        var d = document.createElement('div');
        d.className = 'dom-tile ' + (vertical ? 'v' : 'h') + (i === g.chain.length - 1 ? ' new' : '');
        d.style.width = w + 'px';
        d.style.height = h + 'px';
        d.style.left = (p.x - w / 2) + 'px';
        d.style.top = (p.y - h / 2) + 'px';
        d.innerHTML = tileHtml(v1, v2, vertical);
        frag.appendChild(d);
      }
      tableEl.innerHTML = '';
      tableEl.appendChild(frag);
      if (!g.chain.length) {
        var hint = document.createElement('div');
        hint.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;color:rgba(255,255,255,0.42);font-size:15px;font-weight:700;text-align:center;padding:20px';
        hint.textContent = G.t('firstTile');
        tableEl.appendChild(hint);
      }
    }

    function fitTable() {
      if (!scaleBox || !tableWrap) return;
      pickDims(tableWrap);
      var w = tableWrap.clientWidth;
      var k = w / TABLE_W;
      scaleBox.style.width = TABLE_W + 'px';
      scaleBox.style.height = TABLE_H + 'px';
      scaleBox.style.transform = 'scale(' + k + ')';
      tableWrap.style.height = Math.round(TABLE_H * k) + 'px';
    }

    /* ---------- hand ---------- */
    function renderHand() {
      var hand = g.hands[0];
      var legal = g.turn === 0 && !over && !busy ? D.legalMoves(g, 0) : [];
      handEl.innerHTML = '';
      var sorted = hand.slice().sort(function (a, b) { return b.pips - a.pips || b.a - a.a; });
      sorted.forEach(function (t) {
        var playable = legal.some(function (m) { return m.tile.id === t.id; });
        var d = document.createElement('div');
        d.className = 'dom-tile h ' + (playable ? 'playable' : 'not-playable') +
          (selected && selected.id === t.id ? ' selected' : '');
        d.dataset.id = t.id;
        d.innerHTML = tileHtml(t.a, t.b, false);
        d.addEventListener('click', function () {
          if (!playable || busy || over) return;
          selectTile(t);
        });
        handEl.appendChild(d);
      });
      if (!hand.length) handEl.innerHTML = '<span class="g-muted">—</span>';
    }

    function selectTile(t) {
      var moves = D.legalMoves(g, 0).filter(function (m) { return m.tile.id === t.id; });
      if (moves.length === 1) {
        doPlay(t.id, moves[0].end);
        return;
      }
      selected = t;
      renderHand();
      renderEndChooser(moves);
    }

    function renderEndChooser(moves) {
      endsEl.innerHTML = '';
      if (!moves || moves.length < 2) return;
      var e = D.ends(g);
      [['left', e.left], ['right', e.right]].forEach(function (pair) {
        var b = document.createElement('button');
        b.className = 'dom-end-btn';
        b.innerHTML = '<span>' + (pair[0] === 'left' ? G.t('playLeft') : G.t('playRight')) + '</span>' +
          '<span style="font-family:var(--font-num);color:var(--gold)">' + pair[1] + '</span>';
        b.addEventListener('click', function () {
          doPlay(selected.id, pair[0]);
        });
        endsEl.appendChild(b);
      });
      var cancel = document.createElement('button');
      cancel.className = 'dom-end-btn';
      cancel.textContent = G.t('cancel');
      cancel.addEventListener('click', function () { selected = null; endsEl.innerHTML = ''; renderHand(); });
      endsEl.appendChild(cancel);
    }

    /* ---------- flow ---------- */
    function startLevel(n) {
      level = n;
      levelDef = LEVELS[n - 1];
      g = D.newGame({ target: levelDef.target });
      originIdx = 0; over = false; aiThinking = false; selected = null; busy = false;
      closeOverlay();
      renderAll();
      G.Store.setSetting('dominoLevel', n);
      if (g.turn === 1) scheduleAi();
      else maybeAutoDraw();
    }

    function doPlay(tileId, end) {
      if (busy || over) return;
      busy = true;
      var res = D.play(g, 0, tileId, end);
      busy = false;
      if (!res.ok) { G.toast(G.t('cantPlay')); return; }
      if (g.chain.length > 1 && end === 'left') originIdx++;
      if (g.chain.length === 1) originIdx = 0;
      selected = null; endsEl.innerHTML = '';
      G.Sound.click();
      renderAll();
      afterMove(0);
    }

    function afterMove(who) {
      var r = D.roundOver(g);
      if (r.over) { endRound(r); return; }
      if (g.turn === 1) scheduleAi();
      else { renderAll(); maybeAutoDraw(); }
    }

    function maybeAutoDraw() {
      if (over || g.turn !== 0) return;
      if (!D.canPlay(g, 0)) {
        if (g.boneyard.length) {
          G.toast(G.t('cantPlay'));
        } else {
          G.toast(G.t('blocked'));
        }
      }
    }

    function scheduleAi() {
      if (over) return;
      aiThinking = true;
      renderAll();
      setTimeout(function () {
        stepAi();
      }, 420);
    }

    function stepAi() {
      if (over) return;
      if (g.turn !== 1) { aiThinking = false; renderAll(); return; }
      var mv = D.aiChoose(g, 1, levelDef.ai);
      if (mv) {
        var res = D.play(g, 1, mv.tile.id, mv.end);
        if (g.chain.length > 1 && mv.end === 'left') originIdx++;
        if (g.chain.length === 1) originIdx = 0;
        aiThinking = false;
        G.Sound.click();
        renderAll();
        var r = D.roundOver(g);
        if (r.over) { endRound(r); return; }
        if (g.turn === 1) scheduleAi();
        else { renderAll(); maybeAutoDraw(); }
      } else if (g.boneyard.length) {
        D.draw(g, 1);
        renderAll();
        setTimeout(stepAi, 240);
      } else {
        D.pass(g, 1);
        aiThinking = false;
        renderAll();
        var r2 = D.roundOver(g);
        if (r2.over) { endRound(r2); return; }
        if (g.turn === 1) scheduleAi(); else { renderAll(); maybeAutoDraw(); }
      }
    }

    function endRound(r) {
      var scored = D.scoreRound(g);
      over = true;
      aiThinking = false;
      var msg, icon;
      if (r.winner === 0) { msg = G.t('roundWin'); icon = G.icon('trophy'); G.Sound.win(); }
      else if (r.winner === 1) { msg = G.t('roundLose'); icon = G.icon('lost'); G.Sound.lose(); }
      else { msg = G.t('roundTie'); icon = G.icon('draw'); G.Sound.draw(); }
      renderAll();
      var matchOver = g.scores[0] >= g.target || g.scores[1] >= g.target;
      var won = g.scores[0] >= g.target && g.scores[0] > g.scores[1];
      var actions = [];
      if (matchOver) {
        if (won) {
          var prog = G.Store.game('domino');
          if (level >= prog.unlocked && level < LEVELS.length) prog.unlocked = level + 1;
          var stars = g.scores[1] <= g.target * 0.5 ? 3 : g.scores[1] <= g.target * 0.8 ? 2 : 1;
          if (stars > (prog.stars[level] || 0)) prog.stars[level] = stars;
          G.Store.saveGame('domino', prog);
          msg = G.t('matchWin');
          icon = G.icon('crown');
          if (level < LEVELS.length) actions.push({ label: G.t('nextLevel'), primary: true, fn: function () { startLevel(level + 1); } });
          actions.push({ label: G.t('replay'), fn: function () { startLevel(level); } });
          showOverlay({ icon: icon, title: msg, sub: G.t('score') + ' ' + g.scores[0] + ' — ' + g.scores[1], stars: stars, starMax: 3, actions: actions });
          return;
        }
        msg = G.t('matchLose');
        icon = G.icon('lost');
        actions.push({ label: G.t('tryAgain'), primary: true, fn: function () { startLevel(level); } });
        actions.push({ label: G.t('backToGames'), fn: function () { location.href = 'index.html'; } });
        showOverlay({ icon: icon, title: msg, sub: G.t('score') + ' ' + g.scores[0] + ' — ' + g.scores[1], actions: actions });
        return;
      }
      actions.push({
        label: G.t('round') + ' ' + (g.round), primary: true, fn: function () {
          g = D.nextRound(g);
          originIdx = 0; over = false; selected = null;
          renderAll();
          if (g.turn === 1) scheduleAi(); else maybeAutoDraw();
        }
      });
      showOverlay({
        icon: icon, title: msg,
        sub: G.t('score') + ' ' + g.scores[0] + ' — ' + g.scores[1] + ' · ' + G.t('target') + ' ' + g.target,
        actions: actions
      });
    }

    /* ---------- render ---------- */
    function renderAll() {
      renderTable();
      fitTable();
      renderHand();
      renderScores();
      renderLevels();
      renderActions();
      renderStatus();
      var chip = G.t('level') + ' ' + level + ' · ' + G.levelName(levelDef);
      chipEl.textContent = chip;
    }

    function renderStatus() {
      if (over) { statusEl.textContent = ''; return; }
      if (aiThinking) { statusEl.textContent = G.t('thinking'); return; }
      statusEl.textContent = g.turn === 0 ? G.t('yourTurn') : G.t('thinking');
    }

    function renderScores() {
      var e = D.ends(g);
      var rows = [
        [G.t('you'), g.scores[0]],
        [G.t('computer'), g.scores[1]]
      ];
      var html = '';
      rows.forEach(function (r) {
        html += '<div class="g-stat-row"><span>' + r[0] + '</span><span>' + G.fmt(r[1]) + '</span></div>';
      });
      html += '<div class="g-stat-row"><span>' + G.t('target') + '</span><span>' + G.fmt(g.target) + '</span></div>';
      html += '<div class="g-stat-row"><span>' + G.t('round') + '</span><span>' + G.fmt(g.round) + '</span></div>';
      html += '<div class="g-stat-row"><span>' + G.t('boneyard') + '</span><span>' + G.fmt(g.boneyard.length) + '</span></div>';
      html += '<div class="g-stat-row"><span>' + G.t('pips') + '</span><span>' + G.fmt(D.pipsInHand(g, 0)) + '</span></div>';
      if (e) html += '<div class="g-stat-row"><span>' + G.t('table') + '</span><span>' + e.left + ' · ' + e.right + '</span></div>';
      scoreEl.innerHTML = html;
    }

    function renderLevels() {
      var prog = G.Store.game('domino');
      levelEl.innerHTML = '';
      LEVELS.forEach(function (lv) {
        var unlocked = lv.n <= prog.unlocked;
        var stars = prog.stars[lv.n] || 0;
        var b = document.createElement('button');
        b.className = 'g-level' + (unlocked ? '' : ' locked') + (lv.n === level ? ' current' : '') + (stars ? ' done' : '');
        b.innerHTML = '<span class="num">' + lv.n + '</span><span class="stars">' + (stars ? '★★★'.slice(0, stars) : '') + '</span>' +
          (unlocked ? '' : '<span class="lock">' + G.icon('lock') + '</span>');
        b.disabled = !unlocked;
        b.addEventListener('click', function () { if (unlocked) startLevel(lv.n); });
        levelEl.appendChild(b);
      });
    }

    function renderActions() {
      var canDraw = !over && !aiThinking && g.turn === 0 && g.boneyard.length && !D.canPlay(g, 0);
      var canPass = !over && !aiThinking && g.turn === 0 && !g.boneyard.length && !D.canPlay(g, 0);
      var drawBtn = document.getElementById('btnDraw');
      var passBtn = document.getElementById('btnPass');
      if (drawBtn) {
        drawBtn.disabled = !canDraw;
        drawBtn.textContent = G.t('drawTile') + (g.boneyard.length ? ' (' + g.boneyard.length + ')' : '');
      }
      if (passBtn) passBtn.disabled = !canPass;
    }

    /* ---------- overlay ---------- */
    var overlayEl = null;
    function showOverlay(o) {
      closeOverlay();
      overlayEl = document.createElement('div');
      overlayEl.className = 'g-overlay';
      var m = document.createElement('div');
      m.className = 'g-modal';
      var html = '';
      if (o.icon) html += '<div class="g-modal-icon">' + o.icon + '</div>';
      if (o.stars) html += '<div class="g-modal-stars">' + '★'.repeat(o.stars) + '☆'.repeat(Math.max(0, (o.starMax || 3) - o.stars)) + '</div>';
      html += '<h2>' + o.title + '</h2>';
      if (o.sub) html += '<p>' + o.sub + '</p>';
      m.innerHTML = html;
      var acts = document.createElement('div');
      acts.className = 'g-modal-actions';
      (o.actions || []).forEach(function (a) {
        var b = document.createElement('button');
        b.className = 'g-btn ' + (a.primary ? 'g-btn-primary' : '');
        b.textContent = a.label;
        b.addEventListener('click', function () { closeOverlay(); a.fn(); });
        acts.appendChild(b);
      });
      m.appendChild(acts);
      overlayEl.appendChild(m);
      document.body.appendChild(overlayEl);
    }
    function closeOverlay() {
      if (overlayEl && overlayEl.parentNode) overlayEl.parentNode.removeChild(overlayEl);
      overlayEl = null;
    }

    /* ---------- controls ---------- */
    function bind() {
      var drawBtn = document.getElementById('btnDraw');
      if (drawBtn) drawBtn.addEventListener('click', function () {
        if (over || aiThinking || g.turn !== 0) return;
        var r = D.draw(g, 0);
        if (r.ok) { G.Sound.click(); renderAll(); }
      });
      var passBtn = document.getElementById('btnPass');
      if (passBtn) passBtn.addEventListener('click', function () {
        if (over || aiThinking || g.turn !== 0) return;
        var r = D.pass(g, 0);
        if (r.ok) { renderAll(); afterMove(0); }
      });
      var newBtn = document.getElementById('btnNew');
      if (newBtn) newBtn.addEventListener('click', function () { startLevel(level); });
      global.addEventListener('resize', fitTable);
      global.addEventListener('orientationchange', function () { setTimeout(fitTable, 120); });
    }

    /* ---------- boot ---------- */
    bind();
    var saved = G.Store.setting('dominoLevel', 1);
    var prog = G.Store.game('domino');
    if (saved > prog.unlocked) saved = prog.unlocked;
    startLevel(saved || 1);

    global.DominoUI = {
      debug: function () { return { turn: g.turn, over: over, busy: busy, ai: aiThinking, chain: g.chain.length, hand: g.hands[0].length, sel: selected && selected.id, ends: D.ends(g), bone: g.boneyard.length }; },
      render: function () { renderAll(); },
      restart: function () { startLevel(level); }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : this);
