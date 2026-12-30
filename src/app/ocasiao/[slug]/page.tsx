import { ocasioes } from '@/lib/catalogo'
import { meta } from '@/lib/seo'
import Catalogo from '@/telas/Catalogo'

type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => ocasioes.map(({ slug }) => ({ slug }))
export async function generateMetadata({ params }: P) {
  const { slug } = await params
  const o = ocasioes.find((x) => x.slug === slug)!
  return meta(`Presentes para ${o.nome.toLowerCase()} em Belém`, `${o.frase} Cestas e mimos da Madame Cesteira com cartão personalizado.`, `/ocasiao/${slug}/`)
}
export default async function Pagina({ params }: P) {
  const { slug } = await params
  return <Catalogo ocasiao={slug} />
}
