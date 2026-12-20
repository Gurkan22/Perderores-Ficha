# Perdedores RPG | R15

Correções da auditoria de 17/12/2026. Não mexi nas fórmulas de HP, Energia e Sanidade, nos bônus de classe nem nos descontos de custo, como combinado.

## Ordem de publicação

1. Publique os arquivos do site primeiro. O código novo funciona com o banco antigo: se as funções novas ainda não existirem, ele volta ao jeito antigo.
2. Depois rode `supabase/migration_r15.sql` inteiro no SQL Editor do Supabase. Instalação nova roda só `supabase/schema.sql`, que já inclui tudo.
3. Peça para todo mundo recarregar a página.

Se rodar a migração antes de publicar o site, os jogadores com a versão antiga em cache deixam de ver a mesa até recarregarem.

## Segurança e dados

| O que mudou | Onde |
|---|---|
| Jogadores não leem mais a tabela de campanhas. A mesa chega pela função `get_campaign`, que tira fases futuras de chefe, habilidades e passivas das criaturas, notas e o histórico de rodadas. Da fase atual do chefe ficam só turnos, ações e nome, que o jogador precisa para montar a mesma ordem de turnos do mestre. Com "esconder números" ligado, HP, energia, sanidade e escudo dos inimigos vão em porcentagem, e a barra continua igual. | `migration_r15.sql`, `supabase-client.js` |
| O estado que o mestre manda pela sala também vai em porcentagem quando os números estão escondidos. | `index.html` (mesa, `resumoSt`) |
| A sala não aceita mais broadcast direto do navegador. Tudo passa por `room_send`, que carimba quem enviou com a conta logada. Ninguém consegue mandar pedido em nome de outro jogador. | `migration_r15.sql`, `supabase-client.js` |
| O jogador só aceita estado da mesa, pedido de defesa e fim de pedido se vierem do mestre. | `supabase-client.js` |
| Atualização da mesa para jogadores vem pelo canal privado `sync:{código}`; mesa pública também recebe. O mestre assina só a própria mesa (filtro por código). Fichas, perfis e documentos também passaram a assinar só a linha que interessa. | `supabase-client.js`, `migration_r15.sql` |
| Aviso que chegava no meio de uma busca era perdido. Agora a busca roda de novo ao terminar. | `supabase-client.js` |
| O painel inicial lista as mesas numa consulta só (`list_campaigns`), sem o estado do combate, e busca perfil só de quem aparece. | `index.html` (hub), `migration_r15.sql` |
| Perfis: cada conta vê o próprio e os de quem divide mesa com ela (e os mestres de mesas públicas). Antes, qualquer conta via todos. | `migration_r15.sql` |
| `isOwner`, `can` e `canEdit` devolvem valores reais. `syncMemberships` saiu. | `supabase-client.js` |
| Documentos `mestres/{id}/...` agora usam o id do caminho como dono. Na prática não havia vazamento: só o mestre abre histórico e capítulos. | `supabase-client.js` |
| `schema.sql` consolidado com bestiário, leitura de fichas pelo mestre, Realtime e tudo do R15. As migrações antigas foram para `supabase/antigas/`. | `supabase/` |
| Limite do assistente fica no banco (`assistant_rate_hit`) e vale entre instâncias da Vercel: por conta quando o navegador manda o token, senão por IP. Sem Supabase, usa o limite local de antes. | `api/assistente.js`, `index.html` (ficha) |

## Bugs

- Link direto `#guia/mundo` e `#guia/sistema` abre o manual. O render original estava preso no `DOMContentLoaded` e desenhava a home por cima.
- A ficha V11 ficava guardada no navegador para sempre (Cache Storage), então quem já tinha usado o site nunca recebia um PDF novo. Agora o endereço e o cache têm versão (`ficha-v11.pdf?v=15`, `perdedores-v11-r15`) e o cache antigo é apagado.
- `api/supabase-client.js` (cópia velha de código de navegador dentro de `/api`) foi removido.
- Uma ficha com JSON quebrado não impede mais as outras de sincronizar; o aviso diz qual falhou.
- pdf-lib carrega de uma segunda CDN se a primeira falhar (ficha e mesa).
- Tabelas mortas com valores antigos saíram da ficha: `BUFFS`, `DEBUFFS`, `FX`, `DOMINIO_APR`, `TRANSF_APR`. A automação de Domínio e Transformação nunca usou essas tabelas.
- Efeitos removidos do livro (Imunidade, Esquiva, Invulnerabilidade) seguem reservados em `mods/v11.js` para não quebrar fichas salvas, agora marcados como "(removido)". O "Turno extra" de aprimoramento ganhou o mesmo texto do buff.
- Amarras do destino exige Devoto do Destino, não qualquer Devoto.
- Elemento do Mago Ilusionista passou de `PSIQUICO` para `MENTAL`, o nome do livro.

## Divergências do livro

- Modificadores: 1 ponto rola com desvantagem e 2 pontos rolam d20 puro, na ficha do site, no PDF e nos inimigos.
- Meio-Cetra: vantagem em testes de Espírito (texto e marca "V" no modificador).
- Afinidade Negativa: dispara ao usar a arma, mesmo errando ou sendo esquivado.
- Energia Reversa dos magos base: 1:1. A versão Incompleta do Selvagem segue 2:1.
- Devoto: 15 acúmulos em todo o site (passiva do Devoto; a mesa já usava 15).
- Mago Gélido fragmentado: Friagem II (ficha, mesa e PDF).
- Mutante Espacial fragmentado: texto certo (Radiação Cósmica, +3 por acúmulo).
- PvP no PDF: valor de habilidade, arma e suprema pela tabela do livro (2, 3, 4 ou 5 PC); aumento de dano de passiva ou talento a 1 PC por 30, com teto de 2 PC por talento; HP máximo a 10 por PC.

## Origens (review de funcionamento)

- Detetive (primária): ataque básico com acerto garantido.
- Portador de Relíquia: +[nível da origem] de regeneração na arma (ficha e PDF).
- Mago Ilusionista: duração dobrada vale para todos os debuffs, inclusive Atordoamento.
- Armadura Tecnológica: o registro diz "energia" quando a armadura absorve o golpe.
- Condenado: o registro não mostra mais "morreu" antes de voltar do golpe fatal.

## Mecânicas da mesa (segunda review)

