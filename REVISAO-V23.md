# Revisão V23 · passivas com acúmulos, combos e memória de combate

Implementa o dossiê aprovado em 24/12/2026 ("está perfeito, pode executar").

## Arquivos
- `mods/v23.js` (novo): leitor de texto, motor da mesa, criação, balanço e modelos.
- `mods/ui23.css` (novo): estilos dos blocos novos.
- `index.html`: carrega v23.js e ui23.css. Expõe GAT_GRUPOS, PAS_SUG e PAS_GRUPOS para o módulo. Grupos extras de condição. Correção do " ." que sobrava na prévia quando havia anotação de PvP.
- `tests/v23_mesa.py` e `tests/v23_criacao.py` (novos). `tests/criacao.py` passa a ignorar a aba V23 na conferência das abas por origem.

## O que entrou
- **Acúmulos:**
  - Modos: A1 por acúmulo, A2 patamar ("os bônus dobram" ou efeito extra), A3 disparo e A4 gastar (botão na mesa, ação livre).
  - Ganho: gatilho, valor acumulado, início do turno, inimigos vivos, debuffs no alvo, dobra em crítico, começa com N, aliado agindo.
  - Perdas: AP1 a AP7.
  - Local: em você, no alvo, ou no alvo um por vez.
- **24 gatilhos (G1–G24).** Os de limite de vida só disparam ao cruzar a linha. G12 e G14 nascem com 1x por rodada.
- **46 condições (C1–C46).** Na criação dá para somar até 3; o peso somado para em 3.
- **30 efeitos (E1–E30)** e **9 limitadores (L1–L9).**
- **Mesa:**
  - Contador no cartão do personagem (❖) e no alvo (◆).
  - Botão "Gastar".
  - Seletores de postura e de aliado escolhido.
  - Memória do combate: último atacante, alvos atingidos, primeira ação da rodada, crítico, suprema, energia gasta e linha.
  - No editor da mesa, as passivas V23 ficam somente leitura para não perder acúmulos e condições.
- **Criação:**
  - Passo 2: gatilhos novos e várias condições.
  - Passo 3: limitadores e bloco de acúmulos.
  - Passo 5: efeitos especiais.
  - Regra personalizada: montador com todas as listas.
  - Nova aba de modelos "Acúmulos e combos" com os 14 modelos.
- **Balanço:**
  - Limite = 2 + gatilho + condições (máx. 3) + limitadores + acúmulos, com teto 6.
  - Os bônus por acúmulo seguem a tabela de valor no teto.
  - As ideias da lista "fica de fora" marcam a passiva como proibida.

## Passivas antigas
- O leitor novo só entra quando o texto usa uma frase nova.
- Se a leitura nova ficar parcial e a antiga ler tudo, vale a antiga.
- Os testes antigos de passivas seguem passando.

## Diferenças em relação ao dossiê
- Dupla Perfeita e Detonação ficam com limite 4 e 5+1 porque o texto pronto usa "Ao acertar um ataque" (peso 1) para o ricochete e a detonação dispararem. Continuam "fraca".
- Ganho dobrado em crítico (AG6) soma 1 ao poder em vez de liberar espaço.
- "1x por rodada" numa passiva de acúmulo limita o ganho a 1 por rodada.

## Testes
- Todos os testes Python passam.
- Nos testes Node, v20.cjs mantém a falha antiga do "importar frase".
- v21.cjs dá o mesmo resultado de antes.
