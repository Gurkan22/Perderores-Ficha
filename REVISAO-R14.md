# Perdedores RPG | R14

Extraia a atualização sobre a R13, na pasta do index.html. Publique os arquivos juntos e recarregue o site. Para instalações mais antigas, use o pacote completo.

Em Habilidades, escolha Dano e procure Alinhamento Negativo em Aprimoramentos. Por 2 UTL, cada inimigo atingido sofre uma ativação dos danos contínuos já presentes antes de receber novas condições do golpe.

Em Arma, escolha Afinidade Negativa. O nível efetivo segue o rank e as modificações existentes na mesa.

| Nível | Rank padrão | Dano base | Cada DoT |
|---|---|---|---|
| I | F, E | 50% | 50% |
| II | D, C | 50% | 100% |
| III | B ou superior | 100% | 100% |

O disparo ocorre no acerto contra inimigo. Em ambos os casos, a duração e os acúmulos permanecem. A metade é arredondada para baixo por efeito. Críticos multiplicam o ataque direto. A ativação extra dos DoTs segue as regras de dano contínuo da mesa. Drenos de energia e regeneração ficam de fora.

Uma arte do pacote SPLASH ARTS ilustra o capítulo Buffs, debuffs e aprimoramentos.

Para executar a verificação local, use Playwright e defina CHROME com o caminho do Chromium. Execute python tests/negativos.py na raiz do projeto.