- **Ordem de turno estável.** Antes, se alguém trocava de linha no meio da rodada (troca manual, Mobilidade, Deslocar, empurrão do Impacto), a vez pulava para outra pessoa e alguém perdia o turno. Agora a mesa acompanha quem está agindo, inclusive em chefe com vários turnos, e quem vai para a Retaguarda durante o próprio turno termina o turno normalmente. O jogador recebe quem está agindo junto com a vez.
- **Atraso de turno:** joga o alvo para o fim da ordem nesta rodada; se ele já agiu, vale na próxima. Antes só escrevia no registro.
- **Avanço de turno:** o aliado age logo depois de quem está agindo, sem pular ninguém; se já agiu, age primeiro na próxima rodada. Antes pulava direto para ele e quem estava no meio perdia a vez. Os dois valem só para uma rodada.
- **Deslocar:** o alvo volta para a linha de origem no fim do próximo turno dele (na Retaguarda, no fim da rodada em que agir, ou da seguinte). Antes ficava na outra linha para sempre.
- **Exposto:** o próximo ataque contra o alvo é crítico (ataque básico, habilidade ou golpe de inimigo) e o efeito some. Alvo exposto não esquiva. Antes não fazia nada.
- **Amplificação:** libera +1/+2/+3 alvos na próxima habilidade de alvo único. Antes a tela travava em 1 alvo.
- **Amplificação e Multiplexação de uso único:** somem depois da habilidade de alvo único. Antes ficavam para sempre. A Multiplexação do Caminho do Multiplexador, que tem duração, continua até acabar. Multiplexação vale só para habilidade de alvo único, como no livro.
- **Marcação nível III:** +3 de acerto contra o alvo marcado (antes +2 em todos os níveis).
- **Impacto:** o registro dizia que o alvo foi atordoado mesmo sem crítico. O atordoamento já era desfeito; agora o registro avisa.

Conferido e funcionando: todos os buffs e debuffs numéricos da tabela (dano, precisão, defesa, resistência mental, velocidade, Leveza, Enfraquecimento, Lentidão, Vulnerabilidade, Exaustão), regenerações, Dreno, Ruína, DoTs com acúmulo, Envenenamento verdadeiro, Infecção, Eletrificado, Friagem e Congelamento, Atordoamento, Dissociação, Corta cura, Fratura, Resistência e Fragilidade por tipo, Dobro de efeito, Turno extra, Medo, Provocar, Confusão, Jurado de morte e Imobilizar. Nas armas, os três níveis de 22 aprimoramentos (Exigente, Pesada, Potente, Instável, Frenética, Imprecisa, Penetração, Coordenação, Corrosiva, Foco, Núcleo Instável, Escudo Improvisado, Guardião, Amaldiçoada, Agravante, Golpe de Abertura, Recarga, Barulhenta, Rompe-Guarda e os outros testados).

## Terceira review (raças, aprimoramentos e testes)

- **Testes fora de combate** somavam o atributo cru ao d20 (Força 10 rolava +10). Agora usam o modificador do livro: 1 ponto com desvantagem, 2 com d20 puro, 3 a 14 com atributo − 1, 15 ou mais com +15 e vantagem. Meio-Cetra tem vantagem em Espírito e Kitsune em Destreza.
- **Transformação:** o +2 em todos os modificadores agora vale também na esquiva (antes só no acerto).
- **Transfusão (arma):** o nível III cura o dano inteiro (antes metade). O defeito entrou: no nível I as curas de outras fontes no usuário caem pela metade; no II, caem 5.
- **Médico de Campo (arma), nível I:** repetir o mesmo alvo em seguida corta o valor pela metade (antes não mudava nada).
- **Frágil (arma):** margem de crítico +1, sem somar com Fio Afiado. Antes não mudava a margem.
- **Contra-ataque (arma):** só revida ao Defender (antes também na esquiva). Nível I exige anular todo o dano; II revida com qualquer bloqueio; III revida com o dobro de dano e não gasta a reação da rodada.

Conferido e funcionando: bônus de atributo e passivas das 15 raças (Fayne, Atlante, Vampiro, Anjo, Automatron, Meio-Cetra etc.), os aprimoramentos de habilidade (Autocura, Purificação, Carregável, Ataque Combinado, Execução, Dano verdadeiro, Alinhamento Negativo), os de classe (Bênção Latente, Improviso, Contingência, Aparar, Interceptar) e mais 25 aprimoramentos de arma nos três níveis (Peso Morto, Trajetória Curva, Vampírica, Silenciada, Ricochete, Irradiação, Condutor, Alinhamento, Catalisador, Ancoragem, Sedenta, Superaquecimento, Ritualística, Ataque Tardio, Empunhadura Dupla, Purificante, Sinergia, Obra-prima e outros).

## Quarta rodada: automação

- **Transformação com aprimoramentos automáticos.** Ao ativar, a mesa lê no texto da suprema os aprimoramentos escolhidos na criação (por exemplo "Força 2", "Resistência 1") e mostra a lista na janela de ativação, onde dá para corrigir antes de confirmar. O que a mesa aplica sozinha:
  - Força (+12/+22 no ataque de arma), Poder (+2d6/+6d6/+10d6), Aprimoramento Adicional (+4/+8/+16 em dano, cura, escudo e regeneração), Ataque Empoderado (×2 no básico) e Berserk (×2);
  - Resistência (−6/−18 em todo dano), Fantasmagórico (não sofre dano) e Perfuração (dano verdadeiro);
  - Velocidade (+2/+4 turnos extras por rodada), Regeneração (5/10 por turno ou 20 por rodada) e Movimento Extra (segunda esquiva quando é acertado);
  - ao agir: Defesa Vital (escudo em si), Aura Defensiva (10 de escudo nos aliados), Forma Instável (tira um debuff de cada aliado) e Pressão Espiritual (desvantagem nos inimigos);
  - Aura Ofensiva (+20 no dano do usuário depois que ele age), Impacto Brutal (atordoa no básico) e Alcance Ampliado (o básico e as habilidades de dano pegam todos os inimigos).
  
  Voador, Berserk (o controle do mestre) e Efeito Incomum ficam como aviso no registro. A Transformação agora dura 2 rodadas por padrão (o campo vinha com 3), e o ataque básico de cura e escudo também sai dobrado, como diz o livro.
- **Passivas manuais** (pedido antigo). Botão "⚙ Ajustar passivas" na tela de ações. Cada passiva aceita:
  - bônus fixos de dano, acerto, desvio, redução de dano e cura ou escudo dado;
  - regeneração de HP, energia e sanidade no início do turno;
  - margem de crítico −1 (até 19) e vantagem em ataques;
  - acúmulos com máximo, ganho automático (ao acertar, ao ser atingido ou no turno) e bônus por acúmulo;
  - um efeito da lista aplicado sozinho ao acertar, ao ser atingido ou no início do turno.
  
  Os valores são travados nos limites do livro para passivas (−99 a 99, até 8 passivas). O mestre salva direto; o jogador manda como pedido para aprovação. Os acúmulos aparecem com botões − e + para o mestre.
