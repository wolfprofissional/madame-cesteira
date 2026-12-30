'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { acharProduto, compravel, loja, nomeCategoria, relacionados } from '@/lib/catalogo'
import { evento, itemDe } from '@/lib/analytics'
import { useHoje, useLoja, useProdutos } from '@/lib/loja'
import { brl, linkWhatsApp, montarMensagem, subtotal, valorUnitario } from '@/lib/pedido'
import type { Linha, Produto as TProduto } from '@/lib/tipos'
import { Foto, IconeWhats, Janela, Quantidade } from '@/componentes/basicos'
import { BotaoFavorito, CamposPresente, CardProduto } from '@/componentes/produto'
import NaoEncontrada from './NaoEncontrada'

function Galeria({ p }: { p: TProduto }) {
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(false)
  const trilho = useRef<HTMLDivElement>(null)
  const n = p.fotos.length
  const ir = (k: number) => {
    const alvo = (k + n) % n
    setI(alvo)
    trilho.current?.scrollTo({ left: alvo * trilho.current.clientWidth, behavior: 'smooth' })
  }
  return (
    <div className="galeria">
      <div className="galeria-quadro">
        <div className="galeria-trilho" ref={trilho} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {p.fotos.map((f, k) => (
            <button type="button" key={f.arquivo} onClick={() => setZoom(true)} aria-label={`Ampliar foto ${k + 1}: ${f.alt}`}>
              <Foto arquivo={f.arquivo} alt={f.alt} sizes="(max-width: 900px) 100vw, 620px" prioridade={k === 0} />
            </button>
          ))}
        </div>
        <span className="galeria-lupa" aria-hidden="true"><Maximize2 size={18} strokeWidth={1.6} /></span>
      </div>
      {n > 1 && <div className="miniaturas">{p.fotos.map((f, k) => (
        <button type="button" key={f.arquivo} aria-label={`Ver foto ${k + 1} de ${n}`} aria-current={k === i} onClick={() => ir(k)}><Foto arquivo={f.arquivo} alt="" sizes="90px" /></button>
      ))}</div>}
      <Janela aberta={zoom} fechar={() => setZoom(false)} titulo="Foto ampliada" tipo="cheia">
        <div onKeyDown={(e) => { if (e.key === 'ArrowRight') ir(i + 1); if (e.key === 'ArrowLeft') ir(i - 1) }}>
          <Foto arquivo={p.fotos[i].arquivo} alt={p.fotos[i].alt} sizes="100vw" />
          {n > 1 && <p className="zoom-nav"><button type="button" className="icone" onClick={() => ir(i - 1)} aria-label="Foto anterior"><ChevronLeft /></button>{i + 1} de {n}<button type="button" className="icone" onClick={() => ir(i + 1)} aria-label="Próxima foto"><ChevronRight /></button></p>}
        </div>
      </Janela>
    </div>
  )
}

export default function Produto({ slug }: { slug: string }) {
  const p = acharProduto(slug)
  return p ? <Pagina key={slug} p={p} /> : <NaoEncontrada />
}

