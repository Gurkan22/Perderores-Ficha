# Revisão V24 · guia da criação e correções ao aprimorar a ficha

## Arquivos
- `mods/ficha24.js` (novo):
  - traços sociais em ficha reaberta;
  - pontos de humano;
  - aprimorar atributos sem trava;
  - total com traços embaixo de cada atributo social.
- `mods/guia24.js` (novo): passeio guiado das passivas (6 etapas) e parada do tipo escolhido no passeio das habilidades.
- `mods/v23.js`:
  - o montador da regra personalizada não fecha mais ao escolher uma opção (os campos usavam um prefixo que fazia a tela redesenhar);
  - textos sem "V23".
- `index.html`: carrega ficha24.js e guia24.js.
- `tests/ficha24.py` (novo) e `tests/v23_criacao.py`.

## Correções
- **Traços numa ficha já salva.** O motor da ficha só somava o traço novo. Ele não tirava o bônus do traço salvo, porque o PDF guarda o atributo já com o traço. Agora:
  - trocar um traço tira o bônus antigo e põe o novo;
  - tirar um traço remove o bônus;
  - traço que não mudou não é aplicado de novo.
  
  As qualidades podem passar de 5 e os defeitos podem deixar o atributo negativo.
- **Humano ao aprimorar.** O PDF não guarda onde foram os 4 pontos de humano, então ao reabrir eles entravam no valor base e passavam do máximo do nível.
  - Agora eles voltam para o quadro "Bônus de humano": primeiro o que passa do máximo, depois 1 nos atributos mais altos. O total não muda.
  - O quadro também aparece na tela de aprimorar.
- **Aprimorar atributos.** O campo tinha trava no máximo do nível e derrubava o valor. Agora não derruba: só avisa quando o base passa do máximo, igual à criação.
- **Fichas antigas sem campo de bônus (B_):** o bônus da raça vem da tabela do livro.

## Passivas por nível
- **Pelo livro,** subir o nível não muda o efeito: só reduz o custo. Passiva não tem custo, então não ganha nada automático. O site já avisa isso.
- **Progressão por nível:** só existe com "Mesa personalizada | N0: … | N2+: …" e com a aprovação do mestre.
  - Testado na mesa nos níveis 0, 2 e 5, com e sem aprovação.
  - Funciona também com acúmulos.
- **Divergência encontrada (não alterada):**
  - O livro diz que o nível divide o custo por 1,35 / 1,70 / 2,05 / 2,40 / 2,75.
  - A ficha V11 e o site usam 1,2 / 1,4 / 1,6 / 1,8 / 2,0.

## Guia
- **Passivas:**
  - um passeio curto em cada etapa;
  - abre sozinho na primeira vez de cada etapa com o modo guiado ligado;
  - botão "▶ Me explique esta etapa" no topo do editor.
- **Outros tipos:** a parada do tipo no passeio das habilidades explica o tipo escolhido: o que conta, o que a Utilidade vira e quais efeitos aceita.
- **Ficha social:** o texto do guia diz que os traços entram por cima do limite.

## Testes
- Todos os testes Python passam.
- Nos testes Node, v20.cjs mantém a falha antiga do "importar frase".
