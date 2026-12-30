'use client'
import Link from 'next/link'
import { useLoja, useProdutos } from '@/lib/loja'
import { Esqueleto, Vazio } from '@/componentes/basicos'
import { CardProduto } from '@/componentes/produto'

export default function Favoritos() {
  const { favoritos, pronto } = useLoja()
  const lista = useProdutos().filter((p) => favoritos.includes(p.slug))
  return (
    <div className="folha pagina">
      <header className="pagina-topo"><h1>Seus favoritos</h1><p>Ficam salvos neste aparelho, sem precisar de cadastro.</p></header>
      {!pronto ? <Esqueleto n={4} /> : lista.length ? <div className="grade">{lista.map((p) => <CardProduto key={p.slug} p={p} lista="Favoritos" nivel="h2" />)}</div>
        : <Vazio titulo="Nada salvo por enquanto" texto="Toque no coração de um presente para guardar e decidir com calma."><Link className="botao" href="/cestas/">Ver todas as cestas</Link></Vazio>}
    </div>
  )
}