function Pagina({ p }: { p: TProduto }) {
  const { adicionar, rascunho, pronto, pedido } = useLoja()
  const hoje = useHoje()
  const lista = useProdutos()
  const [qtd, setQtd] = useState(1)
  const [pres, setPres] = useState({ adicionais: [] as string[], para: '', ocasiao: '', mensagem: '' })
  const pode = compravel(p, hoje)
  const cat = p.categorias[0]
  useEffect(() => { evento('view_item', [itemDe(p)]) }, [p])
  useEffect(() => { if (pronto && rascunho) setPres((a) => (a.mensagem ? a : { ...a, mensagem: rascunho })) }, [pronto]) // eslint-disable-line react-hooks/exhaustive-deps

  const linha: Linha = { uid: 'direto', slug: p.slug, qtd, ...pres }
  const valor = subtotal(linha)
  const comprar = () => evento('whatsapp_checkout', [itemDe(p, qtd, valorUnitario(linha))], { local: 'produto' })
  const zap = linkWhatsApp(montarMensagem([linha], pedido))
  const naSacola = () => adicionar({ slug: p.slug, qtd, ...pres })
  const similares = relacionados(p, lista)

  return <>
    <div className="folha pagina produto">
      <nav className="trilha" aria-label="Você está em"><Link href="/cestas/">Todas as cestas</Link><span>/</span><Link href={`/categoria/${cat}/`}>{nomeCategoria(cat)}</Link></nav>
      <div className="produto-grade">
        <Galeria p={p} />
        <div className="produto-dados">
          <h1>{p.nome}</h1>
          <p className="produto-preco">{brl(p.preco)}</p>
          <p className="produto-curta">{p.descricaoCurta}</p>
          <BotaoFavorito p={p} texto />
          {pode ? <>
            <h2 className="sub">Personalize o presente</h2>
            <p className="nota">Se preferir, deixe em branco e combine depois.</p>
            <CamposPresente p={p} id="p" valor={pres} mudar={(m) => setPres((a) => ({ ...a, ...m }))} />
            <div className="comprar">
              <div className="comprar-topo"><Quantidade valor={qtd} mudar={(n) => setQtd(Math.min(50, Math.max(1, n)))} nome={p.nome} /><p aria-live="polite"><span>Valor estimado</span><strong>{brl(valor)}</strong></p></div>
              <button type="button" className="botao cheio" onClick={naSacola}>Adicionar à sacola</button>
              <a className="botao vazado cheio" href={zap} target="_blank" rel="noopener noreferrer" onClick={comprar}><IconeWhats /> Comprar pelo WhatsApp</a>
              <ul className="garantias">
                <li>{loja.entrega.resumo}</li><li>{loja.pagamento}</li>
                <li>Disponível para encomenda, com confirmação no atendimento.</li>
                {p.bebidaAlcoolica && <li>Contém bebida alcoólica. Venda proibida para menores de 18 anos.</li>}
              </ul>
            </div>
          </> : (
            <div className="fora">
              <h2 className="sub">{p.campanha ? 'Esta coleção já se despediu' : 'Indisponível no momento'}</h2>
              <p>{p.campanha ? 'É um presente de época e não está disponível agora.' : 'Fale com a gente para saber quando volta ou para receber uma sugestão parecida.'}</p>
              <div className="botoes"><Link className="botao" href="/cestas/">Ver cestas disponíveis</Link><a className="botao vazado" href={linkWhatsApp(`Olá, Madame Cesteira! Gostaria de saber sobre a ${p.nome}.`)} target="_blank" rel="noopener noreferrer" onClick={() => evento('whatsapp_click', [], { local: 'produto_indisponivel' })}><IconeWhats /> Perguntar</a></div>
            </div>
          )}
        </div>
      </div>
      <div className="produto-info">
        <section><h2>O que vem nesta cesta</h2><ul className="itens">{p.itens.map((i) => <li key={i}>{i}</li>)}</ul>{p.observacao && <p className="nota">{p.observacao}</p>}</section>
        <section><h2>Embalagem e apresentação</h2>{p.descricao && <p>{p.descricao}</p>}<p>{p.embalagem || 'Montada e finalizada pela Madame Cesteira para presentear.'}{p.cartao && !/cartão/i.test(p.embalagem) && ' Acompanha cartão com a sua mensagem.'}</p><p className="nota">As fotos são da própria Madame Cesteira. Cores de laços, flores e estampas podem variar conforme a disponibilidade.</p></section>
        <section><h2>Entrega</h2><p>{p.entrega || loja.entrega.resumo}</p><p>{loja.entrega.aviso}</p><Link className="link" href="/entrega/">Entrega e pagamento</Link></section>
      </div>
    </div>
    <section className="faixa folha" aria-labelledby="t-rel"><div className="titulo"><h2 id="t-rel">Também emociona</h2></div><div className="grade">{similares.map((x) => <CardProduto key={x.slug} p={x} lista="Relacionados" />)}</div></section>
    {pode && <div className="barra-compra"><p><span>{qtd > 1 ? `${qtd} unidades` : 'Total'}</span><strong>{brl(valor)}</strong></p><button type="button" className="botao" onClick={naSacola}>Adicionar à sacola</button><a className="botao vazado" href={zap} target="_blank" rel="noopener noreferrer" onClick={comprar} aria-label="Comprar pelo WhatsApp"><IconeWhats size={22} /></a></div>}
  </>
}
