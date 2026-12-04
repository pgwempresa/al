// UTMs persistidas entre as páginas do funil + ponte para os eventos do pixel. Nada vai para outros serviços.
(function () {
  var CHAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'src', 'sck', 'gclid'];
  function utms() {
    var u = new URLSearchParams(location.search), mem = {};
    try { mem = JSON.parse(localStorage.getItem('_utms') || '{}') || {}; } catch (_) {}
    var out = {}, temNaUrl = false;
    CHAVES.forEach(function (k) { var v = u.get(k); if (v) { out[k] = v; temNaUrl = true; } else if (mem[k]) out[k] = mem[k]; });
    if (temNaUrl) { try { localStorage.setItem('_utms', JSON.stringify(out)); } catch (_) {} }
    return out;
  }
  utms();
  function track(ev, params) { try { window.AMpx && window.AMpx.ev(ev, params); } catch (_) {} }
  window.AM = { utms: utms, track: track };
})();
