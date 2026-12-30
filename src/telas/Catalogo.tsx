'use client'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { categorias, FAIXAS, filtrar, ocasioes } from '@/lib/catalogo'
import { evento, itemDe } from '@/lib/analytics'
import { useLoja, useProdutos } from '@/lib/loja'
import { linkWhatsApp } from '@/lib/pedido'
import { Esqueleto, IconeWhats, Vazio } from '@/componentes/basicos'
import { CardProduto } from '@/componentes/produto'

const POR_PAGINA = 12

/** Isolado em Suspense para o HTML estático já sair com os produtos (bom para o Google) e os filtros entrarem em seguida. */
function LeitorDaUrl({ ler }: { ler: (s: string) => void }) {
  const s = useSearchParams().toString()
  useEffect(() => ler(s), [s, ler])
  return null
}

/** Serve para /cestas, /categoria/[slug] e /ocasiao/[slug]. Os filtros ficam na URL, então dá para compartilhar o resultado. */
export default function Catalogo({ categoria, ocasiao }: { categoria?: string; ocasiao?: string }) {
  const produtos = useProdutos()
  const { favoritos, pronto } = useLoja()
  const [qs, setQs] = useState<string | null>(null)
  const q = useMemo(() => new URLSearchParams(qs ?? ''), [qs])
  const router = useRouter()
  const caminho = usePathname()
  const f = {
    categoria, ocasiao: ocasiao ?? q.get('ocasiao') ?? '', faixa: q.get('preco') ?? '',
    ordem: q.get('ordem') ?? '', termo: q.get('busca') ?? '', disponiveis: q.get('disponiveis') === '1',
  }
  const soFavoritos = q.get('favoritos') === '1'
  const chave = [f.categoria, f.ocasiao, f.faixa, f.ordem, f.termo, f.disponiveis, soFavoritos].join('|')
  const lista = useMemo(
    () => filtrar(produtos, f).filter((p) => !soFavoritos || favoritos.includes(p.slug)),
    [produtos, chave, favoritos], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const [mostrar, setMostrar] = useState(POR_PAGINA)
  const [termo, setTermo] = useState(f.termo)
  useEffect(() => setMostrar(POR_PAGINA), [chave])
  useEffect(() => setTermo(f.termo), [f.termo])

  const cat = categorias.find((c) => c.slug === categoria)
  const oca = ocasioes.find((o) => o.slug === ocasiao)
  const nomeLista = cat?.nome ?? oca?.nome ?? 'Todas as cestas'
  const lido = qs !== null
  useEffect(() => {
    if (!lido) return
    evento('view_item_list', lista.slice(0, POR_PAGINA).map((p) => itemDe(p)), { item_list_name: nomeLista })
    if (f.termo) evento('search', [], { search_term: f.termo, resultados: lista.length })
  }, [chave, lido]) // eslint-disable-line react-hooks/exhaustive-deps

  const query = (m: Record<string, string>) => {
    const n = new URLSearchParams(q.toString())
    for (const [k, v] of Object.entries(m)) if (v) n.set(k, v); else n.delete(k)
    const s = n.toString()
    return s ? `?${s}` : ''
  }
  const aplicar = (m: Record<string, string>) => router.replace(caminho + query(m), { scroll: false })
  const temFiltro = !!(f.faixa || f.termo || f.disponiveis || soFavoritos || (!ocasiao && f.ocasiao))
  const foraDeEpoca = (categoria === 'datas-comemorativas' || ocasiao === 'datas') && !lista.length && !temFiltro

  return (
    <div className="folha pagina">
      <Suspense fallback={null}><LeitorDaUrl ler={setQs} /></Suspense>
      <header className="pagina-topo">
        <h1>{nomeLista}</h1>
        <p>{cat?.descricao ?? oca?.frase ?? 'Bandejas, cachepôs, bolsas e mimos para presentear em Belém.'}</p>
      </header>
      <nav className="abas" aria-label="Categorias">
        <Link href={`/cestas/${query({})}`} aria-current={!categoria && !ocasiao ? 'page' : undefined}>Todas</Link>
        {categorias.map((c) => <Link key={c.slug} href={`/categoria/${c.slug}/${query({})}`} aria-current={c.slug === categoria ? 'page' : undefined}>{c.nome}</Link>)}
      </nav>
      {!foraDeEpoca && <div className="filtros">
        <form role="search" onSubmit={(e) => { e.preventDefault(); aplicar({ busca: termo.trim() }) }} className="campo">
          <label htmlFor="f-busca">Pesquisar</label>
          <input id="f-busca" type="search" value={termo} placeholder="Nome ou item" onChange={(e) => { setTermo(e.target.value); if (!e.target.value) aplicar({ busca: '' }) }} onBlur={() => { if (termo.trim() !== f.termo) aplicar({ busca: termo.trim() }) }} />
        </form>
        {!ocasiao && <div className="campo"><label htmlFor="f-oca">Ocasião</label>
          <select id="f-oca" value={f.ocasiao} onChange={(e) => aplicar({ ocasiao: e.target.value })}><option value="">Todas</option>{ocasioes.map((o) => <option key={o.slug} value={o.slug}>{o.nome}</option>)}</select></div>}
        <div className="campo"><label htmlFor="f-preco">Preço</label>
          <select id="f-preco" value={f.faixa} onChange={(e) => aplicar({ preco: e.target.value })}><option value="">Todos</option>{FAIXAS.map((x) => <option key={x.slug} value={x.slug}>{x.nome}</option>)}</select></div>
        <div className="campo"><label htmlFor="f-ordem">Ordenar</label>
          <select id="f-ordem" value={f.ordem} onChange={(e) => aplicar({ ordem: e.target.value })}><option value="">Seleção da casa</option><option value="menor-preco">Menor preço</option><option value="maior-preco">Maior preço</option></select></div>
        <div className="filtros-marcas">
          <label><input type="checkbox" checked={f.disponiveis} onChange={(e) => aplicar({ disponiveis: e.target.checked ? '1' : '' })} /> Só disponíveis</label>
          <label><input type="checkbox" checked={soFavoritos} onChange={(e) => aplicar({ favoritos: e.target.checked ? '1' : '' })} /> Só favoritos</label>
        </div>
      </div>}
      {!foraDeEpoca && <p className="resultado" role="status">
        {lista.length} {lista.length === 1 ? 'presente' : 'presentes'}{f.termo && <> para “{f.termo}”</>}
        {temFiltro && <button type="button" className="link" onClick={() => router.replace(caminho, { scroll: false })}>Limpar filtros</button>}
      </p>}
      {soFavoritos && !pronto ? <Esqueleto /> : lista.length ? <>
        <div className="grade">{lista.slice(0, mostrar).map((p, i) => <CardProduto key={p.slug} p={p} lista={nomeLista} prioridade={i < 2} nivel="h2" />)}</div>
        {mostrar < lista.length && <div className="mais"><p>Você viu {mostrar} de {lista.length}</p><button type="button" className="botao vazado" onClick={() => setMostrar(mostrar + POR_PAGINA)}>Mostrar mais presentes</button></div>}
      </> : foraDeEpoca ? (
        <Vazio titulo="A próxima coleção está a caminho" texto="Nossas cestas de datas especiais ficam disponíveis só na época certa. Enquanto isso, veja a coleção permanente ou pergunte sobre a próxima data.">
          <div className="botoes"><Link className="botao" href="/cestas/">Ver todas as cestas</Link>
            <a className="botao vazado" href={linkWhatsApp('Olá, Madame Cesteira! Gostaria de saber sobre as cestas para a próxima data comemorativa.')} target="_blank" rel="noopener noreferrer" onClick={() => evento('whatsapp_click', [], { local: 'datas' })}><IconeWhats /> Perguntar no WhatsApp</a></div>
        </Vazio>
      ) : (
        <Vazio titulo="Nenhum presente com esses filtros" texto="Tente outra faixa de preço ou uma palavra mais simples, como café, vinho ou chocolate.">
          <div className="botoes"><button type="button" className="botao" onClick={() => router.replace(caminho, { scroll: false })}>Limpar filtros</button>
            <a className="botao vazado" href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" onClick={() => evento('whatsapp_click', [], { local: 'busca_vazia' })}><IconeWhats /> Pedir ajuda</a></div>
        </Vazio>
      )}
    </div>
  )
}
