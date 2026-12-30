'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { acharAdicional, acharProduto, compravel, geradoEm, hojeEmBelem, noPeriodo, produtos } from './catalogo'
import { evento, itemDe } from './analytics'
import { valorUnitario } from './pedido'
import type { Linha, Pedido } from './tipos'

const CHAVE = 'mc_loja_v1'
const CHAVE_PEDIDO = 'mc_pedido_v1'
export const PEDIDO_VAZIO: Pedido = { comprador: '', data: '', periodo: '', bairro: '', observacoes: '' }
export const QTD_MAX = 50

type Guardado = { linhas: Linha[]; favoritos: string[]; rascunho: string }
type Loja = Guardado & {
  pronto: boolean
  pedido: Pedido
  setPedido: (p: Partial<Pedido>) => void
  sacolaAberta: boolean
  setSacolaAberta: (v: boolean) => void
  adicionar: (l: Omit<Linha, 'uid'>) => void
  mudar: (uid: string, m: Partial<Linha>) => void
  remover: (uid: string) => void
  desfazer: (() => void) | null
  esvaziar: () => void
  alternarFavorito: (slug: string) => void
  setRascunho: (t: string) => void
  aviso: string
  avisar: (t: string) => void
}

const Ctx = createContext<Loja | null>(null)
export function useLoja() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useLoja precisa do <ProvedorLoja>')
  return v
}

/** Descarta itens que saíram do catálogo e dados corrompidos. */
function limpar(d: unknown): Guardado {
  const g = (d ?? {}) as Partial<Guardado>
  const hoje = hojeEmBelem()
  const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
  return {
    linhas: (Array.isArray(g.linhas) ? g.linhas : [])
      .filter((l) => { const p = l && acharProduto(l.slug); return !!p && compravel(p, hoje) })
      .map((l) => ({
        uid: texto(l.uid, 60) || novoId(), slug: l.slug, qtd: Math.min(QTD_MAX, Math.max(1, Math.floor(Number(l.qtd)) || 1)),
        adicionais: (Array.isArray(l.adicionais) ? l.adicionais : []).filter((a) => acharAdicional(a) && acharProduto(l.slug)!.adicionais.includes(a)),
        para: texto(l.para, 80), ocasiao: texto(l.ocasiao, 40), mensagem: texto(l.mensagem, 300),
      })),
    favoritos: (Array.isArray(g.favoritos) ? g.favoritos : []).filter((s) => typeof s === 'string' && acharProduto(s)),
    rascunho: texto(g.rascunho, 300),
  }
}
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export function ProvedorLoja({ children }: { children: ReactNode }) {
  const [g, setG] = useState<Guardado>({ linhas: [], favoritos: [], rascunho: '' })
  const [pedido, setPedidoBruto] = useState<Pedido>(PEDIDO_VAZIO)
  const [pronto, setPronto] = useState(false)
  const [sacolaAberta, setSacolaAberta] = useState(false)
  const [desfazer, setDesfazer] = useState<(() => void) | null>(null)
  const [aviso, setAviso] = useState('')
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    try { setG(limpar(JSON.parse(localStorage.getItem(CHAVE) || '{}'))) } catch { /* começa vazia */ }
    try { setPedidoBruto({ ...PEDIDO_VAZIO, ...JSON.parse(sessionStorage.getItem(CHAVE_PEDIDO) || '{}') }) } catch { /* idem */ }
    setPronto(true)
    const outraAba = (e: StorageEvent) => {
      if (e.key === CHAVE && e.newValue) try { setG(limpar(JSON.parse(e.newValue))) } catch { /* ignora */ }
    }
    addEventListener('storage', outraAba)
    return () => removeEventListener('storage', outraAba)
  }, [])

  useEffect(() => { if (pronto) try { localStorage.setItem(CHAVE, JSON.stringify(g)) } catch { /* modo privado */ } }, [g, pronto])
  useEffect(() => { if (pronto) try { sessionStorage.setItem(CHAVE_PEDIDO, JSON.stringify(pedido)) } catch { /* modo privado */ } }, [pedido, pronto])

  const avisar = useCallback((t: string) => {
    setAviso(t)
    clearTimeout(relogio.current)
    relogio.current = setTimeout(() => setAviso(''), 3500)
  }, [])

  const valor = useMemo<Loja>(() => ({
    ...g, pronto, pedido, sacolaAberta, setSacolaAberta, desfazer, aviso, avisar,
    setPedido: (p) => setPedidoBruto((a) => ({ ...a, ...p })),
    adicionar: (nova) => {
      const p = acharProduto(nova.slug)
      if (!p) return
      setG((a) => {
        const igual = a.linhas.find((l) => l.slug === nova.slug && l.para === nova.para && l.ocasiao === nova.ocasiao && l.mensagem === nova.mensagem && l.adicionais.join() === nova.adicionais.join())
        return {
          ...a,
          linhas: igual
            ? a.linhas.map((l) => (l === igual ? { ...l, qtd: Math.min(QTD_MAX, l.qtd + nova.qtd) } : l))
            : [...a.linhas, { ...nova, uid: novoId() }],
        }
      })
      setDesfazer(null)
      evento('add_to_cart', [itemDe(p, nova.qtd, valorUnitario(nova))])
      setSacolaAberta(true)
    },
    mudar: (uid, m) => setG((a) => ({ ...a, linhas: a.linhas.map((l) => (l.uid === uid ? { ...l, ...m, qtd: Math.min(QTD_MAX, Math.max(1, m.qtd ?? l.qtd)) } : l)) })),
    remover: (uid) => {
      const i = g.linhas.findIndex((l) => l.uid === uid)
      const l = g.linhas[i]
      if (!l) return
      setG((a) => ({ ...a, linhas: a.linhas.filter((x) => x.uid !== uid) }))
      setDesfazer(() => () => {
        setG((a) => ({ ...a, linhas: [...a.linhas.slice(0, i), l, ...a.linhas.slice(i)] }))
        setDesfazer(null)
      })
      evento('remove_from_cart', [itemDe(acharProduto(l.slug)!, l.qtd, valorUnitario(l))])
    },
    esvaziar: () => { setG((a) => ({ ...a, linhas: [], rascunho: '' })); setPedidoBruto(PEDIDO_VAZIO); setDesfazer(null) },
    alternarFavorito: (slug) => {
      const tinha = g.favoritos.includes(slug)
      setG((a) => ({ ...a, favoritos: tinha ? a.favoritos.filter((s) => s !== slug) : [...a.favoritos, slug] }))
      if (!tinha) evento('add_to_wishlist', [itemDe(acharProduto(slug)!)])
      avisar(tinha ? 'Removido dos favoritos' : 'Salvo nos favoritos')
    },
    setRascunho: (rascunho) => setG((a) => ({ ...a, rascunho: rascunho.slice(0, 300) })),
  }), [g, pronto, pedido, sacolaAberta, desfazer, aviso, avisar])

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

/** Começa com a data da publicação (igual ao HTML gerado) e atualiza no navegador. */
export function useHoje() {
  const [hoje, setHoje] = useState(() => hojeEmBelem(new Date(geradoEm)))
  useEffect(() => setHoje(hojeEmBelem()), [])
  return hoje
}
export function useProdutos() {
  const hoje = useHoje()
  return useMemo(() => produtos.filter((p) => noPeriodo(p, hoje)), [hoje])
}
