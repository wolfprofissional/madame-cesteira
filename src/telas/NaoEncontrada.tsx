'use client'
import Link from 'next/link'
import { Vazio } from '@/componentes/basicos'

export default function NaoEncontrada() {
  return <div className="folha pagina"><Vazio titulo="Esta página não existe mais" texto="O endereço pode ter mudado ou o presente saiu do catálogo."><div className="botoes"><Link className="botao" href="/cestas/">Ver todas as cestas</Link><Link className="botao vazado" href="/">Ir para o início</Link></div></Vazio></div>
}
