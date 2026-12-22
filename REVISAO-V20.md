# Perdedores V20

Esta versão parte da R19b e mantém as correções do Familiar e do Subjugamento Imperial.

## Como atualizar

Na R19b, extraia a atualização na raiz do repositório e permita a substituição dos arquivos. Inclua index.html, mods/v20.js e api/assistente.js na mesma publicação. O pacote completo é uma alternativa para instalar em uma pasta vazia. As configurações de conta, provedor de IA, senha e banco permanecem as mesmas. Não há migração SQL.

Depois da publicação, recarregue as abas da mesa e do criador. O novo módulo precisa estar acessível em /mods/v20.js?v=20. Teste em uma campanha de prévia antes de iniciar uma sessão.

## O que experimentar

1. Abra uma passiva na primeira etapa. Na Oficina de passivas, digite “Ao receber dano, ganha 5 de escudo.” e escolha Buscar mecânicas. Confira a leitura e o poder antes de substituir a mecânica. A conversão direta aparece somente quando o gerador consegue reconstruir a leitura com os campos disponíveis. Ela compara o resultado dos dois leitores e não garante que todas as nuances narrativas foram entendidas.
2. Digite “Quero ficar mais forte quando recebo dano”. Compare as sugestões com as do pedido “Quero proteger aliados”. A busca funciona localmente, sem chave de IA. Há 21 novos exemplos e 28 anteriores. As sugestões partem de valores conservadores. Ajuste-os ao nível, à ficha e às regras da campanha.
3. Confira a prévia final. Para dano, cura ou escudo numéricos, o editor pode propor uma mudança de um único valor que aproxime a pontuação da referência. O botão informa o antes e o depois. Os outros campos são preservados.
4. Experimente Capacitor. O novo gatilho conta a cada 10 pontos de dano efetivamente absorvidos pelo escudo. Adotei a soma ao longo do combate, com saldo reiniciado ao iniciar um novo combate. Absorver 7 e depois 18 completa dois grupos e guarda 5. A sugestão concede 5 de energia por grupo, respeitando o teto. Remoção manual de escudo não conta. Eventos gerados dentro de outra passiva não geram nova absorção para esse gatilho.
5. Em uma suprema comum, abra Ideias de suprema por função. Os seis exemplos preenchem campos vazios. Confira valores e critérios com o mestre. No assistente de domínio ou transformação, a seleção anterior é preservada se a nova proposta tiver nível duplicado, item desconhecido, quantidade inválida ou excesso de pontos.
6. No assistente, peça uma revisão e depois uma construção completa. A revisão não deve iniciar uma segunda chamada para gerar uma passiva. A etapa de habilidades e a ficha completa podem realizar uma revisão adicional da passiva. Ela só substitui a passiva se passar pelas verificações previstas.

## De onde vieram os padrões

Foram lidos 119 PDFs dos cinco pacotes. Essa contagem inclui versões da mesma ficha, modelos incompletos e documentos com campos diferentes. Não é uma contagem de jogadores. Foram extraídos os campos preenchidos e o texto disponível. Não houve OCR integral das imagens.

| Fonte | PDFs |
|---|---:|
| ZIP 1 | 12 |
| ZIP 2 | 47 |
| ZIP 3 | 35 |
| ZIP 4 | 10 |
| RAR | 15 |

Nos campos DESC1 a DESC9, 381 entradas com pelo menos 18 caracteres normalizados resultaram em 310 descrições distintas. Nos campos de descrição de habilidade suprema foram 54 entradas e 44 descrições distintas. Campos de origem e textos antigos também foram inspecionados. A normalização ignora caixa, acentos e variações de espaço.

O material orientou os modelos, as regras de leitura e a busca contextual. Nenhum PDF, cadastro privado ou índice de personagens do acervo foi incluído na atualização. O assistente online continua enviando ao provedor os dados da ficha em edição usados no pedido. Nenhuma chave de jogador é necessária para a oficina local.

A amostra exploratória de 164 textos foi selecionada por expressões como “ao receber”, “quando”, “marca”, “escudo” e “a cada”. Inclui habilidades ativas e narrativas. A R19b retornou ao menos um efeito sem trechos pendentes em 31 textos e a V20 em 35. Essa medida não avalia a correção semântica. O ganho principal está na construção guiada e na validação de novas propostas. Fórmulas ambíguas, conversões percentuais, cópias de habilidades, duração narrativa e interações entre vários personagens ainda precisam de revisão. As regras antigas não substituem o catálogo vigente.

## Validação

Execute na raiz, com Node 20 ou superior.

```sh
node tests/v20.cjs
node tests/passiva_gerador.cjs
node tests/accounts.cjs
node tests/adaptador_r15.cjs
```

O teste da V20 cobre o gerador e o leitor, efeitos de combate, custos e critérios, troca de escopo e respostas simuladas. Os 80 testes da V20 e os 92 do gerador passaram, assim como os testes de contas e do adaptador. A API foi exercitada com provedor simulado. Uma verificação separada usou as opções de formulário do PDF V11 e o catálogo de 360 registros de talentos. O pedido de ficha completa com a frase “Quero curar” ficou em cerca de 52 mil caracteres. Pedidos longos podem ultrapassar o limite, especialmente com fichas muito preenchidas.

Ainda falta verificar a interface em navegador real, o provedor online e uma sessão com mestre e jogador conectados. Para validar a sessão, confira a seleção de alvo, os contadores no segundo cliente, o avanço do Familiar e a preservação dos valores ao reconectar. O roteiro não publica o site.
