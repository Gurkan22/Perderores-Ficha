# Revisão 2 • Aplicação sobre a versão anterior

Use apenas um pacote. Para atualizar a versão anterior, extraia Perdedores-Atualizacao-R2.zip na raiz da cópia do Git, junto de index.html, mantendo as subpastas. O pacote completo contém também as HQs e os demais recursos. Preserve as configurações da Vercel. Esta revisão utiliza a tabela creatures existente e dispensa nova migração se ela já foi criada.

Abra uma prévia antes de publicar e recarregue a mesa do mestre e dos jogadores. A recuperação automática de 0/0 depende de o próprio jogador abrir a mesa com a ficha salva na conta. Para fichas antigas sem identificador, o nome precisa ser único. Se houver dois personagens com o mesmo nome, confira os valores na ficha certa e use a edição do combatente. Um HP atual zerado com máximo positivo na mesa é mantido.

No criador de personagem, experimente “Causa 10 de dano de fogo, aplica Queimadura II por 2 rodadas e concede 5 de escudo”. Confira a prévia e escolha os alvos na mesa. A seleção manual de condições é preservada. Use “Reler descrição” para substituí-la pela interpretação automática. Os aprimoramentos numéricos salvos têm prioridade. O reconhecimento usa termos e formatos conhecidos. Descrições ambíguas exigem revisão.

## Instalação completa

## Publicação

1. Crie uma branch no repositório atual e mantenha o commit anterior para retorno.
2. No SQL Editor do Supabase que já atende a mesa, se a tabela de inimigos ainda não existir, execute `supabase/migration_creatures.sql`. Essa migração cria a tabela de modelos com acesso por proprietário. Não recrie as tabelas da campanha. Se estiver instalando um projeto novo, siga antes a instalação do README.
3. Extraia o ZIP e copie o conteúdo na raiz do repositório, junto do `index.html` atual. Preserve a pasta Git local e as variáveis da Vercel. Não envie o ZIP como arquivo do site. As pastas `mods` e `hq` são essenciais. O site continua estático com as funções existentes em `api`.
4. Confira o diff, envie a branch ao GitHub e use o preview da Vercel. Abra uma campanha de teste antes de publicar na branch principal. Todos devem recarregar a página após a atualização.
5. Se precisar reverter, restaure o deploy anterior. Preserve a tabela de criaturas para não perder os modelos criados.

## Como usar

- Na ficha de mago, escolha os aprimoramentos de Domínio e informe as condições opcionais. Reabra e salve fichas antigas para atualizar os campos calculados. Na mesa, abra a Suprema. Confira o que foi reconhecido, selecione os alvos e ative. Alvos hostis recebem dano e debuffs. Apoio recebe cura, escudo e buffs. É possível marcar ambos no mesmo alvo. A escolha é mantida durante o Domínio. O histórico informa os resultados.
- O efeito padrão ocorre ao ativar e no início das duas rodadas seguintes. A frequência multiplica os disparos. A Troca Equivalente pode retirar a gratuidade ou o acerto automático das habilidades. O botão de Regeneração de Cortex fica nas opções do personagem quando disponível. A consequência narrativa e os empates de 0,1 segundo dependem do mestre.
- Em **Inimigos**, crie um modelo, salve e adicione cópias à mesa. Clique no retrato e em **Habilidades**. Ações livres de dano, cura e escudo recebem um número ou expressão como 2d6+3. Passivas narrativas e ações narrativas ficam sob controle do mestre. O modelo exportado em JSON inclui as notas privadas. As cópias na mesa não as recebem.
- Em **Combatente**, selecione **Inimigo** antes de escolher **Personagens salvos** ou importar o PDF. A ficha inimiga usa PC e PM. O personagem aliado conserva seu HP contra criaturas e ganha um saldo de PC separado ao receber dano de outra ficha. Atingir zero nesse saldo incapacita o personagem. O botão global de PvP continua disponível. O dano manual sem autor identificado segue a unidade do alvo.
- Ressurreição oferece quantidade ou pontos recuperados. Invocações aceitam efeitos positivos e negativos. A opção de escudo troca o uso de Cura e SLV.
- Use **Tela cheia** na mesa e Esc para sair. As HQs ficam em `/hq/index.html`, sem login. Os PDFs e as 95 páginas convertidas serão públicos. O progresso é local por capítulo.
- Fichas antigas sem identificação de conta permanecem no navegador como arquivos locais. **Importar fichas locais** cria uma cópia após confirmação. Importe somente suas próprias fichas. O cache de visitantes em computador compartilhado não é privado.

## Validação antes do deploy principal

Abra o preview com mestre e jogador em perfis de navegador distintos. Confira associação e reconexão, carregamento da ficha, pedidos de ação e se os dois veem os mesmos valores. Teste um Domínio de três rodadas, reconecte durante a segunda e confira se não duplica. Verifique também criação, edição e exclusão de inimigos com duas contas e a importação de um PDF V11 preenchido. O código de autenticação e Realtime depende das variáveis e políticas do seu ambiente.