- **Aprimoramentos de arma que faltavam:** Ocultável (−2/−1 de dano em combate aberto; no II, +5 no primeiro ataque do combate), Silenciosa (−2/−1 de dano) e Inerte (o golpe da arma ignora Enfraquecimento; no I perde os bônus de buffs, no II fica com metade).
- **Domínio:** conferido de ponta a ponta. Duração, ações extras, Frequência, Avanço de Rodada, Vantagem, Adicional, trocas equivalentes, custo zero, +5, acerto automático, choque de domínios e Exaustão Mágica já funcionavam.

## Quinta rodada: passivas criadas pelo jogador

- **A mesa lê o texto das passivas.** Toda habilidade do tipo Passiva vinda da ficha (PDF ou criação) tem o texto lido e vira regra automática. A tela de ações mostra, para cada uma, o que a mesa entendeu, e lista à parte os trechos que ela não conseguiu ler.
- **O que ela entende:**
  - bônus fixos de dano, acerto, esquiva, redução de dano e curas/escudos, com número ou fórmula (por exemplo "dano adicional com base em [ 2x Força ]", com dados incluídos);
  - onde o bônus vale: em tudo, só em habilidades ou só em ataques com arma; e se não vale em autocura;
  - crítico com 19 e vantagem no acerto;
  - regeneração de HP, energia, sanidade e escudo, em si, no aliado mais ferido ou em todos os aliados;
  - dano direto (retorno no atacante, dano em todos os inimigos), incluindo dano verdadeiro;
  - efeitos da lista de buffs e debuffs, com duração, acúmulos do efeito e alvo (em si, aliado, aliados, alvo, atacante, todos os inimigos);
  - acúmulos com teto, nos dois jeitos: cada acúmulo soma (+2 de dano por acúmulo) ou, ao completar, dispara o efeito e zera;
  - recarga, vezes por rodada, vezes por combate e custo em HP, sanidade ou energia;
  - condição de metade do HP (abaixo ou acima) e "só transformado".
- **Gatilhos:** sempre, início do turno, fim do turno, ao acertar, ao usar habilidade, ao ser atingido, ao esquivar ou bloquear, ao curar ou dar escudo, ao derrotar um inimigo e quando um aliado começa o turno. Bônus que dependem de outro momento (por exemplo "ao esquivar, +5 no próximo ataque") ficam guardados e valem na próxima ação, depois somem. Passiva com custo ou com condição que a mesa não reconhece ganha um botão **Ativar**, que cobra o custo e aplica o efeito.
- **Editor novo em "⚙ Ajustar passivas".** Abre com o que foi lido do texto. Mudar uma passiva lida faz a versão ajustada valer no lugar do texto; apagar desliga; "Ler os textos de novo" desfaz os ajustes. Passivas manuais antigas abrem convertidas para o formato novo sem mudar o efeito.
- O texto que a criação de ficha escreve para passivas foi conferido combinação por combinação (gatilho, alvo, efeito, atributo, regeneração, crítico, vantagem, acúmulos, custo, recarga e efeito próprio). Passivas salvas na nuvem com o passo a passo continuam no motor estruturado da R11; delas, a mesa lê só o "efeito próprio", que antes era ignorado.
- **Correções junto:** a descrição das habilidades era cortada em 400 caracteres na importação (agora 900); bônus de cura de passivas e da Transformação não somam mais em transferência de energia.

## Varredura geral

- As 54 opções de origem da ficha (incluindo as variações de Astro e Devoto), as 5 classes e as 15 raças passaram por todos os passos da criação de ficha sem erro, e uma ficha com passiva criada no passo a passo foi gerada em PDF, importada na mesa e teve a passiva funcionando sozinha.
- As 40 origens da mesa, como primária e como fragmentada, passaram por 3 rodadas de combate com ataque, os seis tipos de habilidade, cura, defesa, suprema, tela de ações e tela de passiva. Classes, raças, os 10 tipos de arma, todos os aprimoramentos de arma em seis ranks e os 12 tipos de habilidade passaram pelo mesmo roteiro, nas telas do mestre e do jogador. Nenhum erro de JavaScript, nenhum NaN ou "undefined" em recursos, registro ou tela.

## Sexta rodada: interface e qualidade de vida

**Mesa de combate**
- **Agir clicando no alvo.** Na vez de um personagem que você controla, tocar num inimigo, num aliado ou em si mesmo abre um menu ao lado do alvo. O menu mostra o HP, a CA e os efeitos do alvo, e lista só o que dá para fazer nele: ataque básico e habilidades ofensivas nos inimigos, cura, escudo, buff e purificação nos aliados, ressurreição em quem caiu. Cada opção mostra custo, valor, aviso de energia negativa e a chance de acertar (com vantagem, desvantagem, margem de crítico e Marcação). A opção escolhida abre a janela de sempre já com o alvo marcado. "Todas as ações" e "Ver ficha" ficam no rodapé do menu. No celular, o menu vira um painel que sobe da parte de baixo da tela. A barra de ações de baixo continua igual.
- Alvos possíveis ganham mira e brilho ao passar o mouse; a barra de ações avisa "ou toque num alvo no campo".
- Atalhos de 1 a 9 no computador para as ações da barra, com o número no canto de cada botão. Esc fecha o menu.
- Números de dano, cura e escudo sobem em cima de quem foi atingido, e o personagem atingido treme. Inimigo com vida oculta mostra só "acertou".
- Aviso grande de "SUA VEZ!" ou "VEZ DE (nome)" na troca de turno.
- Animações respeitam a opção do aparelho de reduzir movimento.

**Criação de ficha**
- **Modelos prontos de passiva** no primeiro passo do assistente (e na tela única): Couraça, Fúria Crescente, Sangue Frio, Olho de Caçador, Vínculo Protetor, Sede de Batalha, Lâmina Envenenada e Mente Blindada. Todos seguem as regras do livro, preenchem o passo a passo e levam direto para a revisão. O nome e a descrição só entram se estiverem vazios.
- **"Na mesa de combate, isto vira automático"**: enquanto a passiva é montada, o editor mostra como a mesa vai ler o texto e o que vai ficar para o mestre aplicar, com exemplo de como escrever para a mesa entender.
- A revisão da ficha ganhou o quadro "Passivas na mesa de combate", com a leitura de cada passiva.
- O campo de efeito próprio sugere frases que a mesa entende.

## Sétima rodada: estatísticas e acabamento

