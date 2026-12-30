import { loja, nomeCategoria } from './catalogo'
import type { Produto } from './tipos'

/**
 * Eventos de e-commerce no padrão GA4, enviados para window.dataLayer.
 * Regras: nenhum dado pessoal entra aqui e o evento `purchase` nunca é disparado,
 * porque abrir o WhatsApp é intenção de compra, não venda.
 */
type Evento =
  | 'view_item_list' | 'select_item' | 'view_item' | 'add_to_cart' | 'remove_from_cart' | 'view_cart'
  | 'begin_checkout' | 'add_to_wishlist' | 'search' | 'whatsapp_click' | 'whatsapp_checkout'

declare global {
  interface Window { dataLayer?: unknown[]; fbq?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void }
}

export const itemDe = (p: Produto, quantity = 1, price = p.preco) => ({
  item_id: p.id, item_name: p.nome, item_brand: loja.nome, item_category: nomeCategoria(p.categorias[0]), price, quantity,
})
type Item = ReturnType<typeof itemDe>

const CHAVE_UTM = 'mc_utm'
const CHAVE_CONSENTIMENTO = 'mc_consentimento'
const UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid']

export const temRastreamento = () => Object.values(loja.rastreamento).some(Boolean)

export function lerConsentimento(): 'aceito' | 'recusado' | null {
  try { return localStorage.getItem(CHAVE_CONSENTIMENTO) as 'aceito' | 'recusado' | null } catch { return null }
}

/** Guarda a origem da visita (UTM) só durante a sessão. Ela só é enviada se houver consentimento. */
export function guardarOrigem() {
  try {
    const q = new URLSearchParams(location.search)
    const o = Object.fromEntries(UTMS.filter((k) => q.get(k)).map((k) => [k, q.get(k)!.slice(0, 200)]))
    if (Object.keys(o).length) sessionStorage.setItem(CHAVE_UTM, JSON.stringify(o))
  } catch { /* navegador sem armazenamento */ }
}
function origem(): Record<string, string> {
  if (lerConsentimento() !== 'aceito') return {}
  try { return JSON.parse(sessionStorage.getItem(CHAVE_UTM) || '{}') } catch { return {} }
}

const META: Partial<Record<Evento, string>> = {
  view_item: 'ViewContent', add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout',
  add_to_wishlist: 'AddToWishlist', search: 'Search', whatsapp_click: 'Contact', whatsapp_checkout: 'Contact',
}

export function evento(nome: Evento, itens: Item[] = [], extra: Record<string, string | number> = {}) {
  if (typeof window === 'undefined') return
  const value = Math.round(itens.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100
  const ecommerce = itens.length ? { currency: 'BRL', value, items: itens } : undefined
  window.dataLayer = window.dataLayer || []
  if (ecommerce) window.dataLayer.push({ ecommerce: null })
  window.dataLayer.push({ event: nome, ...(ecommerce && { ecommerce }), ...extra, ...origem() })
  // Com GTM, as tags são configuradas lá. Sem GTM, enviamos direto.
  if (loja.rastreamento.gtm) return
  window.gtag?.('event', nome, { ...ecommerce, ...extra })
  if (META[nome]) window.fbq?.('track', META[nome], itens.length ? { content_ids: itens.map((i) => i.item_id), content_type: 'product', currency: 'BRL', value } : {})
}

const script = (src: string) => {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

let ligado = false
/** Carrega as tags configuradas em content/loja.json. Só é chamado depois do aceite. */
export function ligarRastreamento() {
  if (ligado || !temRastreamento()) return
  ligado = true
  const { gtm, ga4, metaPixel, googleAds } = loja.rastreamento
  const dl = (window.dataLayer = window.dataLayer || [])
  // A API do gtag exige o objeto `arguments`, não um array.
  window.gtag = function () { dl.push(arguments) } // eslint-disable-line prefer-rest-params
  window.gtag('consent', 'update', { ad_storage: 'granted', analytics_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' })
  if (gtm) {
    dl.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    script(`https://www.googletagmanager.com/gtm.js?id=${gtm}`)
    return
  }
  const id = ga4 || googleAds
  if (id) {
    script(`https://www.googletagmanager.com/gtag/js?id=${id}`)
    window.gtag('js', new Date())
    if (ga4) window.gtag('config', ga4)
    if (googleAds) window.gtag('config', googleAds)
  }
  if (metaPixel) {
    type Fbq = ((...a: unknown[]) => void) & { queue: unknown[]; callMethod?: (...a: unknown[]) => void; loaded: boolean; version: string; push: unknown }
    const f = ((...a: unknown[]) => { if (f.callMethod) f.callMethod(...a); else f.queue.push(a) }) as Fbq
    f.queue = []; f.loaded = true; f.version = '2.0'; f.push = f
    window.fbq = f
    ;(window as unknown as { _fbq: Fbq })._fbq = f
    script('https://connect.facebook.net/en_US/fbevents.js')
    f('init', metaPixel)
    f('track', 'PageView')
  }
}

export function responderConsentimento(r: 'aceito' | 'recusado') {
  try { localStorage.setItem(CHAVE_CONSENTIMENTO, r) } catch { /* segue sem lembrar */ }
  if (r === 'aceito') ligarRastreamento()
}
