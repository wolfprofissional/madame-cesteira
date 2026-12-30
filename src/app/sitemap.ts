import type { MetadataRoute } from 'next'
import { categorias, hojeEmBelem, noPeriodo, ocasioes, produtos } from '@/lib/catalogo'
import { url } from '@/lib/seo'

export const dynamic = 'force-static'
export default function sitemap(): MetadataRoute.Sitemap {
  const hoje = hojeEmBelem()
  const lista = produtos.filter((p) => noPeriodo(p, hoje))
  return [
    { url: url('/'), priority: 1 }, { url: url('/cestas/'), priority: 0.9 },
    ...categorias.filter((c) => lista.some((p) => p.categorias.includes(c.slug))).map((c) => ({ url: url(`/categoria/${c.slug}/`), priority: 0.8 })),
    ...ocasioes.filter((o) => lista.some((p) => p.ocasioes.includes(o.slug))).map((o) => ({ url: url(`/ocasiao/${o.slug}/`), priority: 0.6 })),
    ...lista.map((p) => ({ url: url(`/produto/${p.slug}/`), priority: 0.8, images: [url(`/og/${p.slug}.jpg`)] })),
    ...['sobre', 'entrega', 'privacidade', 'termos'].map((s) => ({ url: url(`/${s}/`), priority: 0.3 })),
  ]
}