- **Estatísticas da luta, só quando alguém quiser ver.** O botão "📊 Estatísticas" fica na faixa da vez e abre um quadro com os destaques da luta: mais dano, mais cura, mais escudo, quem mais amplificou o dano, quem mais protegeu, maior golpe, mais abates e quem mais aguentou, cada um com os três primeiros. Embaixo, uma tabela completa por personagem com dano, cura, escudo, amplificou, evitou, maior golpe, críticos, buffs e debuffs dados, abates e recebido. Nada abre sozinho e não existe tela de vitória ou derrota.
  - "Amplificou" é o dano a mais que os buffs de Aumento de dano e as Vulnerabilidades de alguém geraram nos golpes de qualquer personagem; para isso a mesa agora guarda quem aplicou cada efeito.
  - "Evitou" é o dano cortado pelos Aumentos de defesa e Enfraquecimentos que a pessoa aplicou.
  - Dano de volta de passiva entra como recebido para quem apanhou, não como dano causado de quem atacou; dano contínuo entra só em "recebido". A nova iniciativa zera tudo, e inimigo com vida oculta mostra "?" no recebido para os jogadores.
- **Barra de ações compacta.** O botão "▭ compacto" deixa só uma fileira de botões de ação e esconde a ficha e as passivas, liberando o campo; "▣ detalhes" volta ao normal. A escolha fica salva no aparelho.
- **Efeitos explicados no toque.** No menu do alvo, tocar num efeito mostra o que ele faz e quanto tempo falta, o que resolve o celular, onde passar o mouse não existe.
- **Sugestões de efeito próprio na criação de ficha.** O campo de efeito próprio da passiva ganhou frases prontas que a mesa entende (redução de dano, dano no atacante, esquiva, acerto, energia, escudo). Um toque acrescenta a frase.

## Oitava rodada: para o jogador

- **Avisos de vez no celular.** Quando chega a vez do personagem do jogador, o celular vibra e, se a aba estiver em segundo plano, o título da aba pisca "● SUA VEZ". Quando o jogador é o próximo, aparece "Prepare-se: você joga depois de (nome)".
- **Efeitos no aviso de vez.** O "SUA VEZ!" ou "VEZ DE" mostra os efeitos ativos de quem vai agir, com as rodadas que faltam, para ninguém esquecer de uma Lentidão ou de um Aumento de dano.
- **Descrição das habilidades.** O menu do alvo mostra o começo da descrição de cada habilidade, e os botões da barra mostram a descrição inteira ao passar o mouse.
- **Notas.** O botão "📝 Notas" na faixa da vez abre um bloco de anotações que fica salvo no aparelho, separado por mesa: acúmulos, cargas, fraquezas do chefe, planos.
- **Correção:** as estatísticas da luta e a origem de cada efeito agora são contadas só no aparelho do mestre. Antes, o aparelho do jogador também podia contar o dano contínuo do início do turno por conta própria, e os números das duas telas podiam ficar diferentes até a próxima sincronização.
- Conferido: as funções que aparecem duas vezes no código da mesa (ataque, esquiva, talentos, salvamento) usam a versão mais nova, que é a que vale; Exaustão continua reduzindo a CA.

## Nona rodada: passivas com mais escolha, modelos por origem, nível e fotos

**Na mesa (editor de passiva)**
- **Editor largo no PC, uma coluna no celular.** O editor manual de passivas abre em tela larga com cartões lado a lado (Quando, Bônus, Quando liga faz, Acúmulos, Limites e preço), cada um com um resumo vivo. No celular vira uma coluna, com a barra de salvar sempre visível.
- **Mais gatilhos:** início do combate, fim do turno, ao acertar um crítico, ao errar, ao usar a suprema, ao usar um talento, ao aplicar um debuff, ao receber um debuff, ao receber cura ou escudo, quando o seu escudo quebra, quando um aliado cai e quando qualquer inimigo cai.
- **Mais condições (24),** separadas por você, o alvo e a luta: metade ou 1/4 da vida, vida cheia, com ou sem escudo, vanguarda ou retaguarda, com buff ou debuff, energia cheia ou pela metade, sanidade pela metade, transformado, dentro do domínio, alvo com debuff, alvo ferido, alvo com vida cheia, alvo marcado, alvo com escudo, único aliado de pé, aliado caído, cercado e primeira rodada.
- **Onde os bônus valem,** com qualquer combinação: ataques com arma, habilidades, suprema e talentos. A passiva de talento soma o acerto também no teste do talento.
- **Componentes ao ligar:** dano (no alvo, no atacante ou em todos os inimigos, normal ou verdadeiro), cura, escudo, energia e sanidade (em si, num aliado ou em todos) e remover debuffs.
- O painel da ficha mostra também as passivas que estão inativas agora ("inativa agora", "depende do alvo").

**Na criação de ficha**
- **Modelos prontos por tipo de origem,** em abas: Com poderes (Punhos de Aço, Borrão, Fator de Cura, Pele de Titânio, Mão Invisível, Rasante, Leitura de Mente), Mágicos (Chama Viva, Barreira Arcana, Eco do Feitiço, Pacto de Sangue, Geada Persistente, Miragem, Maré de Mana), Sem poderes (Treino Acrobático, Mira Afiada, Primeiros Socorros, Instinto de Sobrevivência, Golpe Baixo, Equipamento Tático, Ponto Fraco) e Espirituais (Asas do Guardião, Luz Purificadora, Ira Sagrada, Elo Espiritual, Julgamento da Relíquia, Último de Pé, Colheita de Almas). A aba da origem do personagem abre primeiro. Os 28 modelos passam nas regras do livro e saem "equilibrados" no balanço, cada um com narrativa própria.
- **Passo a passo mais fluido:** os gatilhos aparecem em grupos (Ritmo da luta, No ataque, Na defesa, Com a equipe, Abates) e, logo abaixo, as condições em chips. No topo de cada passo aparece "Sua passiva até agora", a frase que vai para a ficha sendo escrita enquanto você escolhe.
- **Peças novas no passo "O que ela faz":** causar dano, curar e proteger (cura, escudo, limpar debuffs) e onde os bônus valem. Tudo isso entra no texto da ficha num formato que a mesa lê sozinha.
- **Correções na aceitação das passivas:**
  - Turno extra só é bloqueado quando é permanente (sempre ativo, sem condição e sem preço). Com gatilho, condição ou recarga, passa, como o livro diz.
  - Mercenário: falar de energia ou regenerar energia deixou de ser erro. Agora aparece um aviso lembrando o −20 em cada ganho, que não deixa o ganho negativo. Só vira erro se o texto tentar anular a fraqueza.
  - Regra 7: dano, cura ou escudo em área sem gatilho nem condição agora é barrado.
  - A regra de 1 UTL sem condição considera as condições novas.
  - O aviso "a passiva ainda não faz nada" some quando há dano, cura, escudo, limpeza ou "onde valem".

