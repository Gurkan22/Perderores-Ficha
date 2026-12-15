# Perdedores RPG | R12

Esta versão inclui R10 e R11. Extraia a atualização na raiz do site, junto de index.html. Mantenha os demais arquivos. Após publicar, recarregue as páginas da mesa.

Em Inimigos, selecione Novo ou Editar. Em Combate, informe a energia disponível. Em Habilidades, preencha o nome e o custo de cada habilidade de dano, cura, escudo ou narrativa. Use 0 para uma habilidade gratuita. O cadastro de poderes de chefe usa o mesmo critério por fase. O ataque básico permanece gratuito.

O mestre vê o custo antes de confirmar. O valor é um inteiro de 0 a 999999. Se o saldo for insuficiente, o uso é bloqueado. Efeitos em vários alvos cobram uma vez. O custo zero mantém as regras de ação e de limite por fase.

Valores já gravados são mantidos, inclusive zero. Um custo que a versão anterior gravou automaticamente como zero é indistinguível de um zero digitado pelo mestre. Se a ficha antiga não tiver o campo, defina o custo e salve antes de adicioná-la novamente. Alterar um modelo não modifica as cópias já colocadas em combate.

A validação local usa Playwright e Chromium. Execute python tests/energia.py na raiz do projeto completo com a variável CHROME definida. O teste cobre campo vazio, negativo, fracionário, limite, edição, alvos múltiplos, confirmação repetida, uso gratuito e nova verificação de saldo.
