/* Chess UI: board, interaction, levels, AI turn, notation, modals. */
(function (global) {
  'use strict';
  var E = global.ChessEngine, G = global.G;
  if (!E || !G) return;

  var FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  var TYPE_CHAR = { 2: 'N', 3: 'B', 4: 'R', 5: 'Q', 6: 'K', 1: '' };
  var PIECE_TYPE_BY_CHAR = { n: 2, b: 3, r: 4, q: 5 };

  function init() {
    var boardEl = document.getElementById('board');
    if (!boardEl) return;

    var state, level, levelDef, sel, selMoves, thinking, over, snapshots, posKeys,
      moveList, capturedByWhite, capturedByBlack, materialLost, startTime, hintUsed,
      pendingPromo;

    var topRow = document.getElementById('playerTop');
    var bottomRow = document.getElementById('playerBottom');
    var movesEl = document.getElementById('moveList');
    var levelEl = document.getElementById('levelMap');
    var chipEl = document.getElementById('levelChip');
    var statusEl = document.getElementById('statusLine');

    var LEVELS = G.CHESS_LEVELS;

    /* ---------- helpers ---------- */
    function isPlayerTurn() { return !over && !thinking && state.turn === E.WHITE; }
    function pieceColor(pc) { return pc >= 9 ? 'b' : 'w'; }

    function sqToRC(sq) { return { r: sq >> 4, f: sq & 7 }; }

    function san(move) {
      var pc = move.piece, type = E.typeOf(pc);
      if (move.flag === 2) return move.to === 118 || move.to === 6 ? 'O-O' : 'O-O-O';
      var base;
      if (type === 1) {
        base = (move.captured ? FILES[move.from & 7] + 'x' : '') + E.sqName(move.to);
        if (move.promo) base += '=' + TYPE_CHAR[E.typeOf(move.promo)];
      } else {
        var others = E.genLegal(state).filter(function (m) {
          return m !== move && m.to === move.to && E.typeOf(m.piece) === type && m.from !== move.from;
        });
        var dis = '';
        if (others.length) {
          var sameFile = others.some(function (m) { return (m.from & 7) === (move.from & 7); });
          dis = sameFile ? String(E.rankOf(move.from)) : FILES[move.from & 7];
        }
        base = TYPE_CHAR[type] + dis + (move.captured ? 'x' : '') + E.sqName(move.to);
        if (move.promo) base += '=' + TYPE_CHAR[E.typeOf(move.promo)];
      }
      return base;
    }

    /* ---------- rendering ---------- */
    function buildBoard() {
      boardEl.innerHTML = '';
      boardEl.setAttribute('dir', 'ltr');
      for (var r = 0; r < 8; r++) {
        for (var f = 0; f < 8; f++) {
          var sq = r * 16 + f;
          var d = document.createElement('div');
          d.className = 'chess-sq ' + ((r + f) % 2 === 0 ? 'light' : 'dark');
          d.dataset.sq = sq;
          if (f === 0) {
            var rl = document.createElement('span');
            rl.className = 'chess-coord r';
            rl.textContent = 8 - r;
            d.appendChild(rl);
          }
          if (r === 7) {
            var fl = document.createElement('span');
            fl.className = 'chess-coord f';
            fl.textContent = FILES[f];
            d.appendChild(fl);
          }
          boardEl.appendChild(d);
        }
      }
      boardEl.addEventListener('click', onBoardClick);
      boardEl.addEventListener('pointerdown', onPointerDown);
      boardEl.addEventListener('pointerup', onPointerUp);
    }

    function render() {
      var sqs = boardEl.children;
      var last = state.history.length ? state.history[state.history.length - 1].m : null;
      var checkSq = -1;
      if (E.inCheck(state, state.turn)) checkSq = state.turn === E.WHITE ? state.kings.w : state.kings.b;

      for (var i = 0; i < sqs.length; i++) {
        var el = sqs[i];
        var sq = parseInt(el.dataset.sq, 10);
        el.classList.remove('hl-last', 'hl-sel', 'hl-check');
        // remove pieces and markers
        var old = el.querySelectorAll('.chess-piece,.dot,.ring');
        for (var k = 0; k < old.length; k++) old[k].remove();

        if (last && (sq === last.from || sq === last.to)) el.classList.add('hl-last');
        if (sel === sq) el.classList.add('hl-sel');
        if (sq === checkSq) el.classList.add('hl-check');

        var pc = state.board[sq];
        if (pc) {
          var p = document.createElement('div');
          p.className = 'chess-piece';
          p.dataset.sq = sq;
          p.innerHTML = G.pieceSvg(' pnbrqk'[E.typeOf(pc)], pieceColor(pc));
          if (hintMove && (sq === hintMove.from)) p.classList.add('hint');
          el.appendChild(p);
        }
        if (selMoves) {
          for (var m = 0; m < selMoves.length; m++) {
            if (selMoves[m].to === sq) {
              var marker = document.createElement('div');
              marker.className = pc ? 'ring' : 'dot';
              el.appendChild(marker);
            }
          }
        }
      }
      renderPlayers();
      renderMoves();
      renderStatus();
    }

    var hintMove = null;

    function renderPlayers() {
      var ai = levelDef;
      topRow.innerHTML =
        '<div class="chess-avatar"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="4" y="8" width="16" height="11.5" rx="3.2"/><circle cx="9.2" cy="13.6" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13.6" r="1.3" fill="currentColor" stroke="none"/><path d="M12 8V5"/><circle cx="12" cy="3.6" r="1.1" fill="currentColor" stroke="none"/></svg></div>' +
        '<div class="nm">' + G.t('computer') + ' · ' + G.levelName(ai) + '</div>' +
        '<div class="chess-captured">' + capturedByBlack.map(function (t) { return G.pieceSvg(t, 'w'); }).join('') + '</div>' +
        '<div class="think" style="visibility:' + (thinking ? 'visible' : 'hidden') + '">' + G.t('thinking') + '</div>';
      topRow.classList.toggle('is-turn', !over && state.turn === E.BLACK);

      bottomRow.innerHTML =
        '<div class="chess-avatar"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8.4" r="3.6"/><path d="M4.6 20c1.6-4.1 4.2-6.1 7.4-6.1s5.8 2 7.4 6.1"/></svg></div>' +
        '<div class="nm">' + G.t('you') + '</div>' +
        '<div class="chess-captured">' + capturedByWhite.map(function (t) { return G.pieceSvg(t, 'b'); }).join('') + '</div>' +
        '<div class="think" style="visibility:' + (!over && state.turn === E.WHITE ? 'visible' : 'hidden') + '">' + G.t('yourTurn') + '</div>';
      bottomRow.classList.toggle('is-turn', !over && state.turn === E.WHITE);
    }

    function renderMoves() {
      if (!moveList.length) {
        movesEl.innerHTML = '<div style="grid-column:1/-1;color:var(--ink-3);font-size:12.5px">—</div>';
        return;
      }
      var html = '';
      for (var i = 0; i < moveList.length; i += 2) {
        var num = i / 2 + 1;
        html += '<div class="mn">' + num + '.</div>';
        html += '<div class="mv' + (i === moveList.length - 1 ? ' last' : '') + '">' + moveList[i] + '</div>';
        html += '<div class="mv' + (i + 1 === moveList.length - 1 ? ' last' : '') + '">' + (moveList[i + 1] || '') + '</div>';
      }
      movesEl.innerHTML = html;
      movesEl.scrollTop = movesEl.scrollHeight;
    }

    function renderStatus() {
      var st = state.turn === E.WHITE ? G.t('yourTurn') : G.t('thinking');
      if (over) st = '';
      else if (E.inCheck(state, state.turn)) st = G.t('check');
      statusEl.textContent = st;
    }

    function renderLevels() {
      var prog = G.Store.game('chess');
      levelEl.innerHTML = '';
      LEVELS.forEach(function (lv) {
        var b = document.createElement('button');
        var unlocked = lv.n <= prog.unlocked;
        var stars = prog.stars[lv.n] || 0;
        b.className = 'g-level' + (unlocked ? '' : ' locked') + (lv.n === level ? ' current' : '') + (stars ? ' done' : '');
        b.innerHTML = '<span class="num">' + lv.n + '</span>' +
          '<span class="stars">' + (stars ? '★★★'.slice(0, stars) : '') + '</span>' +
          (unlocked ? '' : '<span class="lock">' + G.icon('lock') + '</span>');
        b.title = G.levelName(lv) + (unlocked ? '' : ' · ' + G.t('locked'));
        b.disabled = !unlocked;
        b.addEventListener('click', function () { if (unlocked) startLevel(lv.n); });
        levelEl.appendChild(b);
      });
      var stars = Object.keys(prog.stars).length;
      var total = LEVELS.reduce(function (s, lv) { return s + (prog.stars[lv.n] || 0); }, 0);
      chipEl.textContent = G.t('level') + ' ' + level + ' · ' + G.levelName(LEVELS[level - 1]);
    }

    /* ---------- game flow ---------- */
    function startLevel(n) {
      level = n;
      levelDef = LEVELS[n - 1];
      state = E.newState();
      sel = null; selMoves = null; thinking = false; over = false;
      snapshots = []; posKeys = [E.toFen(state).split(' ').slice(0, 4).join(' ')];
      moveList = []; capturedByWhite = []; capturedByBlack = []; materialLost = 0;
      hintMove = null; hintUsed = 0; startTime = Date.now(); pendingPromo = null;
      closeOverlay();
      render();
      renderLevels();
      G.Store.setSetting('chessLevel', n);
    }

    function pushSnapshot() {
      snapshots.push({ fen: E.toFen(state), keyCount: posKeys.length });
    }

    function restore(snap) {
      state = E.newState(snap.fen);
      posKeys = posKeys.slice(0, snap.keyCount);
      over = false; sel = null; selMoves = null; hintMove = null;
    }

    function repetitionCount() {
      var key = E.toFen(state).split(' ').slice(0, 4).join(' ');
      var c = 0;
      for (var i = 0; i < posKeys.length; i++) if (posKeys[i] === key) c++;
      return c;
    }

    function applyMove(m, byPlayer) {
      pushSnapshot();
      var notation = san(m);
      var pieceType = E.typeOf(m.piece);
      if (m.captured) {
        var capType = E.typeOf(m.captured);
        if (byPlayer) capturedByWhite.push(' pnbrqk'[capType].trim() || 'p');
        else capturedByBlack.push(' pnbrqk'[capType].trim() || 'p');
        if (!byPlayer) materialLost += [0, 100, 320, 330, 500, 900, 0][capType];
        G.Sound.capture();
      } else G.Sound.move();

      E.makeMove(state, m);
      posKeys.push(E.toFen(state).split(' ').slice(0, 4).join(' '));
      moveList.push(notation);
      sel = null; selMoves = null; hintMove = null;
      render();
      checkGameEnd(notation);
    }

    function checkGameEnd(notation) {
      var st = E.status(state);
      if (!st.over) {
        if (st.check) moveList[moveList.length - 1] = notation + '+';
        if (state.turn === E.BLACK) setTimeout(aiTurn, 260);
        else render();
        return;
      }
      over = true;
      var result = st.result, reason = st.reason;
      var msg = '', icon = '', stars = 0;
      if (reason === 'checkmate') {
        if (result === 'white') { msg = G.t('win'); icon = G.icon('crown'); stars = starsForWin(); G.Sound.win(); }
        else { msg = G.t('lose'); icon = G.icon('lost'); G.Sound.lose(); }
        moveList[moveList.length - 1] = notation + '#';
      } else {
        msg = G.t('draw'); icon = G.icon('draw'); G.Sound.draw();
      }
      render();
      finishLevel(msg, icon, stars, reason, result);
    }

    function starsForWin() {
      if (materialLost <= 300) return 3;
      if (materialLost <= 900) return 2;
      return 1;
    }

    function finishLevel(msg, icon, stars, reason, result) {
      var won = result === 'white';
      if (won) {
        var prog = G.Store.game('chess');
        var prev = prog.stars[level] || 0;
        if (stars > prev) prog.stars[level] = stars;
        if (level >= prog.unlocked && level < LEVELS.length) prog.unlocked = level + 1;
        G.Store.saveGame('chess', prog);
        renderLevels();
      }
      var sub = '';
      if (reason === 'checkmate') sub = won ? G.t('checkmate') : G.t('checkmate');
      else if (reason === 'stalemate') sub = G.t('stalemate');
      else if (reason === 'fifty') sub = G.t('drawFifty');
      else if (reason === 'material') sub = G.t('drawMaterial');
      else if (reason === 'repetition') sub = G.t('drawRepeat');

      var actions = [];
      if (won && level < LEVELS.length) {
        actions.push({ label: G.t('nextLevel'), primary: true, fn: function () { startLevel(level + 1); } });
        actions.push({ label: G.t('replay'), fn: function () { startLevel(level); } });
      } else if (won) {
        actions.push({ label: G.t('replay'), primary: true, fn: function () { startLevel(level); } });
        actions.push({ label: G.t('backToGames'), fn: function () { location.href = 'index.html'; } });
      } else {
        actions.push({ label: G.t('tryAgain'), primary: true, fn: function () { startLevel(level); } });
        actions.push({ label: G.t('backToGames'), fn: function () { location.href = 'index.html'; } });
      }
      showOverlay({
        icon: icon, title: msg, sub: sub,
        stars: stars, starMax: won ? 3 : 0,
        actions: actions
      });
    }

    /* ---------- AI ---------- */
    function aiTurn() {
      if (over || state.turn !== E.BLACK) return;
      thinking = true;
      render();
      setTimeout(function () {
        var isSmall = Math.min(global.innerWidth || 999, global.innerHeight || 999) < 720;
        var budget = Math.min(levelDef.time, isSmall ? 1800 : 4000);
        var res;
        try {
          res = E.searchBestMove(state, { depth: levelDef.depth, timeMs: budget, randomness: levelDef.rnd });
        } catch (err) {
          res = null;
        }
        thinking = false;
        if (!res || !res.move) {
          var st = E.status(state);
          if (!st.over) { over = true; finishLevel(G.t('draw'), G.icon('draw'), 0, 'stalemate', 'draw'); }
          return;
        }
        applyMove(res.move, false);
      }, 60);
    }

    /* ---------- interaction ---------- */
    function onBoardClick(ev) {
      var t = ev.target.closest ? ev.target.closest('.chess-sq') : null;
      if (!t) return;
      handleSquare(parseInt(t.dataset.sq, 10));
    }

    var downSq = null, dragging = false;
    function onPointerDown(ev) {
      if (!isPlayerTurn()) return;
      var t = ev.target.closest ? ev.target.closest('.chess-sq') : null;
      if (!t) return;
      downSq = parseInt(t.dataset.sq, 10);
      var pc = state.board[downSq];
      if (pc && pieceColor(pc) === 'w') dragging = true;
    }
    function onPointerUp(ev) {
      if (!dragging) { downSq = null; return; }
      dragging = false;
      var el = document.elementFromPoint(ev.clientX, ev.clientY);
      var t = el && el.closest ? el.closest('.chess-sq') : null;
      downSq = null;
      if (!t) return;
      var sq = parseInt(t.dataset.sq, 10);
      if (sq !== sel && sel !== null) handleSquare(sq);
    }

    function handleSquare(sq) {
      if (over || thinking || state.turn !== E.WHITE) return;
      var pc = state.board[sq];
      if (sel !== null && selMoves) {
        var candidates = selMoves.filter(function (m) { return m.to === sq; });
        if (candidates.length === 1) { playerMove(candidates[0]); return; }
        if (candidates.length > 1) { askPromotion(candidates); return; }
      }
      if (pc && pieceColor(pc) === 'w') {
        sel = sq;
        selMoves = E.legalFrom(state, sq);
        G.Sound.click();
        render();
      } else {
        sel = null; selMoves = null; render();
      }
    }

    function playerMove(m) {
      applyMove(m, true);
    }

    function askPromotion(candidates) {
      var opts = [5, 4, 3, 2];
      var body = document.createElement('div');
      body.className = 'g-promo';
      opts.forEach(function (tp) {
        var b = document.createElement('button');
        b.innerHTML = G.pieceSvg(' pnbrqk'[tp], 'w');
        b.title = G.t(['', '', 'n', 'b', 'r', 'q'][tp] || 'q');
        b.addEventListener('click', function () {
          closeOverlay();
          var m = candidates.filter(function (c) { return E.typeOf(c.promo) === tp; })[0] || candidates[0];
          playerMove(m);
        });
        body.appendChild(b);
      });
      showOverlay({ icon: G.icon('crown'), title: G.t('promoTitle'), sub: G.t('promoPick'), body: body, actions: [] });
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
      if (o.body) m.appendChild(o.body);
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
    function bindControls() {
      var ng = document.getElementById('btnNew');
      if (ng) ng.addEventListener('click', function () { startLevel(level); });
      var un = document.getElementById('btnUndo');
      if (un) un.addEventListener('click', function () {
        if (thinking || over || !snapshots.length) return;
        // undo back to the player's turn (one or two plies)
        var snap = snapshots.pop();
        restore(snap);
        moveList = moveList.slice(0, Math.max(0, moveList.length - 1));
        if (state.turn !== E.WHITE && snapshots.length) {
          snap = snapshots.pop();
          restore(snap);
          moveList = moveList.slice(0, Math.max(0, moveList.length - 1));
        }
        render();
      });
      var hi = document.getElementById('btnHint');
      if (hi) hi.addEventListener('click', function () {
        if (!isPlayerTurn()) return;
        if (hintUsed >= 3) { G.toast(G.t('noHints')); return; }
        hintUsed++;
        var res = E.searchBestMove(state, { depth: 3, timeMs: 700, randomness: 0 });
        if (res && res.move) {
          hintMove = res.move;
          sel = res.move.from;
          selMoves = E.legalFrom(state, res.move.from);
          render();
          G.toast(G.t('hintUsed'));
        }
      });
      var rs = document.getElementById('btnResign');
      if (rs) rs.addEventListener('click', function () {
        if (over) return;
        showOverlay({
          icon: G.icon('flag'), title: G.t('confirmResign'), actions: [
            { label: G.t('yes'), primary: true, fn: function () { over = true; finishLevel(G.t('lose'), G.icon('lost'), 0, 'resign', 'black'); } },
            { label: G.t('cancel'), fn: function () { } }
          ]
        });
      });
    }

    /* ---------- boot ---------- */
    buildBoard();
    bindControls();
    var saved = G.Store.setting('chessLevel', 1);
    var prog = G.Store.game('chess');
    if (saved > prog.unlocked) saved = prog.unlocked;
    startLevel(saved || 1);

    global.ChessUI = {
      startLevel: startLevel,
      render: function () { render(); renderLevels(); },
      restart: function () { startLevel(level); }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : this);
