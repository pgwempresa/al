// Preços em reais. O servidor sempre calcula o valor cobrado a partir daqui (o navegador não manda preço).
export const PRECOS = {
  planos: {
    basico:  { nome: 'Amor Maduro — Acesso',            preco: 9.90,  precoOriginal: 29.90 },
    upgrade: { nome: 'Amor Maduro — Acesso + Destaque', preco: 14.90, precoOriginal: 49.90 },
    promo:   { nome: 'Amor Maduro — Acesso',            preco: 7.90,  precoOriginal: 29.90 },
  },
  bumps: {
    bump:  { nome: 'Mensagem Perfeita Personalizada', preco: 12.90 },
    bump2: { nome: 'Protocolo 7 Primeiros Dias',      preco: 11.90 },
  },
  produtos: { // upsell / downsell
    destaque:          { nome: 'Destaque Premium', preco: 27.00, precoOriginal: 49.90, etapa: 'upsell' },
    destaque_downsell: { nome: 'Destaque Básico',  preco: 7.90,  precoOriginal: 27.00, etapa: 'downsell' },
  },
};

const centavos = v => Math.round(v * 100);

/** Monta o pedido a partir do que a página escolheu. Devolve total em reais e os itens. */
export function calcularPedido(b = {}) {
  if (b.produto && Object.prototype.hasOwnProperty.call(PRECOS.produtos, b.produto)) {
    const p = PRECOS.produtos[b.produto];
    return { total: p.preco, etapa: p.etapa, itens: [{ id: b.produto, nome: p.nome, preco: p.preco }] };
  }
  const plano = b.plano === 'upgrade' || b.plano === 'promo' ? b.plano : 'basico';
  const base = PRECOS.planos[plano];
  const itens = [{ id: plano, nome: base.nome, preco: base.preco }];
  if (b.bump === true)  itens.push({ id: 'bump',  nome: PRECOS.bumps.bump.nome,  preco: PRECOS.bumps.bump.preco });
  if (b.bump2 === true) itens.push({ id: 'bump2', nome: PRECOS.bumps.bump2.nome, preco: PRECOS.bumps.bump2.preco });
  const total = itens.reduce((s, i) => s + centavos(i.preco), 0) / 100;
  return { total, etapa: 'principal', itens };
}
