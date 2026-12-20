# Perdedores RPG • Publicação (R15)

## Publicação

1. Crie uma branch no repositório atual e mantenha o commit anterior para retorno.
2. Extraia o ZIP e copie o conteúdo na raiz do repositório, junto do `index.html` atual. Preserve a pasta Git local e as variáveis da Vercel. Não envie o ZIP como arquivo do site. As pastas `mods` e `hq` são essenciais. Apague `api/supabase-client.js` do repositório se ele ainda existir. O site continua estático com as funções existentes em `api`.
3. Confira o diff, envie a branch ao GitHub e use o preview da Vercel. Abra uma campanha de teste antes de publicar na branch principal.
4. Só depois do site novo no ar, rode `supabase/migration_r15.sql` inteiro no SQL Editor do Supabase que já atende a mesa. Ela é idempotente e já inclui o que as migrações antigas faziam (estão em `supabase/antigas/`). Projeto novo roda só `supabase/schema.sql`.
5. **Biblioteca (R16):** rode também `supabase/migration_r16_biblioteca.sql` no SQL Editor. Ela cria as tabelas de histórias e capítulos e o bucket público `biblioteca` para imagens e PDFs (até 50 MB por arquivo). Pode rodar de novo sem problema. Projeto novo roda `schema.sql` e depois esta.
5. Todos devem recarregar a página após a atualização.
6. Se precisar reverter, restaure o deploy anterior. Depois da migração R15, o site antigo não deixa jogadores lerem a mesa; para voltar de vez, recrie a política `campaigns_select_visible` do schema anterior. Preserve a tabela de criaturas para não perder os modelos criados.

## Como usar

- Na ficha de mago, escolha os aprimoramentos de Domínio e informe as condições opcionais. Reabra e salve fichas antigas para atualizar os campos calculados. Na mesa, abra a Suprema. Confira o que foi reconhecido, selecione os alvos e ative. Alvos hostis recebem dano e debuffs. Apoio recebe cura, escudo e buffs. É possível marcar ambos no mesmo alvo. A escolha é mantida durante o Domínio. O histórico informa os resultados.
- O efeito padrão ocorre ao ativar e no início das duas rodadas seguintes. A frequência multiplica os disparos. A Troca Equivalente pode retirar a gratuidade ou o acerto automático das habilidades. O botão de Regeneração de Cortex fica nas opções do personagem quando disponível. A consequência narrativa e os empates de 0,1 segundo dependem do mestre.
- Em **Criaturas**, crie um modelo, salve e adicione cópias à mesa. Clique no retrato e em **Habilidades**. Ações livres de dano, cura e escudo recebem um número ou expressão como 2d6+3. Passivas narrativas e ações narrativas ficam sob controle do mestre. O modelo exportado em JSON inclui as notas privadas. As cópias na mesa não as recebem.
- Em **Combatente**, selecione **Inimigo** antes de escolher **Personagens salvos** ou importar o PDF. A ficha inimiga usa PC e PM. O personagem aliado conserva seu HP contra criaturas e ganha um saldo de PC separado ao receber dano de outra ficha. Atingir zero nesse saldo incapacita o personagem. O botão global de PvP continua disponível. O dano manual sem autor identificado segue a unidade do alvo.
- Ressurreição oferece quantidade ou pontos recuperados. Invocações aceitam efeitos positivos e negativos. A opção de escudo troca o uso de Cura e SLV.
- Use **Tela cheia** na mesa e Esc para sair. As HQs ficam em `/hq/index.html`, sem login. Os PDFs e as 95 páginas convertidas serão públicos. O progresso é local por capítulo.
- Fichas antigas sem identificação de conta permanecem no navegador como arquivos locais. **Importar fichas locais** cria uma cópia após confirmação. Importe somente suas próprias fichas. O cache de visitantes em computador compartilhado não é privado.

## Validação antes do deploy principal

Abra o preview com mestre e jogador em perfis de navegador distintos. Com "Esconder números" ligado, confira no DevTools do jogador que os inimigos chegam em porcentagem e sem fases futuras. Confira associação e reconexão, carregamento da ficha, pedidos de ação e se os dois veem os mesmos valores. Teste um Domínio de três rodadas, reconecte durante a segunda e confira se não duplica. Verifique também criação, edição e exclusão de criaturas com duas contas e a importação de um PDF V11 preenchido. O código de autenticação e Realtime depende das variáveis e políticas do seu ambiente.
