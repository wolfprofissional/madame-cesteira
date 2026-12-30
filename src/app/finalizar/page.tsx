import { meta } from '@/lib/seo'
import Finalizar from '@/telas/Finalizar'

export const metadata = meta('Finalizar pedido', 'Personalize e envie seu pedido pelo WhatsApp.', '/finalizar/', undefined, { robots: { index: false } })
export default function Pagina() { return <Finalizar /> }
