// GET /api/config?p=basico|upgrade — preços públicos para as páginas.
import { PRECOS } from './_lib/precos.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'public, max-age=60');
  const p = req.query?.p === 'upgrade' || req.query?.p === 'promo' ? req.query.p : 'basico';
  res.status(200).json({
    produto: PRECOS.planos[p],
    bumps: { bump: PRECOS.bumps.bump.preco, bump2: PRECOS.bumps.bump2.preco },
    produtos: PRECOS.produtos,
  });
}
