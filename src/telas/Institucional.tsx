'use client'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { home, loja } from '@/lib/catalogo'
import { evento } from '@/lib/analytics'
import { linkWhatsApp, telefoneVisivel } from '@/lib/pedido'
import { Foto, IconeWhats } from '@/componentes/basicos'

const Zap = ({ local }: { local: string }) => <a className="botao" href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" onClick={() => evento('whatsapp_click', [], { local })}><IconeWhats /> Falar no WhatsApp</a>
const Texto = ({ titulo, children }: { titulo: string; children: ReactNode }) => <article className="folha pagina texto"><h1>{titulo}</h1>{children}</article>

export function Sobre() {
  return (
    <div className="folha pagina">
      <div className="sobre sobre-pagina">
        <div><h1>{home.sobreTitulo}</h1>{home.sobreTexto.map((t) => <p key={t}>{t}</p>)}<p>Na dúvida entre duas opções, é só chamar. A conversa pelo WhatsApp faz parte do presente.</p><div className="botoes"><Link className="botao" href="/cestas/">Ver todas as cestas</Link><Zap local="sobre" /></div></div>
        <div className="sobre-fotos"><Foto arquivo="alguem-especial-2.jpg" alt="Detalhe de cachepô com flores, espumante, castanhas e laço" sizes="(max-width: 900px) 70vw, 460px" prioridade /><Foto arquivo="coracao-nutella-1.jpg" alt="Bandeja coração embalada com tag Madame Cesteira" sizes="(max-width: 900px) 45vw, 280px" /></div>
      </div>
    </div>
  )
}

export function Entrega() {
  return (
    <Texto titulo="Entrega e pagamento">
      <h2>Onde entregamos</h2><p>{loja.entrega.resumo}</p>
      <h2>Data e período</h2><p>Você informa no site a data e o período que prefere. {loja.entrega.aviso}</p>
      <h2>Pagamento</h2><p>{loja.pagamento} Nenhum pagamento é feito dentro do site e nunca pedimos dados de cartão por aqui.</p>
      <h2>Atendimento</h2><p>{loja.horario.texto}, pelo WhatsApp {telefoneVisivel}.</p>
      <h2>Substituição de itens</h2><p>Quando faltar algum item da composição, ele pode ser trocado por outro similar, de igual ou maior valor e qualidade, sem acréscimo.</p>
      <Zap local="entrega" />
    </Texto>
  )
}

export function Privacidade() {
  return (
    <Texto titulo="Política de privacidade">
      <p>Esta política explica quais dados o site da {loja.nome} usa e para quê, de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
      <h2>O que você preenche</h2><p>Nome, nome de quem recebe, ocasião, mensagem do cartão, data, período, bairro e observações servem só para montar seu pedido. Esses dados ficam no seu próprio aparelho e vão para a {loja.nome} quando você envia a mensagem pelo WhatsApp. O site não tem cadastro e não guarda pedidos em servidor.</p>
      <h2>O que fica no aparelho</h2><p>A sacola, a personalização dos presentes, os favoritos e o rascunho do cartão ficam salvos no navegador para você continuar depois. Os dados de entrega são apagados quando a aba é fechada. Para apagar tudo, limpe os dados do site no navegador.</p>
      <h2>Medição e anúncios</h2><p>Ferramentas de medição do Google e da Meta só são carregadas se você aceitar. Elas recebem quais produtos foram vistos ou colocados na sacola e a campanha que trouxe você. Nunca recebem nome, telefone, endereço ou mensagem do cartão.</p>
      <h2>WhatsApp</h2><p>Ao abrir a conversa, vale também a política de privacidade do WhatsApp.</p>
      <h2>Seus direitos</h2><p>Você pode pedir acesso, correção ou exclusão dos seus dados pelo WhatsApp {telefoneVisivel}{loja.email && ` ou pelo e-mail ${loja.email}`}.</p>
    </Texto>
  )
}

export function Termos() {
  return (
    <Texto titulo="Termos e condições">
      <h2>Como o pedido funciona</h2><p>O site organiza sua escolha e abre uma mensagem no WhatsApp. O envio da mensagem é um pedido de reserva. A compra só é confirmada depois que a {loja.nome} responder com disponibilidade, frete, data e forma de pagamento.</p>
      <h2>Preços</h2><p>Os preços estão em reais e não incluem frete. O total mostrado no site é uma estimativa e é confirmado no atendimento.</p>
      <h2>Composição e fotos</h2><p>Na falta de um item, ele pode ser substituído por outro similar, de igual ou maior valor e qualidade, sem acréscimo. Cores de laços, flores e estampas podem variar.</p>
      <h2>Bebidas alcoólicas</h2><p>A venda e a entrega de produtos com bebida alcoólica são proibidas para menores de 18 anos.</p>
      <h2>Alergias e restrições</h2><p>As cestas podem conter glúten, leite, castanhas, amendoim e soja. Se quem vai receber tem alguma restrição, avise nas observações do pedido antes de confirmar.</p>
      <h2>Trocas e cancelamentos</h2><p>Trocas, devoluções e cancelamentos seguem o Código de Defesa do Consumidor. Fale com o atendimento assim que notar qualquer problema.</p>
      <p>Dúvidas? Veja também a página de <Link href="/entrega/">entrega e pagamento</Link>.</p>
    </Texto>
  )
}
