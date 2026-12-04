// GET /api/status?id=<transação> — consulta o gateway e devolve só o status (paid | pending | failed | expired).
import { consultar, mapearStatus } from './_lib/gateway.js';
import { semCache, excedeu, ipDe } from './_lib/util.js';

export default async function handler(req, res) {
  semCache(res);
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ erro: 'Método não permitido' }); }
  if (excedeu('s' + ipDe(req), 90, 60e3)) return res.status(429).json({ status: 'pending' });
  const id = String(req.query?.id || '');
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) return res.status(400).json({ status: 'invalid' });
  try {
    const t = await consultar(id);
    // só transações geradas por este site
    if (t.clientIdentifier && !/^am[a-z0-9]+$/.test(String(t.clientIdentifier))) return res.status(404).json({ status: 'not_found' });
    return res.status(200).json({ status: mapearStatus(t) });
  } catch (e) {
    if (e.http === 404) return res.status(404).json({ status: 'not_found' });
    console.error('[status]', id, e.http || '', e.code || '', e.message);
    return res.status(200).json({ status: 'pending' }); // falha momentânea: a página tenta de novo
  }
}
