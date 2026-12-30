'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { loja } from '@/lib/catalogo'
import { evento } from '@/lib/analytics'
import { useLoja } from '@/lib/loja'
import { brl, total } from '@/lib/pedido'
import { Vazio } from '@/componentes/basicos'
import { Desfazer, itensDaSacola, LinhaSacola } from '@/componentes/sacola'

export default function Sacola() {
  const { linhas, pronto } = useLoja()
  useEffect(() => { if (pronto && linhas.length) evento('view_cart', itensDaSacola(linhas)) }, [pronto]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="folha pagina">
      <header className="pagina-topo"><h1>Sua sacola</h1></header>
      <Desfazer />
      {!pronto ? <p className="nota" aria-busy="true">Carregando sua sacola…</p> : !linhas.length ? (
        <Vazio titulo="Ainda não há presentes aqui" texto="Escolha uma cesta e ela aparece nesta sacola, pronta para personalizar."><Link className="botao" href="/cestas/">Ver todas as cestas</Link></Vazio>
      ) : (
        <div className="duas">
          <ul className="linhas">{linhas.map((l) => <LinhaSacola key={l.uid} l={l} />)}</ul>
          <aside className="resumo" aria-label="Resumo">
            <p className="soma"><span>Total estimado</span><strong>{brl(total(linhas))}</strong></p>
            <p className="nota">{loja.entrega.resumo} {loja.pagamento}</p>
            <Link className="botao cheio" href="/finalizar/">Finalizar pedido pelo WhatsApp</Link>
            <Link className="link" href="/cestas/">Continuar comprando</Link>
          </aside>
        </div>
      )}
    </div>
  )
}
