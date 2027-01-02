import { PRICING } from "@/lib/pricing";

/**
 * Textos da página inicial (src/app/(marketing)/page.tsx).
 * Preços e contactos vêm de src/lib/pricing.ts e src/lib/contact.ts.
 */

export const hero = {
  title: "Sabes sempre em que pé está cada carro",
  lead: "A DriveCell é um programa de gestão para oficinas. Junta marcações, ordens de reparação, clientes e pagamentos, no computador e no telemóvel.",
  exampleButton: "Experimenta sem criar conta",
  exampleNote: "Mexe à vontade numa oficina inventada.",
};

/**
 * A história de um carro: o Golf do Roberto, da chamada ao pagamento.
 * Os dados são os da oficina de exemplo (Oficina Ferreira & Filhos), para bater certo com o que se vê em /exemplo.
 */
export const storyCar = { plate: "AA-12-BC", model: "Volkswagen Golf" };

export const story = {
  title: "Um carro, do telefonema ao pagamento",
  lead: "É assim que o Golf do Roberto passa pela oficina, com o que fazes no programa em cada momento. Dados de exemplo.",
};

export type StoryMoment = {
  id: string;
  day: string;
  time: string;
  /** Estado mostrado na barra do telemóvel. */
  status: string;
  title: string;
  text: string;
  /** O que o programa mostra nesse momento: valor e explicação. */
  fact?: [string, string];
};

/** Contas: 58,00 + 128,00 + 52,50 = 238,50 € (custo 137,95 €, margem 100,55 €); mês: 1 041,50 + 238,50 = 1 280,00 €. */
export const storyMoments: StoryMoment[] = [
  {
    id: "telefonema",
    day: "Terça",
    time: "10:12",
    status: "Ao telefone",
    title: "O Roberto telefona",
    text: "O Golf puxa para a direita ao travar. Escreves a matrícula e vês de quem é o carro, o contacto e o que já lhe fizeste.",
    fact: ["Última vez cá", "Mudança de óleo e filtros, 14/10/2026"],
  },
  {
    id: "marcacao",
    day: "Terça",
    time: "10:14",
    status: "Marcado",
    title: "Marcas a entrada",
    text: "Tocas num horário livre. O Golf fica na semana, ao lado dos carros que já esperas.",
    fact: ["Entrada", "Quinta, 5 de novembro, às 9:00"],
  },
  {
    id: "ordem",
    day: "Quinta",
    time: "9:20",
    status: "Em curso",
    title: "Abres a ordem",
    text: "Juntas peças e mão de obra, e o total aparece calculado. Se puseres o custo das peças, vês também a margem.",
    fact: ["238,50 €", "margem de 100,55 € (42%)"],
  },
  {
    id: "quadro",
    day: "Quinta",
    time: "15:30",
    status: "Concluído",
    title: "Fica pronto",
    text: "Arrastas o cartão no quadro e toda a equipa sabe em que pé está o carro, sem perguntar.",
  },
  {
    id: "pagamento",
    day: "Quinta",
    time: "18:10",
    status: "Pago",
    title: "O Roberto paga",
    text: "Marcas a ordem como entregue e paga, e o valor fica nas contas do mês. O que falta cobrar continua à vista. A fatura passas no teu programa, como hoje.",
    fact: ["1\u00A0280,00 € em novembro", "já com os 238,50 € do Golf"],
  },
];

/** Linhas da ficha do carro e o momento da história (índice) em que cada uma se preenche. */
export const storyCardRows = [
  { name: "Cliente", value: "Roberto Mendes", from: 0 },
  { name: "Entrada", value: "Quinta, 9:00", from: 1 },
  { name: "Trabalho", value: "Pastilhas e discos dianteiros", from: 2 },
  { name: "Total", value: "238,50 €", from: 2 },
  { name: "Pronto", value: "Quinta, 15:30", from: 3 },
  { name: "Pago", value: "Quinta, 18:10", from: 4 },
];

export const video = {
  title: "O programa, tal como é",
  lead: "Gravado na DriveCell, com outros carros da oficina de exemplo.",
  exampleTitle: "Preferes mexer tu?",
  exampleLead: "Abre a mesma oficina, sem criar conta.",
  exampleButton: "Abrir a oficina de exemplo",
};

export type Clip = { mp4: string; webm: string; poster: string };
export type VideoStep = { title: string; text: string; desktop: Clip; mobile: Clip };

