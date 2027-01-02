# Linguagem visual do site

Vale para todas as páginas públicas, incluindo a entrada e as páginas da conta. A app (`/app`) e o `/admin` têm outra.
Quem lê é o dono de uma oficina, muitas vezes no telemóvel e com pouco tempo: menos texto, letra grande, tudo alinhado.

As medidas e os estilos estão em `styles.ts`, as cores em `src/app/globals.css`. Usa-os pelo nome em vez de escreveres valores novos.

## Letra

Só Bitter, com pesos 400 e 600 (`fonts.ts`; é carregada pelo `SiteRoot`, nunca no layout raiz, para a app não a carregar). A única exceção é a chapa de matrícula, em 700.

| Nome | Computador / telemóvel | Para quê |
| --- | --- | --- |
| `h1` | 64 / 40 | Título da página, preços |
| `h2` | 44 / 32 | Secções; título das páginas da conta |
| `h3` | 24 / 21 | Nomes dentro de uma secção |
| `texto` | 18 | Texto corrido, botões e campos |
| `pequeno` | 16 | Pormenores. Nada abaixo disto, exceto o botão do cabeçalho no telemóvel (15) |

Os títulos não levam ponto final.

## Grelha

- `coluna`: 1160 px no máximo, com as margens da página.
- Quatro colunas com 40 px entre elas (`lg:grid-cols-4 lg:gap-x-10`), ou `metades`, que são duas + duas. **Tudo começa numa destas colunas**, também dentro dos blocos de cor. A 1440 px são 172, 456, 740 e 1024.
- `nomeETexto`: nome na 1.ª coluna, texto a partir da 2.ª.
- No telemóvel há uma só coluna.
- Entre secções: `entreSeccoes`, ou um bloco de cor a toda a largura.

## Cores

- Blocos grandes: azul-marinho (`night`), branco e dourado claro (`accent-soft`, só no fecho).
- Bege (`gold-tint`) só em fichas pequenas.
- Texto: `night` e `ink-2` em fundo claro; branco, `on-dark` e `on-dark-2` em fundo azul-marinho.
- Linhas de 1 px para separar: `night/20` em fundo claro, `night-line` em fundo escuro.
- Erros: `danger`, e `danger-on-dark` sobre azul-marinho.

## Botões e campos

- Cápsula com pelo menos 44 px de altura: `botao` em fundo claro, `botaoDourado` em azul-marinho, `botaoContorno` para a segunda ação. `botaoGrande` ocupa a largura toda no telemóvel.
- Todos os botões e ligações do site contam nas estatísticas: os que não têm evento próprio levam `data-clique="<zona>:<botao>"` (ver `src/lib/analytics/site.ts`). Há um teste que falha se algum ficar sem ele.
- "Pedir 30 dias grátis" é sempre `DemoButton`: abre o formulário (`TrialForm`) numa janela, sem sair da página, e conta nas estatísticas. O mesmo formulário está à vista no `ContactSection`. Não há botão para pedir demonstração: a oficina de exemplo é a demonstração.
- Ligações sublinhadas: `ligacao` sozinha, `ligacaoTexto` no meio de uma frase.
- Campos com `rotulo`, `campo` e `erroCampo`. A etiqueta está sempre visível; o exemplo dentro do campo não a substitui.

## Montar uma página

- `SiteShell` dá cabeçalho, conteúdo e rodapé; `SiteShell account` só tem o logótipo no cabeçalho.
- `PageHero` para o bloco azul do topo; `AuthPage` (em `components/auth`) para título à esquerda e formulário à direita.
- Uma página nova do site vai para `src/app/(marketing)/`. O 404 também lá está, com a rota `[...endereco]`: um `not-found.tsx` na raiz punha a app e o admin a carregar a Bitter.
- Já existem: `PriceTable`, `FaqSection`, `StepList`, `ContactSection`, `CarCard`, `LicensePlate`, `VideoSteps`.

## O que não usamos

- Itálicos, travessões ("—") e pontos ("·") a separar tópicos.
- Etiquetas em maiúsculas ou em letra monoespaçada por cima dos títulos.
- Barras verticais coloridas ao lado de texto.
- Grelhas de cartões arredondados todos iguais.
- Gradientes, vidro fosco e sombras.
- Texto que só aparece com o scroll. Toda a animação para com "reduzir movimento".

## Imagem de partilha

`src/app/opengraph-image.tsx` repete estas regras com os valores escritos à mão, porque ali não há CSS. As letras em `src/app/_og-fonts/` são a Bitter variável da Google (SIL Open Font License) fixada nos pesos 400 e 600, só com os caracteres latinos.
