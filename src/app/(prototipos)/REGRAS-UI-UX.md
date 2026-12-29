# Regras de UI/UX da homepage DriveCell (versão final)

Revistas pela crítica de design e pelo council a 20/12/2026. Substituem o briefing da 1.ª ronda: onde disserem coisas diferentes, valem estas.

**Critério do dono:** minimalista e de leitura fácil. Entre duas opções, ganha a mais fácil de ler; depois a que tem menos; só depois a mais original.

**Quem lê:** dono de oficina, 35 a 60 anos, pouco tempo, quase sempre no telemóvel, vista cansada, desconfiado de software. Em 5 segundos tem de saber o que é, quanto custa e como fala com alguém.

**Desenha-se primeiro a 390 px.** O computador vem depois.

## O que falhou na 1.ª ronda (medido a 1440 px)
| | Atual | 1 | 2 | 3 | Limite |
|---|---|---|---|---|---|
| Tamanhos de letra | 18 | 31 | 27 | 25 | 5 |
| Pesos de letra | 3 | 5 | 4 | 3 | 2 |
| Palavras visíveis na página | 852 | 870 | 1650 | 837 | 450 |
| Palavras no primeiro ecrã | 153 | 149 | 336 | 143 | 80 |
| Altura, em ecrãs | 7 | 7,5 | 8,6 | 8,7 | 6 |
| Fundos grandes diferentes | 4 | 6 | 5 | 5 | 3 |
| Elementos com contorno | 42 | 43 | 270 | 8 | 12 |

Saiu cartaz (letras até 258 px), metáfora (elevador, chaves, rolo de papel) e densidade (tabelas, gráficos, grelhas). Nada disso volta.

## Leitura
1. Uma só família de letra, sem serifas, de largura normal e formas abertas. Nada condensado, expandido ou extra-grosso.
2. No máximo 5 tamanhos e 2 pesos na página, quadro à parte. O maior tem 56 px no computador e 38 no telemóvel, preço incluído. O menor tem 16 (14 dentro do quadro).
3. Texto corrido a 18 px, entrelinha perto de 1,6, em #0f1d2b ou #344150. O cinzento #5a6572 só em legendas.
4. Linhas de 45 a 65 caracteres no computador e 35 a 45 no telemóvel.
5. Títulos até 2 linhas no computador e 3 no telemóvel, sem ponto final, sem maiúsculas corridas.
6. Texto alinhado à esquerda, sempre na mesma margem. Nada centrado.

## Quantidade
7. Cada secção tem um título, uma frase de introdução no máximo e um elemento.
8. Primeiro ecrã: título, uma frase, um botão, a linha do preço e o quadro. No telemóvel, título, frase, botão e preço cabem antes de qualquer scroll.
9. Até 450 palavras visíveis, sem contar cabeçalho, quadro, rodapé e respostas fechadas. Nas versões 2 e 3, que têm tudo aberto, até 470: a frase “Sem custo de entrada: criamos a conta…” fica sempre à vista.
10. Até 6 ecrãs de altura no computador e 8 no telemóvel.
11. O que não ajuda a pedir demonstração fica mais discreto ou fecha-se. Nenhum facto desaparece.

## Secções, por esta ordem
12. **Quadro animado.** 3 colunas, 4 cartões. Cada cartão: matrícula, trabalho e valor. Ficam o cursor, o PAGO e o total a subir. No telemóvel, só "Em curso" e "Entregue", com um arrasto.
13. **Três perguntas.** Pergunta e resposta, só texto.
14. **Quatro passos.** Um vídeo grande e os quatro passos com a frase sempre à vista, para o texto não fugir antes de ser lido. Tocar num passo salta para ele.
15. **Vídeos limpos**, já preparados: 1280x672 no computador e 512x640 no telemóvel, ampliados a seguir a ação. Nunca encolher a versão de computador num telemóvel.
16. **Oito funcionalidades.** Lista de texto. Sem ícones, figuras ou cartões.
17. **Testemunho.** A frase principal em destaque, o logótipo e as outras três citações em texto normal, sem cortar palavras.
18. **Preço.** Mensal e anual lado a lado. "Para já, não passa faturas…" sempre à vista.
19. **Perguntas frequentes.** Fechadas, abrem com um toque.
20. **Contacto.** WhatsApp e email, com o número e o endereço escritos.

