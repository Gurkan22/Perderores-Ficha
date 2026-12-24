# Perdedores V22 · Interface e revisão de regras

Esta revisão parte da V21, que é a versão publicada (commit e405fde).

## Interface (mods/ui22.css e mods/ui22.js)

Nenhuma função foi removida. A camada nova só reagrupa e dá hierarquia ao que as telas já desenham.

- **Tela inicial**
  - Personagem e Mesa ficam no topo.
  - Os seus personagens aparecem logo abaixo de "Novo personagem".
  - As outras formas de começar viram uma grade 2×2.
  - "Aprenda e explore" e as ferramentas ficam no fim da página.
  - As conquistas viram um selo no cartão da conta.
  - No celular há atalhos fixos para Personagem, Mesa e Aprender.
- **Mesa, barra do topo**
  - Os botões ficam em três grupos fixos: Combate (Inimigos, + Combatente, Iniciativa), Mesa (Jogadores ou Grupo, Registro, Modo mesa) e o menu Ferramentas (Laboratório, Contar em PC, Tela cheia, Configurações).
  - No celular a barra quebra em duas linhas, sem rolagem lateral.
- **Mesa, passivas**
  - No painel de ações, o botão de passivas fica pequeno ao lado do título e o aviso de "nenhuma passiva" some.
  - No editor, cada passiva tem abas: Quando, O que faz, Bônus, Acúmulos, Limites e Tudo. Um ponto laranja indica o que está preenchido.
  - As abas não fazem os campos perderem o foco quando a mesa se atualiza.
- **Criação, passivas**
  - No passo a passo, as etapas têm nome.
  - Em "ver tudo numa tela", o balanço, o texto da ficha, a leitura da mesa e o botão Salvar ficam fixos à direita no computador.
  - Modelo pronto e regra personalizada ficam lado a lado.
- **Criação, moldura**
  - As etapas ficam numa trilha limpa: um ponto vermelho indica que falta algo, um amarelo que está pendente.
  - Os cartões de números são iguais; só os pontos a distribuir ficam em destaque.
  - A arte de cada passo ficou mais baixa.

## Ajustes pedidos depois dos prints

- "Aprenda o jogo" voltou ao topo com os cartões amarelos.
- "Seus personagens" virou um cartão na tela inicial que abre uma página própria, no estilo das fichas prontas:
  - busca e ordenação;
  - arte do herói, que mostra o civil ao passar o mouse;
  - botões Continuar, Cartão, Diário, Duplicar e Apagar.
- **Retaguarda age quando quiser (livro, p. "Retaguarda").**
  - Mestre e jogador veem a fila da retaguarda abaixo da vez atual.
  - Ao tocar em "agir", o painel de ações passa a ser daquele combatente.
  - Ele age uma vez por rodada, fora da iniciativa, com metade do dano.

## Correções de regra

1. **Banco de talentos vazio, o problema mais grave.**
   - A compressão de dados da atualização 22 (commit 66371bd) gerou `return__fpTabela(2)` sem espaço.
   - Com isso, os 360 talentos e os Caminhos do Cavaleiro de Esmeralda sumiram da criação.
   - Corrigido no index.html.
2. **Mago Imperial.** A correção R20/R20b foi perdida quando a V20/V21 partiu da R19b. Ela voltou em mods/v22.js.
3. **Leitor V21 (mods/v21.js).**
   - "Ao causar dano, reduz em 1 rodada o cooldown de um talento" não era lido.
   - A passiva estruturada "Ao receber dano:" era lida como dano sofrido; voltou a ser lida como "ao ser atingido".
   - A passiva "Ao usar a suprema" recupera o contexto de suprema.
4. **Modelos V20 acima do orçamento de passiva (mods/v20.js).** Conforme o próprio balanço do site:
   - Couraça de impacto passa de 6 para 5 de escudo.
   - Reserva de emergência passa de 5 para 4 de HP.
   - Resistência final passa de 5 para 4 de escudo.

## Diferenças entre o livro e a ficha V11, a decidir

O site calcula pela própria ficha V11. Nada disto foi alterado.

| Item | Livro | Ficha V11 e site |
|---|---|---|
| HP | 5 + 0,6·Nv + CON·3 + ESP·2,5 + FOR·1,5 + DES·1,2 + PDR·1 + INT·0,5 | 2 + 0,5·Nv + (CON·3,5 + PDR·1 + ESP·1,2 + FOR·2 + DES·1,6 + INT·0,5)·E, com E de 0,25 a 1 pelo nível |
| SP e Energia | coeficientes fixos | outros coeficientes, com o mesmo fator E pelo nível |
| Vanguarda | +5 HP | +10 HP |
| Duelista | +10 HP | +5 HP |
| Curandeiro | +10 de energia | +20 de energia |

O livro diz que toda habilidade gera Marca de Subjugamento. Por decisão anterior da mesa, o turno pago não gera marca.

## Testes

- 27 dos 28 scripts Python passaram.
- 4 das 5 suítes Node passaram.
- v20.cjs falha só na checagem "importar frase". Ela procura o botão no HTML inicial, que abre em outra aba. No navegador, o botão aparece.
- Os testes criacao, r15f, r19_interface e v21_interface foram ajustados ao comportamento atual.
