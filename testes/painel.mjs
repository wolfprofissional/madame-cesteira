/** Abre o painel em localhost, muda o preço de um produto e confere se o arquivo foi gravado. */
import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const arq = 'content/produtos/bag-requinte.json'
const antes = await readFile(arq, 'utf8')
const nav = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] })
const p = await nav.newPage({ viewport: { width: 1300, height: 900 } })
try {
  await p.goto((process.env.BASE || 'http://localhost:4100') + '/admin/')
  await p.locator('button').first().click({ timeout: 30000 })
  await p.waitForSelector('text=Bag Requinte', { timeout: 30000 })
  if (process.env.FOTOS) await p.screenshot({ path: process.env.FOTOS + '/painel1.png' })
  await p.click('text=Bag Requinte')
  const preco = p.locator('input[type=number]').first()
  await preco.waitFor(); assert.equal(await preco.inputValue(), '179.9')
  await preco.fill('185.5')
  if (process.env.FOTOS) await p.screenshot({ path: process.env.FOTOS + '/painel2.png' })
  await p.getByRole('button', { name: /^Publicar|^Publish/ }).first().click()
  await p.getByRole('menuitem').first().click()
  for (let i = 0; i < 20 && JSON.parse(await readFile(arq, 'utf8')).preco !== 185.5; i++) await new Promise((r) => setTimeout(r, 500))
  const d = JSON.parse(await readFile(arq, 'utf8'))
  assert.equal(d.preco, 185.5); assert.equal(d.itens.length, 4); assert.equal(d.fotos.length, 2)
  console.log('painel gravou o novo preço sem perder os outros campos')
} finally { await writeFile(arq, antes); await nav.close() }
