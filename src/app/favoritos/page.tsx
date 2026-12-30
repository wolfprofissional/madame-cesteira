import { meta } from '@/lib/seo'
import Favoritos from '@/telas/Favoritos'

export const metadata = meta('Seus favoritos', 'Presentes que você salvou.', '/favoritos/', undefined, { robots: { index: false } })
export default function Pagina() { return <Favoritos /> }
