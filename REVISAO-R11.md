# Perdedores RPG | R10 e R11

## Instalação

Escolha um pacote. O projeto completo contém a base do site, as HQs, a ficha e os recursos visuais. A atualização cumulativa contém a R10 com a R11 integrada. Extraia a atualização na raiz do projeto existente, no diretório de index.html, preservando os demais arquivos. Mantenha as variáveis de ambiente e o banco atuais. Confira as diferenças antes de publicar. Nenhuma migração foi criada nesta revisão.

Depois de atualizar, recarregue a página do mestre e as dos jogadores. Para uma ficha antiga que já esteja em combate, recarregue a ficha salva pelo editor para trazer as condições estruturadas. Faça isso antes da sessão para conferir os recursos atuais. Fichas PDF com somente uma descrição não contêm a configuração completa do editor.

## Durante a partida

- **Crítico.** A mesa aplica ×2 ao dano direto do alvo atingido, incluindo bônus. Cada alvo usa sua própria rolagem. Resistências, bloqueio e escudo entram depois. A retaguarda mantém a penalidade quando aplicável. Em combate por PC a conversão base é dobrada.
- **Defesa.** O 1 natural no dado escolhido da esquiva falha mesmo com modificador alto e dobra o dano. Bloquear com Constituição dispensa a rolagem. Se crítico e 1 de defesa coincidirem, o multiplicador conjunto é ×2. Dobra Temporal, Fluxo Invertido e outros multiplicadores próprios continuam independentes.
- **Andarilho.** No ataque básico ou na habilidade de dano direto, escolha o HP. Cada ponto vale +2 e a escolha preserva 1 HP. Zero, cancelamento e erro total não cobram o sacrifício extra. O custo normal da habilidade segue sua própria regra. Uma habilidade contra vários inimigos cobra uma vez. O acúmulo gerado pelo gasto vale para o próximo efeito elegível. Corrupção principal tem limite de 40, a fragmentada de 20 e uma ativação por turno. Frenesi fica disponível após perder HP e não se aplica a autocura ou autoescudo. Pesadelo Carmesim cobra 4 HP por rodada ativa.
- **Desperto.** A confirmação do básico permite escolher a energia com ou sem arma, inclusive para cura e escudo. A conversão é 1 para 1. Quebra de Limite usa o saldo anterior à recuperação da arma. Ao gastar tudo em dano, soma 20 mais o nível de origem. Impacto Espiritual soma até quatro dados em acertos corpo a corpo. Contra-ataque fica disponível até o fim do turno do erro e só gasta energia se o jogador confirmar.
- **Passivas.** Reforço Muscular soma +1 à Defesa usada como modificador e +2 ao dano por golpe que reduz HP, até dez. Tática Ofensiva progride mesmo em erro. Apetite ganha um ponto por golpe, até dez. O escudo que absorve tudo não gera perda de HP. Custos de vida ativam Corrupção e Frenesi sem contar como golpe recebido.
- **Editor.** Os gatilhos disponíveis incluem efeito contínuo, início de turno, acerto, uso de habilidade, dano recebido, cura ou escudo, abate, ação de aliado e rodada. O gatilho “Ao atacar ou acertar” usa o acerto. Configurações estruturadas admitem atributos, vantagens, margem de crítico, recuperação, efeitos reconhecidos, acúmulos, custo e recarga. Se houver vários aliados elegíveis sem um alvo já definido, escolha no cartão até o fim da rodada. Bônus de atributo sem duração permanecem até reiniciar o combate e uma nova ativação da mesma fonte renova o bônus. Condições narrativas, texto livre e efeitos sem correspondência exigem decisão do mestre.

## Validação

Os arquivos tests/combate_r11.py e tests/fluxo_r11.py cobrem o motor, os formulários e o envio ao mestre com transporte simulado. Os testes anteriores cobrem contas, navegação, ficha, combate, chefes, retaguarda e Domínios. Para executar, use a raiz do projeto completo com Node, Python, Playwright e Chromium. Defina CHROME com o caminho do navegador.

```sh
node tests/accounts.cjs
python tests/smoke.py
python tests/chefes.py
python tests/dominios.py
python tests/combate_r11.py
python tests/fluxo_r11.py
```

A simulação móvel usa um Andarilho de nível 5 com fragmento de Desperto, 10 de dano básico, +9 da origem, 5 HP e 7 EN. O crítico causa (10 + 9 + 10 + 7) × 2 = 72. O reenvio do mesmo pedido preserva os saldos de 85 HP e 23 EN.

A validação foi local, sem publicação ou alterações no banco. Não cobre todas as combinações de talentos do livro. Em homologação, conferir duas contas de jogador e uma de mestre, incluindo reconexão, combate já iniciado, preservação dos saldos e histórico após a virada da rodada.
