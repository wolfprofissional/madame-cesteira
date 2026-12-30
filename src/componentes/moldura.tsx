'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, Heart, Menu, Search, ShoppingBag } from 'lucide-react'
import { buscar, categorias, loja, ocasioes } from '@/lib/catalogo'
import { evento, guardarOrigem, lerConsentimento, ligarRastreamento, responderConsentimento, temRastreamento } from '@/lib/analytics'
import { ProvedorLoja, useLoja, useProdutos } from '@/lib/loja'
import { brl, linkWhatsApp, telefoneVisivel } from '@/lib/pedido'
import { Foto, IconeInstagram, IconeWhats, Janela, Logo } from './basicos'
import { SacolaLateral } from './sacola'

function MenuSuspenso({ titulo, itens }: { titulo: string; itens: { href: string; nome: string }[] }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const caminho = usePathname()
  useEffect(() => { if (ref.current) ref.current.open = false }, [caminho])
  useEffect(() => {
    const fora = (e: Event) => { if (ref.current && !ref.current.contains(e.target as Node)) ref.current.open = false }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && ref.current?.open) { ref.current.open = false; ref.current.querySelector('summary')?.focus() } }
    addEventListener('pointerdown', fora); addEventListener('focusin', fora); addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', fora); removeEventListener('focusin', fora); removeEventListener('keydown', esc) }
  }, [])
  return (
    <details className="suspenso" ref={ref}>
      <summary>{titulo} <ChevronDown size={14} /></summary>
      <ul>{itens.map((i) => <li key={i.href}><Link href={i.href} onClick={() => { if (ref.current) ref.current.open = false }}>{i.nome}</Link></li>)}</ul>
    </details>
  )
}

const LINKS_CAT = categorias.map((c) => ({ href: `/categoria/${c.slug}/`, nome: c.nome }))
const LINKS_OCA = ocasioes.map((o) => ({ href: `/ocasiao/${o.slug}/`, nome: o.nome }))

function Busca({ aberta, fechar }: { aberta: boolean; fechar: () => void }) {
  const [t, setT] = useState('')
  const produtos = useProdutos()
  const router = useRouter()
  const achados = useMemo(() => (t.trim().length > 1 ? buscar(produtos, t) : []), [t, produtos])
  const ir = () => { fechar(); setT('') }
  return (
    <Janela aberta={aberta} fechar={fechar} titulo="Pesquisa" tipo="topo">
      <form role="search" className="busca" onSubmit={(e) => {
        e.preventDefault()
        if (!t.trim()) return
        router.push(`/cestas/?busca=${encodeURIComponent(t.trim())}`)
        ir()
      }}>
        <label htmlFor="busca-campo">O que você quer presentear?</label>
        <div className="busca-linha">
          <input id="busca-campo" type="search" autoFocus autoComplete="off" value={t} onChange={(e) => setT(e.target.value)} placeholder="Café da manhã, vinho, pelúcia" />
          <button className="botao">Pesquisar</button>
        </div>
      </form>
      <div role="status" className="sr">{t.trim().length > 1 ? `${achados.length} presentes encontrados` : ''}</div>
      {t.trim().length > 1 && (achados.length ? (
        <ul className="busca-lista">{achados.slice(0, 5).map((p) => (
          <li key={p.slug}><Link href={`/produto/${p.slug}/`} onClick={ir}>
            <Foto arquivo={p.fotos[0].arquivo} alt="" sizes="72px" /><span>{p.nome}</span><b>{brl(p.preco)}</b>
          </Link></li>
        ))}</ul>
      ) : <p className="nota">Nada com “{t.trim()}”. Tente uma palavra mais simples, como café, vinho ou chocolate.</p>)}
    </Janela>
  )
}

