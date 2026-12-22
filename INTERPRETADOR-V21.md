# Guia de criação e catálogo V21

## Instalação

A atualização é para a V20. Extraia na raiz do repositório e mantenha os caminhos originais. Para uma pasta vazia use o ZIP completo. Preserve o Git e as configurações privadas. Recarregue as abas após atualizar. Nenhuma alteração SQL foi adicionada.

## Criar, testar e salvar

Abra um slot de passiva e a seção **V21 · Montar e testar uma regra**. Selecione um evento, até duas condições e dois efeitos no formulário. Clique em **Montar texto**, edite os números e use **Analisar**. O texto pode conter mais de uma frase. **Usar texto na ficha** substitui a mecânica ativa. Salve o slot e a ficha. Para retomar o gerador clássico, clique em **Voltar aos campos tradicionais**.

A prévia diferencia leitura automática estruturada, parcial, manual, inconsistente e leitura clássica que precisa de conferência. O mestre pode desativar a regra estruturada em Ajustar passivas. Para editar condições compostas, volte à ficha.

## Exemplos para testar

- Ao sofrer dano, ganha 5 de escudo.
- Ao ganhar escudo, recupera 3 de energia.
- Ao recuperar energia, ganha 2 de dano no próximo ataque.
- Ao acertar um crítico contra um inimigo com sangramento e sem escudo, recupera 10 de energia e ganha 5 de escudo, uma vez por rodada.
- Ao acertar um ataque com escudo ou com vida cheia, ganha 3 de escudo.
- Ao acertar um ataque exceto com escudo, ganha 3 de escudo.
- A cada 2 acertos no mesmo alvo, ganha 4 de escudo.
- A cada 20 pontos de energia consumidos, ganha 5 de escudo.
- No início do turno sem ter sofrido dano no turno anterior, ganha 3 de escudo.
- Ao acertar um ataque, aplica Sangramento I no alvo por 2 rodadas.

Os números são exemplos de sintaxe. Valide custos, teto, restrições e valores de regeneração antes de jogar. Quando dois efeitos de recuperação tiverem destinatários diferentes, use duas frases completas.

## Eventos e condições

| Grupo | Suporte |
|---|---|
| Ataque | Tentativa, acerto, erro, crítico, uso da arma, dano efetivo causado e eliminação |
| Defesa | Ser alvo, ser atingido, perda real de HP ou PC, absorção, esquiva, bloqueio, receber debuff |
| Recursos | Ganho de escudo, recuperação e consumo de energia em caminhos instrumentados |
| Ritmo | Início do combate e do turno, fim do turno e da rodada, ação própria, de aliado ou inimigo |
| Poderes | Habilidade, talento, suprema, abertura de domínio, turno do Familiar e cura de aliado |
| Condições | Escudo presente ou ausente, HP cheio, metade ou menos, energia cheia, buff, debuff, Sangramento ou escudo no alvo, posição, domínio, transformação e ausência de dano desde o turno anterior |
| Memória | Tentativas, acertos por alvo, críticos consecutivos, golpes recebidos, abates, turnos, consumo de energia, dano, absorção, alvo distinto e limites por turno, rodada ou combate |

A avaliação agrupa E antes de OU. O primeiro turno não pressupõe um turno anterior intacto. O intervalo de dano vai do início do turno próprio até o próximo início. Alvos distintos são contados por combate. O evento de tentativa é resolvido após o resultado do ataque e não modifica retroativamente aquele golpe.

## Efeitos e limites

A camada estruturada envia cura, energia, sanidade, escudo, momento, dano direto, dano no próximo ataque e alguns efeitos nomeados ao executor da mesa. Aceita alvos individuais e grupos explícitos. Efeitos nomeados do formulário e do texto incluem Sangramento, Queimadura, Envenenamento, Aumento de dano e Aumento de defesa no grau I com duração declarada. A leitura clássica continua responsável por outros efeitos do catálogo, recargas, custos manuais, modificadores permanentes, cargas e purificação. Escala numérica aceita atributos como INT, Poder e Percepção. Use valores fixos para regeneração.

