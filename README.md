# Site Madame Cesteira

E-commerce sem pagamento integrado: a pessoa escolhe, personaliza e envia o pedido pronto pelo WhatsApp.
Next.js, React e TypeScript, gerado como site estático. Não precisa de servidor nem de banco de dados.

**Antes de publicar,** confirme o número do WhatsApp e o domínio em `content/loja.json`. O build avisa enquanto o WhatsApp não estiver confirmado.

## Rodar no computador
Precisa do Node 20.11 ou mais novo.
```
npm install
npm run dev        # http://localhost:3000
npm run build      # gera o site final na pasta /out
```

## Publicar
**GitHub Pages (automático):** cada envio para `main` monta o site e publica em `https://wolfprofissional.github.io/madame-cesteira/`. Em Settings › Pages, a opção *Source* precisa estar em **GitHub Actions**. Nesse endereço o site fica fora do Google; com domínio próprio, isso muda sozinho. O login do painel `/admin/` não funciona no Pages, só na Netlify.

**Com painel (recomendado):** Netlify + GitHub.
1. Suba esta pasta para um repositório no GitHub.
2. Na Netlify, crie um site a partir do repositório. Comando: `npm run build`. Pasta: `out`.
3. O painel já aponta para `wolfprofissional/madame-cesteira`. Se o repositório mudar, ajuste em `public/admin/config.yml`.
4. Crie um OAuth App no GitHub (callback `https://api.netlify.com/auth/done`) e cadastre em Netlify › Project configuration › Access & security › OAuth.
5. Aponte o domínio e ajuste `dominio` em `content/loja.json`.

**Sem painel:** rode `npm run build` e envie o conteúdo de `/out` para qualquer hospedagem.

## Atualizar o catálogo
**Pelo painel**, em `seusite.com.br/admin/`: produtos, preços, fotos, disponibilidade, categorias, adicionais, campanhas, banners, entrega e WhatsApp. O login é do GitHub, e só entra quem tem acesso ao repositório. Cada publicação reconstrói o site. Para testar no computador: `npm run painel` em um terminal, `npm run dev` em outro e abra `localhost:3000/admin/index.html`.

**Pelos arquivos**, em `/content`:

| Quero | Arquivo |
|---|---|
| Mudar preço, itens ou foto | `produtos/<nome>.json` |
| Tirar do ar | `"ativo": false` |
| Marcar como indisponível | `"disponivel": false` |
| Escolher a vitrine da home | `"destaque": 1, 2, 3...` (0 = fora, até 7) |
| Adicionais | `adicionais.json`, e o `id` na lista `adicionais` do produto |
| Datas sazonais | `campanhas.json`, e o código em `campanha` do produto |
| Banner e textos | `home.json` |
| WhatsApp, entrega, horário | `loja.json` |
| Avaliações reais | `avaliacoes.json` (a seção aparece com a primeira) |

Fotos novas vão em `/fotos`, em JPG grande. O site gera as versões WebP. Se faltar algo ou um valor estiver errado, o build para e diz o que corrigir.
Produto novo no painel com categoria nova: acrescente a categoria também em `public/admin/config.yml`.

## Rastreamento
Preencha os IDs em `loja.json › rastreamento`. Com `gtm` preenchido, só o GTM carrega e as tags são configuradas nele. Sem GTM, GA4, Google Ads e Meta Pixel carregam direto. Nada carrega antes do aceite de cookies, e o aviso só aparece quando existe algum ID.

Eventos na `dataLayer`: `view_item_list`, `select_item`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `add_to_wishlist`, `search`, `whatsapp_click`, `whatsapp_checkout`. Todos com moeda BRL e no formato do GA4. Não há `purchase` nem dado pessoal. As UTMs ficam guardadas durante a sessão e acompanham os eventos depois do aceite.
Para campanhas, use `whatsapp_checkout` como conversão principal.

## Testes
```
npx playwright install chromium
npm run build && npm run servir     # deixe rodando
npm run teste                       # compra completa, celular e computador, e todas as páginas
npm run painel                      # em outro terminal
npm run teste:painel
```

## Estrutura
```
content/      dados que a empresa edita
fotos/        fotos originais
src/app/      rotas, SEO, sitemap, robots, estilo
src/telas/    conteúdo de cada página
src/componentes/  cabeçalho, card, sacola, formulários
src/lib/      catálogo, cálculo e mensagem do pedido, analytics, sacola
public/admin/ painel (Decap CMS)
previa/       versão em página única para apresentação (npm run previa)
```
