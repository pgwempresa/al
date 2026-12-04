// GET /api/saude — confere se as chaves estão configuradas e se o gateway responde (não expõe nada sensível).
import { credenciais } from './_lib/gateway.js';
import { excedeu, ipDe } from './_lib/util.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (excedeu('h' + ipDe(req), 10, 60e3)) return res.status(429).json({ ok: false });
  const env = process.env;
  const chaves = !!(env.PAY_API_URL && env.PAY_PUBLIC_KEY && env.PAY_SECRET_KEY);
  let gateway = false, motivo = chaves ? '' : 'faltam variáveis de ambiente';
  if (chaves) {
    try { await credenciais(); gateway = true; } catch (e) { motivo = e.http ? 'gateway respondeu ' + e.http : 'sem conexão com o gateway'; }
  }
  res.status(200).json({ ok: chaves && gateway, chaves, gateway, regiao: env.VERCEL_REGION || '', motivo: motivo || undefined });
}
