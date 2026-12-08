

(function () {
  var sessao = 0, estado = { poll: null, timer: null };
  var URGENCIA_MIN = 30;
  var GUARDA_MS = 24 * 3600e3;

  var css = '' +
    '.pg-box{text-align:center}' +
    '.pg-cab{display:flex;align-items:center;gap:12px;text-align:left;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid #EEF0F3}' +
    '.pg-cab .t1{font-size:16.5px;font-weight:700;color:#111827;line-height:1.25}' +
    '.pg-cab .t2{font-size:12.5px;color:#6B7280;margin-top:2px}' +
    '.pg-pixlogo{flex-shrink:0;width:52px;height:40px;border-radius:10px;background:#E6F7F5;display:flex;align-items:center;justify-content:center}' +
    '.pg-valor{display:flex;justify-content:space-between;align-items:center;background:#F7F8FA;border:1px solid #E5E7EB;border-radius:12px;padding:12px 14px;margin:0 0 14px;font-size:13.5px;color:#374151;font-weight:600;text-align:left}' +
    '.pg-valor strong{font-size:21px;font-weight:800;color:#111827;font-variant-numeric:tabular-nums}' +
    '.pg-tempo{display:inline-flex;align-items:center;gap:6px;background:#FFF7ED;border:1px solid #FED7AA;color:#9A3412;padding:5px 12px;border-radius:999px;font-size:12.5px;font-weight:700;margin-bottom:12px;font-variant-numeric:tabular-nums}' +
    '.pg-lbl{font-size:11.5px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:.06em;margin:4px 0 6px;text-align:left}' +
    '.pg-copia{background:#F3F4F6;border:1.5px dashed #9CA3AF;border-radius:10px;padding:12px;font-family:"SF Mono",ui-monospace,Menlo,Consolas,monospace;font-size:11.5px;color:#111827;word-break:break-all;text-align:left;margin-bottom:10px;max-height:78px;overflow:hidden;user-select:all;-webkit-user-select:all}' +
    '.pg-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:16px;font-size:15.5px;font-weight:700;font-family:inherit;color:#fff;background:var(--pg-cor,#079D21);border:0;border-radius:12px;cursor:pointer;text-decoration:none;box-shadow:0 6px 16px -6px rgba(7,157,33,.55);-webkit-tap-highlight-color:transparent;transition:filter .15s,transform .05s}' +
    '.pg-btn:active{transform:scale(.99)}' +
    '.pg-btn:disabled{background:#9CA3AF;box-shadow:none;cursor:not-allowed}' +
    '.pg-btn.ok{background:#047857}' +
    '.pg-btn.sec{background:#fff;color:#111827;border:1.5px solid #D5D9E0;box-shadow:none;margin-top:10px;font-weight:600}' +
    '.pg-link{display:block;width:100%;background:none;border:0;color:#6B7280;font-family:inherit;font-size:13px;text-decoration:underline;cursor:pointer;padding:14px 10px 4px}' +
    '.pg-espera{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;padding:11px 14px;background:#F0F7FF;border:1px solid #CFE3FB;border-radius:12px;font-size:13px;color:#1E3A8A;font-weight:600}' +
    '.pg-pisca{display:inline-block;width:9px;height:9px;border-radius:50%;background:#3B82F6;animation:pgb 1.2s infinite;flex-shrink:0}' +
    '@keyframes pgb{0%,100%{opacity:1}50%{opacity:.25}}' +
    '.pg-passos{border:1px solid #E5E7EB;border-radius:12px;padding:6px 14px;margin-top:14px;text-align:left;background:#fff}' +
    '.pg-passos .h{font-weight:700;font-size:13.5px;color:#111827;padding:8px 0 2px}' +
    '.pg-passo{display:flex;gap:11px;padding:9px 0;font-size:13.5px;color:#374151;line-height:1.5;border-bottom:1px solid #F1F2F4}' +
    '.pg-passo:last-child{border-bottom:0}' +
    '.pg-num{flex-shrink:0;width:22px;height:22px;background:#111827;color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:700;margin-top:1px}' +
    '.pg-aviso{display:flex;gap:9px;text-align:left;background:#FFFBEB;border:1px solid #FDE68A;color:#78350F;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.5;margin-top:12px}' +
    '.pg-erro{background:#FEF2F2;border:1.5px solid #FCA5A5;color:#991B1B;border-radius:12px;padding:12px 14px;font-size:13.5px;line-height:1.5;margin-bottom:12px;text-align:left}' +
    '.pg-load{display:flex;align-items:center;justify-content:center;gap:10px;color:#4B5563;font-size:13.5px;padding:26px 0}' +
    '.pg-spin{width:18px;height:18px;border:2.5px solid #D1D5DB;border-top-color:var(--pg-cor,#079D21);border-radius:50%;animation:pgs 1s linear infinite;flex-shrink:0}' +
    '@keyframes pgs{to{transform:rotate(360deg)}}' +
    '.pg-qr{display:flex;justify-content:center;margin:2px 0 12px}' +
    '.pg-qr svg,.pg-qr img{width:190px;height:190px;image-rendering:pixelated}' +
    '.pg-qr-tog{background:none;border:0;color:#2563EB;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;padding:6px 0 10px}' +
    '.pg-ok{width:64px;height:64px;border-radius:50%;background:#E8F8EA;color:#079D21;display:flex;align-items:center;justify-content:center;margin:6px auto 10px}' +
    '.pg-seg{font-size:11.5px;color:#6B7280;margin-top:14px;display:flex;align-items:center;justify-content:center;gap:6px}' +
    '.pg-campo{margin-bottom:12px;text-align:left}' +
    '.pg-campo label{display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px}' +
    '.pg-campo input{width:100%;padding:14px;font-size:16px;font-family:inherit;border:1.5px solid #E3E6EC;border-radius:12px;background:#fff;color:#111827;-webkit-appearance:none;appearance:none}' +
    '.pg-campo input:focus{outline:0;border-color:var(--pg-cor,#079D21);box-shadow:0 0 0 3px rgba(7,157,33,.14)}' +
    '.pg-campo.inv input{border-color:#DC2626;background:#FEF2F2}' +
    '.pg-campo .pg-e{display:none;color:#DC2626;font-size:12px;margin-top:4px}' +
    '.pg-campo.inv .pg-e{display:block}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var PIX_SVG = '<svg width="28" height="28" viewBox="0 0 512 512" aria-hidden="true"><path fill="#32BCAD" d="M242.4 292.5c5.4-5.4 14.7-5.4 20.1 0l77.5 77.5c14.3 14.3 33.3 22.2 53.5 22.2h15.2l-97.8 97.8c-30.5 30.5-80.1 30.5-110.6 0L102.5 392.3h9.3c20.2 0 39.2-7.9 53.5-22.2l77.1-77.6zm20.1-73.6c-6.4 5.5-14.6 5.5-20.1 0l-77.1-77.1c-14.3-15.2-33.3-22.2-53.5-22.2h-9.3l97.8-97.8c30.5-30.5 80.1-30.5 110.6 0l97.8 97.8h-15.2c-20.2 0-39.2 7.9-53.5 22.2l-77.5 77.1zM111.8 142.1c13.9 0 26.7 5.6 37.4 15.4l77.1 77.1c7.2 6.3 16.6 10.8 26.1 10.8 9.6 0 19-4.5 26.2-10.8l77.5-77.5c9.9-9.8 23.5-15.4 37.4-15.4h37.9l58.7 58.7c30.5 30.5 30.5 80.1 0 110.6l-58.7 58.7h-37.9c-13.9 0-27.5-5.6-37.4-15.4l-77.5-77.5c-14-14-38.4-14-52.4.1l-77.1 77c-10.7 9.8-23.5 15.4-37.4 15.4H80.2l-58.3-58.7c-30.5-30.5-30.5-80.1 0-110.6l58.3-58.7h31.6z"/></svg>';
  var CADEADO = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var CHECK = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  function fmt(n) { var v = Number(n) || 0; return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dig(s) { return String(s || '').replace(/\D+/g, ''); }
  function telOk(v) { var d = dig(v); if ((d.length === 12 || d.length === 13) && d.indexOf('55') === 0) d = d.slice(2); return /^[1-9]{2}\d{8,9}$/.test(d) ? d : ''; }
  function emailOk(v) { var e = String(v || '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e) ? e : ''; }
  function nomeOk(v) { var n = String(v || '').trim().replace(/\s+/g, ' '); return n.replace(/[^A-Za-zÀ-ÿ]/g, '').length >= 2 && n.length <= 80 ? n : ''; }
  function cpfOk(v) {
    var c = dig(v); if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return '';
    for (var n = 9; n <= 10; n++) { var s = 0; for (var i = 0; i < n; i++) s += Number(c[i]) * (n + 1 - i); if ((s * 10) % 11 % 10 !== Number(c[n])) return ''; }
    return c;
  }
  function mascaraTel(v) { var d = dig(v); if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); d = d.slice(0, 11); if (d.length > 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7); if (d.length > 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6); if (d.length > 2) return '(' + d.slice(0, 2) + ') ' + d.slice(2); return d; }
  function mascaraCpf(v) { v = dig(v).slice(0, 11); if (v.length > 9) return v.slice(0, 3) + '.' + v.slice(3, 6) + '.' + v.slice(6, 9) + '-' + v.slice(9); if (v.length > 6) return v.slice(0, 3) + '.' + v.slice(3, 6) + '.' + v.slice(6); if (v.length > 3) return v.slice(0, 3) + '.' + v.slice(3); return v; }

  function guardado(k, maxMs) {
    try { var v = JSON.parse(localStorage.getItem(k) || 'null'); if (v && v._ts && Date.now() - v._ts < (maxMs || 7 * 864e5)) return v; } catch (_) {}
    return null;
  }
  function guardar(k, v) { v._ts = Date.now(); try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function apagar(k) { try { localStorage.removeItem(k); } catch (_) {} }
  function contato() { var c = guardado('am_contato') || {}; delete c._ts; return c; }
  function salvarContato(c) { var x = Object.assign(contato(), c); Object.keys(x).forEach(function (k) { if (x[k] == null || x[k] === '') delete x[k]; }); guardar('am_contato', x); }

  function api(url, corpo) {
    return fetch(url, corpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : { cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { d._http = r.status; return d; }); });
  }
  function carregar(plano) { return api('/api/config?p=' + (plano === 'upgrade' || plano === 'promo' ? plano : 'basico')); }

  function parar() { sessao++; clearInterval(estado.poll); clearInterval(estado.timer); estado.poll = estado.timer = null; }

  function copiar(txt, btn, rotulo) {
    function ok() { btn.innerHTML = '✓ Código copiado!'; btn.classList.add('ok'); setTimeout(function () { btn.innerHTML = rotulo; btn.classList.remove('ok'); }, 2500); }
    function velho() {
      var t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, txt.length);
      try { document.execCommand('copy'); ok(); } catch (_) {} document.body.removeChild(t);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, velho); else velho();
  }

  function campo(k, rot, tipo, ph, val, erro, extra) {
    return '<div class="pg-campo" id="pgc-' + k + '"><label for="pgx-' + k + '">' + rot + '</label><input id="pgx-' + k + '" type="' + tipo + '" placeholder="' + ph + '" value="' + esc(val || '') + '" ' + (extra || '') + '/><div class="pg-e">' + erro + '</div></div>';
  }

  function pedirDados(area, o, d, minha) {
    area.innerHTML = '<div class="pg-box" style="text-align:left">' +
      '<div class="pg-cab"><span class="pg-pixlogo">' + PIX_SVG + '</span><div><div class="t1">Pagamento via PIX</div><div class="t2">Confirme seus dados para gerar o PIX</div></div></div>' +
      campo('nome', 'Nome completo', 'text', 'Seu nome completo', d.nome, 'Digite seu nome completo.', 'autocomplete="name" maxlength="80"') +
      campo('email', 'E-mail', 'email', 'seuemail@exemplo.com', d.email, 'Digite um e-mail válido.', 'autocomplete="email" inputmode="email" maxlength="120"') +
      campo('telefone', 'WhatsApp com DDD', 'tel', '(11) 98765-4321', d.telefone ? mascaraTel(d.telefone) : '', 'Digite seu WhatsApp com DDD.', 'autocomplete="tel-national" inputmode="numeric" maxlength="16"') +
      campo('cpf', 'CPF', 'text', '000.000.000-00', d.cpf ? mascaraCpf(d.cpf) : '', 'Digite um CPF válido.', 'inputmode="numeric" autocomplete="off" maxlength="14"') +
      '<button type="button" class="pg-btn" id="pgx-ok">' + CADEADO + ' Gerar PIX</button></div>';
    var tel = document.getElementById('pgx-telefone'), cpf = document.getElementById('pgx-cpf');
    tel.addEventListener('input', function () { tel.value = mascaraTel(tel.value); });
    cpf.addEventListener('input', function () { cpf.value = mascaraCpf(cpf.value); });
    document.getElementById('pgx-ok').addEventListener('click', function () {
      var x = {}, primeiro = null;
      [['nome', nomeOk], ['email', emailOk], ['telefone', telOk], ['cpf', cpfOk]].forEach(function (p) {
        var el = document.getElementById('pgx-' + p[0]), v = p[1](el.value), bom = !!v;
        el.parentNode.classList.toggle('inv', !bom); if (!bom && !primeiro) primeiro = el; x[p[0]] = v;
      });
      if (primeiro) { primeiro.focus(); return; }
      salvarContato(x);
      gerarCom(area, o, Object.assign({}, d, x), minha);
    });
  }

  function assinatura(d) { return [d.plano || '', d.produto || '', d.bump ? 1 : 0, d.bump2 ? 1 : 0].join('|'); }
  function gerar(area, o) {
    parar(); var minha = sessao;
    area.style.setProperty('--pg-cor', o.cor || '#079D21');
    var d = o.dados();
    var salvo = o.memoria ? guardado(o.memoria, GUARDA_MS) : null;
    if (salvo && salvo.id && salvo.codigo && salvo.sig === assinatura(d)) {
      area.innerHTML = '<div class="pg-load"><span class="pg-spin"></span>Carregando seu PIX…</div>';
      return api('/api/status?id=' + encodeURIComponent(salvo.id)).then(function (st) {
        if (minha !== sessao) return;
        if (st.status === 'paid') return pago(area, o, salvo);
        if (st.status === 'pending') return mostrar(area, o, salvo, minha);
        apagar(o.memoria); gerar(area, o);
      }).catch(function () { if (minha === sessao) mostrar(area, o, salvo, minha); });
    }
    if (!nomeOk(d.nome) || !emailOk(d.email) || !telOk(d.telefone) || !cpfOk(d.cpf)) return pedirDados(area, o, d, minha);
    gerarCom(area, o, d, minha);
  }
  function gerarCom(area, o, d, minha) {
    area.innerHTML = '<div class="pg-load"><span class="pg-spin"></span>Gerando seu PIX…</div>';
    var corpo = { nome: d.nome, email: d.email, telefone: dig(d.telefone), cpf: dig(d.cpf), plano: d.plano, bump: !!d.bump, bump2: !!d.bump2, produto: d.produto };
    var chave = d.produto || 'principal', px = window.AMpx;
    try { if (px) { corpo.px = px.pode(chave); var x = px.ids(); corpo.fbp = x.fbp; corpo.fbc = x.fbc; } } catch (_) {}
    api('/api/pix', corpo).then(function (r) {
      if (minha !== sessao) return;
      if (r._http !== 200 || !r.id || !r.codigo) {
        if (r.campo && o.onErroCampo) return o.onErroCampo(r.campo, r.erro);
        if (r.campo) return pedirDados(area, o, d, minha);
        return falha(area, o, (r.erro || 'Não foi possível gerar o PIX agora. Tente de novo.') + (r.codigo ? ' (código ' + r.codigo + ')' : r._http && r._http !== 502 ? ' (código H' + r._http + ')' : ''));
      }
      r.nomeProduto = o.nomeProduto; r.sig = assinatura(d); r.chave = chave;
      if (o.memoria) guardar(o.memoria, Object.assign({}, r));
      try { window.AMpx && window.AMpx.gerado(r, d); } catch (_) {}
      mostrar(area, o, r, minha);
    }).catch(function () { if (minha === sessao) falha(area, o, 'Erro de conexão. Verifique sua internet e tente de novo.'); });
  }

  function falha(area, o, msg) {
    area.innerHTML = '<div class="pg-erro">' + esc(msg) + '</div><button type="button" class="pg-btn" id="pg-de-novo">Tentar de novo</button>' +
      (o.onVoltar ? '<button type="button" class="pg-link" id="pg-voltar">← Voltar</button>' : '');
    document.getElementById('pg-de-novo').addEventListener('click', function () { gerar(area, o); });
    var v = document.getElementById('pg-voltar'); if (v) v.addEventListener('click', function () { parar(); o.onVoltar(); });
  }

  function mostrar(area, o, r, minha) {
    var expira = (r.criado || Date.now()) + URGENCIA_MIN * 60e3;
    var mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    var ROT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copiar código PIX';
    area.innerHTML = '<div class="pg-box">' +
      '<div class="pg-cab"><span class="pg-pixlogo">' + PIX_SVG + '</span><div><div class="t1">PIX gerado! Falta só pagar</div><div class="t2">Aprovação na hora · pague pelo app do seu banco</div></div></div>' +
      '<div class="pg-valor"><span>Total a pagar</span><strong>' + fmt(r.total) + '</strong></div>' +
      '<div class="pg-tempo" id="pg-tempo">⏱ Pague em até <span id="pg-tempo-v">' + URGENCIA_MIN + ':00</span></div>' +
      (mobile ? '<button type="button" class="pg-qr-tog" id="pg-qr-tog">Mostrar QR Code</button><div id="pg-qr" style="display:none"></div>' : '<div id="pg-qr"></div><div class="pg-lbl">Ou use o PIX Copia e Cola</div>') +
      (mobile ? '<div class="pg-lbl">PIX Copia e Cola</div>' : '') +
      '<div class="pg-copia" id="pg-cod">' + esc(r.codigo) + '</div>' +
      '<button type="button" class="pg-btn" id="pg-copiar">' + ROT + '</button>' +
      '<div class="pg-espera"><span class="pg-pisca"></span>Aguardando o pagamento…</div>' +
      '<div class="pg-passos"><div class="h">Como pagar</div>' +
        ['Toque em <strong>Copiar código PIX</strong>', 'Abra o app do seu banco e entre na área <strong>PIX</strong>', 'Escolha <strong>PIX Copia e Cola</strong> e cole o código', 'Confirme o valor de <strong>' + fmt(r.total) + '</strong> — a liberação é automática'].map(function (p, i) { return '<div class="pg-passo"><span class="pg-num">' + (i + 1) + '</span><span>' + p + '</span></div>'; }).join('') +
      '</div>' +
      '<div class="pg-aviso"><span>💡</span><span>Seu banco pode mostrar um aviso de "possível golpe" — é só uma precaução padrão. Seu pagamento é processado pelo <strong>Mercado Pago</strong>, a maior e mais confiável plataforma de pagamentos do Brasil. Pode aprovar tranquilo(a) 💜</span></div>' +
      '<button type="button" class="pg-btn sec" id="pg-ja">Já paguei</button>' +
      (o.onVoltar ? '<button type="button" class="pg-link" id="pg-voltar">← Voltar</button>' : '') +
      '<div class="pg-seg">' + CADEADO + ' Pagamento 100% seguro · processado pelo Mercado Pago</div>' +
      '</div>';

    var box = document.getElementById('pg-qr');
    function qr() { if (box.dataset.ok) return; box.dataset.ok = '1'; box.className = 'pg-qr'; try { var q = qrcode(0, 'M'); q.addData(r.codigo); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (_) { if (r.imagem) { var i = new Image(); i.alt = 'QR Code PIX'; i.src = r.imagem.indexOf('data:') === 0 ? r.imagem : 'data:image/png;base64,' + r.imagem; box.appendChild(i); } } }
    if (!mobile) qr();
    var tog = document.getElementById('pg-qr-tog');
    if (tog) tog.addEventListener('click', function () { qr(); var vis = box.style.display !== 'none'; box.style.display = vis ? 'none' : 'flex'; tog.textContent = vis ? 'Mostrar QR Code' : 'Esconder QR Code'; });
    var bc = document.getElementById('pg-copiar');
    bc.addEventListener('click', function () { copiar(r.codigo, bc, ROT); });
    var ja = document.getElementById('pg-ja');
    ja.addEventListener('click', function () {
      ja.disabled = true; ja.textContent = 'Verificando pagamento…';
      checar(area, o, r, minha).then(function (s) {
        if (minha !== sessao || s === 'paid') return;
        ja.textContent = 'Ainda não recebemos — aguarde alguns segundos';
        setTimeout(function () { if (minha === sessao && ja.isConnected) { ja.disabled = false; ja.textContent = 'Já paguei'; } }, 6000);
      });
    });
    var v = document.getElementById('pg-voltar'); if (v) v.addEventListener('click', function () { parar(); o.onVoltar(); });

    function tick() {
      var s = Math.max(0, Math.round((expira - Date.now()) / 1000)), el = document.getElementById('pg-tempo-v');
      if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      if (s <= 0) { clearInterval(estado.timer); var p = document.getElementById('pg-tempo'); if (p) p.style.display = 'none'; }
    }
    tick(); estado.timer = setInterval(tick, 1000);
    poll(area, o, r, minha);
  }

  function checar(area, o, r, minha) {
    return api('/api/status?id=' + encodeURIComponent(r.id)).then(function (s) {
      if (minha !== sessao) return s.status;
      if (s.status === 'paid') pago(area, o, r);
      else if (s.status === 'failed' || s.status === 'expired') vencido(area, o, r, minha);
      return s.status;
    }).catch(function () { return 'pending'; });
  }

  function poll(area, o, r, minha) {
    clearInterval(estado.poll);
    var inicio = Date.now(), n = 0;
    estado.poll = setInterval(function () {
      if (minha !== sessao) return clearInterval(estado.poll);
      n++;
      var t = Date.now() - inicio, passo = t < 10 * 60e3 ? 1 : t < 60 * 60e3 ? 2 : 6;
      if (document.hidden) passo *= 3;
      if (n % passo) return;
      checar(area, o, r, minha);
    }, 5000);
    if (!estado._vis) {
      estado._vis = true;
      document.addEventListener('visibilitychange', function () { if (!document.hidden && estado._volta) estado._volta(); });
    }
    estado._volta = function () { if (minha === sessao) checar(area, o, r, minha); };
  }

  function vencido(area, o, r, minha) {
    if (minha !== sessao) return;
    parar();
    if (o.memoria) apagar(o.memoria);
    area.innerHTML = '<div class="pg-box"><div class="pg-erro">Este PIX venceu. Gere um novo para concluir — leva só alguns segundos.</div>' +
      '<button type="button" class="pg-btn" id="pg-novo">Gerar novo PIX</button>' + (o.onVoltar ? '<button type="button" class="pg-link" id="pg-voltar">← Voltar</button>' : '') + '</div>';
    document.getElementById('pg-novo').addEventListener('click', function () { gerar(area, o); });
    var v = document.getElementById('pg-voltar'); if (v) v.addEventListener('click', function () { o.onVoltar(); });
  }

  function pago(area, o, r) {
    parar();
    if (o.memoria) apagar(o.memoria);
    try { window.AMpx && window.AMpx.pago(r); } catch (_) {}
    area.innerHTML = '<div class="pg-box"><div class="pg-ok">' + CHECK + '</div><div style="font-size:18px;font-weight:700;color:#111827;margin-bottom:6px">Pagamento aprovado!</div><div style="font-size:13.5px;color:#4B5563">Liberando seu acesso…</div></div>';
    if (o.onPago) setTimeout(function () { o.onPago(r); }, 1200);
  }

  function retomar(area, o) {
    var s = o.memoria ? guardado(o.memoria, GUARDA_MS) : null;
    if (!s || !s.id || !s.codigo) return Promise.resolve(false);
    parar(); var minha = sessao;
    area.style.setProperty('--pg-cor', o.cor || '#079D21');
    return api('/api/status?id=' + encodeURIComponent(s.id)).then(function (st) {
      if (minha !== sessao) return false;
      if (st.status === 'paid') { pago(area, o, s); return true; }
      if (st.status !== 'pending') { apagar(o.memoria); return false; }
      mostrar(area, o, s, minha); return true;
    }).catch(function () { if (minha !== sessao) return false; mostrar(area, o, s, minha); return true; });
  }

  window.Pagar = {
    fmt: fmt, carregar: carregar, gerar: gerar, retomar: retomar, parar: parar,
    contato: contato, salvarContato: salvarContato,
    cpfOk: cpfOk, telOk: telOk, emailOk: emailOk, nomeOk: nomeOk, mascaraTel: mascaraTel, mascaraCpf: mascaraCpf, dig: dig,
  };
})();
