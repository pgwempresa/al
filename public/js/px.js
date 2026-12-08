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
  function tt() { try { if (window.ttq) window.ttq.track.apply(window.ttq, arguments); } catch (_) {} }
  function sha(v) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function identificar(d) {
    try {
      if (!d || !window.ttq || !window.crypto || !crypto.subtle) return Promise.resolve();
      var em = d.email ? String(d.email).trim().toLowerCase() : '', tel = String(d.telefone || '').replace(/\D/g, ''), cpf = String(d.cpf || '').replace(/\D/g, '');
      return Promise.all([em && sha(em), tel && sha('+55' + tel), cpf && sha(cpf)]).then(function (h) {
        var o = {}; if (h[0]) o.email = h[0]; if (h[1]) o.phone_number = h[1]; if (h[2]) o.external_id = h[2];
        if (Object.keys(o).length) window.ttq.identify(o);
      }).catch(function () {});
    } catch (_) { return Promise.resolve(); }
  }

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
    tt('InitiateCheckout', { currency: 'BRL', value: valor, content_type: 'product', contents: [{ content_id: 'principal', content_name: 'Amor Maduro', quantity: 1, price: valor }] }, { event_id: id });
    var x = ids();
    try {
      fetch('/api/ev', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ evento: 'InitiateCheckout', id: id, valor: valor, fbp: x.fbp, fbc: x.fbc }) }).catch(function () {});
    } catch (_) {}
  }

  function pode(chave) { return !ja('e' + (chave || 'principal'), DIA); }

  function gerado(r, d) {
    if (!r || !r.id || ja('c' + r.id, 3 * DIA)) return;
    var etapa = 'e' + (r.chave || 'principal');
    if (ja(etapa, DIA)) return;
    marca('c' + r.id); marca(etapa);
    fb('track', 'Purchase', {
      currency: 'BRL', value: Number(r.total), content_type: 'product',
      content_ids: [r.etapa || 'principal'], content_name: r.nomeProduto || 'Amor Maduro', order_id: r.id,
    }, { eventID: 'compra-' + r.id });
    var tp = { currency: 'BRL', value: Number(r.total), content_type: 'product',
      contents: [{ content_id: r.etapa || 'principal', content_name: r.nomeProduto || 'Amor Maduro', quantity: 1, price: Number(r.total) }] };
    identificar(d).then(function () { tt('Purchase', tp, { event_id: 'compra-' + r.id }); });
  }

  function pago(r) {
    if (!r || !r.id || ja('p' + r.id, 7 * DIA)) return;
    marca('p' + r.id);
    var v = Number(r.total), id = 'pago-' + r.id;
    fb('trackCustom', 'PedidoPago', { currency: 'BRL', value: v, content_type: 'product', content_ids: [r.etapa || 'principal'], order_id: r.id }, { eventID: id });
    tt('PedidoPago', { currency: 'BRL', value: v, content_type: 'product', contents: [{ content_id: r.etapa || 'principal', content_name: r.nomeProduto || 'Amor Maduro', quantity: 1, price: v }] }, { event_id: id });
  }

  window.AMpx = { ev: ev, gerado: gerado, pago: pago, pode: pode, ids: ids };
})();
