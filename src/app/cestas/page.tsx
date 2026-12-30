import { meta } from '@/lib/seo'
import Catalogo from '@/telas/Catalogo'

export const metadata = meta('Cestas de presente em Belém', 'Todas as cestas, bandejas e mimos da Madame Cesteira. Filtre por ocasião e preço, personalize e peça pelo WhatsApp.', '/cestas/')
export default function Pagina() { return <Catalogo /> }