A cada N unidades, consome um grupo de N e guarda o saldo. O efeito armazenado para a próxima ação usa a reserva do sistema anterior. Ativações sucessivas não geram uma pilha ilimitada. O caso de conversão de escudo conta dano realmente absorvido, não remoção por expiração. Efeitos clássicos sem duração explícita podem usar a duração padrão de uma rodada. Há proteção de caminho por personagem e origem, profundidade máxima de 24 e limite técnico de 256 eventos por cadeia. Repetições independentes continuam possíveis.

## Investimento

Na tela de evolução, compare o custo antes de usar + ou −. A dica indica a maior economia inteira por uso. Custos temporários de domínio, transformações e consumo fora da ação não entram no cálculo. Um nível em uma passiva gratuita não gera efeito automático adicional pelas regras gerais.

Formato opcional de personalização, apenas com autorização do mestre na mesa.

```text
Mesa personalizada | N0: Ao atacar, ganha 2+1xN de escudo | N2+: Ao esquivar, recupera 3 de energia | N5: Ao atacar, ganha 12 de escudo
```

- N0 é obrigatório. Os níveis devem ser inteiros crescentes até N5. O sinal + depois do nível adiciona uma frase. Sem o sinal o bloco substitui o conjunto anterior.
- A forma 2+1xN usa o nível real do slot. No N3 o exemplo concede 5 de escudo e mantém a esquiva. No N5 concede 12 de escudo e substitui a esquiva. No N1 volta a conceder 3 sem esquiva.
- Uma substituição completa pode mudar o gatilho, a frequência, o atributo, a duração e as condições dentro do vocabulário estruturado. Não há interpretação livre de fórmulas ou código.
- No simulador, o nível é hipotético. Na mesa o mestre usa **Autorizar progressão personalizada** ou **Voltar ao nível base** por combatente. Uma ficha antiga sem nível permanece no N0. Atualize a ficha carregada na mesa após alterar os pontos.

## Simulador e implementação

O criador carrega uma instância local da mesa em uma janela interna com personagens fictícios, desativa sua inicialização online e reutiliza pasLerTexto, pasEv e pasDispara. O ensaio mostra o estado, as condições estruturadas avaliadas, os registros e o resultado. Mudar o texto ou o nível reinicia o cenário. Reiniciar ensaio limpa a memória. O teste injeta eventos de combate, sem reproduzir toda a sequência de dados, elegibilidade, custos e turnos de uma partida. Marcar Sangramento define o estado inicial do oponente no evento seguinte.

- mods/v21.js normaliza, resolve o nível e compila condições e efeitos. O retorno inclui l para as regras, nao para pendências e invalid para inconsistências detectadas. A origem de cada regra é src. O campo v21 guarda o evento descrito, os grupos de condições e o modo de contagem.
- index.html contém os scripts internos js-guia e js-mesa. O primeiro mantém a Oficina e as prévias. O segundo mantém o estado mem21, as sequências, a autorização, os alvos e os eventos da instância local ou do mestre. mods/rules.js integra fichas e PC. mods/v11.js recalcula custo quando o nível salvo muda.
- api/assistente.js orienta a criação. A proposta passa pelas validações locais. O assistente tenta um evento fictício para propostas elegíveis. A revisão automática adicional permanece limitada a uma chamada. O combate não chama o modelo.

## Limitações conhecidas

A linguagem é delimitada. Frases fora dos padrões ainda podem ser parciais ou mal interpretadas pelo leitor clássico. O formulário não cobre todas as combinações do livro. Não há garantia universal para conversões arbitrárias, valores percentuais livres, escolhas narrativas, multiplicadores concorrentes, cópia, efeitos de área com destinatários independentes ou eventos internos de todos os talentos, invocações e origens. O histórico de regeneração de energia por todas as fontes não foi instrumentado integralmente. A proteção de ciclos não é um mecanismo de deduplicação de rede. Veja AUDITORIA-V21.md antes de publicar.
