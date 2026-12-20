# Perdedores · R16a · Visitante

Aplique os arquivos na raiz do projeto enviado em 20/12/2026, onde ficam index.html e mods. O site usa o index.html da raiz. A pasta antiga Perderores-Ficha dentro dessa raiz ficou fora do pacote completo. Guarde uma cópia da sua versão e mantenha o .git local. Se houver edições posteriores ao ZIP enviado, compare os arquivos antes de substituir. Esta alteração não exige novo SQL. Após publicar, recarregue a página do mestre e dos jogadores.

## Ruptura Temporal

- O Visitante principal recupera 1d4 + Poder de energia no início da própria vez. Seus talentos podem ser usados fora da vez. Essas duas vantagens são exclusivas da origem principal.
- A Dobra Temporal fica em Livre. A origem principal ganha uma a cada 2 ações próprias ou 8 de aliados. A fragmentada usa 3 ou 12. Os dois contadores são independentes. O limite é de 2 dobras. Passar a vez, reagir, repetir uma habilidade ou usar uma ação extra não gera acúmulo.
- A opção de repetir usa a última habilidade comum registrada com seus alvos, sem novo custo de energia. Supremas não entram nesse registro. A anulação devolve o HP, a sanidade e o escudo perdidos no golpe registrado, preservando perdas posteriores. Não desfaz condições ou gatilhos indiretos do ataque. O dobro vale para a próxima instância de dano direto de ataque ou habilidade ofensiva.
- Na fragmentada, repetição, anulação e dobro são pessoais. A recarga beneficia outro aliado sem a origem Visitante. A iniciativa permite reposicionar um aliado ou inimigo com turno único. O mestre mantém o ajuste manual de chefes com vários turnos.

## Talentos

- Fenda Espacial troca um alvo da vanguarda com outro da retaguarda. Os dois podem ser aliados ou inimigos. A seleção indica a linha atual. Dois alvos na mesma linha não gastam recarga.
- Deslocamento Relativo coloca o aliado na sequência do Visitante. Se a vez do Visitante já passou ou a do aliado já começou, a mudança vale na próxima rodada. Não cria uma ação extra.
- Eco Dimensional repete a habilidade comum do aliado escolhido. Sem uma habilidade válida, a recarga continua disponível.
- Passagem Inversa concede a dobra inicial apenas uma vez por combate. Para iniciar outro combate, use o comando de reiniciar.
- Colapso da Possibilidade permite escolher o inimigo. Ele erra o próximo ataque. Contra chefe, o dano é 1d6 + nível de Visitante + Poder + Inteligência.
- Recursão Quântica retorna a mesa ao início da rodada anterior. Marcha Invertida restaura apenas HP e energia do usuário daquele registro.
- Destino Quebrado permite um retorno por combate após queda ou morte. Os três retornos precisam de um registro anterior. Role a iniciativa ao iniciar o combate para guardar a primeira rodada.

## Verificação

Na raiz, com Playwright para Python e CHROME apontando para o executável do Chromium, rode `python tests/visitante.py`. São 31 verificações locais, incluindo um pedido de Fenda Espacial fora da vez com transporte simulado. Antes da sessão, confirme a sincronização em uma campanha de teste com duas contas reais.
