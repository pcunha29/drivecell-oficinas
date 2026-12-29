/**
 * Textos da 2.ª ronda de protótipos: os factos da homepage atual em menos palavras.
 * Iguais para as três versões, para se comparar só o desenho. Não editar dentro de uma versão.
 * Citações da BlackGarage: palavra por palavra, sem cortes.
 */
import { PRICE_LABEL, PRICING, YEARLY_FREE_LABEL } from "@/lib/pricing";
import { company, steps as originalSteps, testimonial as original } from "./_conteudo";

export { company };

export const hero = {
  title: "A oficina organizada, sem papelada",
  lead: "Programa de gestão para oficinas: ordens de reparação, clientes, viaturas e pagamentos num só quadro.",
  price: `${PRICE_LABEL.monthly} por mês, com ${PRICING.trialDays} dias grátis. Nós configuramos tudo.`,
  cta: "Pedir demonstração",
  ctaMobile: "Pedir demonstração por WhatsApp",
};

export const questionsIntro = { title: "Três perguntas que fazes todos os dias" };

export const questions = [
  { q: "“De quem é este carro?”", a: "Escreves a matrícula e vês o dono, o contacto e as reparações anteriores." },
  { q: "“Isto já foi pago?”", a: "Cada ordem mostra se está paga. O que falta cobrar fica à vista." },
  { q: "“Quanto faturámos este mês?”", a: "Vês o total do mês e do ano, calculado a partir das ordens entregues." },
];

export const stepsIntro = { title: "Do telefonema à entrega, em quatro passos" };

const stepTexts = [
  "O cliente liga e tocas num horário livre.",
  "Registas o cliente uma vez, com os carros dele.",
  "Juntas peças, mão de obra e notas. O total aparece calculado.",
  "Arrastas a ordem e toda a equipa vê o ponto da situação.",
];

const clip = (nome: string) => ({
  mp4: `/demo/limpos/${nome}.mp4`,
  webm: `/demo/limpos/${nome}.webm`,
  poster: `/demo/limpos/${nome}.jpg`,
});

/** Vídeos sem os defeitos das gravações: 1280x672 no computador, 512x640 no telemóvel (segue a ação). */
export const steps = originalSteps.map((s, i) => ({
  title: s.title,
  text: stepTexts[i],
  desktop: clip(s.clip),
  mobile: clip(`${s.clip}-telemovel`),
}));

export const featuresIntro = {
  title: "O que o programa faz",
  text: "Só o que uma oficina usa no dia a dia. Abres como um site, sem instalar nada.",
};

export const features = [
  { title: "Quadro de ordens", text: "Cada reparação em espera, em curso, concluída ou entregue." },
  { title: "Marcações", text: "A semana toda, com os carros que chegam e os serviços marcados." },
  { title: "Histórico por viatura", text: "Tudo o que foi feito a cada carro, pela matrícula." },
  { title: "Peças e mão de obra", text: "Quantidade e preço em cada linha, com o total calculado." },
  { title: "Pago ou por pagar", text: "O que está por cobrar, à vista." },
  { title: "Contas do mês", text: "Totais por mês e por ano. Com o custo das peças, vês a margem." },
  { title: "No telemóvel", text: "Atualizas uma ordem sem sair da oficina." },
  { title: "Exportação dos dados", text: "Tiras clientes, viaturas e ordens quando quiseres." },
];

export const testimonial = {
  title: "Quem já usa",
  quote: original.quote,
  client: original.client,
  logo: original.logo,
  about: "Oficina independente, a primeira a usar o DriveCell",
  supporting: original.supporting,
};

export const pricing = {
  title: "Quanto custa",
  monthly: { label: "Mensal", price: PRICE_LABEL.monthly, per: "por mês" },
  yearly: { label: "Anual", price: PRICE_LABEL.yearly, per: "por ano", badge: YEARLY_FREE_LABEL },
  vat: "IVA incluído",
  text: `Experimentas ${PRICING.trialDays} dias com os dados da tua oficina, sem cartão bancário. Cancelas quando quiseres.`,
  setup:
    "Sem custo de entrada: criamos a conta, ensinamos a equipa e passamos os clientes e viaturas que já tens num Excel ou noutro programa.",
  invoicing: "Para já, não passa faturas nem se liga ao teu programa de faturação.",
  link: "Ver o que está incluído",
};

export const faqIntro = { title: "Perguntas frequentes" };

export const faqs = [
  {
    q: "Preciso de instalar alguma coisa?",
    a: "Não. Abres como um site, no computador, tablet ou telemóvel. Nós configuramos a oficina e, se quiseres, passamos os clientes e viaturas que já tens num Excel ou noutro programa.",
  },
  {
    q: "Emite faturas certificadas?",
    a: "Para já, não. Também não se liga ao teu programa de faturação (Moloni, PHC, Primavera…), por isso continuas a faturar como hoje. Essa ligação pode chegar no futuro.",
  },
  {
    q: "Os clientes marcam sozinhos?",
    a: "Não. As marcações são feitas pela oficina, quando o cliente liga ou passa por lá.",
  },
  {
    q: "Como começo?",
    a: `Marcas uma demonstração connosco. Se fizer sentido, configuramos a tua oficina e tens ${PRICING.trialDays} dias para experimentar. Se não continuares, deixas de poder alterar, mas podes ver tudo e não perdes nada.`,
  },
  {
    q: "Os dados são meus?",
    a: "Sim. Exportas tudo quando quiseres, e os dados ficam alojados na União Europeia.",
  },
];

export const contact = {
  title: "Marca uma demonstração",
  text: "Mostramos-te o programa com uma oficina de exemplo e, se fizer sentido, configuramos a tua.",
  whatsappText: "Olá! Gostava de marcar uma demonstração do DriveCell Oficinas.",
  emailSubject: "Demonstração DriveCell Oficinas",
};
