import { acharAdicional, acharProduto, loja, nomeOcasiao } from './catalogo'
import type { Linha, Pedido } from './tipos'

/** Soma em centavos para nunca errar arredondamento. */
const cent = (v: number) => Math.round(v * 100)

export const brl = (v: number) => 'R$ ' + (cent(v) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')

export function valorUnitario(l: Pick<Linha, 'slug' | 'adicionais'>) {
  const base = cent(acharProduto(l.slug)?.preco ?? 0)
  return l.adicionais.reduce((s, id) => s + cent(acharAdicional(id)?.preco ?? 0), base) / 100
}
export const subtotal = (l: Linha) => (cent(valorUnitario(l)) * l.qtd) / 100
export const total = (linhas: Linha[]) => linhas.reduce((s, l) => s + cent(subtotal(l)), 0) / 100

const dataBR = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : '')
const ou = (v: string, padrao = 'A combinar') => v.trim() || padrao

function blocoProduto(l: Linha) {
  const p = acharProduto(l.slug)
  if (!p) return []
  const extras = l.adicionais.map(acharAdicional).filter((a) => !!a)
  return [
    `Produto: ${p.nome}`,
    `Quantidade: ${l.qtd}`,
    `Valor unitário: ${brl(p.preco)}`,
    `Adicionais: ${extras.length ? extras.map((a) => `${a.nome} (+${brl(a.preco)} cada)`).join(', ') : 'Nenhum'}`,
    `Subtotal: ${brl(subtotal(l))}`,
  ]
}
const blocoPresente = (l: Linha) => [
  `Presenteado(a): ${ou(l.para)}`,
  `Ocasião: ${ou(nomeOcasiao(l.ocasiao))}`,
  `Mensagem do cartão: ${ou(l.mensagem)}`,
]

/** Monta o texto do pedido. Com vários produtos, cada um leva a própria personalização. */
export function montarMensagem(linhas: Linha[], pedido: Pedido) {
  const varios = linhas.length > 1
  const t: string[] = ['Olá, Madame Cesteira! Gostaria de realizar um pedido pelo site.', '', '*RESUMO DO PEDIDO*', '']
  if (varios) {
    linhas.forEach((l, i) => t.push(`*Item ${i + 1} de ${linhas.length}*`, ...blocoProduto(l), ...blocoPresente(l), ''))
    t.push('*INFORMAÇÕES DO PRESENTE*', '', `Nome do comprador: ${ou(pedido.comprador)}`, '')
  } else {
    t.push(...blocoProduto(linhas[0]), '', '*INFORMAÇÕES DO PRESENTE*', '', `Nome do comprador: ${ou(pedido.comprador)}`, ...blocoPresente(linhas[0]), '')
  }
  t.push(
    '*ENTREGA*', '',
    `Data desejada: ${ou(dataBR(pedido.data))}`,
    `Período desejado: ${ou(pedido.periodo)}`,
    `Bairro: ${ou(pedido.bairro)}`,
    `Observações: ${ou(pedido.observacoes, 'Nenhuma')}`, '',
    `*TOTAL ESTIMADO DO PEDIDO: ${brl(total(linhas))}*`, '',
    'Frete, disponibilidade e pagamento a confirmar.', '',
    'Gostaria de confirmar meu pedido e receber as informações para pagamento.',
  )
  return t.join('\n')
}

export const linkWhatsApp = (texto = 'Olá, Madame Cesteira! Vim pelo site e gostaria de ajuda para escolher um presente.') =>
  `https://wa.me/${loja.whatsapp.numero}?text=${encodeURIComponent(texto)}`

/** 5591988580808 → (91) 98858-0808 */
export const telefoneVisivel = (() => {
  const n = loja.whatsapp.numero.replace(/^55/, '')
  return `(${n.slice(0, 2)}) ${n.slice(2, -4)}-${n.slice(-4)}`
})()
