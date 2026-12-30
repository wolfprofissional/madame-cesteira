/** Troca o roteador do Next por âncoras simples, só para a prévia em página única. */
import { useMemo, useSyncExternalStore } from 'react'

const limpo = (s: string) => decodeURIComponent(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '')
export function paraHash(href: string) {
  const [c, q = ''] = href.split('?')
  const caminho = c.split('/').filter(Boolean).join('--') || 'inicio'
  const busca = [...new URLSearchParams(q)].map(([k, v]) => `${k}--${limpo(v)}`).join('--')
  return '#' + caminho + (busca ? '---' + busca : '')
}
function ler() {
  const [c, q = ''] = location.hash.slice(1).split('---')
  const caminho = !c || c === 'inicio' ? '/' : `/${c.split('--').join('/')}/`
  const partes = q ? q.split('--') : []
  const p = new URLSearchParams()
  for (let i = 0; i + 1 < partes.length; i += 2) p.set(partes[i], partes[i] === 'busca' ? partes[i + 1].replace(/-/g, ' ') : partes[i + 1])
  return { caminho, busca: p.toString() }
}
const assinar = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }
const useHash = () => useSyncExternalStore(assinar, () => location.hash)
export const usePathname = () => { useHash(); return ler().caminho }
export const useSearchParams = () => { useHash(); const { busca } = ler(); return useMemo(() => new URLSearchParams(busca), [busca]) }
let manter = false
export const deveManterRolagem = () => { const m = manter; manter = false; return m }
const roteador = {
  push: (h: string) => { location.hash = paraHash(h) },
  replace: (h: string, o?: { scroll?: boolean }) => { manter = o?.scroll === false; location.replace(paraHash(h)) },
}
export const useRouter = () => roteador
