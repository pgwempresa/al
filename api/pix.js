// POST /api/pix — gera a cobrança PIX. O valor é SEMPRE calculado aqui a partir do plano/produto.
import crypto from 'node:crypto';
import { calcularPedido } from './_lib/precos.js';
import { criarPix, mapearStatus } from './_lib/gateway.js';
import { nomeOk, emailOk, telefoneOk, cpfOk, semCache } from './_lib/util.js';
import { enviarMeta, dadosUsuario, origemDe } from './_lib/meta.js';
import { selar } from './_lib/selo.js';

const MSG = {
  geral: 'Não foi possível gerar o PIX agora. Tente de novo em alguns segundos.',
  nome: 'Digite seu nome completo.',
  email: 'Digite um e-mail válido.',
  telefone: 'Digite seu WhatsApp com DDD.',
  cpf: 'Digite um CPF válido.',
  limite: 'Muitas tentativas. Aguarde alguns minutos.',
};

// limite simples por instância: 20 PIX a cada 10 min por IP
const tentativas = new Map();
function limitar(ip) {
  const agora = Date.now(), t = tentativas.get(ip);
  if (tentativas.size > 5000) tentativas.clear();
  if (t && t.ate > agora) { t.n++; return t.n > 20; }
  tentativas.set(ip, { n: 1, ate: agora + 10 * 60e3 });
  return false;
}

function corpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

function enderecoAviso(req, identificador, etapa, cliente, ids) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) return null;
  const u = dadosUsuario(req, cliente, ids);
  const origem = origemDe(req);
  const montar = () => `https://${host}/api/pago?k=` + selar({ i: identificador, e: etapa, u, s: origem ? origem.split('?')[0].slice(0, 200) : undefined });
  let url = montar();
  for (const k of ['fbc', 'client_user_agent', 'ct', 'st']) { if (url.length <= 2300) break; delete u[k]; url = montar(); }
  return url.length <= 2300 ? url : null;
}

export default async function handler(req, res) {
  semCache(res);
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ erro: 'Método não permitido' }); }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  if (limitar(ip)) return res.status(429).json({ erro: MSG.limite });

  const b = corpo(req);
  const nome = nomeOk(b.nome);
  const email = emailOk(b.email);
  const telefone = telefoneOk(b.telefone);
  const cpf = cpfOk(b.cpf);
  if (!nome) return res.status(400).json({ campo: 'nome', erro: MSG.nome });
  if (!email) return res.status(400).json({ campo: 'email', erro: MSG.email });
  if (!telefone) return res.status(400).json({ campo: 'telefone', erro: MSG.telefone });
  if (!cpf) return res.status(400).json({ campo: 'cpf', erro: MSG.cpf });

  const ped = calcularPedido({ plano: b.plano, bump: b.bump, bump2: b.bump2, produto: b.produto });
  const identificador = 'am' + Date.now().toString(36) + crypto.randomBytes(4).toString('hex');

  const pedido = {
    identifier: identificador,
    amount: ped.total,
    client: { name: nome, email, phone: telefone, document: cpf },
    products: ped.itens.map(i => ({ id: i.id, name: i.nome, price: i.preco, quantity: 1 })),
  };
  const aviso = enderecoAviso(req, identificador, ped.etapa, { nome, email, telefone, cpf }, { fbp: b.fbp, fbc: b.fbc });
  if (aviso) pedido.callbackUrl = aviso;

  try {
    let t;
    try { t = await criarPix(pedido); } catch (e) {
      if (!pedido.callbackUrl || !(e.http === 400 || e.http === 422) || !/callback/i.test(JSON.stringify(e.detalhes || '') + e.message)) throw e;
      console.error('[pix] aviso recusado, criando sem', identificador);
      delete pedido.callbackUrl;
      t = await criarPix(pedido);
    }
    const codigo = t.pix?.code || t.pixInformation?.qrCode || '';
    if (!t.transactionId || !codigo) {
      console.error('[pix] resposta sem código', identificador, t.status);
      return res.status(502).json({ erro: MSG.geral, codigo: 'S1' });
    }
    if (b.px !== false) {
      await enviarMeta(req, {
        evento: 'Purchase',
        eventId: 'compra-' + t.transactionId,
        cliente: { nome, email, telefone, cpf },
        ids: { fbp: b.fbp, fbc: b.fbc },
        custom: {
          value: ped.total, content_type: 'product', content_ids: [ped.etapa], order_id: t.transactionId,
          content_name: ped.itens[0].nome, num_items: ped.itens.length,
          contents: ped.itens.map(i => ({ id: i.id, quantity: 1, item_price: i.preco })),
        },
      });
    }
    return res.status(200).json({
      id: t.transactionId,
      total: ped.total,
      etapa: ped.etapa,
      status: mapearStatus(t),
      codigo,
      imagem: /^data:image\/|^[A-Za-z0-9+/=]{100,}$/.test(t.pix?.base64 || '') ? t.pix.base64 : undefined,
      criado: Date.now(),
    });
  } catch (e) {
    console.error('[pix]', identificador, e.http || '', e.code || '', e.message);
    if (e.http === 400 || e.http === 422) {
      const txt = JSON.stringify(e.detalhes || '') + ' ' + e.message;
      if (/document|cpf/i.test(txt)) return res.status(400).json({ campo: 'cpf', erro: MSG.cpf });
      if (/phone/i.test(txt)) return res.status(400).json({ campo: 'telefone', erro: MSG.telefone });
      if (/email/i.test(txt)) return res.status(400).json({ campo: 'email', erro: MSG.email });
      if (/name/i.test(txt)) return res.status(400).json({ campo: 'nome', erro: MSG.nome });
    }
    const codigo = e.code === 'SEM_CONFIG' ? 'C1' : e.code === 'REDE' ? 'R1' : 'G' + (e.http || '');
    return res.status(502).json({ erro: MSG.geral, codigo });
  }
}
