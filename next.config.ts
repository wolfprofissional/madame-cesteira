import type { NextConfig } from 'next'

const config: NextConfig = {
  // Gera um site 100% estático na pasta /out: rápido e publicável em qualquer hospedagem.
  output: 'export',
  trailingSlash: true,
  // Preenchido só quando o site fica em uma subpasta, como usuario.github.io/madame-cesteira
  basePath: process.env.NEXT_PUBLIC_BASE || '',
  images: { unoptimized: true },
  reactStrictMode: true,
}
export default config
