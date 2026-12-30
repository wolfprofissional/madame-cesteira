import { JsonLd } from '@/componentes/JsonLd'
import { acharProduto, hojeEmBelem, nomeCategoria, noPeriodo, produtos } from '@/lib/catalogo'
import { brl } from '@/lib/pedido'
import { jsonProduto, jsonTrilha, meta } from '@/lib/seo'
import Produto from '@/telas/Produto'

type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => produtos.map(({ slug }) => ({ slug }))
export async function generateMetadata({ params }: P) {
  const p = acharProduto((await params).slug)!
  return meta(p.seo.titulo || `${p.nome} em Belém`, p.seo.descricao || `${p.descricaoCurta} ${brl(p.preco)}, com cartão personalizado.`, `/produto/${p.slug}/`, `/og/${p.slug}.jpg`,
    noPeriodo(p, hojeEmBelem()) ? {} : { robots: { index: false } })
}
export default async function Pagina({ params }: P) {
  const p = acharProduto((await params).slug)!
  const c = p.categorias[0]
  return <>
    {noPeriodo(p, hojeEmBelem()) && <JsonLd dados={jsonProduto(p)} />}
    <JsonLd dados={jsonTrilha([['Todas as cestas', '/cestas/'], [nomeCategoria(c), `/categoria/${c}/`], [p.nome, `/produto/${p.slug}/`]])} />
    <Produto slug={p.slug} />
  </>
}
