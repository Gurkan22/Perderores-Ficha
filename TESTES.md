# Relatório da versão

R15: veja `REVISAO-R15.md` para o que foi corrigido e testado nesta versão.

## Testes locais executados

- Chromium com Playwright e dados fictícios. Tela inicial e motor da mesa local carregados. O teste isola a mesa do login, usa os scripts do próprio projeto e bloqueia as solicitações externas.
- Domínio com 10 de dano, 4 de cura, 6 de escudo, Aumento de dano I e Envenenamento I. Confirmadas três ativações e Exaustão Mágica na quarta rodada. Chamar novamente o processamento na mesma rodada não duplicou o efeito.
- Habilidade de custo 7 durante o Domínio com acerto garantido e saldos de Energia e Momento mantidos em zero. Troca Equivalente manteve a cobrança de uma habilidade de custo 8 quando escolhida.
- Pedido simulado na fila do mestre com duas ativações de 12 e dois escudos de 5. Duas ações extras disponíveis após a ação principal. Ataque Extra com UTL 2 bloqueado após dois usos na retaguarda.
- Ressurreição exibiu o aliado caído e excluiu o conjurador saudável. Negação e imunidade em descrições simples não geraram Queimadura.
- Ficha simulada com 32 PC, 8 PM, habilidade e configuração de Domínio. Em combate misto, 25 de dano entre fichas consumiram 3 PC em cada sentido. Depois, 12 de dano de inimigo comum reduziram HP de 50 para 38.
- Criação de duas criaturas independentes sem replicar notas privadas. Habilidade de 8 reduziu HP de 38 para 30.
- Invocação com buff e debuff aplicados nos respectivos alvos e segunda ação recusada na mesma rodada.
- Modo expandido da mesa, navegação e progresso das HQs no navegador. Conferência dos 95 JPEGs e integridade do ZIP.
- Simulação em Node de duas contas e visitante. Uma exclusão remota não provocou reenvio e a segunda conta não incorporou dados da primeira.

Para repetir a partir da raiz, use `node tests/accounts.cjs`, `node tests/adaptador_r15.cjs` e os scripts Python de `tests/` (por exemplo `python tests/smoke.py`, `python tests/r15b.py`, `python tests/r15c.py`, `python tests/r15d.py`, `python tests/jogador_r15.py`, `python tests/r15e_eventos.py`, `python tests/r15f_origens.py`, `python tests/foto_r15.py`, `python tests/varredura.py`, `python tests/varredura2.py` e `python tests/criacao.py`) e `node tests/passiva_gerador.cjs` com Playwright instalado. A variável opcional CHROME indica o executável Chromium. O `criacao.py` precisa do pdf-lib 1.17.1 local (`npm install pdf-lib@1.17.1`) e usa a variável PDFLIB_LOCAL para achar o `pdf-lib.min.js`.

## Alcance e limitações

Não foram usados dados ou credenciais da produção. O teste da fila é local. A migração SQL, a persistência na nuvem, o Realtime entre aparelhos e as políticas da base precisam da verificação descrita em DEPLOY.md. Não houve publicação no GitHub nem na Vercel.

A identificação em texto livre de efeitos antigos e da origem de bônus de dano em PvP é aproximada. Confira no registro as exceções de talentos, dano indireto e combinações de classe. A revisão cobre os fluxos descritos e não certifica todas as interações do livro. Efeitos narrativos, exceções e valores personalizados do Domínio exigem arbitragem do mestre.
