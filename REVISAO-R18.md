# Perdedores RPG • R18a

## Instalação

Para atualizar a R17, extraia o ZIP de atualização na raiz do projeto, substituindo index.html. O ZIP completo já contém as correções. Use apenas um dos dois. Não há migração de banco. Reabra a mesa e atualize os navegadores do mestre e dos jogadores antes de iniciar a próxima sessão.

## Familiar

Equipe a arma com o tipo Familiar. O mestre também pode informar esse tipo no formulário manual. Não é preciso criar uma invocação. Se já houver uma invocação manual usada para simular a arma, retire-a da mesa para evitar dois participantes. A versão preserva invocações manuais.

- O Familiar recebe metade do HP máximo do dono (mínimo 1) e metade da iniciativa, com arredondamento para baixo. Tem HP, efeitos e turno próprios. Age uma vez por rodada se puder agir. O ataque básico da arma passa para ele. O dono continua usando habilidades.
- Critério adotado para armas híbridas, sem prioridade explícita no guia do site. Primeiro ataca a presa marcada ou o primeiro inimigo disponível. Sem ataque possível, cura o aliado com a menor proporção de HP. Se não houver cura aplicável, concede escudo ao dono ou a um aliado disponível. A arma não recupera energia.
- Elo Espiritual I compartilha buffs e debuffs. II estende buffs em uma rodada para ambos e compartilha apenas DoTs entre os efeitos negativos. III compartilha buffs e metade da cura efetiva, arredondada para baixo, sem devolver a cura em ciclo.

## Revisão da auditoria

- Coração Rubro usa d12 por 5 HP perdidos. Instinto Superior usa d8 por carga. Popularidade! concede um fã ao agir. Palavras que Não São Minhas libera a ação adicional e cobra 2 de Sanidade no uso.
- Recursão Quântica restaura o estado do choque de domínios junto com a rodada e mantém sua recarga.
- Chamas Eternas, Regeneração e Núcleo Regenerativo disparam na vez do titular. Pulsação Quântica concede energia a cada turno em campo.
- Pegadinha distingue remoção antecipada de expiração natural. Plot Twist! oferece reação defensiva, recarga de três rodadas e bloqueio pelo resto do combate após salvar de golpe letal.
- R18a • Mão do Imperador não invoca automaticamente o Cavaleiro da Ordem. O Subjugamento Imperial mantém o turno extra e a próxima habilidade sem custo com bônus de dano.
- Cópia evita a sobretaxa adicional do Mago Selvagem. A restauração imperial e natural respeita a recuperação total das fichas. No formulário manual, informe o valor final incluindo talentos. Para armas sem indicação de total, o motor calcula o bônus.
- O pedido de contra-ataque do Desperto permite escolher energia a partir de 10. Sentido Animal evita repetir a mesma falha e recuperar energia outra vez. Corpo Adaptável cobre os seis testes de atributo disponíveis e Ascensão mantém vantagem e ação extra. Equipamento de Ponta muda Fundos para 1d3 a partir dos 2 iniciais.
- Poção Dupla e Capa Curativa foram verificadas nos casos do teste. A mesa armazena poções por contador. O teste de Equipamento de Ponta cobre Fundos e Defesa, sem isolar a distribuição de todos os pontos do criador.

## Verificação

Na raiz do projeto completo, execute python tests/r18.py com Playwright e CHROME apontando para Chromium. Os 41 casos incluem as quatro interações aprovadas, importação dos campos V11, ordem, persistência por cópia do estado e retorno de rodada. Passaram também os 24 testes anteriores em Python e os 3 scripts Node. A suíte de criação apresentou avisos assíncronos de cancelamento no encerramento, sem falha nas verificações.

Testes locais com serviços simulados. Não houve publicação, validação em celulares físicos nem partida com contas reais simultâneas. Os cenários cobertos não esgotam as combinações de talentos, passivas livres, efeitos e supremas.
