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
