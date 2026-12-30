/** Teste de ponta a ponta: simula uma compra real no navegador. Uso: npm run build && npx serve out -l 4100 & node testes/navegacao.mjs */
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const base = process.env.BASE || 'http://localhost:4100'
const raiz = new URL(base).pathname.replace(/\/$/, '')
const fotos = process.env.FOTOS
const nav = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] })
const erros = []
const nova = async (w, h) => {
  const c = await nav.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', locale: 'pt-BR', hasTouch: w < 800 })
  await c.route(/wa\.me|whatsapp/, (r) => r.fulfill({ body: 'ok' }))
  const p = await c.newPage()
  p.on('pageerror', (e) => erros.push(e.message))
  p.on('console', (m) => m.type() === 'error' && erros.push(m.text()))
  p.on('response', (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url()}`))
  return p
}
const passo = (t) => console.log('  ok', t)
const foto = (p, n, cheia) => fotos && p.screenshot({ path: `${fotos}/${n}.png`, fullPage: cheia })
const eventos = (p) => p.evaluate(() => (window.dataLayer || []).filter((e) => e.event).map((e) => e.event))
const amanha = new Date(Date.now() + 864e5 * 2).toISOString().slice(0, 10)

for (const [nome, w, h] of [['celular', 390, 844], ['computador', 1440, 900]]) {
  console.log(nome)
  const p = await nova(w, h)
  await p.goto(base + '/')
  await p.fill('#cartao', 'Para a melhor mãe do mundo 💛 & "sempre"')
  await p.click('.emocao >> text=Encontrar meu presente')
  await p.waitForURL('**/cestas/')
  assert.equal(await p.locator('.card').count(), 12); passo('catálogo mostra 12 e pagina')
  await foto(p, `${nome}-cestas`)
  await p.click('text=Mostrar mais presentes')
  assert.equal(await p.locator('.card').count(), 20); passo('mostrar mais revela os 20')
  assert.equal(await p.locator('text=Cristal de Natal').count(), 0); passo('produtos de Natal fora de época não aparecem')

  // filtros e ordenação
  await p.selectOption('#f-preco', 'ate-150')
  await p.waitForFunction(() => document.querySelectorAll('.card').length === 4)
  await p.selectOption('#f-ordem', 'menor-preco')
  await p.waitForFunction(() => /89,90/.test(document.querySelector('.card .preco').textContent))
  const precos = await p.locator('.card .preco').allTextContents()
  assert.deepEqual(precos.map((x) => x.replace(/\s/g, ' ')), ['R$ 89,90', 'R$ 99,90', 'R$ 128,00', 'R$ 149,00']); passo('faixa de preço e menor preço')
  await p.selectOption('#f-ordem', 'maior-preco')
  await p.waitForFunction(() => /149/.test(document.querySelector('.card .preco').textContent)); passo('maior preço')
  await p.selectOption('#f-oca', 'conquistas')
  await p.waitForFunction(() => document.querySelectorAll('.card').length === 1); passo('ocasião combinada com preço')
  await p.reload(); await p.waitForFunction(() => document.querySelectorAll('.card').length === 1); passo('filtros continuam na URL após recarregar')
  await p.click('text=Limpar filtros')
  await p.fill('#f-busca', 'xyzabc'); await p.press('#f-busca', 'Enter')
  await p.waitForSelector('text=Nenhum presente com esses filtros'); passo('busca sem resultado orienta a pessoa')
  await foto(p, `${nome}-vazio`)
  await p.fill('#f-busca', 'cafe manha'); await p.press('#f-busca', 'Enter')
  await p.waitForFunction(() => document.querySelectorAll('.card').length >= 5); passo('busca ignora acentos')

  // favoritos
  await p.locator('.fav').first().click()
  await p.goto(base + '/favoritos/'); await p.waitForSelector('.card')
  assert.equal(await p.locator('.card').count(), 1); passo('favorito salvo entre páginas')

  // produto com adicional
  await p.goto(base + '/produto/cafe-da-manha-coracoes-vazados/')
  await p.waitForFunction(() => document.querySelector('#p-mensagem').value.startsWith('Para a melhor')); passo('cartão escrito na home chega ao produto')
  await foto(p, `${nome}-produto`, true)
  await p.click('.galeria-trilho button >> nth=0'); await p.waitForSelector('.janela-cheia[open] img'); await p.keyboard.press('Escape'); passo('ampliação abre e fecha com Esc')
  await p.check('#p-balao-dourado-gg'); await p.check('#p-balao-vermelho-gg')
  assert.equal(await p.isChecked('#p-balao-dourado-gg'), false); passo('balão é escolha única')
  await p.click('.comprar [aria-label=Aumentar]')
  assert.match(await p.locator('.comprar-topo strong').textContent(), /595,80/); passo('(279 + 18,90) × 2 = 595,80')
  await p.fill('#p-para', 'Dona Célia'); await p.selectOption('#p-ocasiao', 'aniversario')
  const direto = decodeURIComponent((await p.locator('.comprar a.vazado').getAttribute('href')).split('text=')[1])
  assert.match(direto, /Quantidade: 2[\s\S]*Balão metalizado vermelho GG \(\+R\$ 18,90 cada\)[\s\S]*Presenteado\(a\): Dona Célia/); passo('Comprar pelo WhatsApp leva a personalização')
  await p.locator(w < 900 ? '.barra-compra .botao >> nth=0' : '.comprar .botao >> nth=0').click()
  await p.waitForSelector('.janela-lateral[open] .linha'); await foto(p, `${nome}-sacola-lateral`)
  await p.click('.janela-lateral >> text=Continuar comprando')

  // segundo produto e persistência
  await p.goto(base + '/categoria/chocolates-e-guloseimas/'); await p.locator('.card-sacola').first().click()
  await p.waitForSelector('.janela-lateral[open]'); await p.keyboard.press('Escape')
  await p.reload(); await p.goto(base + '/sacola/'); await p.waitForSelector('.linha')
  assert.equal(await p.locator('main .linha').count(), 2); passo('sacola persiste após recarregar')
  await p.locator('main .linha [aria-label^=Excluir]').last().click(); assert.equal(await p.locator('main .linha').count(), 1)
  await p.click('main >> text=Desfazer'); assert.equal(await p.locator('main .linha').count(), 2); passo('excluir e desfazer')
  assert.match(await p.locator('.resumo .soma strong').textContent(), /695,70/); passo('total 595,80 + 99,90 = 695,70')
  await foto(p, `${nome}-sacola`, true)

  // checkout
  await p.click('.resumo >> text=Finalizar pedido pelo WhatsApp'); await p.waitForURL('**/finalizar/')
  await p.click('text=Continuar para presente e entrega')
  await p.click('text=Revisar pedido')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'f-comprador'); passo('validação leva ao campo com erro')
  await p.fill('#f-comprador', 'Maria Teste'); await p.fill('#f-data', '2020-01-01'); await p.fill('#f-bairro', 'Umarizal')
  await p.click('text=Revisar pedido'); await p.waitForSelector('text=Escolha hoje ou uma data futura'); passo('recusa data passada')
  await p.fill('#f-data', amanha); await p.selectOption('#f-periodo', 'Manhã'); await p.fill('#f-obs', 'É surpresa')
  await foto(p, `${nome}-checkout`, true)
  await p.click('text=Revisar pedido'); await p.waitForSelector('.mensagem')
  const href = await p.locator('.envio a.botao').getAttribute('href')
  assert.match(href, /^https:\/\/wa\.me\/5591988580808\?text=/)
  const msg = decodeURIComponent(href.split('text=')[1])
  for (const t of ['*RESUMO DO PEDIDO*', '*Item 1 de 2*', '*Item 2 de 2*', 'Nome do comprador: Maria Teste', 'Dona Célia', '💛 & "sempre"', `Data desejada: ${amanha.split('-').reverse().join('/')}`, 'Período desejado: Manhã', 'Bairro: Umarizal', 'Observações: É surpresa', '*TOTAL ESTIMADO DO PEDIDO: R$ 695,70*', 'Frete, disponibilidade e pagamento a confirmar.']) assert.ok(msg.includes(t), t)
  passo('mensagem completa e codificada')
  if (nome === 'celular') console.log('\n' + msg + '\n')
  await foto(p, `${nome}-envio`, true)
  const [aba] = await Promise.all([p.context().waitForEvent('page'), p.click('.envio a.botao')]); await aba.close()
  await p.waitForSelector('text=só é confirmado depois da resposta'); passo('não trata o pedido como confirmado')
  const ev = await eventos(p)
  assert.ok(ev.includes('begin_checkout') && ev.includes('whatsapp_checkout') && !ev.includes('purchase'))
  const dl = JSON.stringify(await p.evaluate(() => window.dataLayer)); for (const x of ['Maria', 'Célia', 'Umarizal', 'surpresa', 'melhor']) assert.ok(!dl.includes(x)); passo('dataLayer sem purchase e sem dado pessoal')
  await p.context().close()
}

// links, imagens, rolagem lateral e acessibilidade básica em todas as páginas
console.log('todas as páginas')
const p = await nova(360, 740)
const fila = ['/'], vistas = new Set()
while (fila.length) {
  const u = fila.pop(); if (vistas.has(u)) continue; vistas.add(u)
  const r = await p.goto(base + u); assert.ok(r.status() < 400, `link quebrado ${u}`)
  const d = await p.evaluate(() => ({
    links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => h.startsWith('/')).map((h) => h.split('?')[0]),
    larg: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length, titulo: document.title,
    desc: document.querySelector('meta[name=description]')?.content, semAlt: document.querySelectorAll('img:not([alt])').length,
    semNome: [...document.querySelectorAll('button,a[href]')].filter((e) => !e.closest('[aria-hidden=true]') && !(e.textContent.trim() || e.getAttribute('aria-label') || e.querySelector('img[alt]:not([alt=""])'))).length,
    semRotulo: [...document.querySelectorAll('input,select,textarea')].filter((e) => !e.labels?.length && !e.getAttribute('aria-label')).length,
  }))
  assert.ok(d.larg <= 0, `rolagem lateral em ${u}: ${d.larg}`); assert.ok(d.h1 === 1 || /favoritos|sacola|finalizar/.test(u), `h1 em ${u}: ${d.h1}`)
  assert.ok(d.titulo && d.desc, `SEO em ${u}`); assert.equal(d.semAlt + d.semNome + d.semRotulo, 0, `acessibilidade em ${u} ${JSON.stringify(d)}`)
  fila.push(...d.links.map((l) => (raiz && l.startsWith(raiz) ? l.slice(raiz.length) || '/' : l)))
}
passo(`${vistas.size} páginas sem link quebrado, sem rolagem lateral, com título e descrição`)
await nav.close()
assert.deepEqual([...new Set(erros)], []); passo('nenhum erro no console')
