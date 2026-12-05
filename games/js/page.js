/* Page chrome: language, sound, shared header behaviour. */
(function (global) {
  'use strict';
  var G = global.G;
  if (!G) return;

  function applyI18n() {
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute('data-i18n');
      nodes[i].textContent = G.t(k);
    }
    var phs = document.querySelectorAll('[data-i18n-title]');
    for (var j = 0; j < phs.length; j++) {
      phs[j].title = G.t(phs[j].getAttribute('data-i18n-title'));
    }
    var langBtn = document.getElementById('btnLang');
    if (langBtn) langBtn.textContent = G.t('lang');
  }

  function refresh() {
    applyI18n();
    if (global.ChessUI && global.ChessUI.render) global.ChessUI.render();
    if (global.DominoUI && global.DominoUI.render) global.DominoUI.render();
    if (global.HubUI && global.HubUI.render) global.HubUI.render();
  }

  function boot() {
    var lang = G.Store.setting('lang', 'ar');
    G.setLang(lang);
    applyI18n();

    var langBtn = document.getElementById('btnLang');
    if (langBtn) langBtn.addEventListener('click', function () {
      var next = G.getLang() === 'ar' ? 'en' : 'ar';
      G.Store.setSetting('lang', next);
      G.setLang(next);
      refresh();
    });

    var soundBtn = document.getElementById('btnSound');
    if (soundBtn) {
      function paint() {
        var on = G.Store.setting('sound', true);
        soundBtn.innerHTML = G.icon(on ? 'soundOn' : 'soundOff', 18);
        soundBtn.classList.toggle('is-on', !!on);
      }
      paint();
      soundBtn.addEventListener('click', function () {
        G.Store.setSetting('sound', !G.Store.setting('sound', true));
        paint();
        G.Sound.click();
      });
    }

    G.mountAds();
    document.documentElement.classList.add('is-ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  global.PageUI = { applyI18n: applyI18n, refresh: refresh };
})(typeof window !== 'undefined' ? window : this);
