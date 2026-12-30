'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { avaliacoes, categorias, FAIXAS, filtrar, home, loja, ocasioes, acharProduto } from '@/lib/catalogo'
import { evento, itemDe } from '@/lib/analytics'
import { useLoja, useProdutos } from '@/lib/loja'
import { brl, linkWhatsApp } from '@/lib/pedido'
import { Foto, IconeInstagram, IconeWhats } from '@/componentes/basicos'
import { CardProduto } from '@/componentes/produto'

function Hero() {
  const p = acharProduto(home.heroProduto)
  return (
    <section className="hero">
      <div className="hero-texto">
        <h1>{home.heroTitulo}</h1>
        <p>{home.heroSubtitulo}</p>
        <div className="botoes">
          <button type="button" className="botao claro" onClick={() => {
            const alvo = document.getElementById('encontrar')
            alvo?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
            alvo?.focus({ preventScroll: true })
          }}>Escolher meu presente</button>
          <Link className="botao vazado-claro" href="/cestas/">Explorar coleção</Link>
        </div>
      </div>
      <div className="hero-foto">
        <Foto arquivo={home.heroFoto} alt={p?.fotos.find((f) => f.arquivo === home.heroFoto)?.alt ?? 'Presente Madame Cesteira'} sizes="(max-width: 900px) 100vw, 56vw" prioridade />
        {p && <Link href={`/produto/${p.slug}/`} className="hero-tag"><span>{p.nome}</span><b>{brl(p.preco)}</b></Link>}
      </div>
    </section>
  )
}

function Categorias() {
  return (
    <section className="faixa folha" aria-labelledby="t-cat">
      <div className="titulo"><h2 id="t-cat">Por onde começar</h2><p>Do café na cama ao brinde de fim de tarde.</p></div>
      <ul className="mosaico">
        {categorias.filter((c) => c.slug !== 'datas-comemorativas').map((c) => (
          <li key={c.slug}><Link href={`/categoria/${c.slug}/`}>
            <Foto arquivo={c.foto} alt="" sizes="(max-width: 700px) 50vw, 480px" /><h3>{c.nome}</h3>
          </Link></li>
        ))}
      </ul>
    </section>
  )
}

function Vitrine() {
  const produtos = useProdutos()
  const lista = useMemo(() => produtos.filter((p) => p.destaque > 0).sort((a, b) => a.destaque - b.destaque).slice(0, 7), [produtos])
  useEffect(() => { evento('view_item_list', lista.map((p) => itemDe(p)), { item_list_name: 'Vitrine da home' }) }, [lista])
  return (
    <section className="faixa folha" aria-labelledby="t-vit">
      <div className="titulo titulo-lado"><h2 id="t-vit">Escolhas da Madame</h2><Link className="link" href="/cestas/">Ver as {produtos.length} cestas</Link></div>
      <div className="grade grade-vitrine">{lista.map((p, i) => <CardProduto key={p.slug} p={p} lista="Vitrine da home" grande={i === 0} />)}</div>
    </section>
  )
}

function Encontrar() {
  const produtos = useProdutos()
  const opcoes = ocasioes.filter((o) => produtos.some((p) => p.ocasioes.includes(o.slug)))
  const [oca, setOca] = useState('aniversario')
  const [faixa, setFaixa] = useState('')
  const achados = useMemo(() => filtrar(produtos, { ocasiao: oca, faixa }), [produtos, oca, faixa])
  const atual = ocasioes.find((o) => o.slug === oca)
  return (
    <section className="encontrar" id="encontrar" tabIndex={-1} aria-labelledby="t-enc">
      <div className="folha encontrar-grade">
        <div>
          <h2 id="t-enc">Encontre o presente perfeito</h2>
          <fieldset className="ocasioes"><legend>O que vamos celebrar?</legend>
            {opcoes.map((o) => <label key={o.slug}><input type="radio" name="ocasiao" checked={oca === o.slug} onChange={() => setOca(o.slug)} /><span>{o.nome}</span></label>)}
            <Link href="/ocasiao/datas/">Datas comemorativas</Link>
          </fieldset>
        </div>
        <div>
          <p className="encontrar-frase">{atual?.frase}</p>
          <fieldset className="pilulas"><legend>Quanto quer investir?</legend>
            {[{ slug: '', nome: 'Qualquer valor' }, ...FAIXAS].map((f) => <label key={f.slug}><input type="radio" name="faixa" checked={faixa === f.slug} onChange={() => setFaixa(f.slug)} /><span>{f.nome}</span></label>)}
          </fieldset>
          <p role="status" className="sr">{achados.length} presentes encontrados</p>
          {achados.length ? <>
            <div className="grade grade-3">{achados.slice(0, 3).map((p) => <CardProduto key={p.slug} p={p} lista="Encontre o presente" />)}</div>
            <Link className="botao" href={`/ocasiao/${oca}/${faixa ? `?preco=${faixa}` : ''}`}>{achados.length > 3 ? `Ver as ${achados.length} opções` : `Ver ${atual?.nome.toLowerCase()}`}</Link>
          </> : <div className="encontrar-vazio">
            <p>Não há cestas de {atual?.nome.toLowerCase()} nesse valor. Tente outra faixa ou peça uma sugestão.</p>
            <a className="botao vazado" target="_blank" rel="noopener noreferrer" href={linkWhatsApp(`Olá, Madame Cesteira! Procuro um presente para ${atual?.nome.toLowerCase()} e gostaria de uma sugestão.`)} onClick={() => evento('whatsapp_click', [], { local: 'encontrar' })}><IconeWhats /> Pedir sugestão</a>
          </div>}
        </div>
      </div>
    </section>
  )
}

