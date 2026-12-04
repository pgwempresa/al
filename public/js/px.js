// Eventos do Meta Pixel (o código base do pixel fica no <head> de cada página).
//   Checkout aberto → InitiateCheckout · PIX gerado → Purchase (1 por pedido; 1 por etapa a cada 24 h)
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

  function ev(nome, p) {
    if (nome === 'Checkout_View') fb('track', 'InitiateCheckout', { currency: 'BRL', value: p && p.valor ? Number(p.valor) : undefined, content_type: 'product' });
  }

  function gerado(r) {
    if (!r || !r.id || ja('c' + r.id, 3 * DIA)) return;
    var etapa = 'e' + (r.etapa || 'principal');
    if (ja(etapa, DIA)) return; // gerou de novo (venceu / voltou) na mesma etapa: não conta 2 compras
    marca('c' + r.id); marca(etapa);
    fb('track', 'Purchase', {
      currency: 'BRL', value: Number(r.total), content_type: 'product',
      content_ids: [r.etapa || 'principal'], content_name: r.nomeProduto || 'Amor Maduro', order_id: r.id,
    }, { eventID: 'compra-' + r.id });
  }

  window.AMpx = { ev: ev, gerado: gerado };
})();