## Cor e espaço
21. Fundo branco em toda a página. Um único bloco azul-marinho: contacto e rodapé.
22. Azul-marinho no texto e no botão principal. Dourado só no logótipo, no passo ativo e no cartão em movimento. Nunca em fundos nem em texto sobre branco (3,1:1, não passa). Verde só no PAGO.
23. Contentor de 1080 px. Nada o ultrapassa, a não ser o fundo do bloco final.
24. Entre secções, 96 a 144 px no computador e 64 a 96 no telemóvel. Menos entre secções que se leem juntas (preço e perguntas), mais onde muda o assunto. Dentro, múltiplos de 8.
25. Separa-se com espaço, não com caixas, contornos, sombras ou cartões. Duas exceções: linha fina entre perguntas frequentes, e o quadro e o vídeo, que são quase brancos e precisam de um fundo liso (#f4f1ea) ou de um contorno de 1 px para se verem.

## Interação
26. Um estilo de botão principal, com 48 px de altura ou mais. As outras ações são links sublinhados.
27. "Pedir demonstração" desce ao contacto no computador e abre logo o WhatsApp no telemóvel.
28. Cabeçalho simples: logótipo, 4 links e o botão. Fixo no telemóvel, com o botão sempre à mão.
29. Só o quadro e o vídeo se mexem, com botão para parar e "reduzir movimento" respeitado. Nada aparece com o scroll.
30. Nenhuma ilustração nem metáfora visual. Só o quadro, os vídeos e os dois logótipos.

## Acessibilidade
31. Contraste AA, áreas de toque de 48 px, foco visível, um h1, títulos por ordem, link para saltar para o conteúdo, âncoras com margem de scroll.

## Cara de IA: continua proibido
32. Itálicos; "·" ou outro sinal entre tópicos; travessões; palavra do título noutra cor; etiqueta pequena por cima dos títulos; letra de máquina; "01 02 03 04"; grelha de cartões iguais; moldura de navegador; pílulas e selos; gradientes, brilhos e vidro; setas nos botões; aspas gigantes; cartão final arredondado.
33. Letras proibidas: Geist, Geist Mono, Instrument Serif e Sans, Inter, Space Grotesk, Space Mono, JetBrains Mono, IBM Plex, DM Sans, DM Serif, Playfair, Fraunces, Cormorant, Manrope, Plus Jakarta, Poppins, Montserrat, Outfit, Sora, Syne, Bricolage Grotesque, Archivo, Barlow, Bebas, Oswald, Roboto, Public Sans, Work Sans, Figtree, Urbanist, Lexend, Newsreader, Schibsted, Hanken, Onest. Também não se repetem as da 1.ª ronda: Sofia Sans, Special Gothic, Dela Gothic One.
34. Branco com letra sem serifas também pode parecer um modelo. O carácter vem da letra bem escolhida, de alinhamentos exatos, de espaços desiguais com intenção e de um quadro que um dono de oficina reconhece. Não vem de enfeites.

## As três direções
Mantêm a mesma ordem, textos e factos. Diferem no que mandam ver primeiro, e isso tem de se notar num telemóvel.
- **1. Essencial.** Menos coisas à vista. Títulos grandes, muito espaço, uma coluna. As funcionalidades mostram só os nomes e abrem com um toque. Do testemunho ficam à vista a frase principal e a do retorno; as outras duas abrem com um toque. É a página mais curta.
- **2. Produto.** O programa à frente das palavras. No telemóvel, o quadro aparece no primeiro ecrã, junto ao título. Quadro e vídeo ocupam toda a largura do contentor e são a única coisa grande. Os títulos são médios.
- **3. Documento.** Tudo aberto e calmo, como uma folha bem composta. Títulos pequenos (24 px, 22 no telemóvel), hierarquia feita com peso e espaço. No computador, o título da secção fica numa coluna estreita à esquerda e o conteúdo à direita, sempre nas mesmas margens. No telemóvel lê-se de seguida.
