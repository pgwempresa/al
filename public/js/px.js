(function () {
  var DIA = 864e5, feitos = {};
  try { feitos = JSON.parse(localStorage.getItem('am_px') || '{}') || {}; } catch (_) {}
  function ja(k, ms) { return feitos[k] && Date.now() - feitos[k] < ms; }
  function marca(k) {
    feitos[k] = Date.now();
    Object.keys(feitos).forEach(function (x) { if (Date.now() - feitos[x] > 7 * DIA) delete feitos[x]; });
    try { localStorage.setItem('am_px', JSON.stringify(feitos)); } catch (_) {}
  }
  function fb() { try { if (window.fbq) window.fbq.apply(window, arguments); } catch (_) {} }
  try {
    var clid = new URLSearchParams(location.search).get('fbclid');
    if (clid && /^[\w.-]{1,500}$/.test(clid)) localStorage.setItem('am_fbc', 'fb.1.' + Date.now() + '.' + clid);
  } catch (_) {}

  function cookie(n) { var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + n + '=([^;]+)')); return m ? decodeURIComponent(m[1]) : undefined; }
  function ids() {
    var fbc = cookie('_fbc');
    if (!fbc) { try { fbc = localStorage.getItem('am_fbc') || undefined; } catch (_) {} }
    return { fbp: cookie('_fbp'), fbc: fbc };
  }
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }

  function ev(nome, p) {
    if (nome !== 'Checkout_View') return;
    var valor = p && p.valor ? Number(p.valor) : undefined, id = 'ic-' + rid();
    fb('track', 'InitiateCheckout', { currency: 'BRL', value: valor, content_type: 'product' }, { eventID: id });
    var x = ids();
    try {
      fetch('/api/ev', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ evento: 'InitiateCheckout', id: id, valor: valor, fbp: x.fbp, fbc: x.fbc }) }).catch(function () {});
    } catch (_) {}
  }

  function pode(chave) { return !ja('e' + (chave || 'principal'), DIA); }

  function gerado(r) {
    if (!r || !r.id || ja('c' + r.id, 3 * DIA)) return;
    var etapa = 'e' + (r.chave || 'principal');
    if (ja(etapa, DIA)) return;
    marca('c' + r.id); marca(etapa);
    fb('track', 'Purchase', {
      currency: 'BRL', value: Number(r.total), content_type: 'product',
      content_ids: [r.etapa || 'principal'], content_name: r.nomeProduto || 'Amor Maduro', order_id: r.id,
    }, { eventID: 'compra-' + r.id });
  }

  function pago(r) {
    if (!r || !r.id || ja('p' + r.id, 7 * DIA)) return;
    marca('p' + r.id);
    var v = Number(r.total), id = 'pago-' + r.id;
    fb('trackCustom', 'PedidoPago', { currency: 'BRL', value: v, content_type: 'product', content_ids: [r.etapa || 'principal'], order_id: r.id }, { eventID: id });
  }

  window.AMpx = { ev: ev, gerado: gerado, pago: pago, pode: pode, ids: ids };
})();
