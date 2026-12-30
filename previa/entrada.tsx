import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { usePathname } from 'next/navigation'
import { Moldura } from '@/componentes/moldura'
import { acharProduto, categorias, ocasioes } from '@/lib/catalogo'
import Catalogo from '@/telas/Catalogo'
import Favoritos from '@/telas/Favoritos'
import Finalizar from '@/telas/Finalizar'
import Home from '@/telas/Home'
import { Entrega, Privacidade, Sobre, Termos } from '@/telas/Institucional'
import NaoEncontrada from '@/telas/NaoEncontrada'
import Produto from '@/telas/Produto'
import Sacola from '@/telas/Sacola'
import { deveManterRolagem } from './calcos/navigation'

const FIXAS: Record<string, () => React.ReactNode> = {
  cestas: () => <Catalogo />, favoritos: () => <Favoritos />, sacola: () => <Sacola />, finalizar: () => <Finalizar />,
  sobre: () => <Sobre />, entrega: () => <Entrega />, privacidade: () => <Privacidade />, termos: () => <Termos />,
}
function Tela() {
  const caminho = usePathname()
  useEffect(() => { if (!deveManterRolagem()) scrollTo(0, 0) }, [caminho])
  const [a, b] = caminho.split('/').filter(Boolean)
  if (!a) return <Home />
  if (a === 'produto' && acharProduto(b)) return <Produto slug={b} />
  if (a === 'categoria' && categorias.some((c) => c.slug === b)) return <Catalogo key={b} categoria={b} />
  if (a === 'ocasiao' && ocasioes.some((o) => o.slug === b)) return <Catalogo key={b} ocasiao={b} />
  return FIXAS[a]?.() ?? <NaoEncontrada />
}
createRoot(document.getElementById('raiz')!).render(<Moldura><Tela /></Moldura>)