const clip = (name: string): Clip => ({
  mp4: `/demo/limpos/${name}.mp4`,
  webm: `/demo/limpos/${name}.webm`,
  poster: `/demo/limpos/${name}.jpg`,
});

const step = (name: string, title: string, text: string): VideoStep => ({
  title,
  text,
  desktop: clip(name),
  mobile: clip(`${name}-telemovel`),
});

/** Vídeos em public/demo/limpos: 40:21 no computador (1280x672 ou 1600x840), 4:5 no telemóvel (512x640 ou 640x800), onde a imagem segue a ação. */
export const videoSteps: VideoStep[] = [
  step("marcacao", "Marcação", "O cliente liga e tocas num horário livre."),
  step("cliente", "Cliente e viatura", "Cliente novo? Crias a ficha dele e a do carro sem saíres da ordem."),
  step("ordem", "Ordem de reparação", "Juntas peças, mão de obra e notas. O total aparece calculado."),
  step("entregue", "Arrastar até “Entregue”", "Arrastas a ordem e toda a equipa vê o ponto da situação."),
];

/** Citações da BlackGarage (primeiro cliente), fiéis ao que a oficina escreveu: não mudar nem acrescentar palavras. */
export const testimonial = {
  title: "Quem já usa",
  quote: "Já não uso papel, a não ser para limpar as mãos.",
  client: "BlackGarage",
  /** Versão branca (mesmo desenho de blackgarage.png): só para fundo escuro. */
  logo: { src: "/clientes/blackgarage-branco.png", width: 838, height: 251 },
  about: "Oficina independente, a primeira a usar a DriveCell",
  supporting: [
    "Não havia coisas esquecidas, valores por dar, carros em fila de espera devido a falhas nas datas…",
    "Sem ela demorava o triplo do tempo para orçamentar… Consigo ter uma melhor percepção das margens de lucro, coisa que nunca tive.",
    "Foi a melhor compra que fizemos para a oficina, de longe! Conseguimos reaver o gasto em pouquíssimo tempo.",
  ],
};

export const featuresTitle = "O que o programa faz";

export const features = [
  { title: "Quadro de ordens", text: "Cada reparação em espera, em curso, concluída ou entregue." },
  { title: "Marcações", text: "A semana toda, com os carros que chegam e os serviços marcados." },
  { title: "Histórico por viatura", text: "Tudo o que foi feito a cada carro, pela matrícula." },
  { title: "Peças e mão de obra", text: "Quantidade e preço em cada linha, com o total calculado." },
  { title: "Pago ou por pagar", text: "O que está por cobrar, à vista." },
  { title: "Contas do mês", text: "Totais por mês e por ano. Com o custo das peças, vês a margem." },
  { title: "No telemóvel", text: "Atualizas uma ordem sem sair da oficina." },
  { title: "Os teus dados são teus", text: "Tiras clientes, viaturas e ordens quando quiseres." },
];

export const pricing = {
  title: "Quanto custa",
  paragraphs: [
    `Experimentas ${PRICING.trialDays} dias com os teus clientes, sem cartão bancário. Cancelas quando quiseres. IVA incluído.`,
    "Sem custo de entrada: criamos a conta, ensinamos a equipa e passamos os clientes e viaturas que já tens num Excel ou noutro programa.",
    "Para já, não passa faturas nem se liga ao teu programa de faturação.",
  ],
  link: "Ver o que está incluído",
};

export const faqTitle = "Perguntas frequentes";

export const faqs = [
  {
    q: "Posso ver o programa antes de falar convosco?",
    a: "Sim. Abre a oficina de exemplo e mexe à vontade, sem criar conta. Os dados são inventados e nada do que escreves lá fica guardado.",
  },
  {
    q: "Preciso de instalar alguma coisa?",
    a: "Não. Abres como um site, no computador, tablet ou telemóvel. Preparamos tudo por ti e, se quiseres, passamos os clientes e viaturas que já tens num Excel ou noutro programa.",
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
    a: `Pedes os ${PRICING.trialDays} dias grátis, dizes como queres que te contactemos e falamos contigo em 24 horas. Criamos a conta da tua oficina e ensinamos a equipa, e os ${PRICING.trialDays} dias só começam a contar nesse dia. No fim, só continuas se quiseres. Se não continuares, deixas de poder alterar, mas podes ver tudo e não perdes nada.`,
  },
  {
    q: "Os dados são meus?",
    a: "Sim. Exportas tudo quando quiseres, e os dados ficam alojados na União Europeia.",
  },
];