**Subir de nível (tela Atualizar ficha)**
- Atalhos de XP (+5, +10, +25, +50 e "até o próximo nível").
- A prévia mostra passivas liberadas e os dois próximos nós da árvore, com o XP de cada um.
- Ao confirmar, aparece um destaque "NÍVEL X!" com o que foi liberado (talentos, espaços de habilidade, pontos de atributo, suprema, passivas).
- Quando há passiva liberada e ainda não criada, o cartão Habilidades avisa e ganha o botão "✧ Criar passiva nova", que já abre o editor no tipo Passiva.

**Correção: foto dos personagens salvos.** A mesa não lia a imagem guardada junto da ficha na nuvem. Agora a lista "Personagens salvos" mostra a miniatura, e o personagem entra na mesa com a foto de herói (ou a civil, se não houver). Imagens grandes são reduzidas antes de ir para a mesa.

## Décima rodada: passivas de origem, leitura das passivas e domínio

**Cavaleiro de Esmeralda (caminhos)**
- Recargas dos caminhos com grau: a ficha guarda "CAMINHO DO ENCANTADOR I" e a mesa mostrava "CAMINHO DO ENCANTADOR · Grau I". Os dois nomes viravam duas recargas diferentes, e o talento podia aparecer pronto estando em recarga. O Caminho da Humanidade (reduzir outra recarga) também podia escolher a recarga errada. Agora os nomes são unificados.
- Encantador grau I: dá a vantagem a mais que faltava.
- Analista grau III: todos os aliados recebem o Aumento de dano II (+10) que faltava.
- Mago grau I: vantagem nas rolagens de habilidades ofensivas.
- Resistência grau III: uma vez por combate, ao chegar a 0 de HP, o personagem fica com 1 (zera ao rolar iniciativa).
- O resto foi conferido com o livro e já funcionava: cura 3×Espírito, limpar debuff e +5 de energia por aliado curado, dano da arma com Espírito, Elementalista, Espadachim, Defensor, Curandeiro, Acorrentado, Atirador, Atleta, Bardo, Debuffer, Invocador, Multiplexador e Sortudo.
- Varredura das 40 origens com a mesma sequência de combate (ataque, habilidade, cura e golpe recebido). Os bônus numéricos de todas batem com as fórmulas do livro.

**Leitura das passivas escritas pelos jogadores**
Um teste com 70 passivas escritas de jeitos diferentes mostrou vários erros de leitura, agora corrigidos:
- "Toda vez que", "cada vez que", "quando", "após" e "assim que" agora definem o gatilho. Antes, "Toda vez que derrotar um inimigo" virava "sempre".
- "Seus críticos…" liga no crítico. "Inimigos que te atacarem…" liga ao ser atingido e aplica no atacante.
- "Reduz em 3 todo dano recebido", "2 de redução de dano" e "contra-ataca causando X de dano" passaram a ser entendidos.
- "Causa +4 de dano" virou bônus de dano. Antes virava um golpe extra.
- "Paga 10 de HP para…" vira passiva com botão Ativar e custo. "Custa 0 de energia" deixou de ser lido como preço.
- "Remove ele" (ao receber um debuff) limpa o debuff.
- "Ao cair a 0 de HP" não vira mais "recupera 0 de HP".
- "Na próxima habilidade" limita o bônus às habilidades.
- "Com 3 acúmulos, o alvo recebe…" passou a ser lido como um efeito que dispara ao juntar 3 acúmulos.
- Novas leituras:
  - Condição por efeito no alvo ("inimigo envenenado", "alvo atordoado", "em chamas"…).
  - "Sozinho em campo".
  - Bônus para os aliados em campo, como aura.
  - Recuperar momento.
  - Gatilho "ao cair".
  - Gatilho "ao dar um buff a um aliado".
  - "Habilidades custam N a menos", que vira Leveza.
  - "Ao ficar com 1/4 da vida", que vira "ao ser atingido" com a condição.
  - "Ignora N de defesa", que vira acerto.
- Quando a passiva usa uma escala que a mesa não calcula ("para cada aliado caído"), a mesa avisa que vai usar o valor fixo.
- Buff fixo de passiva condicional, por exemplo "com metade da energia ou menos, Leveza I": agora sai quando a condição deixa de valer. Antes ficava para sempre.

**Domínio:** as ações extras do domínio valiam só na rodada em que ele era expandido. Agora valem em todas as rodadas de duração. São duas ações extras por rodada, mais uma por Avanço de Rodada comprado. O registro mostra "tem N ações extras nesta rodada (domínio 2/3)", e a janela do domínio diz "por rodada enquanto durar". Os arquivos `mods/rules.js` e `mods/domain.js` mudaram, e o `index.html` pede a versão nova deles.

## Décima primeira rodada (em partes)

- **Tipo de habilidade escrito de outro jeito:** a mesa agora reconhece o tipo mesmo com plural, erro de digitação, letras trocadas, sinônimo ou dois tipos juntos. Exemplos: "danos", "DANO DIRETO", "Dano/Debuff" (vale o primeiro), "dnao", "Dan0", "Curas", "Heal", "Esculdo", "Barreira", "Suporte", "Controle", "Ataque Extra (retaguarda)", "Dano contínuo" (DOT). O tipo corrigido fica guardado na habilidade, com o texto original em `tipoOrig`, para que todas as regras da mesa que olham o tipo funcionem. Isso inclui combo, sinergia, Carregável, Coração de Motor e Ilusionista.
- **Mordida Radioativa:** o combo era bloqueado pelo limite de uma ação por vez, e a vez passava sozinha logo depois do primeiro acerto. Com o combo ativo, o limite agora sobe e a vez não passa sozinha enquanto houver energia.
- **Redução de recarga escrita na passiva:** frases como "reduz em 1 a recarga dos talentos", "zera a recarga de um talento" e "talentos ficam 1 rodada mais perto" passaram a ser automáticas.
- **Imagens da ficha:** a foto entrava com até 1400 px, às vezes em PNG, e guardada duas vezes (em `url` e em `b64`). Isso estourava o espaço do navegador. Aí a ficha era salva sem a foto, e a nuvem recebia a versão sem foto. Agora a imagem fica com até 900 px em JPEG (menos de 350 KB) e é guardada uma vez só. Se o navegador ainda não tiver espaço, a nuvem recebe a ficha com a foto e aparece um aviso.
- **Passiva de dano ao tocar em Ativar:** se ela causa dano ou aplica debuff em um alvo, a mesa pergunta em quem, mostrando só inimigos de pé.
- **Gatilhos novos:** um aliado age (cada ação), o aliado escolhido age, um inimigo age, o inimigo escolhido age, agir (qualquer ação), fim da rodada, usar a arma, desviar, bloquear, dar escudo e curar vida. Para "escolhido", o painel de passivas mostra uma lista para escolher o aliado ou o inimigo no começo da luta.
- **Condições novas:** sem ter recebido dano nesta rodada, tendo recebido dano nesta rodada, sem buff, sem debuff, 1/4 da energia, 1/4 da sanidade, alvo com 1/4 do HP, alvo com buff, alvo sem escudo, contra chefes, alvo na vanguarda ou na retaguarda, algum aliado com metade do HP, um só inimigo de pé, 3 ou mais inimigos, rodadas pares ou ímpares, a partir da 3ª rodada.
- A criação de ficha ganhou os mesmos gatilhos (com o grupo Inimigos) e as mesmas condições.
- "Ele recebe…" ou "o aliado recebe…" em gatilhos de aliado agora vai para o aliado do gatilho.
- **Assistente:** o pedido ao modelo ganhou um método de raciocínio. O modelo responde o que foi pedido na etapa atual, usa o estado da ficha, usa só nomes do catálogo, respeita os limites do nível e as 14 regras de passiva, e confere o formato antes de responder. A temperatura caiu de 0,55 para 0,35 para ele inventar menos.

