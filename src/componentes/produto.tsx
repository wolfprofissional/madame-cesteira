'use client'
import Link from 'next/link'
import { Heart, ShoppingBag } from 'lucide-react'
import { adicionaisDe, ocasioes } from '@/lib/catalogo'
import { evento, itemDe } from '@/lib/analytics'
import { useLoja } from '@/lib/loja'
import { brl } from '@/lib/pedido'
import type { Linha, Produto } from '@/lib/tipos'
import { Foto } from './basicos'

export function BotaoFavorito({ p, texto }: { p: Produto; texto?: boolean }) {
  const { favoritos, alternarFavorito } = useLoja()
  const sim = favoritos.includes(p.slug)
  return (
    <button type="button" className={texto ? 'link fav-texto' : 'icone fav'} aria-pressed={sim}
      aria-label={texto ? undefined : `${sim ? 'Remover' : 'Salvar'} ${p.nome} ${sim ? 'dos' : 'nos'} favoritos`} onClick={() => alternarFavorito(p.slug)}>
      <Heart size={20} strokeWidth={1.6} fill={sim ? 'currentColor' : 'none'} />{texto && (sim ? 'Salvo nos favoritos' : 'Salvar nos favoritos')}
    </button>
  )
}

export function CardProduto({ p, lista, grande, prioridade, nivel: H = 'h3' }: { p: Produto; lista: string; grande?: boolean; prioridade?: boolean; nivel?: 'h2' | 'h3' }) {
  const { adicionar, rascunho } = useLoja()
  const href = `/produto/${p.slug}/`
  const abrir = () => evento('select_item', [itemDe(p)], { item_list_name: lista })
  return (
    <article className={grande ? 'card card-grande' : 'card'}>
      <div className="card-foto">
        <Link href={href} onClick={abrir} tabIndex={-1} aria-hidden="true">
          <Foto arquivo={p.fotos[0].arquivo} alt="" prioridade={prioridade}
            sizes={grande ? '(max-width: 700px) 100vw, 640px' : '(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 310px'} />
        </Link>
        <BotaoFavorito p={p} />
      </div>
      <H className="card-nome"><Link href={href} onClick={abrir}>{p.nome}</Link></H>
      <p className="card-texto">{p.descricaoCurta}</p>
      <p className="preco">{brl(p.preco)}</p>
      <div className="card-acoes">
        <Link className="link" href={href} onClick={abrir} aria-label={`Ver detalhes de ${p.nome}`}>Ver detalhes</Link>
        {p.disponivel ? (
          <button type="button" className="card-sacola" aria-label={`Adicionar ${p.nome} à sacola`}
            onClick={() => adicionar({ slug: p.slug, qtd: 1, adicionais: [], para: '', ocasiao: '', mensagem: rascunho })}>
            <ShoppingBag size={18} strokeWidth={1.6} /><span>Adicionar</span>
          </button>
        ) : <span className="indisponivel">Indisponível</span>}
      </div>
    </article>
  )
}

type Presente = Pick<Linha, 'adicionais' | 'para' | 'ocasiao' | 'mensagem'>

/** Adicionais com preço próprio. Os de escolha única se comportam como seleção exclusiva dentro do grupo. */
export function EscolhaAdicionais({ p, valor, mudar, id }: { p: Produto; valor: string[]; mudar: (v: string[]) => void; id: string }) {
  const lista = adicionaisDe(p)
  if (!lista.length) return null
  const grupos = [...new Set(lista.map((a) => a.grupo))]
  return <>{grupos.map((g) => (
    <fieldset key={g} className="campo adicionais">
      <legend>{g} <small>opcional</small></legend>
      {lista.filter((a) => a.grupo === g).map((a) => {
        const marcado = valor.includes(a.id)
        return (
          <label key={a.id} className={marcado ? 'adicional marcado' : 'adicional'}>
            <input type="checkbox" id={`${id}-${a.id}`} checked={marcado}
              onChange={() => mudar(marcado
                ? valor.filter((x) => x !== a.id)
                : [...valor.filter((x) => !(a.escolhaUnica && lista.some((y) => y.id === x && y.grupo === g))), a.id])} />
            <span>{a.nome}</span><b>+ {brl(a.preco)}</b>
          </label>
        )
      })}
    </fieldset>
  ))}</>
}

export function CamposPresente({ p, valor, mudar, id }: { p: Produto; valor: Presente; mudar: (m: Partial<Presente>) => void; id: string }) {
  return (
    <div className="campos">
      <EscolhaAdicionais p={p} id={id} valor={valor.adicionais} mudar={(adicionais) => mudar({ adicionais })} />
      <div className="campos-2">
        <div className="campo">
          <label htmlFor={`${id}-para`}>Para quem é o presente?</label>
          <input id={`${id}-para`} value={valor.para} maxLength={80} autoComplete="off" placeholder="Nome de quem vai receber" onChange={(e) => mudar({ para: e.target.value })} />
        </div>
        <div className="campo">
          <label htmlFor={`${id}-ocasiao`}>Ocasião</label>
          <select id={`${id}-ocasiao`} value={valor.ocasiao} onChange={(e) => mudar({ ocasiao: e.target.value })}>
            <option value="">Escolha a ocasião</option>
            {ocasioes.map((o) => <option key={o.slug} value={o.slug}>{o.nome}</option>)}
          </select>
        </div>
      </div>
      {p.cartao && (
        <div className="campo">
          <label htmlFor={`${id}-mensagem`}>Mensagem do cartão</label>
          <textarea id={`${id}-mensagem`} rows={3} maxLength={300} value={valor.mensagem} placeholder="Escreva como você falaria" onChange={(e) => mudar({ mensagem: e.target.value })} />
          <small className="contador">{valor.mensagem.length} de 300</small>
        </div>
      )}
    </div>
  )
}
