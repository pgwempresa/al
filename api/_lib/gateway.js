// Cliente do gateway de PIX. Endereço e chaves vêm só das variáveis de ambiente (nada fica no código).
//   PAY_API_URL     endereço base da API (ex.: https://.../api/v1)
//   PAY_PUBLIC_KEY  chave pública
//   PAY_SECRET_KEY  chave secreta

export class ErroGateway extends Error {
  constructor(message, info = {}) { super(message); Object.assign(this, info); }
}

function cfg() {
  const env = process.env;
  const base = String(env.PAY_API_URL || '').trim().replace(/\/+$/, '');
  const pub = String(env.PAY_PUBLIC_KEY || '').trim();
  const sec = String(env.PAY_SECRET_KEY || '').trim();
  if (!base || !pub || !sec) throw new ErroGateway('Gateway não configurado', { code: 'SEM_CONFIG' });
  return { base, pub, sec };
}

async function chamar(method, caminho, body, { fetch: f = globalThis.fetch, timeoutMs = 20000 } = {}) {
  const { base, pub, sec } = cfg();
  let r;
  try {
    r = await f(base + caminho, {
      method,
      headers: { 'x-public-key': pub, 'x-secret-key': sec, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    throw new ErroGateway(e?.name === 'TimeoutError' ? 'Tempo esgotado no gateway' : 'Sem conexão com o gateway', { code: 'REDE' });
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErroGateway(d.message || `Gateway respondeu ${r.status}`, { http: r.status, code: d.errorCode, detalhes: d.details });
  return d;
}

/** Cria a cobrança PIX. valor em reais. */
export function criarPix(dados, opts) {
  return chamar('POST', '/gateway/pix/receive', dados, opts);
}

/** Confere se as chaves são aceitas (não cria nada). */
export function credenciais(opts) {
  return chamar('GET', '/gateway/producer/credentials', null, opts);
}

/** Consulta a transação pelo id do gateway. */
export function consultar(id, opts) {
  return chamar('GET', '/gateway/transactions?id=' + encodeURIComponent(id), null, opts);
}

/** Status do gateway → status da página. */
export function mapearStatus(t = {}) {
  const s = String(t.status || '').toUpperCase();
  if (t.payedAt || ['COMPLETED', 'PAID', 'APPROVED', 'CONFIRMED', 'OK', 'SUCCESS', 'SETTLED'].includes(s)) return 'paid';
  if (['EXPIRED', 'OVERDUE'].includes(s)) return 'expired';
  if (['FAILED', 'REJECTED', 'CANCELED', 'CANCELLED', 'REFUNDED', 'CHARGED_BACK', 'CHARGEBACK', 'REFUSED', 'ERROR'].includes(s)) return 'failed';
  return 'pending';
}
