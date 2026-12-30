import type { NextConfig } from 'next'

const config: NextConfig = {
  // Gera um site 100% estático na pasta /out: rápido e publicável em qualquer hospedagem.
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
}
export default config