## Décima segunda rodada

- **Troca de vez sem piscar:** a mesa recriava a tela inteira a cada atualização, então imagens e animações recomeçavam. Agora a área da mesa é atualizada por diferença: só muda o que mudou, e cartões e fotos continuam no lugar (inclusive quando a ordem muda). Se der qualquer erro, ela volta ao jeito antigo.
- **Invocações com mais de uma criatura:** com N invocações e QA alvos, dá para marcar até N×QA alvos. Os alvos são divididos entre as invocações na ordem marcada: com 2 invocações e QA 1, cada uma pega um alvo. Com menos alvos marcados, as invocações repartem os mesmos. Vale para dano (a invocação ataca o alvo dela), cura e escudo (vão para o aliado dela) e buffs/debuffs. Invocação sem efeito de condição agora também mostra a lista de alvos.

## Décima terceira rodada

- **Vez "indo e voltando":** o mestre recebia de volta, com atraso, as próprias gravações antigas da mesa. A tela voltava por um instante para a vez anterior e só depois mostrava a atual. Agora o aparelho do mestre ignora gravações mais antigas do que o estado que ele já tem.
- **Exaustão de energia (livro, Recursos):** ao chegar a −20 de energia, o personagem entra em exaustão e não recupera energia de forma nenhuma até o fim do combate. Antes, isso só valia enquanto ele estivesse em −20 ou menos, e alguns ganhos de energia passavam por fora da regra. Agora fica o efeito "Exaustão (energia)" e qualquer ganho é desfeito. O estado zera ao rolar iniciativa.
- **Estado agravado e delírio (livro):** o aliado não morre mais sozinho ao chegar a −HP máximo ou −sanidade máxima, porque o livro não traz essa morte automática. Com 0 ou menos, ele fica agravado (ou em delírio), não age e perde 1d6 por turno de aliado até o limite de −máximo. A cura só tira do negativo e para em 0. Para voltar, só com reviver. Inimigos continuam derrotados ao zerar.
- Conferido, já de acordo com o livro: Exaustão I/II (−2/−6 de CA em inimigo, −2/−4 de desvio em personagem) e Exaustão Mágica (energia 0, sem regeneração, sem habilidades, só arma e defesa).

## Décima quarta rodada: ações de origem e talentos

- **Ações de origem que gastam recursos:** várias só existiam na folha do jogador no celular e não apareciam na tela de ações (Agir / painel da vez). Agora todas aparecem num bloco "Recursos da origem", para o mestre e para o jogador. São elas: Sobrecarga (Portador de Relíquia), Energia Reversa (magos), Rios de Sangue e Rajada (Hemomante), Copiar (Selvagem), Melodia (Bardo), Corpo Adaptável e Gastar Adaptação (Mutante), Corpo Remodelado (Arma Biológica), Consumir pistas (Detetive), Entrar ou sair da armadura, Carregar o básico (Desperto), Trilha de carreira (Astro), Consumir HP (Andarilho), Pacto (Bruxa), Inscrever runa (Ocultista) e Dobra Temporal (Visitante).
- Uma varredura apertou cada uma dessas ações nas 40 origens e conferiu que todas mudam o estado do jogo. Consumir HP (Andarilho) e Carregar o básico (Desperto) perguntam o valor numa janela do navegador.
- **Talentos que não estavam automatizados:** os 309 talentos foram conferidos contra o código. Faltavam a Corrente Primordial (Mago Selvagem: bônus vira 16 + 2×INT + Poder + nível e o custo extra cai para +5) e a Energia Reversa sanguínea (Hemomante: +INT +CON na Rajada). Os dois foram feitos agora. Inscrever runa sem habilidade escolhida não dá mais erro.
- **Exaustão:** com energia em −2× a máxima, o personagem não consegue agir. A exaustão a −20 (sem recuperar energia) liga sozinha, assim como agravado e delírio.

## Décima quinta rodada: editar a ficha na mesa

- Ao salvar a edição de um personagem na mesa, as habilidades eram recriadas só com nome e custo (é o que o campo de texto mostra). Perdiam tipo, dano, cura, escudo, alvos, invocações e descrição, e paravam de funcionar. Agora a edição só troca o nome e o custo, e o resto da habilidade continua como estava. Uma habilidade nova escrita no campo entra só com nome e custo, como antes.

## Décima sexta rodada: Devoto e visual da criação

