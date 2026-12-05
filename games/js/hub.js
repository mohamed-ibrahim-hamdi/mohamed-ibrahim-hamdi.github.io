/* Hub page: progress cards. */
(function (global) {
  'use strict';
  var G = global.G;
  if (!G) return;

  function render() {
    [['chess', 'chessBar', 'chessMeta', 'chessBtn'], ['domino', 'dominoBar', 'dominoMeta', 'dominoBtn']].forEach(function (row) {
      var key = row[0];
      var prog = G.Store.game(key);
      var levels = key === 'chess' ? G.CHESS_LEVELS : G.DOMINO_LEVELS;
      var unlocked = Math.min(prog.unlocked, levels.length);
      var stars = levels.reduce(function (s, lv) { return s + (prog.stars[lv.n] || 0); }, 0);
      var maxStars = levels.length * 3;
      var pct = Math.round((stars / maxStars) * 100);
      var bar = document.getElementById(row[1]);
      var meta = document.getElementById(row[2]);
      var btn = document.getElementById(row[3]);
      if (bar) bar.style.width = pct + '%';
      if (meta) {
        var done = Object.keys(prog.stars).length;
        meta.textContent = G.t('levelN') + ' ' + unlocked + ' ' + G.t('of') + ' ' + levels.length +
          ' · ★ ' + stars + '/' + maxStars;
      }
      if (btn) btn.textContent = (prog.unlocked > 1 || Object.keys(prog.stars).length) ? G.t('continueGame') : G.t('play');
    });
  }

  global.HubUI = { render: render };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})(typeof window !== 'undefined' ? window : this);
