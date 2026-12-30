import { meta } from '@/lib/seo'
import { Entrega } from '@/telas/Institucional'

export const metadata = meta('Entrega e pagamento', 'Como funcionam a entrega em Belém e o pagamento das cestas.', '/entrega/')
export default function Pagina() { return <Entrega /> }
