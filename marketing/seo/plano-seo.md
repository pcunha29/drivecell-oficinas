# Plano SEO do drivecell.pt (próximas 4 semanas)

Auditoria feita a 26/11/2026: código do site, site publicado, pesquisas no google.pt e sugestões do Google.
Não há ferramenta SEO ligada, por isso a procura e a dificuldade são estimativas a partir dos resultados e das sugestões do Google, não volumes reais.
Os volumes reais estão no Planeador de palavras-chave do Google Ads (grátis, com conta Ads).

## Resumo

O site está tecnicamente limpo: HTTPS, redirecionamentos certos, robots.txt e sitemap a funcionar, dados estruturados de organização e de software, e boa velocidade na Vercel.

O problema é outro. Para o Google, o drivecell.pt é um site novo:
- tem **uma página indexada** (só a principal; /precos e /termos ainda não aparecem);
- tem **3 páginas** no total. A Carbob tem cerca de 950, a GarageFlow cerca de 430, a Winsig cerca de 490 (400 de blog) e a OfficeGest cerca de 125;
- tem quase **nenhum link** de outros sites a apontar para ele;
- a página principal **nunca diz "software"** no texto visível, nem "gestão de oficinas".

**Expectativa realista:** aparecer na primeira página orgânica para "software gestão oficinas" leva meses, porque ali estão empresas de software com muitos anos de site. Nas próximas semanas, os caminhos que dão resultado são:

1. **Ser encontrado em pesquisas mais específicas, com pouca concorrência**, sobretudo os modelos grátis (folha de obra, ordem de reparação, orçamento). Ali os resultados de hoje são Scribd, Pinterest e sites brasileiros.
2. **Pôr a base no sítio:** Search Console, Perfil de Empresa no Google, título e textos com as palavras certas, e corrigir a imagem de partilha.
3. **Ganhar os primeiros links e menções:** diretórios de software, imprensa do setor e o cliente que já usa.
4. **Se quiseres aparecer já naquela pesquisa**, a única forma é um anúncio pequeno no Google Ads (o council de 06/11 falava em "Google pequeno").

## Quem aparece hoje

**"software gestão oficinas"** (google.pt, 26/11):
- **Anúncios:** Carbob, Keymaster, RO App, iziBizi.
- **Orgânico, por ordem:** OfficeGest, Keymaster, Trigenius, Alidata, Atelio Pro (Infopro), WIN Oficinas (Winsig), Carbob, Visualgest (Olifel), Inforap.

**"folha de obra oficina automóvel pdf":** Scribd (2×), blog Kroftools, Pinterest Brasil, Jotform, um PDF de um politécnico, Canva, i24app. Nenhuma página feita a pensar no dono de uma oficina portuguesa: é uma oportunidade fácil.

**"drivecell oficinas":** aparecem o site, o Instagram e o Facebook. Não aparece nenhum painel da empresa, porque não há Perfil de Empresa no Google.

**Como os concorrentes ganham páginas:**
- **Carbob:** centenas de páginas de modelos de carros (`/carros/marca/modelo`), conteúdo para condutores que atrai tráfego e autoridade.
- **GarageFlow:** páginas por cidade (`/software-oficinas/viseu`…) e por marca e modelo.
- **Winsig:** cerca de 400 artigos de blog.

## Palavras-chave

