/**
 * Junta tudo o que está em /content em um único arquivo tipado para o site,
 * valida os dados e gera as versões WebP das fotos que estão em /fotos.
 * Roda sozinho antes de `npm run dev` e `npm run build`.
 */
import { readdir, readFile, writeFile, mkdir, stat, cp, access } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const raiz = path.resolve(import.meta.dirname, '..')
const ler = async (p) => JSON.parse(await readFile(path.join(raiz, p), 'utf8'))
const existe = (p) => access(p).then(() => true, () => false)

const [loja, home, categorias, ocasioes, adicionais, campanhas, avaliacoes] = await Promise.all(
  ['loja', 'home', 'categorias', 'ocasioes', 'adicionais', 'campanhas', 'avaliacoes'].map((n) => ler(`content/${n}.json`)),
)
const arquivos = (await readdir(path.join(raiz, 'content/produtos'))).filter((f) => f.endsWith('.json'))
const produtos = (await Promise.all(arquivos.map((f) => ler(`content/produtos/${f}`)))).map((p) => ({
  // campos opcionais que o painel pode deixar de gravar
  descricao: '', embalagem: '', observacao: '', entrega: '', campanha: '', destaque: 0, ativo: false, disponivel: false, cartao: false, bebidaAlcoolica: false, ...p,
  categorias: p.categorias ?? [], ocasioes: p.ocasioes ?? [], adicionais: p.adicionais ?? [], itens: p.itens ?? [], fotos: p.fotos ?? [],
  seo: { titulo: p.seo?.titulo ?? '', descricao: p.seo?.descricao ?? '' },
})).sort((a, b) => a.ordem - b.ordem)

// ---------- validação ----------
const erros = []
const avisos = []
const slugsCat = new Set(categorias.itens.map((c) => c.slug))
const slugsOca = new Set(ocasioes.itens.map((o) => o.slug))
const slugsCamp = new Set(campanhas.itens.map((c) => c.slug))
for (const l of [categorias, ocasioes, adicionais, campanhas, avaliacoes]) l.itens ??= []
for (const k of ['cnpj', 'razaoSocial', 'email', 'facebook']) loja[k] ??= ''
const idsAdd = new Set(adicionais.itens.map((a) => a.id))
const vistos = new Set()
for (const p of produtos) {
  const onde = `Produto "${p.nome || p.slug}"`
  for (const chave of ['id', 'slug']) {
    if (!p[chave]) erros.push(`${onde}: falta o campo "${chave}".`)
    else if (vistos.has(chave + p[chave])) erros.push(`${onde}: "${chave}" repetido (${p[chave]}).`)
    vistos.add(chave + p[chave])
  }
  if (!/^[a-z0-9-]+$/.test(p.slug || '')) erros.push(`${onde}: o slug só pode ter letras minúsculas sem acento, números e hífen.`)
  if (!(typeof p.preco === 'number' && p.preco > 0)) erros.push(`${onde}: preço inválido.`)
  if (!p.categorias.length) erros.push(`${onde}: escolha pelo menos uma categoria.`)
  if (!p.fotos?.length) erros.push(`${onde}: precisa de pelo menos uma foto.`)
  for (const c of p.categorias) if (!slugsCat.has(c)) erros.push(`${onde}: categoria desconhecida "${c}".`)
  for (const o of p.ocasioes) if (!slugsOca.has(o)) erros.push(`${onde}: ocasião desconhecida "${o}".`)
  for (const a of p.adicionais) if (!idsAdd.has(a)) erros.push(`${onde}: adicional desconhecido "${a}".`)
  if (p.campanha && !slugsCamp.has(p.campanha)) erros.push(`${onde}: campanha desconhecida "${p.campanha}".`)
  for (const f of p.fotos || []) if (!f.alt) avisos.push(`${onde}: foto ${f.arquivo} sem texto alternativo.`)
}
if (!produtos.some((p) => p.slug === home.heroProduto)) erros.push(`Home: o produto do banner "${home.heroProduto}" não existe.`)
if (!/^\d{12,13}$/.test(loja.whatsapp.numero)) erros.push('Loja: o WhatsApp deve ter só dígitos, com 55 e DDD.')
if (!loja.whatsapp.confirmado) avisos.push(`WhatsApp ${loja.whatsapp.numero} ainda NÃO foi confirmado pela empresa. Revise content/loja.json antes de publicar.`)

