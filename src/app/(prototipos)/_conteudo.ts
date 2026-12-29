/**
 * Conteúdo comum aos três protótipos da homepage (/homepage-1, -2 e -3).
 * Os textos são os da homepage atual (src/app/(marketing)/page.tsx), palavra por palavra,
 * para se comparar só o desenho. Não editar aqui dentro de uma versão.
 */
import { INVOICING_NOTE, PRICE_LABEL, PRICING, SETUP_NOTE, TRIAL_NOTE, YEARLY_FREE_LABEL } from "@/lib/pricing";

export const hero = {
  label: "Software de gestão para oficinas auto",
  title: "A oficina organizada. Sem papelada.",
  lead: "Um programa de gestão para oficinas com as ordens de reparação, os clientes, as viaturas e os pagamentos num só quadro. No computador da receção ou no telemóvel, ao lado do elevador.",
  note: INVOICING_NOTE,
  ctaPrimary: "Pedir demonstração",
  ctaSecondary: "Ver preços",
  facts: [`${PRICING.trialDays} dias grátis`, "Configuramos por ti", "Sem instalação", "Sem fidelização"],
};

export const questionsIntro = {
  title: "Três perguntas que fazes todos os dias.",
  text: "Com papel, quadro branco e WhatsApp, a resposta demora. Aqui fica a um toque.",
};

export const questions = [
  {
    q: "“De quem é este carro?”",
    a: "Pesquisa pela matrícula e vês o dono, o contacto e todas as reparações anteriores daquela viatura.",
  },
  {
    q: "“Isto já foi pago?”",
    a: "Cada ordem mostra se está paga. As entregues por cobrar ficam à vista, sem folhas soltas.",
  },
  {
    q: "“Quanto faturámos este mês?”",
    a: "O total do mês e a evolução ao longo do ano, calculados a partir das ordens entregues.",
  },
];

export const stepsIntro = { label: "Como funciona", title: "Do telefonema à entrega, em quatro passos." };

export const steps = [
  {
    n: "01",
    title: "Marcação",
    text: "O cliente liga e tocas num horário livre. Fica na semana, ao lado dos carros que já têm chegada prevista.",
    clip: "marcacao",
  },
  {
    n: "02",
    title: "Cliente e viatura",
    text: "Registas o cliente uma vez, com os carros dele. Da próxima vez, está tudo lá.",
    clip: "cliente",
  },
  {
    n: "03",
    title: "Ordem de reparação",
    text: "Descreves o trabalho, acrescentas peças e mão de obra com quantidades e preços, e juntas notas internas.",
    clip: "ordem",
  },
  {
    n: "04",
    title: "Arrastar até “Entregue”",
    text: "Em espera, em curso, concluída, entregue. Arrastas o cartão e toda a equipa vê o ponto da situação.",
    clip: "entregue",
  },
];

export const featuresIntro = {
  label: "Funcionalidades do programa",
  title: "Só o que uma oficina pequena usa. Nada mais.",
  text: "Funciona no navegador. Não há nada para instalar nem servidores para manter.",
};

export const features: { title: string; text: string }[] = [
  { title: "Quadro de ordens", text: "Kanban com os quatro estados de uma reparação, com arrastar e largar." },
  { title: "Marcações", text: "Calendário da semana com as chegadas previstas das ordens e os serviços marcados, como lavagens." },
  { title: "Histórico por viatura", text: "Tudo o que foi feito a cada carro, pesquisável pela matrícula." },
  { title: "Peças e mão de obra", text: "Linhas com quantidade e preço em cada ordem, com o total calculado." },
  { title: "Pago ou por pagar", text: "Marca cada ordem como paga e vê de relance o que está por cobrar." },
  { title: "Faturação mensal", text: "Totais por mês e por ano, em gráfico. Se registares o custo das peças, vês também a margem." },
  { title: "No telemóvel", text: "Pensado para ecrãs pequenos, para atualizar uma ordem sem sair da oficina." },
  { title: "Exportação dos dados", text: "Tiras clientes, viaturas e ordens quando quiseres. Os dados são teus." },
];

/** Citações fiéis ao que a BlackGarage escreveu: não mudar nem acrescentar palavras. */
export const testimonial = {
  label: "Quem já usa",
  quote: "Já não uso papel, a não ser para limpar as mãos.",
  client: "BlackGarage",
  logo: { src: "/clientes/blackgarage.png", width: 838, height: 251 },
  clientFacts: ["Oficina independente", "a primeira a usar o DriveCell"],
  supporting: [
    {
      topic: "Organização",
      text: "Não havia coisas esquecidas, valores por dar, carros em fila de espera devido a falhas nas datas…",
    },
    {
      topic: "Orçamentos e margem",
      text: "Sem ela demorava o triplo do tempo para orçamentar… Consigo ter uma melhor percepção das margens de lucro, coisa que nunca tive.",
    },
    {
      topic: "Retorno",
      text: "Foi a melhor compra que fizemos para a oficina, de longe! Conseguimos reaver o gasto em pouquíssimo tempo.",
    },
  ],
};

export const pricing = {
  label: "Preço",
  title: "Um plano. Tudo incluído.",
  text: `Começas com ${TRIAL_NOTE.charAt(0).toLowerCase() + TRIAL_NOTE.slice(1)} Depois, escolhes mensal ou anual e cancelas quando quiseres.`,
  setup: SETUP_NOTE,
  link: "Ver o que está incluído",
  monthly: { label: "Mensal", price: PRICE_LABEL.monthly, per: "/ mês", vat: "IVA incluído" },
  yearly: { label: "Anual", price: PRICE_LABEL.yearly, per: "/ ano", vat: "IVA incluído", badge: YEARLY_FREE_LABEL },
};

export const faqIntro = { label: "Perguntas", title: "Antes de começares." };

export const faqs = [
  {
    q: "Preciso de instalar alguma coisa?",
    a: "Não. Funciona no navegador, no computador, tablet ou telemóvel. Nós configuramos a oficina e, se quiseres, passamos para lá os clientes e viaturas que já tens.",
  },
  {
    q: "Emite faturas certificadas?",
    a: `Não. ${INVOICING_NOTE}`,
  },
  {
    q: "Os clientes marcam sozinhos?",
    a: "Não. As marcações são feitas pela oficina, quando o cliente liga ou passa por lá. A agenda fica sempre do teu lado.",
  },
  {
    q: "Como começo?",
    a: `Marcas uma demonstração connosco. Se fizer sentido, configuramos a tua oficina e tens ${PRICING.trialDays} dias de experiência com os teus dados, sem cartão. Se no fim não continuares, a conta passa a só-leitura e não perdes nada.`,
  },
  {
    q: "Os dados são meus?",
    a: "Sim. Exportas tudo quando quiseres, e os dados ficam alojados na União Europeia.",
  },
];

export const contact = {
  label: "Demonstração",
  title: "Marca uma demonstração.",
  text: "Mostramos a app com os dados de uma oficina de exemplo e, se fizer sentido, configuramos a tua.",
  whatsappText: "Olá! Gostava de marcar uma demonstração do DriveCell Oficinas.",
  emailSubject: "Demonstração DriveCell Oficinas",
};

export const company = ["Flachbau Unipessoal, Lda", "NIF 518094650", "Portugal"];
