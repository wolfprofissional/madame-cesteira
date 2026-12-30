import { meta } from '@/lib/seo'
import Sacola from '@/telas/Sacola'

export const metadata = meta('Sua sacola', 'Revise os presentes escolhidos.', '/sacola/', undefined, { robots: { index: false } })
export default function Pagina() { return <Sacola /> }
