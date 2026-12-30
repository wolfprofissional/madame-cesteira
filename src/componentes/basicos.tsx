'use client'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import site from '@/data/site.json'

const BASE = process.env.NEXT_PUBLIC_BASE ?? ''
const fotos = site.fotos as Record<string, { w: number[]; r: number }>
const nomeBase = (f: string) => f.split('/').pop()!.replace(/\.[^.]+$/, '')

export const recurso = (caminho: string) => `${BASE}${caminho}`

/** Foto responsiva em WebP. As versões são geradas por scripts/preparar.mjs. */
export function Foto({ arquivo, alt, sizes, prioridade, className, style }: {
  arquivo: string; alt: string; sizes: string; prioridade?: boolean; className?: string; style?: CSSProperties
}) {
  const base = nomeBase(arquivo)
  const { w, r } = fotos[base] ?? { w: [800], r: 1 }
  const url = (l: number) => recurso(`/fotos/${base}-${l}.webp`)
  const maior = w[w.length - 1]
  return (
    <img
      className={className} style={style} alt={alt} sizes={sizes}
      src={url(maior)} srcSet={w.map((l) => `${url(l)} ${l}w`).join(', ')}
      width={maior} height={Math.round(maior / r)}
      loading={prioridade ? 'eager' : 'lazy'} fetchPriority={prioridade ? 'high' : undefined} decoding="async"
    />
  )
}

export function Logo() {
  return (
    <span className="logo">
      <img src={recurso('/marca/monograma.png')} alt="" width={172} height={138} />
      <span className="logo-nome" role="img" aria-label="Madame Cesteira" style={{ '--nome': `url(${recurso('/marca/nome.png')})` } as CSSProperties} />
    </span>
  )
}

export const IconeWhats = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.100s.9 2.500 1 2.600c.1.2 1.800 2.700 4.300 3.800 1.600.7 2.200.7 3 .6.5-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.5-.3Z" />
  </svg>
)
export const IconeInstagram = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.200" /><circle cx="17.200" cy="6.800" r=".9" fill="currentColor" stroke="none" />
  </svg>
)

/** Janela modal nativa: foco preso, Esc e leitor de tela funcionam sem biblioteca. */
export function Janela({ aberta, fechar, titulo, tipo, children }: {
  aberta: boolean; fechar: () => void; titulo: string; tipo: 'lateral' | 'menu' | 'topo' | 'cheia'; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (aberta && !d.open) d.showModal()
    if (!aberta && d.open) d.close()
    document.documentElement.classList.toggle('travado', !!document.querySelector('dialog[open]'))
  }, [aberta])
  useEffect(() => () => { document.documentElement.classList.remove('travado') }, [])
  return (
    <dialog ref={ref} className={`janela janela-${tipo}`} aria-label={titulo} onClose={fechar}
      onClick={(e) => { if (e.target === e.currentTarget) fechar() }}>
      {aberta && <div className="janela-corpo">
        <button type="button" className="icone janela-x" onClick={fechar} aria-label={`Fechar ${titulo.toLowerCase()}`}><X size={22} strokeWidth={1.5} /></button>
        {children}
      </div>}
    </dialog>
  )
}

export function Quantidade({ valor, mudar, nome }: { valor: number; mudar: (n: number) => void; nome: string }) {
  return (
    <div className="qtd" role="group" aria-label={`Quantidade de ${nome}`}>
      <button type="button" onClick={() => mudar(valor - 1)} disabled={valor <= 1} aria-label="Diminuir"><Minus size={16} /></button>
      <output aria-live="polite">{valor}</output>
      <button type="button" onClick={() => mudar(valor + 1)} disabled={valor >= 50} aria-label="Aumentar"><Plus size={16} /></button>
    </div>
  )
}

export const Vazio = ({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) => (
  <div className="vazio"><h2>{titulo}</h2><p>{texto}</p>{children}</div>
)

export const Esqueleto = ({ n = 8 }: { n?: number }) => (
  <div className="grade" aria-busy="true" aria-label="Carregando presentes">
    {Array.from({ length: n }, (_, i) => <div key={i} className="esqueleto"><i /><b /><b /></div>)}
  </div>
)