function Cabecalho() {
  const { linhas, favoritos, pronto, setSacolaAberta } = useLoja()
  const [menu, setMenu] = useState(false)
  const [busca, setBusca] = useState(false)
  const caminho = usePathname()
  useEffect(() => { setMenu(false); setBusca(false); setSacolaAberta(false) }, [caminho, setSacolaAberta])
  const n = pronto ? linhas.reduce((s, l) => s + l.qtd, 0) : 0
  const f = pronto ? favoritos.length : 0
  return <>
    <div className="barra"><div className="folha">{loja.barra.map((t) => <span key={t}>{t}</span>)}</div></div>
    <header className="topo">
      <div className="folha topo-linha">
        <button type="button" className="icone so-celular" onClick={() => setMenu(true)} aria-label="Abrir menu"><Menu size={24} strokeWidth={1.5} /></button>
        <Link href="/" className="topo-logo" aria-label="Madame Cesteira, página inicial"><Logo /></Link>
        <nav className="topo-nav" aria-label="Principal">
          <Link href="/">Início</Link>
          <Link href="/cestas/">Todas as cestas</Link>
          <MenuSuspenso titulo="Categorias" itens={LINKS_CAT} />
          <MenuSuspenso titulo="Ocasiões especiais" itens={LINKS_OCA} />
          <Link href="/sobre/">Sobre nós</Link>
        </nav>
        <div className="topo-acoes">
          <button type="button" className="icone" onClick={() => setBusca(true)} aria-label="Pesquisar presentes"><Search size={22} strokeWidth={1.5} /></button>
          <Link href="/favoritos/" className="icone" aria-label={`Favoritos, ${f} ${f === 1 ? 'item' : 'itens'}`}><Heart size={22} strokeWidth={1.5} />{f > 0 && <i>{f}</i>}</Link>
          <button type="button" className="icone" onClick={() => setSacolaAberta(true)} aria-label={`Abrir sacola, ${n} ${n === 1 ? 'presente' : 'presentes'}`}><ShoppingBag size={22} strokeWidth={1.5} />{n > 0 && <i>{n}</i>}</button>
        </div>
      </div>
    </header>
    <Janela aberta={menu} fechar={() => setMenu(false)} titulo="Menu" tipo="menu">
      <nav aria-label="Menu" className="menu-celular" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setMenu(false) }}>
        <Link href="/" className="menu-grande">Início</Link>
        <Link href="/cestas/" className="menu-grande">Todas as cestas</Link>
        <h2>Categorias</h2>
        <ul>{LINKS_CAT.map((i) => <li key={i.href}><Link href={i.href}>{i.nome}</Link></li>)}</ul>
        <h2>Ocasiões especiais</h2>
        <ul>{LINKS_OCA.map((i) => <li key={i.href}><Link href={i.href}>{i.nome}</Link></li>)}</ul>
        <Link href="/sobre/" className="menu-grande">Sobre nós</Link>
      </nav>
    </Janela>
    <Busca aberta={busca} fechar={() => setBusca(false)} />
  </>
}

function Rodape() {
  const zap = () => evento('whatsapp_click', [], { local: 'rodape' })
  return (
    <footer className="rodape">
      <div className="folha rodape-grade">
        <div className="rodape-marca"><Logo /><p>Presentes afetivos com entrega em Belém do Pará.</p></div>
        <nav aria-label="Categorias"><h2>Categorias</h2><ul>{LINKS_CAT.map((i) => <li key={i.href}><Link href={i.href}>{i.nome}</Link></li>)}</ul></nav>
        <nav aria-label="Institucional"><h2>Madame Cesteira</h2><ul>
          <li><Link href="/sobre/">Sobre nós</Link></li><li><Link href="/entrega/">Entrega e pagamento</Link></li>
          <li><Link href="/privacidade/">Política de privacidade</Link></li><li><Link href="/termos/">Termos e condições</Link></li>
        </ul></nav>
        <div><h2>Atendimento</h2><ul>
          <li><a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" onClick={zap}><IconeWhats size={18} /> {telefoneVisivel}</a></li>
          <li><a href={`https://www.instagram.com/${loja.instagram}/`} target="_blank" rel="noopener noreferrer"><IconeInstagram size={18} /> @{loja.instagram}</a></li>
          <li>{loja.horario.texto}</li><li>{loja.cidade}, Pará</li>
          {loja.email && <li><a href={`mailto:${loja.email}`}>{loja.email}</a></li>}
        </ul></div>
      </div>
      <div className="folha rodape-fim">
        <p>{loja.razaoSocial || loja.nome}{loja.cnpj && `, CNPJ ${loja.cnpj}`}</p>
        <p>Bebidas alcoólicas são vendidas somente para maiores de 18 anos.</p>
      </div>
    </footer>
  )
}

function Consentimento() {
  const [ver, setVer] = useState(false)
  useEffect(() => {
    guardarOrigem()
    if (!temRastreamento()) return
    const c = lerConsentimento()
    if (c === 'aceito') ligarRastreamento()
    setVer(c === null)
  }, [])
  if (!ver) return null
  const r = (v: 'aceito' | 'recusado') => () => { responderConsentimento(v); setVer(false) }
  return (
    <section className="consentimento" aria-label="Privacidade">
      <p>Usamos cookies de medição para entender quais presentes interessam mais. Você escolhe. <Link href="/privacidade/">Saiba mais</Link></p>
      <div><button type="button" className="botao vazado" onClick={r('recusado')}>Recusar</button><button type="button" className="botao" onClick={r('aceito')}>Aceitar</button></div>
    </section>
  )
}

function Avisos() {
  const { aviso } = useLoja()
  return <div role="status" className={aviso ? 'aviso ver' : 'aviso'}>{aviso}</div>
}

export function Moldura({ children }: { children: ReactNode }) {
  const caminho = usePathname()
  const semBolha = /^\/(produto|finalizar|sacola)/.test(caminho)
  return (
    <ProvedorLoja>
      <button type="button" className="pular" onClick={() => document.getElementById('conteudo')?.focus()}>Pular para o conteúdo</button>
      <Cabecalho />
      <main id="conteudo" tabIndex={-1}>{children}</main>
      <Rodape />
      <SacolaLateral />
      <a className={semBolha ? 'bolha bolha-sem-celular' : 'bolha'} href={linkWhatsApp()} target="_blank" rel="noopener noreferrer"
        aria-label="Falar com a Madame Cesteira pelo WhatsApp" onClick={() => evento('whatsapp_click', [], { local: 'botao_flutuante' })}><IconeWhats size={28} /></a>
      <Avisos />
      <Consentimento />
    </ProvedorLoja>
  )
}