- **Julgamento Divino:** aos 15 acúmulos, o Julgamento só escrevia uma linha no registro e zerava a Devoção, sem efeito nenhum. Agora os 10 Julgamentos fazem o que o livro diz, com o aprimoramento do nível 20:
  - **Vida:** aliados recuperam 3d8 + Espírito por rodada e não caem; no fim, mais 2d6 + Espírito. No nível 20, quem caiu volta com metade do HP e dura 3 rodadas.
  - **Morte:** 5 acúmulos de Toque da morte nos inimigos (10 no nível 20); cada ação inimiga deixa um dano contínuo permanente de 3d10 + Espírito (+2d6 + Espírito no nível 20); cada inimigo morto aumenta a duração em 1 rodada.
  - **Destruição:** 100 de dano verdadeiro em todos os inimigos (250 no nível 20).
  - **Criação:** General Sagrado imortal que se regenera, provoca, ataca 2× por rodada com 20 + Espírito (3× com 30 + Espírito no nível 20) e revida quando atacado. Some ao fim.
  - **Ordem:** Selo do Julgamento: o HP dos aliados não desce abaixo da energia atual do devoto. No nível 20, +4d6 de energia por rodada.
  - **Caos:** +7 de dano para todos, aliados acertam sempre e desviam com vantagem, e o dano da rodada volta dobrado em todos os inimigos. No nível 20, as habilidades aliadas se repetem.
  - **Espaço:** habilidades aliadas atingem o dobro de alvos e causam +2d6 + Espírito (4d8 no nível 20, com desvio garantido).
  - **Tempo:** o devoto ganha 5 turnos, sem custo nem recarga, e os outros ficam parados. No nível 20, as recargas voltam a zero no fim.
  - **Liberdade:** turnos avançados, debuffs removidos e ignorados, habilidades pela metade da energia. No nível 20, um turno extra e +3 em todas as rolagens até o fim do combate.
  - **Destino:** todos os inimigos marcados; aliados com Aumento de defesa II e Regeneração de energia II até o fim do combate. No nível 20, também III por 4 rodadas e +20 de dano nos marcados.
- O Julgamento só dispara a partir do nível 10 de Devoto (o nó da árvore). Com 15 de Devoção, também aparece em "Recursos da origem" para invocar na mão.
- **Marca do Destino:** ataques e habilidades de aliados contra o inimigo marcado acertam sempre. Um aliado marcado não consegue desviar.
- **Favores que faltavam:** Caos agora dá +10 de sanidade e Liberdade deixa desviar usando Espírito.
- **Criação de personagem:** a escolha do Celestial, da Trilha do Astro e dos caminhos do Cavaleiro de Esmeralda agora usa cards com ícone, cor e efeito. A tela de classes da Herança Cósmica ganhou um visual cósmico próprio e mostra o efeito do Sinal Cósmico em cada classe.
- **Leitura assumida:** o livro diz "Toque da morte a todos em campo" no Julgamento da Morte; foi aplicado só nos inimigos, porque Toque da morte é um efeito exclusivo de inimigos.

## Décima sétima rodada: talentos do Devoto e passivas de recarga

- **Devoto pelo celular:** o jogador não conseguia usar talentos fora da vez. A tela dizia "Ainda não é a sua vez" e o talento nem chegava à mesa, então a Devoção não subia. Agora, como diz a passiva, o Devoto (e o Visitante) usa até 2 talentos por rodada fora da vez. Cada um vai como pedido para a mesa e dá 2 de Devoção. O terceiro talento fora da vez é recusado.
- **Laboratório:** cada teste de talento apagava todas as recargas antes de usar, então nunca dava para ver uma passiva reduzindo recarga, nem a Devoção diminuindo as recargas. Agora só a recarga do talento testado é liberada; as outras continuam.
- **Passivas que reduzem recarga:** duas formas de escrever não eram reconhecidas: "reduz em 1 rodada o cooldown de um talento" e "o cooldown dos demais talentos diminui em 1". Agora as duas são lidas. Uma passiva "ao usar um talento" não reduz a recarga do próprio talento que acabou de ser usado. Os testes cobrem a redução ao usar habilidade, ao acertar, ao causar dano, ao usar talento, ao curar, no início do turno e ao eliminar.

## Décima oitava rodada: Biblioteca de contos e HQs

- **Nova página `/biblioteca/`**. Na página inicial, o card "HQs" de "Aprenda o jogo" virou "Biblioteca" e leva para lá. Quem tem conta publica histórias em pastas por campanha. Cada história tem capítulos em ordem. Qualquer pessoa lê, mesmo sem conta.
  - **Conto:** banner (obrigatório) e, em cada capítulo, uma imagem (opcional) e o texto. O texto aceita parágrafos, **negrito**, *itálico*, `##` para subtítulo, `---` para pausa de cena e `>` para citação.
  - **HQ:** cada capítulo é um PDF de até 50 MB. O PDF abre dentro do site com zoom, as páginas carregam conforme a rolagem, e há um botão para baixar.
  - Campanhas com o mesmo nome (sem diferenciar maiúsculas) caem na mesma pasta. A tela inicial agrupa as histórias por campanha e tem busca e filtro Contos/HQs. As duas HQs oficiais (Era de Esmeralda) aparecem também.
  - Só o autor edita: muda título, sinopse e banner, adiciona, edita, reordena (↑↓) e apaga capítulos, e apaga a história. Ao apagar, os arquivos saem junto. O formato (conto/HQ) fica travado depois do primeiro capítulo.
  - Para o leitor: marca os capítulos lidos, oferece "Continuar", deixa ajustar o tamanho da letra, navega entre capítulos e guarda o rascunho de um capítulo novo no aparelho até publicar.
  - As imagens são reduzidas no navegador antes de subir: 1920 px no banner e 1600 px nos capítulos, em JPEG.
- **Supabase:** precisa rodar `supabase/migration_r16_biblioteca.sql`. Sem ela, a página avisa que falta a migração. As regras de acesso (RLS) garantem que só o autor grava e apaga, e cada pessoa só envia arquivos para a própria pasta no bucket.
- Teste novo: `tests/biblioteca.py`, com o Supabase simulado no navegador. Cobre: publicar, recusas, formatação, leitura de PDF, reordenar, editar, apagar, permissões de outra pessoa e o aviso de migração faltando.

## Décima nona rodada: aprimoramentos de arma e Ficha V11

- **Mesa:** os 65 aprimoramentos de arma foram conferidos. Os 59 que têm efeito de combate funcionam: cada um foi testado na situação em que dispara (segundo inimigo para Errática, debuff no alvo para Purificante, cinco acertos para Ímpeto, Recarga junto para Sobrecarga etc.). Os 6 narrativos (Chamativa, Efeito Incomum, Ocultável, Retorno, Silenciosa e Vínculo) ficam com o texto do nível para o mestre aplicar. Teste novo: `tests/armas.py`.
- **Ficha V11:** faltava o aprimoramento Afinidade Negativa (está no livro e no site). Ele entrou nas duas listas de aprimoramento (DEFEITO1 e DEFEITO2) e na dica que aparece ao passar o mouse, com os três níveis. Nenhuma fórmula mudou: as outras 200 rotinas, os 356 campos e os valores continuam iguais. O site agora carrega a V11 nova (`ficha-v11.pdf?v=16`).

## Vigésima rodada: artes nos guias e na criação

