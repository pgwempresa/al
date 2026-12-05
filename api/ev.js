import { enviarMeta } from './_lib/meta.js';
import { PRECOS } from './_lib/precos.js';
import { semCache, excedeu, ipDe } from './_lib/util.js';

const VALORES = new Set();
for (const p of Object.values(PRECOS.planos)) {
  for (const a of [0, PRECOS.bumps.bump.preco]) for (const b of [0, PRECOS.bumps.bump2.preco]) VALORES.add(Math.round((p.preco + a + b) * 100));
}

function corpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

export default async function handler(req, res) {
  semCache(res);
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({}); }
  if (excedeu('e' + ipDe(req), 20, 60e3)) return res.status(429).json({});
  const b = corpo(req);
  const id = String(b.id || '');
  const valor = Math.round(Number(b.valor) * 100);
  if (b.evento !== 'InitiateCheckout' || !/^ic-[a-z0-9]{8,40}$/.test(id) || !VALORES.has(valor)) return res.status(400).json({});
  await enviarMeta(req, {
    evento: 'InitiateCheckout',
    eventId: id,
    ids: { fbp: b.fbp, fbc: b.fbc },
    custom: { value: valor / 100, content_type: 'product' },
  });
  return res.status(204).end();
}
