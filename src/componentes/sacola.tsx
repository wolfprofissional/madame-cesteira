'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { acharAdicional, acharProduto, loja, nomeOcasiao } from '@/lib/catalogo'
import { evento, itemDe } from '@/lib/analytics'
import { useLoja } from '@/lib/loja'
import { brl, subtotal, total, valorUnitario } from '@/lib/pedido'
import type { Linha } from '@/lib/tipos'
import { Foto, Janela, Quantidade, Vazio } from './basicos'
import { CamposPresente } from './produto'

export const itensDaSacola = (linhas: Linha[]) => linhas.map((l) => itemDe(acharProduto(l.slug)!, l.qtd, valorUnitario(l)))

export function LinhaSacola({ l, compacta }: { l: Linha; compacta?: boolean }) {
  const { mudar, remover } = useLoja()
  const [editando, setEditando] = useState(false)
  const p = acharProduto(l.slug)!
  const extras = l.adicionais.map(acharAdicional).filter((a) => !!a)
  const tem = l.para || l.ocasiao || l.mensagem
  return (
    <li className="linha">
      <Link href={`/produto/${p.slug}/`} className="linha-foto" tabIndex={-1} aria-hidden="true"><Foto arquivo={p.fotos[0].arquivo} alt="" sizes="110px" /></Link>
      <div className="linha-dados">
        <div className="linha-topo">
          <h3><Link href={`/produto/${p.slug}/`}>{p.nome}</Link></h3>
          <button type="button" className="icone" onClick={() => remover(l.uid)} aria-label={`Excluir ${p.nome}`}><Trash2 size={18} strokeWidth={1.5} /></button>
        </div>
        <p className="linha-unit">{brl(p.preco)} cada</p>
        {extras.map((a) => <p key={a.id} className="linha-extra"><span>{a.nome}</span><span>+ {brl(a.preco)}</span></p>)}
        {tem && !editando && (
          <dl className="linha-presente">
            {l.para && <div><dt>Para</dt><dd>{l.para}</dd></div>}
            {l.ocasiao && <div><dt>Ocasião</dt><dd>{nomeOcasiao(l.ocasiao)}</dd></div>}
            {l.mensagem && <div><dt>Cartão</dt><dd>{l.mensagem}</dd></div>}
          </dl>
        )}
        {editando && <CamposPresente p={p} id={`${compacta ? 's' : 'r'}-${l.uid}`} valor={l} mudar={(m) => mudar(l.uid, m)} />}
        <button type="button" className="link" aria-expanded={editando} onClick={() => setEditando(!editando)}>
          <Pencil size={14} /> {editando ? 'Concluir edição' : tem || extras.length ? 'Editar personalização' : 'Personalizar presente'}
        </button>
        <div className="linha-pe">
          <Quantidade valor={l.qtd} mudar={(qtd) => mudar(l.uid, { qtd })} nome={p.nome} />
          <strong>{brl(subtotal(l))}</strong>
        </div>
      </div>
    </li>
  )
}

export function Desfazer() {
  const { desfazer } = useLoja()
  return <div role="status">{desfazer && <p className="desfazer">Presente removido. <button type="button" className="link" onClick={desfazer}>Desfazer</button></p>}</div>
}

export function SacolaLateral() {
  const { linhas, sacolaAberta, setSacolaAberta } = useLoja()
  const fechar = () => setSacolaAberta(false)
  useEffect(() => { if (sacolaAberta && linhas.length) evento('view_cart', itensDaSacola(linhas)) }, [sacolaAberta]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Janela aberta={sacolaAberta} fechar={fechar} titulo="Sacola" tipo="lateral">
      <h2 className="lateral-titulo">Sua sacola</h2>
      <Desfazer />
      {linhas.length ? <>
        <ul className="linhas">{linhas.map((l) => <LinhaSacola key={l.uid} l={l} compacta />)}</ul>
        <div className="lateral-pe">
          <p className="soma"><span>Total estimado</span><strong>{brl(total(linhas))}</strong></p>
          <p className="nota">{loja.entrega.resumo}</p>
          <Link href="/finalizar/" className="botao cheio" onClick={fechar}>Finalizar pedido pelo WhatsApp</Link>
          <div className="lateral-links">
            <Link href="/sacola/" className="link" onClick={fechar}>Ver sacola completa</Link>
            <button type="button" className="link" onClick={fechar}>Continuar comprando</button>
          </div>
        </div>
      </> : (
        <Vazio titulo="Ainda não há presentes aqui" texto="Escolha uma cesta e ela aparece nesta sacola, pronta para personalizar.">
          <Link href="/cestas/" className="botao" onClick={fechar}>Ver todas as cestas</Link>
        </Vazio>
      )}
    </Janela>
  )
}
