import type { Metadata } from 'next'
import { loja } from './catalogo'
import type { Produto } from './tipos'

const ENDERECO = (process.env.NEXT_PUBLIC_SITE || loja.dominio).replace(/\/$/, '')
export const url = (caminho = '/') => ENDERECO + caminho
/** No endereço provisório do GitHub o site abre normalmente, mas fica fora do Google. */
export const emTeste = ENDERECO.includes('.github.io')

export function meta(title: string, description: string, caminho: string, imagem = '/og/capa.jpg', extra: Metadata = {}): Metadata {
  return {
    title, description, alternates: { canonical: url(caminho) },
    openGraph: { title, description, url: url(caminho), siteName: loja.nome, locale: 'pt_BR', type: 'website', images: [{ url: url(imagem) }] },
    twitter: { card: 'summary_large_image', title, description, images: [url(imagem)] },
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
