# Perdedores RPG · Auditoria V21

Versão candidata para prévia, baseada no pacote completo da V20. Sem publicação, migração de banco ou envio das fichas a um provedor de IA.

## O que mudou

| Área | V20 | V21 |
|---|---|---|
| Leitura | Padrões clássicos e normalização de texto | Etapa estruturada antes da leitura clássica, com revisão de regras ambíguas |
| Combate | Receber dano podia significar ser atingido | Eventos separados para tentativa, acerto, absorção e perda real de vida |
| Memória | Cargas, recargas e número de usos | Contagem adicional por alvo, sequência, turno, rodada e combate, com saldo |
| Interação | Alguns eventos eram suprimidos durante a execução | Ganhos reais de escudo e energia podem acionar outros efeitos com proteção contra ciclos |
| Criação | Oficina com 49 modelos | Mantém os modelos e acrescenta composição de regras, análise, simulação e níveis de teste |
| Investimento | Cálculo de custo e controle de nível | Prévia comparativa de gasto, revisão de níveis salvos e patamares opcionais autorizados pelo mestre |
| Assistente | Catálogo por escopo e uma revisão adicional possível | Orientação por custo de oportunidade, exemplos e contraexemplos, leitura por nível e tentativa de ensaio local de propostas compatíveis |

## Regras e decisões

O livro foi consultado por reconhecimento óptico das páginas e inspeção visual da tabela de níveis. A numeração abaixo corresponde às páginas do PDF.

- Páginas 143 e 149. O livro restringe a redistribuição dos valores de criação e não atribui custo de energia ou colunas de Dano, Cura, UTL e SLV às passivas. O controle de nível da ficha foi mantido. A prévia não concede autorização para refazer a distribuição de uma campanha.
- Páginas 157–158. Efeitos múltiplos, escalas, duração, alcance e teto das cargas dependem da condição. Percentuais livres são proibidos. Regeneração usa valores fixos e o livro referencia 10% do recurso. Momento tem restrições narrativas. O editor clássico continua avaliando regras. O painel V21 verifica execução técnica e exige revisão humana de orçamento, origem, força e permissões. Uma leitura bem-sucedida não aprova o balanceamento.
- Página 159. Níveis de 0 a 5 dividem o custo por 1 + 0,2 × nível. Divisores de 1,0 até 2,0. Em uma ativa com custo inicial de 33, a ficha dá 27,50 no N1 e 16,50 no N5. A mesa arredonda para 28 e 17. A comparação por ponto considera esse arredondamento, antes de efeitos transitórios. Talentos, UTL e orçamento de domínio permanecem separados.
- Os patamares de potência são uma convenção **opcional da mesa**. Nenhum custo ou bônus universal foi criado. As fichas não forneceram uma tabela padrão de progressão de passivas. O mestre autoriza a progressão personalizada por combatente. Sem autorização fica o N0. Revise cada texto antes de autorizar.
- Mantidos os caminhos próprios de Subjugamento Imperial, Familiar, origens, Dobra Temporal, domínio e DoTs. O cabeçalho gerado anteriormente “PASSIVA. Ao receber dano” seguido de dois-pontos preserva o evento histórico de ser atingido. Para indicar perda efetiva, prefira “Ao sofrer dano, ...”.

## Corpus e método

Reaproveitei a extração local dos cinco pacotes de jogadores da V20 e reclassifiquei os campos por tipo. São 119 PDFs, incluindo variantes da mesma ficha. Foram usados campos preenchidos e texto disponível. Não há garantia de leitura de textos incorporados apenas como imagem ou escritos em campos livres não identificados.

| Material | Contagem |
|---|---:|
| PDFs nos quatro ZIPs e no RAR | 12 + 47 + 35 + 10 + 15 |
| Descrições de slots distintas com pelo menos 18 caracteres normalizados | 310 |
| Marcadas Passiva | 147 |
| Outras categorias identificadas sem conflito | 155 |
| Sem tipo útil ou com classificações conflitantes | 8 |
| Textos distintos em campos de passiva de origem, contabilizados à parte | 103 |
| Descrições distintas de supremas, à parte | 44 |

O rótulo Passiva inclui narrativas, efeitos de interpretação, poderes de origem e até usos semelhantes a ações. A revisão separou exemplos narrativos e condicionais sem evento verificável, como falas na mesa, montaria e aprovação de um aliado. A classificação semântica de todas as entradas permanece incompleta. A biblioteca de testes distribuída contém apenas exemplos de mecânicas com nomes removidos ou substituídos.

