import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { JsonLd } from '@/componentes/JsonLd'
import { Moldura } from '@/componentes/moldura'
import site from '@/data/site.json'
import { emTeste, jsonLoja, meta, url } from '@/lib/seo'
import './estilo.css'

const BASE = process.env.NEXT_PUBLIC_BASE ?? ''
const titulo = 'Madame Cesteira: cestas de café da manhã e presentes em Belém'
export const metadata: Metadata = {
  metadataBase: new URL(url()),
  ...meta(titulo, 'Cestas de café da manhã, chocolates, vinhos e presentes personalizados com cartão. Escolha no site e finalize pelo WhatsApp. Entregas em Belém, PA.', '/'),
  title: { default: titulo, template: '%s | Madame Cesteira' },
  icons: { icon: `${BASE}/marca/icone.png`, apple: `${BASE}/marca/icone.png` },
  ...(emTeste && { robots: { index: false, follow: false } }),
}
export const viewport: Viewport = { themeColor: '#5e100c', width: 'device-width', initialScale: 1 }

// Consentimento negado por padrão antes de qualquer tag carregar.
const CONSENTIMENTO = `window.dataLayer=window.dataLayer||[];(function(){dataLayer.push(arguments)})('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})`

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <head>
        <link rel="preload" href={`${BASE}/fonts/cormorant-garamond-latin-wght-normal.woff2`} as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href={`${BASE}/fonts/manrope-latin-wght-normal.woff2`} as="font" type="font/woff2" crossOrigin="" />
        <style dangerouslySetInnerHTML={{ __html: site.fontesCss.replaceAll("url('/", `url('${BASE}/`) }} />
        <script dangerouslySetInnerHTML={{ __html: CONSENTIMENTO }} />
      </head>
      <body><JsonLd dados={jsonLoja} /><Moldura>{children}</Moldura></body>
    </html>
  )
}
