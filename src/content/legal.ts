/**
 * Texto legal (termos de serviço e política de privacidade) da DriveCell Oficinas.
 * Fonte única: editar aqui. `TERMS_VERSION` deve ser guardado quando um
 * utilizador aceita os termos (ex.: no registo).
 */

export const TERMS_VERSION = "1.2.0";
export const TERMS_UPDATED_AT = "2026-12-29";

export type TermsClause = {
  /** Âncora na página /termos (ex.: "t1"). */
  id: string;
  /** Número apresentado (ex.: "01"). */
  number: string;
  title: string;
  body: string;
};

export type PrivacySection = {
  title: string;
  body: string;
};

export const termsClauses: readonly TermsClause[] = [
  {
    id: "t1",
    number: "01",
    title: "Quem somos",
    body: "A DriveCell Oficinas é prestada pela Flachbau Unipessoal, Lda, NIF 518094650, com sede em Paços de Ferreira. Contacto: geral@drivecell.pt.",
  },
  {
    id: "t2",
    number: "02",
    title: "O serviço",
    body: "Uma aplicação web para oficinas gerirem clientes, viaturas, ordens de reparação e pagamentos. Destina-se a empresas e profissionais. Não emite faturas certificadas nem substitui o programa de faturação da oficina.",
  },
  {
    id: "t3",
    number: "03",
    title: "Conta e teste gratuito",
    body: "A conta de cada oficina é criada por nós, a pedido da oficina, e o acesso é enviado por email ao responsável. Cada oficina tem um período de experiência gratuito de 30 dias, sem dados de pagamento; no fim, decide se subscreve. Sem subscrição ativa, a conta passa a só-leitura: consultas e exportas os dados, mas não crias nem alteras registos.",
  },
  {
    id: "t4",
    number: "04",
    title: "Preço e pagamento",
    body: "39 € por mês ou 349 € por ano, IVA incluído, pagos no início de cada período pelo meio de pagamento combinado. A criação da conta, uma sessão de formação inicial (até 1 hora) e a importação de clientes e viaturas a partir de ficheiro digital estão incluídas, sem custo adicional. Limpeza ou digitalização de dados fora deste âmbito é orçamentada e aceite antes de começar. A subscrição renova-se automaticamente. Alterações de preço são avisadas com pelo menos 30 dias de antecedência.",
  },
  {
    id: "t5",
    number: "05",
    title: "Cancelamento",
    body: "Não há fidelização. Cancelas na área de subscrição e manténs o acesso até ao fim do período pago, sem reembolso proporcional. Após o fim, os dados ficam em só-leitura durante 90 dias e são depois eliminados.",
  },
  {
    id: "t6",
    number: "06",
    title: "Dados dos teus clientes",
    body: "Os dados que registas sobre os clientes da oficina pertencem à oficina, que é responsável pelo seu tratamento. Nós tratamo-los apenas para prestar o serviço, como subcontratante, nos termos do artigo 28.º do RGPD.",
  },
  {
    id: "t7",
    number: "07",
    title: "Responsabilidade",
    body: "Fazemos cópias de segurança diárias e procuramos manter o serviço sempre disponível, sem garantir que nunca haja interrupções. A nossa responsabilidade está limitada ao valor pago nos 12 meses anteriores.",
  },
  {
    id: "t8",
    number: "08",
    title: "Alterações e lei aplicável",
    body: "Alterações a estes termos são comunicadas por email antes de entrarem em vigor. Aplica-se a lei portuguesa.",
  },
];

export const privacySections: readonly PrivacySection[] = [
  {
    title: "Que dados recolhemos",
    body: "Nome, email e dados de autenticação de quem usa a conta; nome, telefone e NIF da oficina; dados de faturação. Na página de lançamento, só o email que deixares na lista de interessados. Se pedires os 30 dias grátis, o nome da oficina, como preferes ser contactado, o teu telemóvel ou email, e a página ou campanha de onde veio o pedido. Se pagares com cartão, o pagamento é processado pela Stripe e não guardamos números de cartão.",
  },
  {
    title: "Para que os usamos",
    body: "Para prestar o serviço, gerir a subscrição, enviar avisos da conta e cumprir obrigações legais. O email da lista de interessados serve só para avisar do lançamento e é apagado a pedido. O contacto que deixares no pedido dos 30 dias grátis serve só para te respondermos. É apagado ao fim de 6 meses, ou antes, se o pedires. Medimos as visitas ao site de forma anónima e sem cookies (Vercel Web Analytics), para saber que páginas são vistas, em que botões se carrega e que funcionalidades são experimentadas na oficina de exemplo, nunca o que se escreve. Não vendemos dados nem fazemos publicidade com eles.",
  },
  {
    title: "Onde ficam e com quem",
    body: "A base de dados e as cópias de segurança ficam guardadas na União Europeia. Subcontratantes: Supabase (base de dados), Vercel (alojamento do site), Stripe (pagamentos) e Gmail (envio de emails). Alguns destes fornecedores podem tratar dados fora da União Europeia, sempre com as garantias previstas no RGPD, como as cláusulas contratuais-tipo.",
  },
  {
    title: "Os teus direitos",
    body: "Podes pedir acesso, retificação, portabilidade ou eliminação dos teus dados através de geral@drivecell.pt, e apresentar reclamação à CNPD.",
  },
];
