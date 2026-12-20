# Perdedores RPG • R17
## Instalação

Base R16a. Extraia o pacote de atualização na raiz do projeto, ao lado de index.html, mantendo a estrutura das pastas. Preserve o .git local, as configurações da Vercel e as variáveis de ambiente. Confira o diff se houver mudanças posteriores à R16a. Esta versão não acrescenta migração SQL. Publique em uma prévia e recarregue as abas do mestre e dos jogadores. As rolagens para Fusão Estelar passam a ser registradas após a atualização.

## Mudanças de combate

- Mago Alquimista e Engenheiro fragmentado contam ações de outros aliados. O Mutante Espacial conserva o ganho por turno próprio e acumula pelas ações de outros aliados.
- Ciborgue e Mago Druida contam ações próprias e de aliados. As vinhas existentes da origem principal atacam quando outro aliado age. Na fragmentada, quando o próprio druida age. A vinha nova entra após as existentes agirem.
- Predatório segue as ações registradas do Caçador e da presa. Passar a vez não libera reação nem aumenta o dano.
- A contagem considera as ações de combate registradas pela mesa, inclusive extras dessas origens. Não inclui invocações autônomas, reações ou edições manuais de valores. A regra específica do Visitante continua excluindo extras.
- Pilar de Cinzas exige inimigo em combustão. Muralha exige rocha. Energização permite selecionar uma invocação do usuário.
- Selo do Vazio e Pacto Abissal exigem 10 runas. Intervenção Celestial exige Devoção. Depois de um uso válido, o Devoto ainda recebe a Devoção normal por usar um talento.
- Demissão exige uma invocação inimiga. Recall de Produto e Golpe de Estado Corporativo exigem uma invocação própria. Seleção e validação ocorrem antes do desconto de Fundos.
- O Chamado do Bar Mágico mantém o cadastro ativo que a mesa já reconhecia. A segunda entrada por combate foi removida. O custo continua sendo metade do HP máximo em combate.
- A regra de autocura do Andarilho não foi alterada.

## Fusão Estelar

Escolha um aliado com rolagem registrada. A opção de gastar duas cargas de Radiação é voluntária. Só se aplica quando o novo d20 é menor e falha. Uma repetição válida inicia a recarga de quatro rodadas, mesmo se falhar.

A mesa trata o novo resultado como substituição do anterior. Registra ataques com dado natural, curas com expressão de dados e defesas com dado ou golpe recebido com CD. Valores fixos de cura não são rolagens. Se o resultado anterior não estiver disponível, a tentativa é bloqueada. A reversão ajusta os valores diretos de HP, sanidade e escudo. Não desfaz automaticamente condições, reações, mudança de fase ou outros efeitos indiretos posteriores. Em casos de ataques personalizados sem dano informado na falha, confira o dano recuperado da arma ou habilidade.

## Testes

Na raiz do projeto, configure CHROME para o executável do Chromium e rode python tests/origens_r17.py com Playwright instalado. O arquivo cobre os 16 casos da auditoria, usos válidos, limites de recurso e a duplicidade do Bar Mágico. O teste tests/visitante.py cobre o Visitante. Os testes de fila são simulações locais. Antes da sessão, confira a sincronização com duas contas reais.

Esta revisão trata os problemas reproduzidos na auditoria. Cadastros inconclusivos continuam sem certificação individual.