| Palavra-chave | Dificuldade | Oportunidade | Hoje | Intenção | Conteúdo a fazer |
|---|---|---|---|---|---|
| folha de obra oficina (pdf / excel / word) | Fácil | **Alta** | Não aparece | Informativa, é o dono que usa papel | Página com modelo grátis para descarregar |
| folha de obra oficina automóvel pdf | Fácil | **Alta** | Não aparece | Informativa | A mesma página |
| ordem de reparação automóvel (pdf) | Fácil | **Alta** | Não aparece | Informativa | Página com modelo grátis |
| orçamento oficina mecânica (pdf / excel / word) | Fácil a moderada | **Alta** | Não aparece | Informativa | Página com modelo grátis |
| software gestão oficina automóvel grátis | Moderada | **Alta** | Não aparece | Comercial | Página honesta "grátis vs pago" + 30 dias grátis |
| programa para oficina mecânica | Moderada (muito Brasil) | Média | Não aparece | Comercial | Página principal |
| programa gestão oficina | Moderada | Média | Não aparece | Comercial | Página principal |
| software oficina mecânica portugal | Difícil | Média | Não aparece | Comercial | Página principal + anúncio |
| software gestão oficinas | Difícil | Média (só com anúncio) | Não aparece | Comercial | Anúncio no Google Ads |
| software oficinas auto | Difícil | Média | Não aparece | Comercial | Página principal |
| excel oficina / planilha oficina | Fácil | Média | Não aparece | Informativa | Modelo em Excel na página de modelos |
| app oficina | Moderada | Média | Não aparece | Comercial | Página principal ("no telemóvel") |
| programa faturação oficina | Difícil | Baixa | Não aparece | Comercial | Página "Faturação: o que fazer" (o DriveCell não fatura) |
| ficha de trabalho oficina | Fácil | Média | Não aparece | Informativa | A página da folha de obra |
| como organizar uma oficina | Fácil | Média | Não aparece | Informativa | Guia |
| preço mão de obra oficina por hora | Moderada | Média | Não aparece | Informativa | Guia (dono e consumidor, filtrar pelo dono) |
| quadro de oficina / quadro de trabalhos | Fácil | Baixa | Não aparece | Informativa | Guia "do quadro branco ao telemóvel" |
| drivecell / drivecell oficinas | Fácil | Alta (marca) | 1.º | Navegação | Perfil de Empresa no Google |

## Problemas na página

| Página | Problema | Gravidade | Correção |
|---|---|---|---|
| Todas | Só a página principal está indexada | **Crítico** | Search Console: enviar o sitemap e pedir indexação de /precos |
| / | O título não tem "software" nem "programa" | **Alta** | Por exemplo: `Software para oficinas auto, simples e no telemóvel \| DriveCell` |
| / | O texto visível nunca diz "software", "programa de gestão" nem "gestão de oficinas" | **Alta** | Subtítulo do H1 e um H2 com estas palavras, de forma natural |
| / | Sem `og:image`: a página principal define `openGraph` e anula a imagem de partilha (no /precos aparece) | **Alta** | Acrescentar a imagem ao `openGraph` da página principal (é o link mais partilhado em posts e WhatsApp) |
| Todas | Sem `canonical` | Média | `alternates.canonical` em cada página |
| / | O H1 "A oficina organizada. Sem papelada." é bom para pessoas, mas não diz o que é | Média | Mantém-se, com um subtítulo "Programa de gestão para oficinas auto…" |
| /precos | O título "Preços · DriveCell Oficinas" é genérico | Baixa | `Preços do software para oficinas \| DriveCell` |
| sitemap | `lastModified` muda a cada build, sem alterações reais | Baixa | Datas fixas por página |
| Site | O site usa "tu" (Pede, cancelas, fazes) e o folheto, os posts e o email usam "você" | Média (marca) | Decidir um registo para o site |

## Verificação técnica

| Verificação | Estado | Detalhe |
|---|---|---|
| HTTPS e redirecionamentos | Passa | http e www vão para https://drivecell.pt (308) |
| robots.txt | Passa | Bloqueia só a área privada |
| sitemap.xml | Passa | 3 URLs |
| Indexação | **Falha** | 1 de 3 páginas no Google |
| Search Console | **Por confirmar** | Não há meta de verificação no HTML (pode estar verificado por DNS). O Google mostra "É o proprietário de drivecell.pt?" |
| Dados estruturados | Passa | Organization + SoftwareApplication com preços |
| og:image na página principal | **Falha** | Ver acima |
| canonical | Aviso | Não existe |
| Telemóvel | Passa | Responsivo, `lang="pt-PT"` |
| Velocidade | Passa | Cache da Vercel; resposta abaixo de 1 s |
| Imagens sem alt | Passa | 0 de 3 |
| Perfil de Empresa no Google | **Falha** | Não existe |

## Comparação com os concorrentes

| | DriveCell | Carbob | GarageFlow | Winsig |
|---|---|---|---|---|
| Páginas no sitemap | 3 | cerca de 950 | cerca de 430 | cerca de 490 |
| Blog ou conteúdo | Nenhum | Páginas de modelos de carros | Cidades e marcas | cerca de 400 artigos |
| Anúncios Google | Não | Sim | n/d | n/d |
| 1.ª página orgânica para "software gestão oficinas" | Não | Sim (7.º) | Não | Sim (6.º) |
| Técnica | Boa | n/d | n/d | n/d |
| Vantagem do DriveCell | Simples, no telemóvel, preço público, 30 dias grátis | Faturação incluída | Faturação incluída | Faturação incluída |

