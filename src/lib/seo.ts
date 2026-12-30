import type { Metadata } from 'next'
import { loja } from './catalogo'
import type { Produto } from './tipos'

export const url = (caminho = '/') => loja.dominio.replace(/\/$/, '') + caminho

export function meta(title: string, description: string, caminho: string, imagem = '/og/capa.jpg', extra: Metadata = {}): Metadata {
  return {
    title, description, alternates: { canonical: caminho },
    openGraph: { title, description, url: caminho, siteName: loja.nome, locale: 'pt_BR', type: 'website', images: [{ url: imagem }] },
    twitter: { card: 'summary_large_image', title, description, images: [imagem] },
    ...extra,
  }
}

const dia = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const jsonLoja = {
  '@context': 'https://schema.org', '@type': 'GiftShop', '@id': url('/#loja'), name: loja.nome, slogan: loja.assinatura,
  url: url(), image: url('/og/capa.jpg'), telephone: `+${loja.whatsapp.numero}`, priceRange: 'R$', areaServed: { '@type': 'City', name: 'Belém' },
  address: { '@type': 'PostalAddress', addressLocality: loja.cidade, addressRegion: loja.uf, addressCountry: 'BR', ...(loja.endereco.exibir && { streetAddress: loja.endereco.logradouro, postalCode: loja.endereco.cep }) },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: dia, opens: loja.horario.abre, closes: loja.horario.fecha }],
  sameAs: [`https://www.instagram.com/${loja.instagram}/`, loja.facebook].filter(Boolean),
}
export const jsonProduto = (p: Produto) => ({
  '@context': 'https://schema.org', '@type': 'Product', name: p.nome, sku: p.id, description: `${p.descricaoCurta} Contém: ${p.itens.join(', ')}.`,
  image: [url(`/og/${p.slug}.jpg`)], brand: { '@type': 'Brand', name: loja.nome },
  offers: { '@type': 'Offer', url: url(`/produto/${p.slug}/`), priceCurrency: 'BRL', price: p.preco.toFixed(2), availability: `https://schema.org/${p.disponivel ? 'InStock' : 'OutOfStock'}`, itemCondition: 'https://schema.org/NewCondition', seller: { '@id': url('/#loja') } },
})
export const jsonTrilha = (itens: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: itens.map(([name, c], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(c) })),
})
