# Perdedores • R19

## Instalação

A atualização parte da R18a. Extraia na raiz do projeto e substitua index.html. O pacote completo já contém a atualização. Não há migração do banco. Atualize os navegadores de todos os participantes. Para personagens que já estavam na mesa, confira o efeito e o critério na edição do personagem. Versões anteriores podiam perder o critério durante a importação. Se estiver faltando, preencha-o ou reimporte a ficha original.

## Familiar

A tabela de tipos de arma da página 112 do PDF exige um turno do usuário para reinvocar a arma derrotada. Quando o Familiar chega a 0 HP ou menos, abra a folha de ações do dono, escolha **Reinvocar Familiar** e confirme. O custo é de um turno e zero energia. Na vez regular do dono a iniciativa avança. Na retaguarda vale o controle de ações da rodada. O modo livre preserva as exceções de turno da mesa.

A regra não determina a vida de retorno. Nesta versão o Familiar volta com seu HP máximo, metade do máximo do dono arredondada para baixo, sem os efeitos antigos. Conserva a posição na iniciativa e não age duas vezes na mesma rodada. Mão do Imperador continua sem invocação automática.

## Supremas comuns

Na etapa de Suprema da ficha, abra **Montar efeito**, escolha o tipo e o destino, ajuste o valor ou a fórmula e clique em **Adicionar ao texto**. Repita para combinar efeitos. Também é possível escrever no campo Efeito. A prévia mostra a leitura. Na edição manual da mesa use **Suprema comum · texto e leitura**.

Exemplo de efeito para colar no campo

    Causa [4d6 + Poder] de dano em todos os inimigos.
    Aplica Queimadura II por 2 rodadas em todos os inimigos.
    Cura [10 + Espírito] de HP em um aliado.
    Concede 15 de escudo em você.

Exemplos de critérios de ativação, um por ficha

- Rodada 4
- Causar 100 de dano
- Receber 40 de dano
- Curar 50 de HP
- Acertar 2 críticos
- Derrotar 2 inimigos
- HP abaixo de 30%

Dano, cura, críticos e abates usam o placar da mesa e recomeçam a contagem após a ativação. Critérios de rodada e HP são verificados na ativação. Critérios narrativos ou compostos exigem que o mestre confirme e ative a Suprema pela ficha do jogador. A carga manual, se configurada, continua obrigatória. Com carga zero e critério vazio, a Suprema fica disponível sem requisito adicional. A mesa limita o uso a uma ativação por turno do personagem para evitar duplicação.

A mesa usa um alvo por grupo individual. Todos os efeitos destinados a um inimigo usam o mesmo inimigo selecionado. O mesmo vale para um aliado. Para grupos, cada fórmula é rolada uma vez e aplicada aos destinos válidos. Dano direto não exige uma segunda rolagem de ataque. Efeitos de status seguem o catálogo da mesa. O dano contínuo mantém o valor rolado por toda a duração.

Escreva uma frase por efeito e confira a prévia. Condicionais complexas, efeitos narrativos e regras inéditas não têm interpretação universal. Se um trecho de efeito ficar pendente, reformule antes de ativar. O leitor não gasta a carga para aplicar somente parte de uma descrição rejeitada. Domínios, Transformações, Julgamentos e especiais do criador de inimigos continuam nos fluxos próprios.

## Verificação

Testes novos em tests/r19.py e tests/r19_interface.py. Execute a partir da raiz do projeto completo com Playwright, CHROME e PDFLIB_LOCAL como nos testes de criação. Os testes de rede usam simulação local em Chromium. A largura de 390 px foi emulada. Não houve publicação nem sessão com contas reais em aparelhos separados.
