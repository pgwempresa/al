import crypto from 'node:crypto';
import { ipDe } from './util.js';

const PIXEL = '1136623139157824';
const VERSAO = 'v24.0';

const hash = v => (v ? crypto.createHash('sha256').update(String(v)).digest('hex') : undefined);
const lista = v => (v ? [v] : undefined);

function cookie(req, nome) {
  const m = String(req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + nome + '=([^;]+)'));
  try { return m ? decodeURIComponent(m[1]) : undefined; } catch { return undefined; }
}

const fbOk = v => (typeof v === 'string' && /^fb\.\d\.\d{10,14}\.[\w.-]{1,500}$/.test(v) ? v : undefined);

function cabecalho(req, nome) {
  const v = req.headers[nome];
  if (!v) return '';
  try { return decodeURIComponent(String(v)); } catch { return String(v); }
}

export function dadosUsuario(req, cliente = {}, ids = {}) {
  const nome = String(cliente.nome || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
  const cidade = cabecalho(req, 'x-vercel-ip-city').toLowerCase().replace(/[^\p{L}]/gu, '');
  const uf = cabecalho(req, 'x-vercel-ip-country-region').toLowerCase().replace(/[^a-z]/g, '');
  const pais = (cabecalho(req, 'x-vercel-ip-country') || 'br').toLowerCase().replace(/[^a-z]/g, '');
  const user_data = {
    client_ip_address: ipDe(req) || undefined,
    client_user_agent: req.headers['user-agent'] || undefined,
    fbp: fbOk(cookie(req, '_fbp')) || fbOk(ids.fbp),
    fbc: fbOk(cookie(req, '_fbc')) || fbOk(ids.fbc),
    em: lista(hash(cliente.email && String(cliente.email).trim().toLowerCase())),
    ph: lista(hash(cliente.telefone && '55' + cliente.telefone)),
    fn: lista(hash(nome[0])),
    ln: lista(hash(nome.length > 1 ? nome[nome.length - 1] : '')),
    external_id: lista(hash(cliente.cpf)),
    ct: lista(hash(cidade)),
    st: lista(hash(uf.length === 2 ? uf : '')),
    country: lista(hash(pais.length === 2 ? pais : 'br')),
  };
  Object.keys(user_data).forEach(k => user_data[k] === undefined && delete user_data[k]);
  return user_data;
}

export function origemDe(req) {
  const o = String(req.headers.referer || '');
  return /^https?:\/\//.test(o) ? o.slice(0, 500) : undefined;
}

export function montarEvento(req, { evento, eventId, cliente = {}, custom = {}, ids = {}, user, url }) {
  const user_data = user && typeof user === 'object' ? user : dadosUsuario(req, cliente, ids);
  return {
    event_name: evento,
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    action_source: 'website',
    event_source_url: url || origemDe(req),
    user_data,
    custom_data: { currency: 'BRL', ...custom },
  };
}

export async function enviarMeta(req, dados, { fetch: f = globalThis.fetch, timeoutMs = 3500 } = {}) {
  const token = String(process.env.META_TOKEN || '').trim();
  if (!token) return { ok: false, motivo: 'sem token' };
  const corpo = { data: [montarEvento(req, dados)], access_token: token };
  const teste = String(process.env.META_TEST_CODE || '').trim();
  if (teste) corpo.test_event_code = teste;
  try {
    const r = await f(`https://graph.facebook.com/${VERSAO}/${PIXEL}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { console.error('[meta]', dados.evento, r.status, d?.error?.message || ''); return { ok: false, motivo: 'meta ' + r.status }; }
    return { ok: true, recebidos: d.events_received };
  } catch (e) {
    console.error('[meta]', dados.evento, e?.name || 'erro');
    return { ok: false, motivo: 'rede' };
  }
}
