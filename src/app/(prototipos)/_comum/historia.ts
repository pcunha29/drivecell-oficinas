/**
 * A história de um carro, comum às homepages A e B: o Golf do Roberto, da chamada ao pagamento.
 * Os dados são os da oficina de exemplo (Oficina Ferreira & Filhos), para bater certo com a demonstração.
 */
export const carro = {
  matricula: "AA-12-BC",
  modelo: "Volkswagen Golf",
  dono: "Roberto Mendes",
  telefone: "912 345 678",
  trabalho: "Pastilhas e discos dianteiros",
  total: "238,50 €",
};

export const historia = {
  titulo: "Um carro, do telefonema ao pagamento",
  intro: "É assim que o Golf do Roberto passa pela oficina, com o que fazes no programa em cada momento.",
  nota: "Dados de exemplo.",
};

export const momentos = [
  {
    id: "telefonema",
    quando: "Terça, 10:12",
    curto: "O Roberto telefona",
    titulo: "Terça, o Roberto telefona",
    texto:
      "O Golf puxa para a direita ao travar. Escreves a matrícula e vês de quem é o carro, o contacto e o que já lhe fizeste.",
  },
  {
    id: "marcacao",
    quando: "Terça, 10:14",
    curto: "Marcas a entrada",
    titulo: "Marcas a entrada para quinta às nove",
    texto: "Tocas num horário livre. O Golf fica na semana, ao lado dos carros que já esperas.",
  },
  {
    id: "ordem",
    quando: "Quinta, 9:20",
    curto: "Abres a ordem",
    titulo: "Quinta, abres a ordem",
    texto:
      "Juntas peças e mão de obra, e o total aparece calculado. Se puseres o custo das peças, vês também a margem.",
  },
  {
    id: "quadro",
    quando: "Quinta, 15:30",
    curto: "Fica pronto",
    titulo: "Às três e meia está pronto",
    texto: "Arrastas o cartão no quadro e toda a equipa sabe em que pé está o carro, sem perguntar.",
  },
  {
    id: "pagamento",
    quando: "Quinta, 18:10",
    curto: "O Roberto paga",
    titulo: "O Roberto paga e leva o carro",
    texto:
      "Marcas a ordem como entregue e paga, e o valor fica nas contas do mês. O que falta cobrar continua à vista. A fatura passas no teu programa, como hoje.",
  },
] as const;

/** Linhas da ordem de reparação: 58,00 + 128,00 + 52,50 = 238,50 €. */
export const linhas = [
  { nome: "Pastilhas dianteiras", qtd: "1", preco: "58,00 €", total: "58,00 €" },
  { nome: "Discos dianteiros", qtd: "2", preco: "64,00 €", total: "128,00 €" },
  { nome: "Mão de obra", qtd: "1,5 h", preco: "35,00 €", total: "52,50 €" },
];

export const custos = { custo: "137,95 €", margem: "100,55 €", percentagem: "42%" };

/** Semana de 2 a 7 de novembro de 2026. */
export const semana = [
  { dia: "Seg", n: 2, eventos: [{ hora: "09:00", nome: "Revisão" }] },
  { dia: "Ter", n: 3, eventos: [{ hora: "10:30", nome: "Diagnóstico" }] },
  { dia: "Qua", n: 4, eventos: [{ hora: "09:00", nome: "Troca de pneus" }] },
  { dia: "Qui", n: 5, eventos: [{ hora: "09:00", nome: "AA-12-BC", golf: true }, { hora: "11:00", nome: "Revisão" }] },
  { dia: "Sex", n: 6, eventos: [{ hora: "08:30", nome: "Lavagem" }] },
  { dia: "Sáb", n: 7, eventos: [] },
] as { dia: string; n: number; eventos: { hora: string; nome: string; golf?: boolean }[] }[];

export const quadro = [
  { estado: "Em espera", cartoes: [{ matricula: "78-IJ-90", trabalho: "Revisão dos travões", valor: "59,00 €" }] },
  { estado: "Em curso", cartoes: [{ matricula: "44-MN-55", trabalho: "Revisão dos 60\u00A0000\u00A0km", valor: "145,50 €" }] },
  { estado: "Concluída", cartoes: [{ matricula: "90-EF-12", trabalho: "Discos dianteiros", valor: "194,50 €" }] },
  { estado: "Entregue", cartoes: [{ matricula: "BG-45-TR", trabalho: "Líquido de travões", valor: "68,00 €" }] },
];

/** 1 041,50 + 238,50 = 1 280,00 €. */
export const mes = { nome: "novembro", antes: "1\u00A0041,50 €", depois: "1\u00A0280,00 €" };
export const porCobrar = { matricula: "66-OP-77", nome: "Transportes Lemos", valor: "135,00 €", ha: "há 8 dias" };
export const anterior = { trabalho: "Mudança de óleo e filtros", valor: "79,00 €", data: "14/10/2026" };