/** O cartão é o gesto da marca: a pessoa escreve aqui e a mensagem acompanha a cesta até o pedido. */
function Emocao() {
  const { rascunho, setRascunho, avisar, pronto } = useLoja()
  // Em rede lenta a pessoa pode começar a escrever antes de o site terminar de carregar: aproveitamos o texto.
  const area = useRef<HTMLTextAreaElement>(null)
  const cedo = useRef('')
  useEffect(() => { cedo.current = area.current?.value ?? '' }, [])
  useEffect(() => { if (pronto && cedo.current && !rascunho) setRascunho(cedo.current) }, [pronto]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="emocao" aria-labelledby="t-emo">
      <div className="emocao-foto"><Foto arquivo={home.emocaoFoto} alt="Bandeja de café da manhã com a inscrição Com carinho" sizes="(max-width: 900px) 100vw, 50vw" /></div>
      <div className="emocao-texto">
        <h2 id="t-emo">{home.emocaoTitulo}</h2>
        <p>{home.emocaoTexto}</p>
        <div className="cartao">
          <label htmlFor="cartao">Comece pelo cartão. Ele vai junto com a cesta.</label>
          <textarea ref={area} id="cartao" rows={4} maxLength={300} value={rascunho} placeholder="Mãe, obrigada por cada café que você já fez para mim. Hoje é a minha vez." onChange={(e) => setRascunho(e.target.value)} />
          <span className="cartao-pe"><img src={`${process.env.NEXT_PUBLIC_BASE ?? ''}/marca/monograma.png`} alt="" width={172} height={138} loading="lazy" /><small>{rascunho.length} de 300</small></span>
        </div>
        <Link className="botao" href="/cestas/" onClick={() => { if (rascunho.trim()) avisar('Sua mensagem já está guardada para o cartão') }}>Encontrar meu presente</Link>
      </div>
    </section>
  )
}

function ComoFunciona() {
  const passos = [
    ['Escolha sua cesta favorita', 'Veja fotos, preço e tudo o que vem em cada composição.'],
    ['Personalize os detalhes', 'Escreva o cartão e conte para quem é, a ocasião, a data e o bairro.'],
    ['Finalize pelo WhatsApp', 'Seu pedido chega organizado. A Madame Cesteira confirma disponibilidade, frete e pagamento com você.'],
  ]
  return (
    <section className="faixa folha" aria-labelledby="t-como">
      <div className="titulo"><h2 id="t-como">Como funciona</h2></div>
      <ol className="passos">{passos.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      <p className="nota passos-nota">Nenhum pagamento é feito no site. O atendimento e o pagamento são combinados diretamente com a Madame Cesteira.</p>
    </section>
  )
}

function Sobre() {
  return (
    <section className="faixa folha sobre" aria-labelledby="t-sobre">
      <div className="sobre-fotos">
        <Foto arquivo={home.sobreFotos[0]} alt="Bandeja com flores de kalanchoe, cookies e Ferrero Rocher" sizes="(max-width: 900px) 70vw, 420px" />
        <Foto arquivo={home.sobreFotos[1]} alt="Detalhe de laço dourado e flores desidratadas em alça de couro" sizes="(max-width: 900px) 45vw, 260px" />
      </div>
      <div><h2 id="t-sobre">{home.sobreTitulo}</h2>{home.sobreTexto.map((t) => <p key={t}>{t}</p>)}<Link className="link" href="/sobre/">Conheça a Madame Cesteira</Link></div>
    </section>
  )
}

/** Só aparece quando houver avaliações reais em content/avaliacoes.json. */
function Avaliacoes() {
  if (!avaliacoes.length) return null
  return (
    <section className="faixa folha" aria-labelledby="t-ava">
      <div className="titulo"><h2 id="t-ava">Quem presenteou conta</h2></div>
      <div className="avaliacoes">{avaliacoes.map((a) => <figure key={a.nome + a.data}><blockquote>{a.texto}</blockquote><figcaption>{a.nome}<small>{a.origem}</small></figcaption></figure>)}</div>
    </section>
  )
}

function Instagram() {
  const url = `https://www.instagram.com/${loja.instagram}/`
  return (
    <section className="faixa insta" aria-labelledby="t-insta">
      <div className="folha titulo titulo-lado"><h2 id="t-insta">Tem mais presentes no Instagram</h2>
        <a className="botao vazado" href={url} target="_blank" rel="noopener noreferrer"><IconeInstagram /> Acompanhe @{loja.instagram}</a></div>
      <div className="insta-fotos">{home.instagram.map((i) => <Foto key={i.foto} arquivo={i.foto} alt={i.alt} sizes="(max-width: 700px) 60vw, 22vw" />)}</div>
    </section>
  )
}

export default function Home() {
  return <><Hero /><Categorias /><Vitrine /><Encontrar /><Emocao /><ComoFunciona /><Sobre /><Avaliacoes /><Instagram /></>
}