## Plano de ação

### Semana 1 (26/11 a 3/12): base

1. **Google Search Console** (tu, 30 min).
   - Adiciona a propriedade de domínio `drivecell.pt` e verifica-a por DNS.
   - Envia `https://drivecell.pt/sitemap.xml`.
   - Em "Inspeção de URL", pede a indexação de `/precos`.
   - Impacto: alto. Sem isto, não vês o que o Google pensa do site.
2. **Bing Webmaster Tools** (tu, 10 min): importa a propriedade do Search Console. Serve também o DuckDuckGo e o Copilot.
3. **Correções técnicas e textos da página principal** (eu, cerca de 1 hora; deploy em main):
   - og:image;
   - canonical;
   - título e descrição;
   - subtítulo e um H2 com "software" e "programa de gestão para oficinas";
   - título do /precos.
4. **Perfil de Empresa no Google** (tu, 30 min + verificação).
   - Empresa de área de serviço, **sem morada visível**, categoria "Empresa de software", área: Portugal.
   - Mesmo telefone (913 614 963), site, fotos do quadro, publicações semanais (podes reaproveitar os posts).
   - Impacto: médio. Dá o painel nas pesquisas pela marca e confiança.

### Semana 2 (4 a 10/12): primeira página que pode ganhar tráfego

5. **Página "Folha de obra para oficina (modelo grátis)"** (eu faço a página e os ficheiros; tu revês).
   - URL `/modelos/folha-de-obra-oficina`.
   - Inclui: o que deve ter uma folha de obra, o modelo em **PDF, Excel e Word** para descarregar, um exemplo preenchido e, no fim, "ou faça isto no telemóvel com o DriveCell: 30 dias grátis".
   - Impacto: alto. É a pesquisa com menos concorrência e é exatamente o cliente que usa papel.
6. **Diretórios de software** (tu, cerca de 1 hora): fichas grátis no Capterra/GetApp (a mesma ficha serve os dois) e no G2. Dão links e aparecem nas pesquisas "melhor software para oficinas".
7. **Primeira avaliação no Google:** pede ao cliente que já usa uma avaliação no Perfil de Empresa e autorização para um testemunho com link.

### Semana 3 (11 a 17/12): mais modelos e imprensa

8. **Páginas "Ordem de reparação automóvel" e "Orçamento para oficina"**, com o mesmo formato, mais uma página `/modelos` que liga as três.
9. **Comunicado para a imprensa do setor:** Jornal das Oficinas, Revista Pós-Venda e revista da ANECRA.
   - Ângulo: "Programa português, simples, para oficinas pequenas que ainda trabalham em papel".
   - Os sites de imprensa dão os links com mais peso nesta fase.

### Semana 4 (18 a 24/12): medir e decidir os anúncios

10. **Teste pequeno no Google Ads**, se decidires avançar.
    - **Palavras-chave:** 5 a 10 em correspondência exata ou de frase ("software oficina mecânica", "programa para oficina", "software gestão oficina automóvel"…).
    - **Orçamento:** cerca de 5 €/dia durante 2 a 3 semanas, a apontar para a página principal com UTM.
    - **Palavras negativas:** "grátis download", "brasil", "emprego", "curso".
    - Confirma primeiro o custo por clique no Planeador de palavras-chave.
11. **Primeira leitura do Search Console:** páginas indexadas, impressões por pesquisa e cliques. A partir daqui escolhe-se o próximo conteúdo.

### Depois (janeiro em diante)

- **Guias:**
  - "Como organizar uma oficina pequena";
  - "Quanto cobrar à hora";
  - "Lembrar os clientes da revisão e da inspeção";
  - "Programa de oficina grátis: o que existe e o que perde".
- **Página "Faturação certificada e o DriveCell":** responde a quem pesquisa faturação e explica com que programa certificado combinar.
- **Páginas por distrito**, como as da GarageFlow, só se tiverem conteúdo real (clientes, exemplos). Páginas repetidas com o nome da cidade trocado podem prejudicar o site.

## Como medir

- **Search Console:** páginas indexadas (meta: todas), impressões e cliques por pesquisa, posição média dos modelos.
- **Vercel Analytics:** visitas e origem; downloads dos modelos (evento).
- **Contactos:** mensagens de WhatsApp vindas do site (o link do site pode levar "(site)" na mensagem, como os QR levam "(cartão X)").