// ---------- fotos ----------
const nomeBase = (f) => path.basename(f).replace(/\.[^.]+$/, '')
const usadas = new Set([
  ...produtos.flatMap((p) => p.fotos.map((f) => f.arquivo)), ...categorias.itens.map((c) => c.foto),
  home.heroFoto, home.emocaoFoto, ...home.sobreFotos, ...home.instagram.map((i) => i.foto),
].filter(Boolean).map((f) => path.basename(f)))
const LARGURAS = [400, 600, 800, 1200]
const fotos = {}
await mkdir(path.join(raiz, 'public/fotos'), { recursive: true })
await Promise.all([...usadas].map(async (arq) => {
  const origem = path.join(raiz, 'fotos', arq)
  if (!(await existe(origem))) return erros.push(`Foto não encontrada: fotos/${arq}`)
  await cp(origem, path.join(raiz, 'public/fotos', arq)) // original, usado nas miniaturas do painel
  const { width, height } = await sharp(origem).rotate().toBuffer({ resolveWithObject: true }).then((r) => r.info)
  if (width < 700 && height < 700) avisos.push(`Foto fotos/${arq} tem só ${width}x${height}px. Troque por uma maior (ideal: 1600px).`)
  const w = LARGURAS.filter((l) => l <= width * 1.05)
  if (!w.length || w.at(-1) < width * 0.8) w.push(Math.min(width, 1600))
  const base = nomeBase(arq)
  const mtime = (await stat(origem)).mtimeMs
  for (const l of w) {
    const destino = path.join(raiz, `public/fotos/${base}-${l}.webp`)
    if ((await existe(destino)) && (await stat(destino)).mtimeMs > mtime) continue
    await sharp(origem).rotate().resize({ width: l, withoutEnlargement: true }).webp({ quality: 72, effort: 6 }).toFile(destino)
  }
  fotos[base] = { w, r: +(width / height).toFixed(4) }
}))

if (avisos.length) console.warn('\nAvisos:\n' + avisos.map((a) => ' - ' + a).join('\n') + '\n')
if (erros.length) {
  console.error('\nCorrija antes de publicar:\n' + erros.map((e) => ' - ' + e).join('\n') + '\n')
  process.exit(1)
}

// ---------- saída ----------
await mkdir(path.join(raiz, 'src/data'), { recursive: true })
await writeFile(path.join(raiz, 'src/data/site.json'), JSON.stringify({
  geradoEm: new Date().toISOString(), loja, home, categorias: categorias.itens, ocasioes: ocasioes.itens,
  fontesCss: (await readFile(path.join(raiz, 'src/app/fontes.css'), 'utf8')).replace(/\/\*.*?\*\//s, '').trim(),
  adicionais: adicionais.itens, campanhas: campanhas.itens, avaliacoes: avaliacoes.itens,
  produtos: produtos.map(({ fonte, ...p }) => p), fotos,
}))

// Imagem de compartilhamento (JPG: o WhatsApp e o Facebook leem melhor)
await mkdir(path.join(raiz, 'public/og'), { recursive: true })
for (const p of produtos) {
  const destino = path.join(raiz, `public/og/${p.slug}.jpg`)
  const origem = path.join(raiz, 'fotos', path.basename(p.fotos[0].arquivo))
  if ((await existe(destino)) && (await stat(destino)).mtimeMs > (await stat(origem)).mtimeMs) continue
  await sharp(origem).resize(1200, 1200, { fit: 'cover' }).jpeg({ quality: 80 }).toFile(destino)
}

// Painel administrativo (Decap CMS) servido pelo próprio site
const cms = path.join(raiz, 'node_modules/decap-cms/dist/decap-cms.js')
if (await existe(cms)) await cp(cms, path.join(raiz, 'public/admin/decap-cms.js'))
console.log(`Catálogo pronto: ${produtos.length} produtos, ${usadas.size} fotos.`)
