'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { acharProduto, loja } from '@/lib/catalogo'
import { evento } from '@/lib/analytics'
import { useHoje, useLoja } from '@/lib/loja'
import { brl, linkWhatsApp, montarMensagem, subtotal, total } from '@/lib/pedido'
import { IconeWhats, Vazio } from '@/componentes/basicos'
import { CamposPresente } from '@/componentes/produto'
import { Desfazer, itensDaSacola, LinhaSacola } from '@/componentes/sacola'

const ETAPAS = ['Produtos', 'Presente e entrega', 'Envio pelo WhatsApp']
type Erros = Partial<Record<'comprador' | 'data' | 'bairro', string>>

export default function Finalizar() {
  const { linhas, pronto, pedido, setPedido, mudar, esvaziar, avisar } = useLoja()
  const hoje = useHoje()
  const [etapa, setEtapa] = useState(0)
  const [erros, setErros] = useState<Erros>({})
  const [enviado, setEnviado] = useState(false)
  const titulo = useRef<HTMLHeadingElement>(null)
  const comecou = useRef(false)

  useEffect(() => {
    if (pronto && linhas.length && !comecou.current) { comecou.current = true; evento('begin_checkout', itensDaSacola(linhas)) }
  }, [pronto, linhas])

  const irPara = (n: number) => { setEtapa(n); setEnviado(false); requestAnimationFrame(() => { titulo.current?.focus(); window.scrollTo({ top: 0 }) }) }

  const validar = () => {
    const e: Erros = {}
    if (pedido.comprador.trim().length < 2) e.comprador = 'Escreva seu nome para a equipe saber com quem falar.'
    if (pedido.data && pedido.data < hoje) e.data = 'Escolha hoje ou uma data futura.'
    if (pedido.bairro.trim().length < 2) e.bairro = 'Informe o bairro para calcular o frete.'
    setErros(e)
    const primeiro = Object.keys(e)[0]
    if (primeiro) document.getElementById(`f-${primeiro}`)?.focus()
    else irPara(2)
  }
  const campo = (k: keyof Erros) => ({ 'aria-invalid': !!erros[k], 'aria-describedby': erros[k] ? `e-${k}` : undefined })
  const erro = (k: keyof Erros) => erros[k] && <small className="erro" id={`e-${k}`}>{erros[k]}</small>

  if (!pronto) return <div className="folha pagina"><p className="nota" aria-busy="true">Carregando seu pedido…</p></div>
  if (!linhas.length) return <div className="folha pagina"><Vazio titulo="Sua sacola está vazia" texto="Escolha um presente para montar o pedido."><Link className="botao" href="/cestas/">Ver todas as cestas</Link></Vazio></div>

  const texto = montarMensagem(linhas, pedido)
  const replicar = () => {
    const [a, ...resto] = linhas
    resto.forEach((l) => mudar(l.uid, { para: a.para, ocasiao: a.ocasiao, mensagem: a.mensagem }))
    avisar('Dados copiados para todos os presentes')
  }

  return (
    <div className="folha pagina finalizar">
      <h1 tabIndex={-1} ref={titulo}>Finalizar pedido</h1>
      <ol className="etapas">{ETAPAS.map((t, i) => <li key={t} aria-current={i === etapa ? 'step' : undefined}>{i < etapa ? <button type="button" onClick={() => irPara(i)}>{t}</button> : <span>{t}</span>}</li>)}</ol>
      <div className="duas">
        <div>
          {etapa === 0 && <section aria-label="Revisão dos produtos">
            <Desfazer />
            <ul className="linhas">{linhas.map((l) => <LinhaSacola key={l.uid} l={l} />)}</ul>
            <button type="button" className="botao" onClick={() => irPara(1)}>Continuar para presente e entrega</button>
          </section>}

          {etapa === 1 && <form noValidate className="formulario" onSubmit={(e) => { e.preventDefault(); validar() }}>
            <fieldset><legend>Quem está presenteando</legend>
              <div className="campo"><label htmlFor="f-comprador">Seu nome</label><input id="f-comprador" autoComplete="name" maxLength={80} value={pedido.comprador} {...campo('comprador')} onChange={(e) => { setPedido({ comprador: e.target.value }); setErros((a) => ({ ...a, comprador: undefined })) }} />{erro('comprador')}</div>
            </fieldset>
            {linhas.map((l, i) => { const p = acharProduto(l.slug)!; return (
              <fieldset key={l.uid}><legend>{linhas.length > 1 ? p.nome : 'O presente'}</legend>
                <CamposPresente p={p} id={`c-${l.uid}`} valor={l} mudar={(m) => mudar(l.uid, m)} />
                {i === 0 && linhas.length > 1 && <button type="button" className="link" onClick={replicar}>Usar o mesmo nome, ocasião e cartão em todos</button>}
              </fieldset>
            ) })}
            <fieldset><legend>Entrega em Belém</legend>
              <div className="campos-2">
                <div className="campo"><label htmlFor="f-data">Data desejada <small>opcional</small></label><input id="f-data" type="date" min={hoje} value={pedido.data} {...campo('data')} onChange={(e) => { setPedido({ data: e.target.value }); setErros((a) => ({ ...a, data: undefined })) }} />{erro('data')}</div>
                <div className="campo"><label htmlFor="f-periodo">Período desejado <small>opcional</small></label><select id="f-periodo" value={pedido.periodo} onChange={(e) => setPedido({ periodo: e.target.value })}><option value="">Sem preferência</option>{loja.entrega.periodos.map((x) => <option key={x}>{x}</option>)}</select></div>
              </div>
              <p className="nota">{loja.entrega.aviso}</p>
              <div className="campo"><label htmlFor="f-bairro">Bairro ou região</label><input id="f-bairro" maxLength={80} autoComplete="address-level3" value={pedido.bairro} {...campo('bairro')} onChange={(e) => { setPedido({ bairro: e.target.value }); setErros((a) => ({ ...a, bairro: undefined })) }} />{erro('bairro')}</div>
              <div className="campo"><label htmlFor="f-obs">Observações <small>opcional</small></label><textarea id="f-obs" rows={3} maxLength={400} value={pedido.observacoes} placeholder="Ponto de referência, surpresa, alguma restrição" onChange={(e) => setPedido({ observacoes: e.target.value })} /></div>
            </fieldset>
            <button className="botao">Revisar pedido</button>
          </form>}

          {etapa === 2 && <section className="envio" aria-label="Envio do pedido">
            <h2>{enviado ? 'Falta só enviar a mensagem' : 'Tudo certo com o pedido?'}</h2>
            <p>{enviado
              ? 'O WhatsApp abre com o pedido escrito. Toque em enviar por lá. O pedido só é confirmado depois da resposta da Madame Cesteira.'
              : 'Confira a mensagem abaixo. Ao tocar no botão, ela abre pronta no WhatsApp para você enviar.'}</p>
            <pre className="mensagem" tabIndex={0} aria-label="Mensagem do pedido">{texto.replace(/\*(.+?)\*/g, '$1')}</pre>
            <div className="botoes">
              <a className="botao" href={linkWhatsApp(texto)} target="_blank" rel="noopener noreferrer" onClick={() => { evento('whatsapp_checkout', itensDaSacola(linhas)); setEnviado(true) }}><IconeWhats /> {enviado ? 'Abrir o WhatsApp de novo' : 'Finalizar pedido pelo WhatsApp'}</a>
              <button type="button" className="botao vazado" onClick={() => navigator.clipboard.writeText(texto).then(() => avisar('Mensagem copiada'), () => avisar('Selecione o texto acima para copiar'))}>Copiar mensagem</button>
            </div>
            {enviado
              ? <button type="button" className="link" onClick={() => { esvaziar(); avisar('Sacola esvaziada') }}>Já enviei, esvaziar a sacola</button>
              : <button type="button" className="link" onClick={() => irPara(1)}>Voltar e corrigir</button>}
          </section>}
        </div>
        <aside className="resumo" aria-label="Resumo do pedido">
          <h2>Resumo</h2>
          <ul>{linhas.map((l) => <li key={l.uid}><span>{l.qtd} × {acharProduto(l.slug)!.nome}</span><b>{brl(subtotal(l))}</b></li>)}</ul>
          <p className="soma"><span>Total estimado</span><strong>{brl(total(linhas))}</strong></p>
          <p className="nota">Frete, disponibilidade e pagamento são confirmados no atendimento. {loja.pagamento}</p>
          {linhas.some((l) => acharProduto(l.slug)!.bebidaAlcoolica) && <p className="nota">Seu pedido tem bebida alcoólica. A venda é proibida para menores de 18 anos.</p>}
        </aside>
      </div>
    </div>
  )
}
