import crypto from 'node:crypto';

const chave = () => crypto.createHash('sha256').update('am-cb|' + String(process.env.PAY_SECRET_KEY || '')).digest();
const assinar = p => crypto.createHmac('sha256', chave()).update(p).digest('base64url').slice(0, 32);

export function selar(obj) {
  const p = Buffer.from(JSON.stringify(obj)).toString('base64url');
  return p + '.' + assinar(p);
}

export function abrir(tok) {
  if (typeof tok !== 'string' || tok.length > 4000) return null;
  const [p, s] = tok.split('.');
  if (!p || !s) return null;
  const e = assinar(p);
  if (s.length !== e.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(e))) return null;
  try { return JSON.parse(Buffer.from(p, 'base64url').toString('utf8')); } catch { return null; }
}
