import bruto from '@/data/site.json'
import type { Adicional, Avaliacao, Campanha, Categoria, Ocasiao, Produto } from './tipos'

export const loja = bruto.loja
export const home = bruto.home
export const geradoEm = bruto.geradoEm
export const categorias = (bruto.categorias as Categoria[]).filter((c) => c.ativo)
export const ocasioes = bruto.ocasioes as Ocasiao[]
export const adicionais = (bruto.adicionais as Adicional[]).filter((a) => a.ativo)
export const campanhas = bruto.campanhas as Campanha[]
export const avaliacoes = bruto.avaliacoes as Avaliacao[]
export const produtos = (bruto.produtos as Produto[]).filter((p) => p.ativo)

const indice = new Map(produtos.map((p) => [p.slug, p]))
export const acharProduto = (slug: string) => indice.get(slug)
export const acharAdicional = (id: string) => adicionais.find((a) => a.id === id)
export const adicionaisDe = (p: Produto) => p.adicionais.map(acharAdicional).filter((a): a is Adicional => !!a)
export const nomeCategoria = (slug: string) => categorias.find((c) => c.slug === slug)?.nome ?? ''
export const nomeOcasiao = (slug: string) => ocasioes.find((o) => o.slug === slug)?.nome ?? ''

/** Data de hoje em Belém, no formato AAAA-MM-DD. */
export const hojeEmBelem = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Belem' }).format(d)

/** Produto de campanha só aparece dentro do período cadastrado em content/campanhas.json. */
export function noPeriodo(p: Produto, hoje: string) {
  if (!p.campanha) return true
  const c = campanhas.find((x) => x.slug === p.campanha)
  return !!c && c.ativo && hoje >= c.inicio && hoje <= c.fim
}
export const compravel = (p: Produto, hoje: string) => p.disponivel && noPeriodo(p, hoje)

export const FAIXAS = [
  { slug: 'ate-150', nome: 'Até R$ 150', min: 0, max: 150 },
  { slug: '150-a-250', nome: 'De R$ 150 a R$ 250', min: 150, max: 250 },
  { slug: 'acima-de-250', nome: 'Acima de R$ 250', min: 250, max: Infinity },
] as const

export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

export function buscar(lista: Produto[], termo: string) {
  const partes = normalizar(termo).split(' ').filter(Boolean)
  if (!partes.length) return lista
  return lista
    .map((p) => {
      const nome = normalizar(p.nome)
      const resto = normalizar([p.descricaoCurta, ...p.itens, ...p.categorias.map(nomeCategoria), ...p.ocasioes.map(nomeOcasiao)].join(' '))
      const pontos = partes.map((t) => (nome.includes(t) ? 3 : resto.includes(t) ? 1 : 0))
      return { p, ok: pontos.every(Boolean), total: pontos.reduce<number>((a, b) => a + b, 0) }
    })
    .filter((x) => x.ok)
    .sort((a, b) => b.total - a.total)
    .map((x) => x.p)
}

export type Filtros = { categoria?: string; ocasiao?: string; faixa?: string; termo?: string; disponiveis?: boolean; ordem?: string }

export function filtrar(lista: Produto[], f: Filtros) {
  const faixa = FAIXAS.find((x) => x.slug === f.faixa)
  let r = lista.filter(
    (p) =>
      (!f.categoria || p.categorias.includes(f.categoria)) &&
      (!f.ocasiao || p.ocasioes.includes(f.ocasiao)) &&
      (!faixa || (p.preco > (faixa.min || -1) && p.preco <= faixa.max)) &&
      (!f.disponiveis || p.disponivel),
  )
  if (f.termo) r = buscar(r, f.termo)
  if (f.ordem === 'menor-preco') r = [...r].sort((a, b) => a.preco - b.preco)
  if (f.ordem === 'maior-preco') r = [...r].sort((a, b) => b.preco - a.preco)
  return r
}

export function relacionados(p: Produto, lista: Produto[], n = 4) {
  return lista
    .filter((x) => x.slug !== p.slug && x.disponivel)
    .map((x) => ({
      x,
      pontos:
        x.categorias.filter((c) => p.categorias.includes(c)).length * 2 +
        x.ocasioes.filter((o) => p.ocasioes.includes(o)).length -
        Math.abs(x.preco - p.preco) / 100,
    }))
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, n)
    .map(({ x }) => x)
}