- 31 artes do Perdedores, convertidas para WebP (cerca de 4 MB no total), estão na pasta `arte/`. O arquivo `arte/origem-das-imagens.json` diz de qual imagem original veio cada uma.
- **Sobre o mundo:** uma arte de abertura em O mundo de Perdedores, Linha do tempo, Os dez Celestiais, BloomHill, Facções e ameaças e Encaixando o seu personagem. As cidades e "Além das nações" já tinham galeria própria e ficaram como estavam.
- **Sobre o sistema:** arte de abertura em Comece aqui, Atributos, Origens, Classes, A arma, Habilidades, Combate, Ações especiais, Tipos de dano, Poderes supremos, Evolução, PVP e Para o narrador.
- **Criação de ficha:** uma faixa ilustrada no topo das etapas Identidade (metade o Utópico civil, metade o herói), Raça, Ficha social, Classe, Atributos, Talentos e Suprema. Origem, Arma e Habilidades já tinham ilustração e ficaram sem faixa.
- **Início:** os cards Sobre o sistema, Sobre o mundo e Biblioteca ganharam uma imagem no topo. A Biblioteca também tem arte no cabeçalho.
- As imagens carregam só quando aparecem na tela (`loading="lazy"`). De fora ficaram as artes de fundo branco (folhas de personagem), que destoam do tema escuro, e as que lembram personagens de outras obras.

## Vigésima primeira rodada: artes e ícones dos dez Celestiais

- Ficam em `arte/celestiais/`: uma arte e um ícone para cada Celestial (`vida`, `morte`, `espaco`, `tempo`, `criacao`, `destruicao`, `ordem`, `caos`, `liberdade`, `destino`, mais `-icone`). Os ícones ficaram transparentes, para o site pintar cada um com a cor do seu Celestial.
- **Os dez Celestiais (Sobre o mundo):** cada card abre com a arte do Celestial, o ícone aparece ao lado do nome e também na tabela de conceitos.
- **Criação, escolha do Devoto:** os cards de Celestial usam o ícone próprio e a arte como fundo.
- Correspondência usada: Vida, DNA com flores; Morte, a figura de chapéu sob a lua vermelha; Espaço, a mochila (B.O.L.S.A); Tempo, o guarda-chuva com relógio; Criação, o sino; Destruição, o sol em chamas; Ordem, o ser alado com os orbes; Caos, o ser de chifres com a Terra acorrentada; Liberdade, a raposa; Destino, a mão com o buraco negro e o fruto negro com caveiras.

## Vigésima segunda rodada: tela cheia no PC

- Em telas largas, o site inteiro (início, guias, criação, mesa e Biblioteca) cresce junto com a resolução, como um zoom do navegador ajustado sozinho. Ele fica igual até 1800 px de largura e passa a 1,12× em 1920 px, 1,4× em 2368 px e até 2,05× em telas 4K, ocupando perto de 88% da largura em vez de ficar preso no meio com letra pequena. Celular e notebook não mudam. A escala vale só para a área do conteúdo (`#app`; na Biblioteca, o topo e o `main`), não para a página inteira: os balões que se posicionam pela tela (o passo a passo do "Me guie", as dicas ao passar o mouse, o menu de alvo e os números de dano da mesa) continuam no tamanho normal e caem no lugar certo. Com a página inteira em zoom, eles saíam deslocados. A regra está no `<style id="r16-escala">`.

## Conferido e sem mudança

- Estado agravado e delírio já perdiam 1d6 por turno de aliado (a auditoria errou nesse ponto).
- Caçador na retaguarda já existia (buff nos aliados).
- Contador do Hemomante fragmentado só aparece com o talento Círculo Carmesim.
- O modelo `gemini-3.8-flash` existe na API do Gemini.

## Fica para decisão sua

- Crítico ×2 e 1 natural na defesa seguem como regra da casa (R11).
- Guarda Ampla dá +5/+7/+10 no campo "Defesa" da ficha, que a mesa usa como modificador de ataque. O livro chama de "defesa" tanto esse campo quanto redução de dano (Homem-Camelo, Aumento de defesa). Vale decidir o que "defesa" significa.
- Aura Ofensiva foi lida como +20 no dano do próprio usuário contra inimigos depois que ele age (é o que bate com o custo de 15 pontos, igual ao Poder 2). Se a ideia for +20 em todo dano que os inimigos recebem, é uma troca simples.
- Ficam sem automação, por serem narrativos ou depender de mapa: Voador, Efeito Incomum, Retorno, Chamativa, Vínculo e o ataque fora do turno do Ocultável III.
- Contradições do próprio livro: Execução (+20 abaixo da metade do HP na tabela, abaixo de um quarto no apêndice; o site usa um quarto), Fio Afiado III (+2 de margem contra o teto geral de 19; o site respeita o teto), apêndice de novembro contra as tabelas principais, exemplos de custo que não batem com a fórmula, acerto com "superar" contra "maior ou igual", texto do Vampiro.

## Testes

Todos passam: `node tests/accounts.cjs`, `node tests/adaptador_r15.cjs` e, com Playwright, `smoke`, `chefes`, `dominios`, `combate_r11`, `fluxo_r11`, `energia`, `negativos`, `nacoes`, `r15`, `r15_chefe` (ordem de turnos do jogador igual à do mestre com chefe de dois turnos), `r15b` (as mecânicas da segunda review), `r15c` (passivas lidas do texto), `jogador_r15` (a mesa pelo jogador online: menu no alvo virando pedido, avisos e notas), `r15d` (menu de ação no alvo, números de dano, aviso de turno, atalhos, estatísticas e barra compacta), `r15f_origens` (caminhos do Cavaleiro, 20 passivas escritas de jeitos diferentes, aura, condição por efeito no alvo, momento, gatilho ao cair, buff condicional e ações extras do domínio em todas as rodadas), `r15e_eventos` (gatilhos, condições, contextos e componentes novos das passivas na mesa), `foto_r15` (foto dos personagens salvos), `varredura` e `varredura2` (todas as origens, classes, raças, armas e tipos de habilidade em combate) e `criacao` (todos os passos da criação de ficha, a passiva indo da criação para a mesa, os 28 modelos por origem, as regras de aceitação novas e a tela de subir de nível). Em Node, `passiva_gerador.cjs` confere o texto da criação contra o leitor da mesa (74 casos, incluindo todos os gatilhos, condições e componentes novos). O `negativos` foi ajustado para a regra do livro (erro e esquiva disparam a Afinidade). O SQL foi rodado num Postgres local com o esquema `auth` e `realtime` simulados, nos dois caminhos (instalação nova e atualização), conferindo o acesso de mestre, jogador e visitante.
