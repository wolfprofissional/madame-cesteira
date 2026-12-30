import type { MetadataRoute } from 'next'
import { emTeste, url } from '@/lib/seo'

export const dynamic = 'force-static'
export default function robots(): MetadataRoute.Robots {
  if (emTeste) return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin/'] }, sitemap: url('/sitemap.xml') }
}
