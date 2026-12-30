export type FotoRef = { arquivo: string; alt: string }

export type Produto = {
  id: string
  slug: string
  nome: string
  ordem: number
  /** 0 = não aparece na vitrine da home; 1, 2, 3... = posição na vitrine */
  destaque: number
  categorias: string[]
  ocasioes: string[]
  preco: number
  ativo: boolean
  disponivel: boolean
  descricaoCurta: string
  descricao: string
  itens: string[]
  fotos: FotoRef[]
  embalagem: string
  observacao: string
  cartao: boolean
  adicionais: string[]
  bebidaAlcoolica: boolean
  campanha: string
  entrega: string
  seo: { titulo: string; descricao: string }
}

export type Categoria = { slug: string; nome: string; descricao: string; foto: string; ativo: boolean }
export type Ocasiao = { slug: string; nome: string; frase: string }
export type Adicional = { id: string; nome: string; grupo: string; preco: number; ativo: boolean; escolhaUnica: boolean }
export type Campanha = { slug: string; nome: string; inicio: string; fim: string; ativo: boolean }
export type Avaliacao = { nome: string; texto: string; origem: string; data: string }

/** Um item da sacola. A personalização viaja junto com o produto. */
export type Linha = {
  uid: string
  slug: string
  qtd: number
  adicionais: string[]
  para: string
  ocasiao: string
  mensagem: string
}

/** Dados do pedido inteiro, preenchidos no checkout. */
export type Pedido = { comprador: string; data: string; periodo: string; bairro: string; observacoes: string }
