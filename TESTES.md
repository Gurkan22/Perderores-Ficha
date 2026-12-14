# Revisão 3

No Chromium, a tela inicial foi testada em modo visitante e com um perfil simulado. A verificação cobriu abertura do login, atualização da tela sem duplicar o botão de perfil, acesso às HQs e a Inimigos, posição do botão de importação e largura de 390 px. A importação para uma conta real e o deploy não foram executados.

# Revisão 2

Executados localmente com Chromium e Node, sem acesso ao banco real.

- Uma ficha com HP calculado ausente, nível 10, classe Defensor e Constituição 12 entrou pela seleção de fichas com 64/64. Uma cópia 0/0 foi recuperada. Outra com 0/64 permaneceu caída.
- O editor reconheceu dano, cura, escudo, buff e debuff. Busca, inclusão e remoção de Queimadura II pelo seletor foram verificadas. A atualização visual da mesa conservou os alvos.
- No teste com armazenamento simulado, a ação enviada pelo jogador passou pela fila do mestre. O inimigo passou de 100 para 90, 80 e 70 HP. O escudo passou por 6, 9 e 10 após as reduções de fim de rodada. A quarta rodada manteve 70 HP e aplicou exaustão.
- O cadastro em três etapas salvou um inimigo com habilidade livre. Duas cópias entraram no combate sem as anotações privadas.
- As telas de Domínio e Inimigos foram conferidas nas larguras de 390 e 1320 pixels. A revisão 3 moveu os controles da conta para o perfil.
- Os testes abaixo foram repetidos. A troca de estado entre papéis foi simulada no navegador. Ainda falta a validação de rede com duas contas reais.

# Relatório da versão

## Testes locais executados

- Chromium com Playwright e dados fictícios. Tela inicial e motor da mesa local carregados. O teste isola a mesa do login, usa os scripts do próprio projeto e bloqueia as solicitações externas.
- Domínio com 10 de dano, 4 de cura, 6 de escudo, Aumento de dano I e Envenenamento I. Confirmadas três ativações e Exaustão Mágica na quarta rodada. Chamar novamente o processamento na mesma rodada não duplicou o efeito.
- Habilidade de custo 7 durante o Domínio com acerto garantido e saldos de Energia e Momento mantidos em zero. Troca Equivalente manteve a cobrança de uma habilidade de custo 8 quando escolhida.
- Pedido simulado na fila do mestre com duas ativações de 12 e dois escudos de 5. Duas ações extras disponíveis após a ação principal. Ataque Extra com UTL 2 bloqueado após dois usos na retaguarda.
- Ressurreição exibiu o aliado caído e excluiu o conjurador saudável. Negação e imunidade em descrições simples não geraram Queimadura.
- Ficha simulada com 32 PC, 8 PM, habilidade e configuração de Domínio. Em combate misto, 25 de dano entre fichas consumiram 3 PC em cada sentido. Depois, 12 de dano de inimigo comum reduziram HP de 50 para 38.
- Criação de dois inimigos independentes sem replicar notas privadas. Habilidade de 8 reduziu HP de 38 para 30.
- Invocação com buff e debuff aplicados nos respectivos alvos e segunda ação recusada na mesma rodada.
- Modo expandido da mesa, navegação e progresso das HQs no navegador. Conferência dos 95 JPEGs e integridade do ZIP.
- Simulação em Node de duas contas e visitante. Uma exclusão remota não provocou reenvio e a segunda conta não incorporou dados da primeira.

Para repetir a partir da raiz, use `node tests/accounts.cjs` e `python tests/smoke.py` com Playwright instalado. A variável opcional CHROME indica o executável Chromium.

## Alcance e limitações

Não foram usados dados ou credenciais da produção. O teste da fila é local. A migração SQL, a persistência na nuvem, o Realtime entre aparelhos e as políticas da base precisam da verificação descrita em DEPLOY.md. Não houve publicação no GitHub nem na Vercel.

A identificação em texto livre de efeitos antigos e da origem de bônus de dano em PvP é aproximada. Confira no registro as exceções de talentos, dano indireto e combinações de classe. A revisão cobre os fluxos descritos e não certifica todas as interações do livro. Efeitos narrativos, exceções e valores personalizados do Domínio exigem arbitragem do mestre.
