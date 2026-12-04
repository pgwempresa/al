export const dig = v => String(v ?? '').replace(/\D+/g, '');

export function nomeOk(v) {
  const n = String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  return n.replace(/[^\p{L}]/gu, '').length >= 2 && n.length <= 80 && /^[\p{L}][\p{L}\s'’.-]*$/u.test(n) ? n : null;
}

export function emailOk(v) {
  const e = String(v ?? '').trim().toLowerCase();
  return e.length <= 120 && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e) ? e : null;
}

/** Celular BR com DDD: 10 ou 11 dígitos (aceita +55 na frente). */
export function telefoneOk(v) {
  let d = dig(v);
  if ((d.length === 12 || d.length === 13) && d.startsWith('55')) d = d.slice(2);
  return /^[1-9]{2}\d{8,9}$/.test(d) ? d : null;
}

export function cpfOk(v) {
  const c = dig(v);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return null;
  for (const n of [9, 10]) {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(c[i]) * (n + 1 - i);
    const r = (s * 10) % 11 % 10;
    if (r !== Number(c[n])) return null;
  }
  return c;
}

export const corta = (v, n = 160) => (v == null ? '' : String(v).slice(0, n));

export function semCache(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

const janelas = new Map();
export function excedeu(chave, max, ms) {
  const agora = Date.now(), t = janelas.get(chave);
  if (janelas.size > 20000) janelas.clear();
  if (t && t.ate > agora) return ++t.n > max;
  janelas.set(chave, { n: 1, ate: agora + ms });
  return false;
}

export const ipDe = req => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
