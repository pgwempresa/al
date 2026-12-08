import { consultar, mapearStatus } from './_lib/gateway.js';
import { enviarMeta } from './_lib/meta.js';
import { abrir } from './_lib/selo.js';
import { semCache, excedeu, ipDe } from './_lib/util.js';

const ID = /^[A-Za-z0-9_-]{8,64}$/;

function corpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

function candidatos(b, q) {
  const prior = [], resto = [];
  const ver = (o, d) => {
    if (!o || typeof o !== 'object' || d > 3) return;
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'string' && ID.test(v)) {
        if (/^(transactionId|transaction_id)$/i.test(k)) prior.push(v);
        else if (/^(id|transaction|txid)$/i.test(k)) resto.push(v);
      } else if (v && typeof v === 'object') ver(v, d + 1);
    }
  };
  ver(b, 0);
  if (typeof q?.id === 'string' && ID.test(q.id)) resto.push(q.id);
  return [...new Set([...prior, ...resto])].slice(0, 4);
}

export default async function handler(req, res) {
  semCache(res);
  if (excedeu('w' + ipDe(req), 120, 60e3)) return res.status(429).json({});
  const selo = abrir(String(req.query?.k || ''));
  if (!selo || typeof selo.i !== 'string') return res.status(200).json({ ok: false });
  for (const id of candidatos(corpo(req), req.query)) {
    let t;
    try { t = await consultar(id); } catch { continue; }
    if (String(t.clientIdentifier || '') !== selo.i) continue;
    if (mapearStatus(t) !== 'paid') return res.status(200).json({ ok: true, pago: false });
    const tid = String(t.id || id);
    await enviarMeta(req, {
      evento: 'PedidoPago',
      eventId: 'pago-' + tid,
      user: selo.u,
      url: selo.s,
      custom: { value: Number(t.amount), order_id: tid, content_type: 'product', content_ids: [selo.e || 'principal'] },
    });
    return res.status(200).json({ ok: true, pago: true });
  }
  return res.status(200).json({ ok: false });
}
