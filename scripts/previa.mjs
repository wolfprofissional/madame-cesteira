/** Gera previa/saida: o mesmo site em página única, para mostrar à cliente antes de ter domínio. Uso: npm run previa */
import { build } from 'esbuild'
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
const raiz = path.resolve(import.meta.dirname, '..')
const de = (p) => path.join(raiz, p)
const s = de('previa/saida')
await rm(s, { recursive: true, force: true })
await mkdir(s + '/fotos', { recursive: true })
// a prévia leva só a maior versão de cada foto
const dados = JSON.parse(await readFile(de('src/data/site.json'), 'utf8'))
for (const f of Object.values(dados.fotos)) f.w = f.w.slice(-1)
await build({
  plugins: [{ name: 'dados', setup: (b) => b.onLoad({ filter: /site\.json$/ }, () => ({ contents: JSON.stringify(dados), loader: 'json' })) }],
  entryPoints: [de('previa/entrada.tsx')], bundle: true, outfile: s + '/site.js', format: 'iife', target: 'es2020', minify: true, jsx: 'automatic', charset: 'utf8',
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_BASE': '"."' },
  alias: { 'next/link': de('previa/calcos/link.tsx'), 'next/navigation': de('previa/calcos/navigation.ts'), '@': de('src') },
})
for (const [b, { w }] of Object.entries(dados.fotos)) { const f = `${b}-${w[0]}.webp`; await cp(de('public/fotos/' + f), `${s}/fotos/${f}`) }
await cp(de('public/marca'), s + '/marca', { recursive: true })
const css = ((await readFile(de('src/app/fontes.css'), 'utf8')) + (await readFile(de('src/app/estilo.css'), 'utf8'))).replace(/url\('\/fonts\/([^']+)'\)/g, (_, f) => `url('data:font/woff2;base64,@@${f}@@')`)
let final = css
for (const f of await readdir(de('public/fonts'))) final = final.replaceAll(`@@${f}@@`, (await readFile(de('public/fonts/' + f))).toString('base64'))
await writeFile(s + '/estilo.css', final)
await writeFile(s + '/index.html', `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Madame Cesteira</title>
<meta name="claude:search" content="Loja online da Madame Cesteira, cestas de café da manhã, chocolates, vinhos e presentes em Belém. Dá para filtrar o catálogo, salvar favoritos, personalizar com cartão e balões, montar a sacola e finalizar o pedido pelo WhatsApp. Visual vinho e dourado com fotos grandes. Site, e-commerce, catálogo, prévia.">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<link rel="stylesheet" href="estilo.css"></head>
<body style="color-scheme:light"><div id="raiz" style="min-height:100vh"></div><script src="site.js"></script></body></html>
`)
console.log('Prévia pronta em previa/saida')