## Comparativo reproduzível

| Medição | V20 | V21 |
|---|---:|---:|
| Compatibilidade com os campos esperados em 23 casos selecionados | 13/23 (56,5%) | 22/23 (95,7%) |
| Nas 147 descrições rotuladas, ao menos uma regra e nenhuma pendência informada pelo leitor | 30/147 (20,4%) | 22/147 (15,0%) |
| Modelos internos com leitura sem pendências em ambos os leitores | 49/49 | 48/49 |

A primeira linha compara gatilhos e campos anotados para cada caso. A seleção foi usada para desenvolver as regras. Não é teste cego nem prova de correção de todas as condições, valores e durações durante o combate. O caso 115, dobrar o dano do ataque básico, continua manual. Não foi definido como acumula com outros multiplicadores. A meta global de 90% de interpretação correta não foi demonstrada.

A segunda linha mede ausência de aviso, não acerto. A queda também reflete bloqueios de leituras indevidas. Por exemplo, um pedido de escolha entre três efeitos não deve aplicar todos eles. O modelo Pacto de Sangue continua exigindo ativação manual com custo. A V21 sinaliza essa exigência. A amostra exploratória de 164 textos da revisão V20 misturava habilidades ativas e narrativas e não é o denominador usado aqui.

## Verificações realizadas

- Antes das alterações, passaram as quatro suítes Node da V20. Os 27 scripts Python dependeram do Chromium indisponível no ambiente.
- Após as alterações, passaram as suítes de contas e adaptador simulado, 92 casos do gerador com os dois módulos carregados, 80 verificações da V20 e 108 da V21, além das verificações de saldo, PvP e patamares. Consultar também os 23 casos da coorte. Os 12 escopos de IA foram exercitados com respostas simuladas.
- Teste dos campos V11 com a ordem de cálculo do PDF, cinco pontos extras de ensaio, níveis 0, 1, 2, 3, 4, 5, 1 e 0. Saldos 5, 4, 3, 2, 1, 0, 4 e 5. Custo de passiva zero em todos. O leitor ignora as anotações de PvP que o PDF insere com barras verticais.
- Duas máquinas virtuais JavaScript verificaram a transmissão do estado por JSON, o bloqueio de execução pelo cliente e a continuação da contagem ao retomar a autoridade.
- Comparação adicional de 159 cenários extraídos dos testes Python, executando o JavaScript em Node com semente fixa e interface simulada. A V20 e a V21 tiveram os mesmos 134 resultados esperados e 25 divergências ou bloqueios. Combate 48/55, R18 34/35, R19 27/29, Visitante 15/24, negativos 9/9 e origens 1/7. Entre os pendentes há ações que precisam de cliques e PDFs, além de expectativas de Visitante sobre Passagem Inversa, ações fora do turno, contadores, ordem e recargas. A repetição de Dobra causou o dano esperado nesse ensaio, mas o contador divergiu. Não descarte esses resultados sem repetir em navegador.

## Como repetir

Na raiz, com Node 20 ou superior, rode os comandos a seguir.

```cmd
node tests/accounts.cjs
node tests/adaptador_r15.cjs
node tests/passiva_gerador.cjs
node tests/v20.cjs
node tests/v21.cjs
```

A coorte está em tests/casos-v21.json. O comparativo pode ser repetido contra a função clássica preservada. O levantamento total exige as fichas privadas originais e não faz parte do site.

## Antes de publicar

1. Com Playwright e Chromium disponíveis, execute python tests/v21_interface.py em uma cópia de teste. Verifique também tests/criacao.py, tests/r19_interface.py, tests/visitante.py e os demais scripts Python. O navegador não iniciou neste ambiente.
2. Confira no desktop e no celular a abertura do simulador, edição, aplicação, salvamento, exportação e reimportação de uma passiva com níveis.
3. Em uma prévia com mestre e jogador, use uma regra de três ataques. Faça dois, reconecte o jogador, dê o terceiro e confira uma única ativação nos dois clientes. Repita após reiniciar a campanha e com o Familiar na iniciativa.
4. Teste a aprovação pelo mestre, a remoção de pontos quando permitida, os efeitos de PC, Dobra, domínio e o retorno de um chefe em outra fase. Confira o comportamento do assistente com o provedor real.
5. A sessão online, a interface renderizada, o provedor real e o ciclo completo de exportação do PDF não foram validados. A versão não foi publicada.
