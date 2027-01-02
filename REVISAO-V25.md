# Revisão V25 · fichas prontas revisadas e personagens da comunidade

## Fichas prontas (pasta `prontas/` inteira)
- **Antes e depois:** eram 110 fichas, agora são 74.
- **Repetidas (30 removidas):** ficou só a versão mais atualizada de cada personagem. O critério foi:
  1. maior XP;
  2. depois a ficha mais completa;
  3. depois a mais nova.
  
  Personagens com versões removidas: Adamiron Panzerherz (11, juntando a grafia "Panzerhez"), Remy Fenrik (4), Nostradamus (3), Diorge SelvaRex (2), Stormageddon (2) e 1 versão cada de Alexia Vonkir, Erina, Margô Lettinia, Oberon Hazik, Ray Clarkson, Richard Rasmussen, Theo Ashford e Wood Cabi Deiro.
- **Rascunhos vazios ou de outro sistema (6 removidas):**
  - Teste (#2-26);
  - Vampiro condenado (#2-04), Anjo (#2-34) e Cowgrog (#1-13), sem nenhuma habilidade;
  - HuMAN o (#1-31), só com "Habilidade 1";
  - Dioralda (#0-11), ficha do Jogo das Flores.
- **Correções automáticas, com o próprio motor da ficha V11:**

  | Correção | Fichas |
  | --- | --- |
  | Pontos sociais que sobravam, distribuídos | 70 |
  | Pontos de atributo que sobravam, distribuídos | 39 |
  | Atributo base acima do máximo do nível | 28 |
  | Habilidade de dano sem tipo de dano (deduzido do nome e da descrição) | 49 |
  | Arma estourando o pool | 16 |
  | Arma no padrão antigo (UTL) convertida para até dois aprimoramentos V11 | 13 |
  | Habilidade custando mais que a energia máxima (subindo o nível quando havia pontos, senão baixando os números) | 14 |
  | Pontos de habilidade gastos a mais | 7 |
  | Ficha sem nome | 6 |
  | Qualidade a mais | 4 |
  | Origem secundária repetida ou vazia | 2 |

  A nota antiga "REVISÃO DO MESTRE" nas anotações do PDF foi atualizada ou apagada.
- **5 fichas ficam em "Para revisar"** porque precisam de uma decisão:

  | Ficha | Pendência |
  | --- | --- |
  | DJax Mixtape | sem origem |
  | Neptus | sem origem |
  | Alur'Shulragi | sem raça |
  | Alexia Vonkir | Sem Poderes + mago |
  | Curupira ("mata o mata protetor da mata") | Sem Poderes + mago |

- **Os códigos (#) não mudaram.** Links antigos de fichas que continuam na lista funcionam.

## Avisos falsos em fichas abertas do PDF (`mods/ficha24.js`)
- Buff ou Debuff "sem efeito" quando a ficha já tem Utilidade gasta: os efeitos estão na descrição.
- Atributo social acima de 5 ou negativo só por causa dos traços.
- Traço no formato antigo ("Analítico: +2 em Astúcia") também é reconhecido.

## Personagens da comunidade
- **Publicar:** em "Seus personagens", com a conta conectada, cada card tem o botão **Publicar** e pede confirmação.
  - Fotos grandes ficam de fora se a ficha passar de 1,5 MB.
  - O card leva uma miniatura.
  - Salvar de novo atualiza a versão publicada.
  - Toque em "✓ Publicado" para tirar.
- **Usar:** em **Fichas prontas › Da comunidade**, "Usar uma cópia" cria uma cópia na lista do jogador e abre a ficha. A cópia não altera a original.
- **Rota nova:** `/#guia/publica/<id>`.
- **Banco:** precisa rodar `supabase/migration_v24_publicos.sql` uma vez no Supabase. A migração cria a tabela `public_characters`:
  - todos podem ler;
  - só o dono cria, altera ou apaga.

## Testes
- Novos: `tests/prontas24.py` e `tests/publicos24.py`, com o Supabase simulado.
- A suíte Python toda passa.

## V26 · imagens e fichas importadas (`mods/imagens25.js`)
- **Imagens sumindo:** a ficha guardava a imagem inteira, duas vezes (url e base64). O armazenamento do navegador enchia, e a ficha era salva sem imagem.
  - Agora a imagem inteira fica no banco de imagens do navegador (IndexedDB).
  - A ficha guarda uma miniatura, que aparece no card de "Seus personagens".
  - A nuvem continua recebendo a ficha com a imagem. Ao sincronizar em outro aparelho, a imagem também vai para o banco de imagens.
- **Ficha importada de PDF não entrava em "Seus personagens":** o salvamento só existia para fichas criadas no site. Agora a ficha aberta de um PDF (ou "Usar ficha" das prontas) entra na lista na hora:
  - com todos os campos;
  - com os traços no formato antigo convertidos;
  - com as imagens do PDF (ou da galeria, nas prontas).
  
  Ao reabrir pela lista, a ficha volta igual. Testado em 6 fichas prontas.
- **Teste novo:** `tests/imagens25.py`.

## V27 · energia só no acerto
- Ataque básico: a arma só recupera energia se acertar. Errar, ou o alvo usar Esquiva, não recupera (o Núcleo Instável continua perdendo energia ao errar).
- Ações com custo: a energia só é gasta se acertar; se o alvo desviar, ela volta.
- Habilidades: se errar todos os alvos, o custo não é gasto. Com um acerto, gasta normal.
- Sentido Animal: se a nova rolagem acertar, a arma recupera energia.
- A rolagem de habilidade mostra ACERTOU/ERROU (ou o resultado por alvo) no dado; acertos de Debuff e afins também aparecem no registro.

## V28 · recomeçar o combate do zero
- "Recomeçar o combate" agora também zera: usos e recargas das passivas, invocações em campo, familiar, marcações de turno (último alvo, golpes, contagens por rodada), estatísticas do combate e "último ataque/habilidade".
- Vida, energia, sanidade, escudo, efeitos e recargas voltam ao início; vida máxima cortada durante a luta volta ao normal.
- Mantém combatentes, iniciativa, fichas, notas e o que o mestre editou. Bônus de início de combate (Armadura de Granito etc.) não acumulam.

## V29 · Agravado e Delírio pelo livro
- Quem está agravado perde 1d6 de HP a cada ação de aliado; em delírio, 1d6 de sanidade. Antes só perdia uma vez, no começo do turno de um aliado, e ações da retaguarda não contavam.
- Contam: ação principal, turno extra, ação da retaguarda e ação fora do turno. Não contam: ações livres, invocações, inimigos e cena livre.
- No modo PC, perde 1 PC por ação. Para em −máximo e avisa no registro.

## V30 · alvos das invocações
- Já funcionava na mesa: marcar um aliado põe todas as invocações nele; marcar um por invocação põe uma em cada (na ordem marcada).
- Corrigido: quando o jogador pedia pelo celular, a ordem em que ele marcou se perdia e a mesa usava a ordem da lista. Agora a ordem vai junto no pedido.

## V31 · muitas invocações
- Conferido com 48 invocações (dano, cura, escudo e efeitos): todas agem a cada rodada, inclusive as de quem está na retaguarda. As de quem está agravado não agem (o dono não age).
- O círculo da invocação mostra o número inteiro (C10, C11…), em vez de repetir "C1".

## V32 · publicar inimigos
- Em Inimigos › Meus inimigos, cada inimigo tem o botão Publicar (precisa estar logado). As anotações privadas nunca são publicadas.
- Nova aba "Da comunidade": lista os inimigos publicados, com busca, e o botão "Copiar para meus inimigos". A cópia é sua: pode editar e pôr em combate.
- Editar um inimigo publicado atualiza a versão da comunidade; excluir tira de lá.
- Precisa rodar uma vez supabase/migration_v32_inimigos_publicos.sql no Supabase.

## V33 · página de Inimigos (bestiário)
- Nova página /?fichas=inimigos, no estilo de Fichas prontas: abas Seus inimigos, Prontos e Da comunidade, com busca e filtros de região e ameaça. O botão Inimigos da página inicial abre essa página; na mesa, a lista de inimigos tem o atalho "Bestiário com inimigos prontos".
- 77 inimigos prontos, originais, de todas as regiões do livro (BloomHill, Cidade do Amanhã, Night City, Belford Roxo, Marrakesh, Koravia, Ogami no Niwa, Terra del Sol, Atlantis, Paraíso dos Magos, Haima, Floresta Onírica, Buraco Celestial, Zona Nula, Bar Mágico, Abismo, Espaço e cultos dos Celestiais), do Rank 0 (lacaio) ao Rank 4 (chefe lendário com 3 fases). Cada um tem descrição, fraquezas e resistências pelos 17 tipos de dano, passiva e habilidades; os chefes têm fases e poder (Suprema aprimorada, Domínio ou Transformação).
- Ficha completa de cada inimigo, botão Copiar (vai para Seus inimigos e para a mesa) e Baixar JSON.
- Foto dos inimigos em alta: o retrato agora é salvo com até 900 px (antes 300 px) e aparece grande no card.
- Arte vetorial própria para os prontos, nas cores de cada região, com moldura que cresce conforme a ameaça.
- Região e arte do inimigo são mantidas ao editar.

## V34 · inimigos prontos sem arte vetorial
- Saiu a arte vetorial. Os inimigos prontos usam as artes das nações do próprio livro (arte/nacoes), escolhidas para combinar com cada criatura (o Leviatã usa a arte do monstro marinho de Atlantis, a Cria usa o verme de areia de Marrakesh, a Pintura de Ares usa os guerreiros esqueléticos e assim por diante). Foram evitadas as artes que mostram personagens com nome.
- Os 8 sem arte que combine (BloomHill e os Palhaços) aparecem com as iniciais e "Sem retrato"; ao copiar, o mestre pode pôr a foto dele.
- A arte vai junto quando o inimigo é copiado: aparece na lista da mesa e como retrato do combatente.

## V35 · inimigos genéricos de super-herói
- 25 inimigos novos no grupo "Genéricos" (primeiro da lista de regiões): Policial de Patrulha, Tropa de Choque, Atirador de Elite, Soldado de Infantaria, Soldado Lança-Chamas, Capitão de Pelotão, Agente de Terno Preto, Capanga de Macacão, Capanga com Bazuca, Bandido de Máscara de Esqui, Segurança Particular, Mercenário, Ninja de Aluguel, Robô Sentinela, Drone Kamikaze, Robô Mordomo Rebelde, Robô de Demolição, Ciborgue Experimental, Mutante de Laboratório, Gorila Ciborgue, Tanque Blindado, Helicóptero de Ataque, e os chefes Cientista Maluco, Comandante da Força-Tarefa e Robô Gigante (3 fases).
- O bestiário pronto passa a ter 102 inimigos.

## V36 · bestiário refeito por etapa de campanha
- Os inimigos prontos foram refeitos com três etapas: Começo de campanha (lacaios de 10 a 40 de HP, chefes de 500 a 700 por fase), Meio de campanha (soldados de 400 a 1000, elites de 900 a 2800, chefes de 1400 a 2800 por fase) e Fim de campanha (lacaios perto de 700, elites de 1800 a 3300, chefes finais com 3 fases de 2300 a 5500).
- Cada inimigo tem papel (Lacaio, Soldado, Elite, Chefe) e arquétipo (bruto, tanque, vidro, evasivo, enxame, conjurador, suporte, regenerador, blindado, assassino, colosso), que mudam HP, CA, CD, bloqueio, iniciativa, energia e dano. CAs vão de 9 a 26.
- Todas as passivas foram reescritas com uma regra clara e um jeito de contorná-la (o que desliga a regeneração, o que quebra a defesa, como encerrar a luta sem matar).
- Habilidades de inimigo aplicam de verdade os efeitos escritos entre colchetes ([Queimadura II], [Lentidão I] por 2 rodadas, [Atordoamento]...), tanto na mesa quanto em inimigos criados pelo mestre.
- 7 inimigos novos de fim de campanha: Semente do Consumidor, Clone Sintético de Combate, Legionário da Ordem Vacante, Cavaleiro de Esmeralda Caído, Hidra Mutagênica, Fragmento de Selo Rompido e Titã de Esmeralda. Total: 109.
- Filtros da página: etapa da campanha e papel.

## V37 — Mecânicas de inimigos e chefes
- Novo `mods/mecanicas37.js`, em camada por cima da mesa: nada da estrutura anterior foi removido (passivas, habilidades, fases e poderes continuam iguais).
- 47 módulos em 8 famílias (A defesas condicionais, B janela de dano, C pressão e tempo, D alvos e posição, E adds, F recursos, G comportamento, H cooperação). A mesa aplica: imunidade por vínculo, escudo de tipo, barreira de limiar, ponto fraco, postura, limiar de fase, partes que renascem (Hidra), imparável, adaptação, carapaça, fase de dano, atordoamento por mecânica, último suspiro, interlúdio, sobrecarga, relógio de fúria, fúria crescente, conjuração interrompível, padrão de ataques, condenação, maré, dispersão, corrente, presa, retaguarda insegura, ondas, escolta, ordem importa, conselho, sacrifício, ninho, energia como escudo, contador, corrupção, roubo de buffs, reação, eventos, resistência lendária, duas formas, reflexo, fúria por aliado, marca, relíquia, aura e placas.
- Gatilhos manuais do mestre em qualquer inimigo (botão ⚙ na ficha do campo): invulnerável liga/desliga, janela de dano, expor, barreira, cumprir condição, interlúdio, golpe devastador anunciado, escudo de tipo, conjuração, golpe pesado, dano dividido, dispersão, corrente, condenar, presa, marca/relíquia, consumir add, roubar buff, invocar da biblioteca, criar objeto de cenário (vínculo deixa imune), contador e aviso.
- Selos no campo e na ficha mostram o estado (Imune, Escudo, Postura, Fúria…); "Esconder dos jogadores" por módulo.
- Objetos de cenário não entram na iniciativa. Recomeçar o combate tira objetos e invocados e refaz as mecânicas.
- Editor de inimigos: bloco "Mecânicas de combate" na etapa de habilidades, com galeria por família, parâmetros, fases e barra de peso (Lacaio 1, Soldado 2, Elite 4, Chefe 6 +2 por fase extra).
- 38 inimigos prontos receberam mecânicas (campo novo `mechs`; o resto do JSON ficou idêntico). A ficha do bestiário lista "Mecânicas na mesa".
- Decisões: invulnerável bloqueia até dano verdadeiro; objetos são atacáveis pelos jogadores; ocupar placa gasta a ação; relógio e último suspiro nunca derrotam sozinhos.
- Teste novo: `tests/mecanicas37.py`.

## V38 — Inimigos na régua das fichas prontas e fichas completas
- Régua tirada das 74 fichas prontas (HP, golpe e energia calculados pela própria ficha do site): golpe médio de um herói 11 no começo, 30 no meio e 60 no fim de campanha; grupo de quatro tira ~40, ~110 e ~225 de HP por rodada; HP mediano de um herói 16, 28 e 55.
- HP dos inimigos: lacaio cai com um golpe, soldado em uma rodada do grupo, elite em três, chefe em cerca de cinco por fase. Meio de campanha: soldado ~110, elite ~330, chefe ~550 por fase. Fim: soldado ~225, elite ~675, chefe ~1100 por fase.
- Dano dos inimigos: lacaio ~15% do HP de um herói, soldado ~25%, elite ~35%, chefe ~40% com duas ações. Nenhuma habilidade passa de 80% do HP mediano da etapa (12, 22 e 44).
- Nomes simplificados em 90 inimigos (Capanga, Policial, Tropa de Choque, Hidra, Leviatã…). Os ids continuam os mesmos, então cópias antigas não quebram.
- 33 inimigos novos (142 no total), 13 deles com mecânicas da V37 (Chefão, Senhor da Guerra, Rainha da Colmeia, Gêmeos do Sol e da Lua, Imperatriz da Tempestade, Rei Morto…).
- Fichas prontas: 50 fichas completadas pelo próprio editor do site (custos calculados pela ficha): 48 habilidades novas em espaços vazios, 19 talentos, 9 supremas/julgamentos/domínio onde a árvore já libera, 6 passivas próprias, 2 origens, 1 raça, 28 nomes de arma e 12 tipos de habilidade que estavam em branco. Nada escrito pelos jogadores foi apagado.
- Ficaram para o dono decidir: DJax e Neptus estão no nível 0 com mais habilidades do que o nível libera; Alexia e "mata o mata" combinam origem Sem Poderes com Mago; o Meteoro de Alur'Shulragi custa mais que a energia; várias fichas têm mais passivas do que a árvore libera.

## V38b — Aprimorar passiva e jogador banido
- Passiva ganha a etapa "Aprimorar passiva" (no passo a passo, na última etapa; na tela única, antes da descrição). O nível vai de 0 a 5 e usa os mesmos pontos de habilidade das ativas (campo H da ficha).
- Cada nível: −1 rodada de recarga (mínimo 1), custo de HP ou sanidade dividido por 1 + 0,2 × nível, −1 acúmulo exigido a cada 2 níveis (mínimo 1) e +1 de folga no balanço. A descrição que vai para a ficha já sai com os valores aprimorados e "PASSIVA (nível N)".
- O checklist de Subir de nível lembra que os pontos de habilidade também aprimoram a passiva.
- Mesa: personagem removido pelo mestre não trava mais o jogador. A remoção deixou de comparar relógios de aparelhos diferentes; cada entrada leva a marca da última remoção que o jogador viu. Ele volta com o mesmo personagem ou outro, e um aparelho com relógio adiantado também não desfaz a remoção.
- Mesa: o mestre pode banir o jogador (não o personagem) em Jogadores. Banido não entra com nenhum personagem, não faz pedidos e vê um aviso; "Liberar" devolve a entrada.
- Testes novos: `tests/passiva38.py` e `tests/mesa38.py`.
- Correção: as 7 passivas criadas para completar fichas prontas (Servalion, DJax, Neptus, Alur'Shulragi, Semideus, Violeta e Oshiro) saíam com o trecho vazio "PASSIVA. Sempre ativa: ." no fim. O texto foi limpo nos PDFs, e o criador de passivas não escreve mais esse trecho quando a passiva tem só descrição. A TORTA ASSASSINA do tromba ganhou descrição.

## V39 — Inimigos escondidos, vários campos e atacar aliado
- Inimigos entram com HP, energia e sanidade escondidos dos jogadores (aparece "??"; o estado enviado aos jogadores vai em porcentagem). O mestre revela um inimigo no ⚙ ("Mostrar números aos jogadores") ou todos em ⚙ Mesa. O modo mesa (TV) também esconde. Valores de escudo, barreira e contadores nos selos somem quando o inimigo está escondido.
- Vários campos de batalha: botão "🗺 Campo" no menu Ferramentas e etiqueta abaixo do título quando existe mais de um campo. Cada campo guarda combatentes, rodada, vez, registro e estatísticas; jogadores, banidos e chat são da mesa toda. O mestre cria, renomeia, troca e apaga campos (apagar pede confirmação) e marca quais personagens dos jogadores estão em cada um; quem fica de fora vê "Seu personagem está em outro campo de batalha".
- Atacar aliado: o jogador pode escolher um aliado como alvo do ataque básico (no toque no aliado aparece "Atacar aliado" em vermelho, por último na lista). O ataque não sai sozinho: abre a janela com o aviso "Você vai atacar um aliado. Não é recomendado" e só segue se o jogador confirmar. Na lista de alvos, aliados aparecem marcados com "⚠ aliado".
- Teste novo: `tests/mesa39.py`. Os testes r15 e r15d foram atualizados para as regras novas (inimigo escondido por padrão e opção de atacar aliado no fim da lista).
- Passiva: ao marcar "Uma vantagem", aparece "Vantagem em" para escolher a rolagem (acerto dos ataques, esquiva, bloqueio, Percepção, testes de cada atributo ou testes sociais), seguindo a regra de vantagem em um atributo só. A descrição sai "Recebe vantagem em …". Na mesa, a vantagem automática no ataque só entra quando a escolha é o acerto; nas outras rolagens o mestre aplica.

## V40 · Agravado e Delírio revisados contra o livro (Recursos → Morte, Estado agravado, Estado de Delírio)
- Perda de 1d6 agora é por **Turno de aliado** (glossário: Turno = a vez de um personagem na rodada): a vez de cada aliado na iniciativa, a ação da rodada de quem está na retaguarda e cada turno extra. Reação, ataque extra, ação livre, segunda ação de ataque do Assassino e combo não contam mais. A mesma vez não conta duas vezes, mesmo se o mestre voltar nela.
- **Morte**: o aliado morre quando o HP ou a sanidade fica negativo no tamanho do total (antes ele parava em −máximo e continuava podendo ser revivido). Morto não perde mais, não recebe cura e não pode ser alvo de Ressurreição. Se o mestre corrigir os valores à mão para acima de −máximo, ele volta ao estado agravado. A nota da R15 que dizia que o livro não tinha morte automática está superada.
- **Cura além de zero**: 18 curas diretas de origens e itens (Restauração Sanguínea, poção curativa, Maré de Mana, Canalização Arcana, Consumidor mental, Véu de Ilusão etc.) agora respeitam o teto: em agravado ou delírio só tiram do negativo, até 0. A Arma Biológica não cura mais quem está com 0 de HP.
- Para sair do estado continua sendo só Ressurreição (ou efeitos que o livro diz que revivem).

## V40 · Varredura de talentos e passivas de origem
- Testados os 341 talentos das 40 origens: os ativos foram usados um a um (com alvo inimigo e aliado, e com invocação, fundos ou combustão quando o talento pede) e os passivos rodaram numa luta padrão com e sem o talento, comparando o resultado. O que não mudou nada foi conferido no código, porque depende de situação específica (Lâmina Aérea, poção, falha crítica, 20 runas, queda a 0).
- Corrigido **FOCO ABSOLUTO** (Mago Selvagem): o contador nunca subia. Agora cada habilidade usada dá +1 acúmulo (máx. 8), também na cena livre. O bônus de +2 por acúmulo já existia.
- **MÃO DO IMPERADOR** (Mago Imperial) fica sem efeito na mesa: é narrativo.
- O resto dos talentos funciona. As passivas de origem passaram pela varredura geral (sem erro); 13 contadores de origem não têm gatilho automático declarado (Combustão, Congelamento Arcano, Reações Alquímicas, Forma Simbiótica, Pilotando etc.) e ainda não foram conferidos um a um.
- Contadores de origem conferidos um a um: Combustão, Congelamento Arcano, Reações Alquímicas, HP perdido, Marcas de Subjugamento, Ações de aliados (Mutante Espacial e Visitante, sem contar turno extra, como manda o livro) funcionam. Corrigido só o visual do **Mago Invocador**: "Invocações em campo" ficava em 0; agora mostra as invocações vivas (o bônus de dano e os +2 de energia já contavam certo).

## V40 · Moto e Armadura no card
- **Motoqueira**: o card mostra a barra da MOTO. Pelo livro ela não tem HP próprio: a Motoqueira perde a moto ao cair a 10 de HP (fragmentada: 20) e ela volta quando é curada. Então a vida da moto é HP atual − 10 (ou − 20). Mostra "caída · volta com cura" ou "fora da moto" quando for o caso.
- **Armadura Tecnológica**: o card mostra a barra da ARMADURA = energia (o livro diz que o HP da armadura é a energia). Mostra "fora da armadura · HP limitado a 10" e "destruída" (primária) ou "quebrada · reparo narrativo" (fragmentada).
- **Foto**: escolhida na etapa de imagens da ficha, no quadro "Foto da moto" ou "Foto da armadura" (aparece para quem tem essas origens). Fica guardada com o personagem, igual às fotos de herói e civil (navegador e nuvem), já reduzida para 400 px. Não vai para o PDF. Na mesa, o personagem salvo entra com a foto no card.
- Agravado e Delírio (ajuste do Igor): a perda de 1d6 vale para turno de aliado **e de inimigo** (vez na iniciativa, ação da rodada na retaguarda e turno extra). Reação, ataque extra e ação livre continuam sem contar.
- **Cartão do personagem**: com a foto da moto ou da armadura escolhida, o cartão ganha uma bolinha com ela ao lado do ícone da origem.

## V40 · Auditoria geral (26/12/2026)
- Telas: guia, inimigos, fichas prontas, biblioteca e mesa abertos no computador e no celular, todos os botões da página inicial e da mesa clicados (como mestre e como jogador). Sem erro de JS e sem estouro de largura.
- Ficha: 55 origens × 6 classes, 16 raças, 55 origens secundárias, níveis 0 a 20 e o PDF gerado de uma ficha por origem. Sem NaN, sem campo vazio, sem erro.
- Mesa: as 74 fichas prontas lidas do PDF entraram em luta de 2 rodadas usando ataque, todas as habilidades e todos os talentos ativos. Os 142 inimigos entraram em campo pelo bestiário, usaram todas as habilidades e foram derrubados (chefes com fase passam de fase, como esperado). Sem erro, sem NaN no log.
- Criação: 900 combinações de passiva (60 gatilhos × 5 preços × 3 alvos) passaram pelo passo a passo, pelo texto e pelo balanço; todos os 12 tipos de habilidade com valores de 0 a 99. Sem erro.
- Corrigido: a criação escreve "Quando um aliado age" e "Quando um inimigo age", mas a mesa só entendia "agir" e jogava essas passivas para ativação manual. Agora disparam sozinhas.

## V40 · Layout da mesa
- **Computador** (1100 px ou mais): o painel do personagem sai de baixo e vira uma coluna à direita, com a altura toda; o campo de batalha aparece inteiro. Recolhido, o painel vira uma barra no canto de baixo à direita e o campo ocupa a largura toda. O modo compacto continua igual. Celular e tablet continuam com o painel embaixo.
- **Botão de reação (😀)**: não fica mais em cima dos números de HP, EN e SAN. No celular sobe para cima do painel; no computador fica à esquerda da coluna.

## V40 · Salvamento
- Já funcionava no ataque comum (botão de reação na janela de esquiva/bloqueio, o golpe erra, paga a energia, uma reação por rodada) e nos debuffs aplicados por personagens (aparece "Salvamento: livrar X" na Folha de Ações).
- Corrigido: as habilidades dos inimigos do bestiário (dano e efeitos como Spray de pimenta) acertavam direto, sem chance de reação. Agora, ao confirmar a habilidade contra um aliado, a janela pergunta antes: "Salvamento: X salva Y" ou "Seguir sem reação". Quem é salvo não recebe o dano nem o efeito. Escudo e cura do inimigo não perguntam.
- Corrigido: no ataque comum, o Salvamento aparecia mesmo contra Suprema; agora some contra Suprema e Domínio, como diz o livro. O poder de fase dos chefes também fica de fora.
- Corrigido: salvar de um debuff cujo alvo já saiu de campo travava a ação.
- **Salvamento em tempo real**: enquanto um aliado está sendo atacado (janela de ataque aberta no mestre, ou a pergunta "Reação antes do golpe" de uma habilidade do bestiário), aparece no topo da tela do jogador que tem o Salvamento: "⚡ X está atacando Y!" com "Salvar Y" e "Deixar". Tocando em Salvar, o pedido chega ao mestre e é aplicado sozinho: no ataque comum o golpe erra; no bestiário o alvo fica marcado como salvo e não recebe o dano nem o efeito quando o mestre confirmar. Pedido que chega depois do ataque resolvido não vale e fica no registro. O mestre continua podendo usar o botão na própria janela.

## V40 · Acerto garantido contra quem não pode desviar (mods/garantido40.js)
- Alvo Atordoado, Congelado, Dissociado, Agravado, em Delírio ou preso por Amarras do destino: o modal de ataque troca Esquivar/Bloquear/Rolar por "Acerto garantido", com o motivo escrito. O jogador alvo não recebe pedido de defesa.
- Salvamento continua oferecido (é outro personagem que protege). Teste: tests/garantido40.py.

## V40 · Painel lateral no PC abaixo da barra fixa (mods/layout40.js v41)
- A coluna da direita começa abaixo de qualquer barra fixa no topo (ex.: barra da conta online). Teste em tests/layout40.py.

## V40 · Monstros (mods/boss.js v40 + mods/monstros40.js)
- Valores de dano com espaço ("2d6 + 2") ou com mais de um dado ("2d6+1d4") eram recusados pelo leitor do bestiário: habilidade dava "Confira o valor" e o ataque básico virava narrativo, sem dano. Agora são aceitos; monstros já em campo são consertados ao agir.
- Ataque básico de monstro regenera 20% da energia máxima (mínimo 2). Sem regeneração com Ruptura.
- Regeneração de HP do bestiário entra no começo do turno do monstro (antes só quando ele agia).
- Regeneração nova (≈2,5–8% do HP por turno): Cobaia, Simbionte, Lobo Alfa, Rastejante, Vampiro Renegado, Cria da Lua, Destronadora, Fugitivo, Máscara Rachada, Oni, Leviatã, Montanha Viva, Fragmento da Coletora, Brutamontes, Supersoldado, Gárgula, Rainha da Colmeia, Ceifador, Dragão Jovem.
- Teste: tests/monstros40.py.

## V40 · Efeitos especiais do criador de passivas (mods/v23.js v40)
- A Proteção I/II/III criada antes foi retirada a pedido do Igor: o efeito "Divide o dano do aliado" já fazia isso.
- Divide o dano do aliado: a parte dividida passa pelo bloqueio de quem protege (contra ataques e habilidades), escudo, resistências e demais defesas.
- Carga no próximo ataque, Roubo de vida, Ricochete e Dano de sanidade não funcionavam numa passiva sem condição: o leitor antigo transformava "causa 5 de dano em outro inimigo" em +5 de dano. Agora o leitor novo pega a frase da lista.
- Reembolso de energia lia o custo da habilidade anterior (devolvia 0 na primeira). Agora lê o custo da habilidade usada.
- Os 30 efeitos testados um a um na mesa: tests/v23_efeitos40.py.
- Conversões (excedente de cura vira dano / dano de sanidade / escudo, dano bloqueado vira cura, escudo perdido vira dano, sanidade perdida vira energia) só funcionavam com o gatilho "certo"; com outro gatilho escolhido no criador (ex.: "Ao atacar ou acertar") não faziam nada. Agora valem com qualquer gatilho, e o gatilho não dá espaço extra no balanço quando a frase só tem esses efeitos.
- Teste de ponta a ponta: tests/v23_chips40_guia.py clica cada botão do criador e guarda o texto; tests/v23_chips40.py usa esse texto na mesa.

## V40 · Bônus de atributo da raça e da origem na mesa (mods/atributos40.js)
- Ficha salva no guia que chegava à mesa só com o valor base (sem a cópia calculada: ficha duplicada, ficha antiga ou falha no cálculo ao salvar) entrava com Força, Destreza etc. = base + pontos de humano, sem o bônus da raça e sem o bônus permanente da origem (Desperto, Semideus, Bruxa, Mago Bardo, Mago Selvagem, Arma Biológica, Ciborgue).
- Agora a importação soma os dois com as mesmas tabelas da Ficha V11. Ficha que já vem calculada não soma de novo.
- No guia e no PDF gerado o bônus já estava certo. As 74 fichas prontas conferidas: todas certas.
- Teste: tests/atributos40.py.

## V40 · Efeito "Guarda dano para soltar" (mods/armazenar40.js + mods/v23.js)
- Frase: "guarda metade do dano recebido, até 10 por golpe e 30 no total, por 2 rodadas, para soltar no próximo ataque" (também "um terço" e "um quarto"). Exceção às regras 3 e 11: fração sempre com teto por golpe e total.
- Sempre ativa: guarda sempre, e o guardado vale por N rodadas do primeiro golpe. Com gatilho: o gatilho abre a janela de N rodadas.
- Conta o dano que entrou (HP + escudo gasto). "Soltar dano guardado" na folha (ação livre; jogador pede ao mestre) vira bônus no próximo ataque. Não soltou no prazo: perde. Token mostra 💥 com o total.
- Custo: 2 UTL (um quarto/um terço), 3 com metade; +1 acima de 2 rodadas; +1 se o total passar de 3× o teto por golpe. Sempre ativa com metade fica "forte" (pede condição ou mestre).
- Painel lateral no PC: também desce abaixo da barra da mesa online (#hubbar, que não é fixa) e volta ao topo quando a página rola.
- Testes: tests/armazenar40.py, tests/layout40.py.

## V40 · Divide o dano do aliado com vários aliados (mods/divide40.js + mods/v23.js v42)
- Em combate, no painel da passiva, quem tem o efeito marca os aliados protegidos (quantos quiser) ou "Todos os aliados". A escolha única antiga continua valendo até ser trocada.
- Sem custo extra no criador: quem sofre é quem divide. O teto "até X por golpe" vale em cada golpe de cada aliado.
- Uma versão por quantidade na criação, com custo (divideN), chegou a ser escrita e foi retirada antes de ir para o site.
- Teste: tests/divide40.py.

## V40 · Pacote do Defensor (ficha-v11.pdf, index.html, mods/defensor40.js)
- Ficha (CUSTO1–6, no PDF e na cópia compilada que o site usa): escudo e salvaguarda do Defensor com 50% de desconto (antes 30%). Escudo 20 de alvo único: 47,25 → 33,75 (igual a um dano 20 base).
- Criador: Interceptar não conta UTL para o Defensor; Provocar não conta UTL em habilidade de Escudo do Defensor (num Buff continua pagando).
- Mesa: Escudo firme (escudo dado por Defensor cai 1/4 por rodada, o resto segue caindo pela metade) e teto de escudo = HP máximo para todos.
- Textos da classe, glossário (Interceptar) e manual (escudo) atualizados. Cache da ficha: v17 / perdedores-v11-r16.
- A ficha que o Igor mandou (versão dele) tem outros scripts diferentes da ficha do site (HP, energia, recuperação, pontos, traços, validação da descrição da arma etc.). Só o custo do Defensor foi aplicado nas duas; unificar as versões fica para decidir.
- Testes: tests/defensor40.py, tests/defensor40_guia.py.

## V40 · Ficha do Igor no site (ficha-v11.pdf + cópia compilada no index.html)
- A ficha que o Igor mandou virou a ficha oficial: o PDF do site e a cópia compilada (FICHA_V10_FABRICA) foram gerados dela, com o custo do Defensor e o Condenado aplicados. Conferido: a cópia compilada calcula igual aos scripts do PDF (0 diferenças em 10 personagens).
- Corrigido com isso: pontos de arma do Mercenário, Detetive e Mago Ilusionista contados em dobro; Duelista com rank perdia o +15 de pontos.
- Condenado (bônus permanente): defesa e esquiva com o Espírito quando ele é maior (DEF e ESQUIVA no PDF e no site). Devoto da Liberdade já desviava com o Espírito; é a única outra origem com atributo trocado.
- Mesa: ficha de Condenado salva com o cálculo antigo é corrigida ao entrar (só quando o valor bate com o cálculo antigo); o bloqueio do Condenado reduz pelo Espírito (a Constituição continua nas fórmulas). Cache da ficha: v18 / perdedores-v11-r17.
- Testes: tests/condenado40_guia.py, tests/condenado40_mesa.py.

## V40 · Arma na mesa (mods/arma40.js)
- Salvaguarda da arma não entrava: a arma de apoio só aplicava a Cura (ou só o escudo, se não tinha cura); a de ataque ignorava as duas.
- Arma de apoio: Cura e Salvaguarda juntas no alvo (todos, com Irradiação), como habilidade de Cura/Escudo. Modificadores valem nas duas partes; Silenciada só no campo principal; Catalisador, Purificante e Vampírica uma vez por uso; energia regenera uma vez.
- Arma de ataque: ao acertar, autocura e autoescudo no valor cheio, como habilidade de Dano. O autoescudo é escudo da arma (Ancoragem segura).
- Escudo Improvisado: também na retaguarda (primeira ação da rodada) e, no nível III, ao ser atacado (1× por rodada). O nível II (passar a um aliado adjacente) segue manual.
- Ancoragem: segura o escudo da arma de apoio, o autoescudo e o Escudo Improvisado; nível III devolve 5 de dano quando o escudo ancorado quebra.
- Ritualística, Recarga/Sobrecarga e Superaquecimento passam a valer na arma de apoio (antes só no ataque). Arma superaquecida não cura nem dá escudo na rodada seguinte.
- Botão e janela da arma mostram "cura X · escudo Y" e "autocura/autoescudo".
- Teste: tests/arma40.py.

## V40 · Interceptar (mods/salvamento40.js v45, mods/boss.js v41)
- Depois de interceptar, o Defensor recebe o golpe e pode bloquear, mas não esquivar (antes a esquiva aparecia).
- Escudo do Interceptar passa pela Fratura e conta como escudo firme do Defensor.
- Contra habilidades do bestiário: botão "Interceptar" na reação antes do golpe (troca o alvo pelo Defensor).
- Jogador do Defensor vê o aviso em tempo real e pede o Interceptar (ataque comum e bestiário).
- Bug encontrado junto: qualquer atualização da mesa redesenhava a janela da habilidade do inimigo e desmarcava os alvos. Com a reação antes do golpe (Salvamento/Interceptar), "Seguir sem reação" dava "Selecione pelo menos um alvo". Os alvos marcados agora ficam guardados.
- Teste: tests/interceptar40.py (e tests/salvamento40.py mais rígido).

## V40 · Jogadores se veem (mods/pjs40.js v41 + supabase/migration_v40_jogadores_se_veem.sql)
- O jogador só lia o próprio registro em "jogos" (regra do banco), e a mesa montava os personagens só a partir dali.
- Agora o mestre publica todos os PJs na cópia da mesa (M.pj) e o jogador monta os outros a partir dela, menos quem foi tirado da mesa. Funciona mesmo sem a migração SQL; com ela, o jogador também lê direto os registros dos colegas de mesa.
- Teste: tests/pjs40.py.

## V40 · Varredura geral da mesa (26/12)
- Rodado em navegador: os 142 inimigos prontos usando as 370 habilidades (com fases e derrota), as 74 fichas prontas importadas usando habilidades, arma e talentos com turnos passando e queda, os 97 efeitos em PJ e em inimigo, e todos os botões da tela do mestre e do jogador (dois níveis de janela). Nenhum erro de JavaScript e nenhum valor quebrado.
- Conferidos os números de 60 efeitos contra a descrição (dano, defesa, precisão, desvio, regenerações, DoTs, Fratura, Exposto, Silenciamento, Eletrificado, Toque da morte etc.), agravado/delírio e escudo contra dano verdadeiro: tudo certo, menos o que vem abaixo.
- Corrigido (mods/mesa40.js):
  - Fragilidade e Resistência vindas de habilidade, passiva, talento ou inimigo entravam sem tipo de dano e não faziam nada. Agora ficam no tipo da habilidade ou, sem tipo, no primeiro tipo de dano que o alvo sofrer.
  - Habilidade de Purificação tirava Amarras do destino (que não pode ser purificado), a Exaustão mágica e a Exaustão de energia. Esses ficam.
  - Supressão só barrava o pedido do jogador; na janela do mestre e na mesa local deixava usar habilidade e talento. Agora barra com aviso.
- Testes: tests/mesa40.py e tests/varredura40.py (varredura rápida para as próximas mudanças).

## V40 · Passivas que revivem (26/12, mods/mesa40.js v41, mods/agravado29.js v42, index)
- Condenado (Maldição, origem principal): "sempre que receber dano fatal, retorna a custo de 3d6 de sanidade" só disparava quando o golpe levava o HP ao −máximo (morte); o golpe que derruba deixava agravado. Agora o golpe que derruba já faz voltar com 1 de HP pagando 3d6 de sanidade, como as outras passivas do livro que disparam "ao ser reduzido a 0 HP". Não dispara em delírio; a fragmentada não tem.
- Reflexo Muscular (Arma Biológica): a mesa tratava como agravado (perdia a vez e saía da lista de alvos). Agora segue de pé com HP 0, o dano vai para a sanidade e, quando ela acaba, desmaia.
- Contrapeso Existencial (Receptáculo): voltava com HP cheio e sanidade 0, mas ficava em delírio. Agora a entidade age (selo ENTIDADE); morre se a sanidade chegar ao −máximo.
- Andarilho: o livro diz que não morre ao negativar o HP; a mesa matava no −máximo. Agora fica agravado (só morre pela sanidade).
- Quem volta (Maldição, Pacto de Sangue, Sethos, Protocolo de Emergência, Caminho da Resistência) não fica com "caiu: estado agravado" no registro.
- Conferidos e já funcionando: Pacto de Sangue, Caminho da Resistência III, Protocolo de Emergência, Sethos, Deslocamento, Plot Twist.
- Passiva criada no criador de passivas não revive: o livro proíbe (efeitos de reviver são só de habilidades ativas).
- Teste: tests/revive40.py.

## V40 · Poderes de inimigo, duração por ciclo e dano dos inimigos (26/12)
- Domínio e Transformação de inimigo (mods/boss.js v42): o efeito (dano nos alvos, cura e escudo do poder) só voltava uma vez por rodada no domínio e nunca na transformação. Agora vale em cada turno do inimigo enquanto o poder dura (chefe com 2 turnos por rodada bate 2 vezes).
- Duração em rodadas (mods/mesa40.js v42): o efeito aplicado no turno de alguém só perde uma rodada quando a vez volta para essa pessoa (um ciclo). Se a vez dela não acontecer (morreu, saiu, perdeu o turno), conta no fim da rodada. Sem vez (fora do combate), conta no fim da rodada como antes. Vale também para domínio e transformação de personagem.
- Dano dos inimigos conferido: as 384 habilidades de dano dos 142 inimigos prontos caem dentro da faixa do dado; os poderes de fase também.
- Testes: tests/ciclo40.py; tests/chefes.py e tests/smoke.py atualizados para a regra nova.

## V40 · Chefes mais fortes e registro do dano inimigo (26/12)
- Ataque básico em vários alvos: novo campo de fase "Alvos do ataque básico" (1 a 10). Com mais de 1, o ataque básico usa a janela de alvos e rola o dano de cada alvo. Prontos: chefes atingem 2 (3 nos de fim de campanha); elites 2 a partir do meio; lacaios e soldados seguem com 1.
- Habilidade de inimigo com dano na sanidade: campo "Dano atinge" (HP, Sanidade, HP e sanidade) no editor; o texto "dano na sanidade" também vale. 23 habilidades prontas mentais/de pesadelo passaram a atingir a sanidade (antes tiravam HP mesmo dizendo sanidade).
- Habilidades de dano de chefes e elites sem efeito ganharam um debuff do tipo do dano por 2 rodadas (Fogo → Queimadura I, Cortante/Perfurante → Sangramento I, Mental → Ruína mental I etc.; 81 habilidades).
- Registro: cada golpe de inimigo mostra "⚔ Inimigo → Alvo: golpe dado [faces] = total de dano (tipo)", inclusive no ataque comum e no poder de fase; corrigido o "(Ataque básico (Ataque básico))".
- inimigos/prontos.json com cache novo (?v=40b). Inimigos já copiados para a biblioteca do mestre mantêm os dados antigos até serem adicionados de novo pelo bestiário.
- Teste: tests/chefe40.py.

## V40 — Forja de inimigo, ficha em PDF e turno extra

- **Editor de inimigo refeito** em 5 passos: Quem é → Números → Ataques → Regras → Ficha. Papel (Lacaio/Soldado/Elite/Chefe) e etapa (Começo/Meio/Fim) por botões; "Preencher números sugeridos" usa a mediana dos inimigos prontos do mesmo papel e etapa. "Salvar" funciona em qualquer passo; nada da estrutura antiga de dados foi removido (editar um pronto e salvar mantém fases, poderes, habilidades e mecânicas).
- **Habilidades por campos**: tipo (Dano/Cura/Escudo/Só efeito), dados com atalhos, elemento, recurso (HP/SAN/ambos), nº de alvos (limite cobrado na mesa), recarga em rodadas (bloqueia o uso e zera ao rolar iniciativa), efeitos escolhidos da lista oficial com rodadas e acúmulos, e "ganha turno extra ao usar". Ataque básico com elemento, recurso e nº de alvos.
- **Ficha do inimigo**: prévia no passo 5 e PDF em A4 deitado no estilo da ficha V11 (botão no passo 5 e "PDF" na lista). Página 2 automática para fases, mecânicas e notas.
- **Turno extra de inimigo**: o efeito "Turno extra" (de qualquer origem) agora libera um novo bloco de ações quando as normais acabam, e é consumido.
- Testes: `tests/forja40.py`; `chefes.py`, `r15_chefe.py`, `energia.py` e `smoke.py` adaptados ao editor em passos.
- **Só efeito**: confirmado que aplica efeitos da lista e turno extra. A causa provável era a cópia em campo ficar com a versão antiga da habilidade: agora, ao salvar um inimigo editado, os combatentes dele já em campo recebem as habilidades, passiva e ataque básico novos (log "Ficha de X atualizada em N combatente(s)"). Salvamento também reconhece "Só efeito" com debuff da lista como ataque.
- **Invocações (Ondas, Escolta, Interlúdio, Ninho)**: os adds são escolhidos numa lista com "Seus inimigos" e o bestiário por papel, viram etiquetas removíveis; o botão Invocar da mesa usa os mesmos grupos. O orçamento de mecânicas lê o papel do editor novo. Ouvintes do criador não se acumulam mais entre edições.
- **Novo combatente**: cartões "Trazer pronto" (Bestiário e seus inimigos, Ler ficha em PDF, Personagens salvos) separados da escolha de lado, que agora diz "Com os jogadores / Contra os jogadores" em verde e vermelho; nome padrão segue o lado. Mod `novo40.js` + `novo40.css`, reorganizando os mesmos botões.
- **Assistente de passiva** (`passiva40.js` + `passiva40.css`): etapas Ideia, Ativação, Custo, Alvos, Efeito e Revisão, com explicações reescritas em tom de mesa (as regras do livro continuam). Ativação em abas por tipo de gatilho; "Condição extra" recolhida com as escolhidas no resumo e subabas. Custo com "Ajustes finos" recolhido. Efeito em 7 cartões (Efeito pronto, Escalar, Regenerar, Causar dano, Curar e proteger, Especiais, Extras); "onde os bônus valem" virou a pergunta "Esses bônus valem em quê?" (Em tudo · Só ataques com arma · Só habilidades · Só suprema · Só talentos), que aparece abaixo quando a passiva dá um bônus, um aberto por vez, com ✓ nos que estão em uso. Leitura da mesa recolhida durante a montagem e aberta na Revisão; barra de poder escondida na Ideia. Nada foi removido: os mesmos controles são reorganizados depois de cada desenho.
- **Contratação (Magnata)** — `magnata40.js`: o minion segue a classe do livro. Estrategista: a janela do talento pede "Quem recebe o bônus de dano"; o aliado causa +[5+Influência] em cada ataque enquanto o minion estiver de pé, e cada minion estrategista soma (2 minions = +16 com Influência 3). Defensor: [Influência] de escudo só no aliado escolhido (antes ia para o grupo). Vanguarda: +1 Fundo cada vez que o minion age. Golpe de Estado dobra também bônus, escudo e cura. Tocar no minion permite trocar o aliado; se o aliado cair, o bônus volta para o Magnata. Minions na retaguarda agem normalmente.
- Conferidas sem mudança: Escudeiro (dano + escudo no caçador), Corvos Malditos (3 corvos por rodada), Advogado (protege o aliado escolhido), Golem de Rocha, Duelista e Curandeiro do Magnata. Teste: `tests/magnata40.py`.
- **Caminho do Invocador** — `invocador40.js`: a criatura escolhida na janela (Toca, Sethos, Thyforen) é a que aparece (antes sempre saía a Toca). Coelhos somam +2 por coelho ao próximo ataque de uma invocação sua e são gastos. Uma criatura do Caminho por vez; ao ser destruída (inclusive Sethos se sacrificando) o talento fica 4 rodadas em recarga. Thyforen causa dano Espiritual. Grau III dá [Espírito] de HP a todas as invocações. Teste: `tests/invocador40.py`.
- **Ataque do mestre em personagem de jogador** — `confirma40.js`: a janela abre só com o alvo e o botão "Atacar <nome>"; o pedido de Esquivar/Bloquear (e o relógio de 12 s) só vai para o jogador depois da confirmação. Trocar o alvo volta para a confirmação; "Decidir pelo jogador" continua. O relógio deixou de aparecer em pé (1/2/s). Teste: `tests/confirma40.py`.
- **Tela inicial**: a parte de Personagem fica em cima e a de Mesa embaixo, ocupando a largura toda (antes ficavam lado a lado); "Criar mesa" e "Entrar numa mesa" lado a lado dentro da parte de Mesa.
- **Tipo Mental atua na sanidade** — `mental40.js`: no criador, Cura/Escudo (e afins sem tipo de dano) ganham a opção "🧠 Mental", gravada na ficha como ELEMENTO MENTAL; Dano/DOT já tinham Mental na lista. Na mesa, habilidade Mental causa dano na sanidade, cura sanidade e dá escudo mental (barra de SAN listrada, absorve dano de sanidade). Alvo sem sanidade recebe no HP. Testes: `tests/mental40.py`, `tests/mental40_guia.py`.
- **Auditoria de efeitos** — `tests/efeitos40_auditoria.py` (79 verificações): todos os buffs, debuffs e aprimoramentos da lista aplicam o valor da revisão na mesa. Divergência de texto: Execução diz "abaixo da metade do HP" no criador, mas a mesa (e o glossário) aplica abaixo de 1/4.
- **Despertar (Desperto)** — `desperto40.js`: a primeira habilidade da rodada usa a ação extra do Despertar, então o ataque básico (ou outra ação principal) continua livre; antes só funcionava na ordem ataque → habilidade. Passiva fragmentada não ganha. Teste: `tests/desperto40.py`.
- **Mental em todos os tipos**: Debuff e Ressurreição também ganham a opção (DOT, Invocação e Ataque extra usam MENTAL da lista). Na mesa, efeitos por rodada de uma habilidade Mental (DoT, debuffs como Sangramento, regenerações, cura e escudo prolongados) atuam na sanidade; invocação Mental nasce mental e cada ação dela vai para a sanidade; Ressurreição Mental põe os pontos na sanidade (delírio). Invocação testada na mesa: o botão funciona.
- **Criador de Invocação** — `invoc40.js` + `invoc40.css`: ao escolher Invocação, os campos viram uma "ficha da criatura" (quantas, vida, alvos) com papéis Atacar, Curar, Proteger, Fortalecer (buffs) e Enfraquecer (debuffs), combináveis; cartão ao vivo mostra o que ela faz por turno. Ataque aceita qualquer tipo de dano (inclusive Mental). Proteger = Salvaguarda vira escudo por ação e Cura vira a vida; vai escrito na descrição e a mesa já abre nesse modo. Teste: `tests/invoc40.py`.
- **Invocação na mesa** — `invmesa40.js`: a janela separa "Buffs em (aliados)" e "Debuffs em (inimigos)", cada lado até o nº de alvos, e deixa escolher quem a criatura ataca, cura e protege (ou automático). A cada turno ela faz tudo: dano no inimigo, cura/escudo no aliado, buff e debuff. Tocar na invocação troca os alvos. Teste: `tests/invmesa40.py`.
- Observação: o guia recusa acrescentar efeito quando a habilidade passaria da energia máxima ("Chegou no limite") — Invocação é cara, então isso acontece cedo em personagens de nível baixo.

## V41 — A passiva criada conversa com a passiva de origem (30/12)
- **O que mudou na criação** — `origemcat41.js` (catálogo), `origemguia41.js`, `origem41.css`, com ajustes em `passiva40.js/css` e `v23.js`. As 40 origens têm peças próprias, na versão completa e na fragmentada (origem secundária). Nada foi retirado do assistente de passiva:
  - *Ideia*: três ideias prontas por origem (120); tocar numa delas monta a passiva inteira.
  - *Ativação*: aba "Da sua origem" com os momentos da origem (112 gatilhos, ex.: "Ao causar uma Combustão", "Ao selar o Pacto") e os estados e recursos dela como condição (113).
  - *Custo*: pagar com o recurso da origem (Rochas, Pulsos, Fãs, Runas, Fundos, vida extra, invocação…), sozinha ou no botão Ativar, e juntar acúmulos com os momentos da origem.
  - *Efeito*: cartão "Passiva de origem" com Melhorar (212 melhorias, de 4 a 6 por origem), Gerar (a passiva dá o recurso) e Crescer com ela (dano, acerto, esquiva, cura, defesa, energia, HP, sanidade, escudo ou dano no alvo que acompanham o recurso até um máximo).
  - *Revisão*: resumo do que mudou na passiva de origem e a fraqueza que continua valendo.
- **Balanço**: cada peça usa poder ou abre espaço na mesma régua de antes. Regra 2 do livro: nenhuma peça tira a fraqueza ou o preço da origem (Mago Selvagem não fica mais barato, Parasita não recupera energia na Forma Simbiótica, Mercenário e Ocultista mantêm a perda de energia do ataque, Condenado segue sem cura de aliado etc.). Avisos para: peça de outra origem, peça que não existe na fragmentada, recurso que não sobra para pagar, escala que não alcança o máximo escolhido.
- **Na mesa** — `origemmesa41.js`: gatilhos, condições, custos, ganhos, escalas e melhorias são aplicados de verdade, com nome da passiva no registro. Melhoria com a ativação da própria origem (ou "Sempre ativa") vale sempre; com outra ativação, fica pronta para a próxima vez. Limites (1x por rodada, por combate, por alvo, recarga) contam uma vez por ação.
- **Leitor de passivas** (`v23.js`): "Precisa juntar acúmulos" agora funciona junto das peças especiais (antes virava uma segunda passiva vazia); gatilho escrito à mão vira ativação manual e condição escrita à mão não derruba mais o gatilho; o resumo da passiva na mesa mostra também os efeitos antigos, os limites e o custo.
- **Corrigido no caminho**:
  - Ocultista: faltava na mesa trocar Runas por energia (1 Runa = 5 de energia, quando quiser). Agora é uma ação livre do personagem.
  - Arma Biológica: cura acima do máximo vira vida extra também quando vem de talento, passiva ou item, e uma cura não apaga mais a vida extra que já existe.
  - Mago Invocador: quando o jogador escolhia quem a invocação cura, o bônus de INT do Elo Protetor sumia (`invmesa40.js`).
  - "Recomeçar o combate" limpa a memória das peças de origem e devolve o recurso inicial (`reinicio28.js`).
  - Assistente de passiva: ao mexer num cartão de Efeito (Curar, Causar dano, Especiais, Extras), a tela voltava sozinha para "Efeito pronto" no toque seguinte. Agora o cartão aberto continua aberto (`passiva40.js`).
- Limite conhecido, que já existia: personagem colocado contra os jogadores não usa a passiva de origem na mesa, então as peças novas também não valem para ele.
- Testes: `tests/origem41_guia.py` (criação: as 40 origens como principal e secundária, e a mesa relendo cada texto), `tests/origem41_mesa.py` (cada peça e as 120 ideias em combate), `tests/passiva40.py` atualizado para 8 cartões. Os dois primeiros são longos: aceitam ids de origem como argumento (ex.: `python3 tests/origem41_mesa.py magoigneo devoto`).

## V43 · retaguarda (31/12)

- **Turnos extras valem na retaguarda.** O extra nascia no começo da vez na iniciativa, e quem está atrás não tem vez. Agora o começo do turno de quem está atrás acontece na virada da rodada: Transformação, Ascensão, Motoqueira, Forma Simbiótica e talentos de turno extra dão a mesma quantidade nas duas linhas.
- **Assassino:** a segunda ação de ataque também sai da retaguarda.
- **Começo de turno das origens** (energia do Visitante, escudo do Super Soldado, Radiação…) também acontece atrás, uma vez por rodada.
- **Trocar de linha:** botão "Ir para a Retaguarda / Vanguarda" para o jogador e para o mestre. Gasta a ação da rodada ou um turno extra. A segunda ação do Assassino é só de ataque e não paga o movimento. Livre com Mobilidade e com Posicionamento Estratégico III; Imobilizar impede.
- Trocar de linha não dá outra ação principal na mesma rodada.
- **Passiva criada + passiva de origem (relato do Igor, "Assassina Benevolente"):** bônus que "também vale em" arma, cura, defesa etc. vale o tempo todo quando a ativação é "Sempre ativa" ou um gatilho da própria origem. Antes, com gatilho, ele ficava pronto para um uso só, e a ação seguinte gastava todos juntos, mesmo sem usar. Com outra ativação ("Ao ser atingido"), a ficha escreve "na próxima vez …", e o bônus só é gasto na ação em que entra.
- **Bônus "só na arma"** de qualquer passiva não é mais gasto por habilidade, e vice-versa.
- **Efeitos da arma (relato da Aino):** a mesa lê "Efeitos: […]" da arma. Ao acertar, debuffs no alvo e buffs em você; em arma de cura ou escudo, buffs em quem recebeu. A Dança vira apoio: escolhe o aliado, recupera energia e não causa dano; os debuffs dela rolam acerto. Quem já está na mesa precisa carregar a ficha de novo. Arquivo `mods/armaefeito43.js`.
- **Duração dos efeitos:** "[Efeito] por N rodadas" era lido sem a duração (1 rodada), também nas habilidades. Corrigido em `efeitosDaDesc`.
- **Fora da vez:** o painel do jogador mostra o que a origem deixa fazer a qualquer momento (Ocultista troca Runas por energia).
- Testes novos: `tests/interacao43.py` (cada peça com cada gatilho da origem), `tests/interacao43_gatilho.py`, `tests/armaefeito43.py`.
- Arquivo `mods/retaguarda43.js`; testes `tests/retaguarda43.py` e `tests/retaguarda43_jogador.py`.

## V42 · aprimorar a passiva de origem (31/12)

A passiva criada soma por cima da passiva de origem, e a passiva do livro continua inteira. Vale para as 40 origens, completas e fragmentadas. Substitui a ideia de "mudar" partes da passiva, que não chegou a ir para o ar.

- **Criação, cartão "Passiva de origem":** a aba Melhorar virou **Aprimorar**. A passiva do livro aparece em uma frase, e cada momento dela abre o que dá para somar ali:
  - *Também faz*: no mesmo momento, a origem também cura, dá escudo, energia, sanidade, dano, dano na sanidade, reforço no próximo ataque, buff, debuff, tira debuff ou gera o recurso da outra origem. O jogador escolhe em quem e quanto.
  - *De onde mais vem*: o recurso (marcas, Poções, Rochas, Mísseis, Pulsos, Fãs…) também vem de habilidade, arma, golpe recebido, desvio, cura, talento, crítico, inimigo derrubado ou ação de aliado. O jeito do livro continua.
  - *Em dobro*: a cada 5, 4, 3 ou 2, o efeito da origem conta duas vezes. Rochas, sangue, Mísseis e Sobrecarga dobram a partir de uma quantidade.
  - *Também vale em*: o bônus da origem também entra na arma, nas habilidades, nas curas, na defesa, no acerto ou na esquiva.
  - *Mais forte*: as melhorias da V41, cada uma no momento em que ela age. Nenhuma saiu. Quatro novas: buffs do Ilusionista duram o dobro, a Dobra do Visitante dobra a próxima cura ou o próximo escudo, e o ronco da Motoqueira força as curas contínuas.
- **Alquimista:** guardar Poções dobra os dados da próxima (a cada 3, até 4 vezes). A terceira e a quarta dobra esperam o mestre, no botão do painel de passivas. A Doida não tem dado, então não gasta a carga.
- **"+ outra parte":** segunda frase na mesma passiva, com ativação própria ("E também: …" na ficha).
- **Ideia:** três ideias novas por origem, na completa e na fragmentada, todas equilibradas. As 120 da V41 ficam em "Mais ideias".
- **Conte com as suas palavras:** com o assistente do site ligado, o jogador descreve e o assistente só aponta peças que existem. Números, ficha e barra saem do mesmo lugar dos botões.
- **Crescer com ela:** o limite deixou de ser do bônus ("até +5") e passou a ser do recurso ("contando até 25"). Se o recurso já tem máximo próprio, a frase não fala de limite. Acerto e esquiva param em +4. Fichas antigas com "até +X" continuam lidas.
- **Balanço:** mesma régua das outras peças (8 de dano, 6 no próximo ataque, 10% do HP, da energia ou da sanidade, ou um nível de buff = 1 de poder; área +1). O momento da origem abre espaço como um gatilho, e bônus que já fica ligado o tempo todo não ganha com isso. Regra 2: onde a peça devolveria o preço da origem, a opção não aparece (energia para Mercenário, Selvagem e Parasita na Simbiótica, HP para quem paga ou perde HP, sanidade para a Bruxa…).
- **Mesa:** o motor do livro não muda. `origemmesa41.js` avisa cada momento e cada bônus, e `aprimoramesa42.js` acrescenta. Uma peça não se liga pelo que ela mesma causou, então duas origens que se alimentam não viram laço. O cartão da passiva de origem mostra o texto do livro e, embaixo, o que a passiva soma.
- **Arquivos:** `aprimoraori42.js` (dados das 40), `aprimoracat42.js` (frases, preço e leitura), `aprimoraguia42.js`, `aprimorafala42.js`, `aprimoramesa42.js`, `aprimora42.css`; ajustes em `origemcat41.js`, `origemguia41.js`, `origemmesa41.js`, `v23.js` e `passiva40.js`.
- **Testes:** `node tests/aprimora42_leitura.js` (69 mil frases, sem navegador), `tests/aprimora42_mesa.py` (cada peça das 40 origens em combate; aceita ids de origem), `tests/aprimora42_regras.py`, `tests/aprimora42_guia.py` e `tests/aprimora42_fala.py`.

## V45 · bônus da arma na ficha e "acertou" só em quem foi atingido (31/12/2026)

- Os bônus fixos da arma entram no campo da direita da ficha (DANOextra, CURAextra, SVLextra, UTLextra): tipo (Arma de Fogo, Projétil, Dança) e aprimoramentos de valor fixo, no nível do rank. Não gastam o saldo. Bônus que dependem da situação (Agravante, Sedenta, crítico) continuam só na mesa.
- O que o jogador já tinha escrito nesse campo além do bônus continua lá.
- A mesa já somava esses bônus no golpe. Ela recebe a arma sem eles, então nada conta duas vezes (`mods/acerto45.js`), e o botão mostra a conta (8+7).
- Projétil: o +3 agora vale também para cura e escudo, como no livro.
- "Acertou" em todos os inimigos: o HP oculto chegava em % pelo canal rápido e em número pelo banco, e cada troca parecia dano. Agora a escala é a mesma e só pisca quem o mestre marcou como atingido.
- Teste: `tests/bonusarma45.py`.
