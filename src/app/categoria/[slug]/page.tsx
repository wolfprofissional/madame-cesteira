import { JsonLd } from '@/componentes/JsonLd'
import { categorias } from '@/lib/catalogo'
import { jsonTrilha, meta } from '@/lib/seo'
import Catalogo from '@/telas/Catalogo'

type P = { params: Promise<{ slug: string }> }
const TITULOS: Record<string, string> = {
  'cafe-da-manha-tarde': 'Cestas de café da manhã em Belém', 'presentes-romanticos': 'Cestas românticas em Belém',
  'presentes-de-aniversario': 'Presentes de aniversário em Belém', 'chocolates-e-guloseimas': 'Cestas de chocolate em Belém',
  'drinks-e-petiscos': 'Cestas de vinho, espumante e petiscos em Belém', 'presentes-premium': 'Cestas de presente premium em Belém',
}
export const dynamicParams = false
export const generateStaticParams = () => categorias.map(({ slug }) => ({ slug }))
export async function generateMetadata({ params }: P) {
  const { slug } = await params
  const c = categorias.find((x) => x.slug === slug)!
  return meta(TITULOS[slug] ?? c.nome, `${c.descricao} Personalize com cartão e peça pelo WhatsApp.`, `/categoria/${slug}/`)
}
export default async function Pagina({ params }: P) {
  const { slug } = await params
  const c = categorias.find((x) => x.slug === slug)!
  return <><JsonLd dados={jsonTrilha([['Todas as cestas', '/cestas/'], [c.nome, `/categoria/${slug}/`]])} />
    <Catalogo categoria={slug} /></>
}
