# Perdedores — Ficha e Mesa

Aplicação web independente para criação e gerenciamento de personagens e mesas de RPG do universo **Perdedores — Era de Bronze**. A interface e as regras da ficha são mantidas em HTML, CSS e JavaScript, com base na versão mais recente do artefato do Claude adaptada para execução própria. Autenticação, persistência em nuvem e recursos multiplayer são integrados ao Supabase; as funções de backend e o assistente de IA são hospedados na Vercel.

> **Importante:** este repositório contém a aplicação independente. O site não depende de estar aberto dentro do Claude. O artefato do Claude é utilizado como origem de atualizações de interface e funcionalidades; as adaptações de integração com Vercel e Supabase devem ser preservadas ao incorporar novas versões.

## Funcionalidades

### Fichas de personagem

- Criação e edição de personagens usando a ficha oficial V11 (`ficha-v11.pdf`).
- Leitura dos campos, opções e cálculos da ficha PDF.
- Seleção e configuração de atributos, origens, raças, classes, armas, aprimoramentos, talentos e habilidades disponíveis na ficha.
- Cálculos automatizados e aplicação de modificadores, buffs e debuffs previstos pelo sistema.
- Salvamento local no navegador para uso sem login.
- Conta de usuário para sincronizar fichas com a nuvem e acessá-las em outros navegadores ou dispositivos.
- Importação, exportação e recuperação de fichas conforme os recursos disponíveis na interface.
- Criação de passiva em passo a passo com gatilhos agrupados, condições em chips e a frase da ficha escrita ao vivo.
- Subir de nível com atalhos de XP, prévia do que o nível libera e dos próximos nós da árvore, e um destaque quando o personagem sobe.

### Conta e sincronização

- Cadastro e login com e-mail e senha pelo Supabase Auth.
- Perfil de usuário com apelido e opções de identificação visual.
- Sessão mantida pelo SDK do Supabase no navegador.
- Fichas podem permanecer armazenadas localmente quando o usuário não entra em uma conta.
- Ao utilizar uma conta, as fichas são sincronizadas com a tabela `characters` do Supabase.

### Mesas e combate

- Criação e gerenciamento de mesas, com opções de acesso e convite.
- Participação de jogadores por código de convite.
- Persistência do estado das mesas e de documentos auxiliares no Supabase.
- Comunicação em tempo real entre participantes por Supabase Realtime, respeitando as políticas de acesso configuradas no banco.
- O proprietário da mesa atua como mestre; os jogadores precisam estar autenticados e vinculados à mesa.
- **Transformação automática:** ao ativar, a mesa lê os aprimoramentos escritos na suprema (Força, Resistência, Poder, Defesa Vital, Regeneração, Auras etc.) e aplica sozinha. A janela de ativação mostra a lista marcada para conferir ou corrigir.
- **Passivas automáticas:** a mesa lê o texto das habilidades do tipo Passiva e aplica sozinha bônus, fórmulas de atributo, regeneração, dano de retorno, efeitos da lista, acúmulos, recarga, limites e custo, em gatilhos como início do turno, ao acertar, ao ser atingido, ao curar, ao derrotar um inimigo e quando um aliado age. A tela de ações mostra o que foi entendido e o que ficou de fora. Em "⚙ Ajustar passivas" dá para corrigir qualquer passiva lida ou cadastrar uma nova; o mestre salva direto e o jogador manda para aprovação. Passivas com custo ganham o botão Ativar.
- **Agir clicando no alvo:** na sua vez, toque num inimigo ou aliado para ver o que dá para fazer nele (com custo e chance de acerto) e abrir a ação com o alvo marcado. A barra de ações continua embaixo, com atalhos de 1 a 9 no computador. Dano e cura aparecem flutuando sobre quem foi atingido e a troca de turno mostra um aviso.
- **Estatísticas da luta:** botão opcional com quem causou mais dano, cura e escudo, quem mais amplificou o dano com buffs e vulnerabilidades, quem mais protegeu, maior golpe, abates e uma tabela completa. A barra de ações tem um modo compacto que libera o campo.
- **Para o jogador:** o celular vibra na sua vez e avisa quando você é o próximo; o aviso de vez mostra os efeitos ativos; as habilidades mostram a descrição; e o botão "📝 Notas" guarda anotações no aparelho.
- **Passivas com mais escolha:** gatilhos como crítico, erro, suprema, talento, início do combate, escudo quebrado e queda de aliado ou inimigo; 24 condições (vida, escudo, posição, efeitos, energia, transformação, domínio, estado do alvo, situação da luta); bônus que valem só em armas, habilidades, suprema ou talentos, em qualquer combinação; e efeitos ao ligar (dano, cura, escudo, recursos e limpar debuffs). O editor é largo no computador e de uma coluna no celular.
- **Modelos de passiva na criação de ficha:** 28 passivas de super-herói prontas, separadas por tipo de origem (com poderes, mágicos, sem poderes e espirituais), todas dentro das regras, com uma prévia de como a mesa vai aplicar a passiva sozinha.
- **Domínio:** as ações extras do domínio (e o Avanço de Rodada) valem em todas as rodadas de duração.
- **Personagens salvos com foto:** a lista de personagens salvos mostra a miniatura, e o personagem entra na mesa com a foto da ficha.

### Assistente de IA

- Assistente integrado ao Google Gemini por meio da função serverless `api/assistente.js`.
- A chave da API do Gemini fica nas variáveis de ambiente da Vercel e não deve ser exposta no frontend.
- A rota utilizada pelo site é `POST /api/assistente`.
- O acesso ao assistente pode ser protegido por uma senha compartilhada configurada em `IA_ACCESS_PASSWORD`.

## Tecnologias

| Tecnologia | Utilização |
|---|---|
| HTML5, CSS3 e JavaScript | Interface, ficha, regras e recursos de mesa |
| PDF-Lib e scripts de leitura de PDF | Leitura e manipulação da ficha V11 |
| LocalStorage | Dados locais, rascunhos e modo sem login |
| Supabase JS v2 | Cliente de autenticação e banco de dados |
| Supabase Auth | Cadastro, login e sessão de usuário |
| Supabase PostgreSQL | Perfis, personagens, mesas e documentos auxiliares |
| Supabase Realtime | Atualizações e eventos em tempo real das mesas |
| Vercel Functions | Endpoints de configuração, diagnóstico e assistente |
| Google Gemini API | Respostas do assistente de IA |

O frontend é estático: o projeto não utiliza React, Vite ou Next.js. A integração com o Supabase é carregada por `supabase-client.js`, que fornece uma camada de compatibilidade para o código da aplicação e mantém as operações de autenticação e persistência fora do serviço de banco do Claude. O objeto `window.claude` é utilizado internamente como ponte de compatibilidade; sua presença não significa que o site dependa da plataforma Claude.

## Estrutura do projeto

```text
Perdedores-Ficha/
├── api/
│   ├── assistente.js          # Endpoint serverless do Gemini
│   ├── health.js              # Diagnóstico da aplicação
│   └── supabase-config.js     # Entrega URL e chave pública do Supabase
├── arte/                      # Ilustrações utilizadas pela aplicação
├── icons/                     # Ícones de raças, classes e personagens
├── supabase/
│   ├── schema.sql             # Instalação nova: tabelas, funções, índices e políticas RLS
│   ├── migration_r15.sql      # Atualização de instalações antigas
│   └── antigas/               # Migrações anteriores (já incluídas nas duas acima)
├── ficha-v11.pdf              # Ficha oficial V11 utilizada pela aplicação
├── index.html                 # Aplicação principal
├── supabase-client.js         # Autenticação, persistência e adaptador Supabase
├── vercel.json                # Configurações de hospedagem e cache
├── .env.example               # Modelo das variáveis de ambiente
├── .gitignore
└── README.md
```

## Configuração e publicação

O site é hospedado como frontend estático na Vercel. As rotas dentro de `api/` são executadas como funções serverless pela própria Vercel. Não é necessário compilar o frontend.

### 1. Configurar o Supabase

1. Crie um projeto em [supabase.com/dashboard](https://supabase.com/dashboard).
2. Em **Project Settings → API** ou na tela **Connect**, obtenha a **Project URL** e a chave pública (**Publishable key** ou chave `anon` legada).
3. No painel do Supabase, abra **SQL Editor → New query**.
4. Execute o conteúdo completo de `supabase/schema.sql` deste repositório. Se o projeto já existia, execute só `supabase/migration_r15.sql`, depois de publicar o site novo.
5. Confirme a criação das tabelas `profiles`, `characters`, `campaigns`, `campaign_members`, `rpg_documents`, `creatures` e `api_rate_hits`, e das funções `get_campaign`, `list_campaigns` e `room_send`.
6. Confira a publicação `supabase_realtime` e as políticas de acesso descritas no script SQL.

O script configura funções auxiliares, gatilhos e políticas Row Level Security (RLS). **Não desative RLS** para corrigir erros de acesso: as políticas são parte essencial da proteção dos dados dos usuários.

#### Modelo de dados

- `profiles`: informações do perfil associado à conta autenticada.
- `characters`: fichas de personagens, armazenadas em `data` (JSONB).
- `campaigns`: mesas, proprietário, código de convite, visibilidade e estado em `data` (JSONB). Só o mestre lê a tabela; jogadores e visitantes de mesa pública recebem o estado por `get_campaign`, sem os dados escondidos.
- `campaign_members`: associação de jogadores às mesas e seus papéis.
- `rpg_documents`: documentos auxiliares utilizados pelo estado e pelo funcionamento das mesas.

### 2. Configurar autenticação e URLs

No painel Supabase:

1. Abra **Authentication → Providers → Email** e habilite o provedor Email.
2. Em **Authentication → URL Configuration**, configure a URL pública do site em **Site URL**.
3. Adicione a URL do site e os caminhos necessários em **Redirect URLs**. Para desenvolvimento local, inclua `http://localhost:3000/**`.
4. Defina se a confirmação de e-mail ficará habilitada. Para uso público, é recomendado manter a confirmação e configurar um SMTP próprio em **Authentication → SMTP Settings**.

Substitua o domínio de exemplo abaixo pelo domínio real do projeto:

```text
Site URL: https://SEU-DOMINIO.vercel.app
Redirect URL: https://SEU-DOMINIO.vercel.app/**
```

### 3. Configurar variáveis de ambiente na Vercel

No projeto Vercel, abra **Settings → Environment Variables** e configure:

| Variável | Descrição |
|---|---|
| `SUPABASE_URL` | Project URL do Supabase |
| `SUPABASE_ANON_KEY` | Publishable key ou chave `anon` do Supabase |
| `GEMINI_API_KEY` | Chave do Google AI Studio para o Gemini |
| `GEMINI_MODEL` | Modelo Gemini habilitado na conta; o backend utiliza `gemini-3.8-flash` como padrão quando não informado |
| `IA_ACCESS_PASSWORD` | Senha compartilhada exigida pelo endpoint do assistente |

Marque os ambientes necessários (Production, Preview e, se aplicável, Development). Depois de alterar as variáveis, faça um novo deploy para que as funções recebam os valores atualizados.

A rota `GET /api/supabase-config` disponibiliza ao navegador somente a URL e a chave pública do Supabase. A chave pública pode ser utilizada no cliente porque o controle de acesso aos dados deve ser aplicado pelo Supabase Auth e pelas políticas RLS. **Nunca coloque `service_role`, chaves secretas ou `GEMINI_API_KEY` no HTML, no JavaScript do navegador ou no Git.**

### 4. Configurar o repositório e publicar

O repositório já pode estar conectado à Vercel por integração com GitHub. Para atualizar o site:

1. Faça as alterações nos arquivos do projeto, preservando `api/`, `supabase/`, `supabase-client.js`, `vercel.json` e as configurações existentes.
2. Não inclua `.env.local` ou qualquer arquivo com credenciais no commit.
3. Confira os arquivos alterados:

```bash
git status
```

4. Adicione e envie somente as alterações desejadas:

```bash
git add index.html ficha-v11.pdf README.md
# Inclua outros caminhos apenas se eles também tiverem sido alterados.
git commit -m "Atualiza ficha e mesa de Perdedores"
git push origin main
```

O push para a branch conectada à Vercel inicia o deploy automaticamente. Acompanhe o resultado em **Deployments** no painel Vercel.

### 5. Executar localmente

Pré-requisitos: Node.js LTS e npm. Como o frontend é estático, não há etapa de build. Para testar as funções serverless localmente, utilize a CLI da Vercel.

```bash
npm install -g vercel
vercel dev
```

Crie um arquivo `.env.local` na raiz do projeto com as mesmas variáveis configuradas na Vercel. Não envie esse arquivo ao GitHub.

Exemplo:

```env
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_ANON_KEY=sua_publishable_ou_anon_key
GEMINI_API_KEY=sua_chave_gemini
GEMINI_MODEL=gemini-3.8-flash
IA_ACCESS_PASSWORD=sua_senha_da_ia
```

Execute `vercel dev` e abra o endereço local informado pela CLI, normalmente `http://localhost:3000`.

## Migração e armazenamento de fichas

- Sem login, a aplicação utiliza o armazenamento local do navegador (`LocalStorage`). Os dados locais ficam associados ao navegador e não são automaticamente compartilhados com outros dispositivos.
- Com login, as fichas são sincronizadas com a conta Supabase e podem ser recuperadas em outro navegador ou dispositivo ao entrar na mesma conta.
- A integração foi projetada para mesclar fichas locais e fichas da nuvem. Em caso de conflito de uma ficha com o mesmo identificador, a lógica de sincronização considera a data de atualização registrada nos dados.
- Dados que existiam exclusivamente no ambiente de artefato do Claude não são importados automaticamente para o Supabase. Exporte-os pelo próprio artefato, quando possível, e utilize os recursos de importação da aplicação.

Faça uma exportação ou backup das fichas importantes antes de atualizar a aplicação ou realizar a primeira sincronização de uma conta.

## Endpoints da aplicação

| Método e rota | Finalidade |
|---|---|
| `GET /api/health` | Retorna o estado básico da aplicação e indica se as variáveis de IA e Supabase estão configuradas |
| `GET /api/supabase-config` | Retorna a URL e a chave pública do Supabase para inicializar o cliente no navegador |
| `GET /api/assistente` | Verifica se o assistente está configurado |
| `POST /api/assistente` | Encaminha mensagens ao Gemini, exigindo a senha configurada em `IA_ACCESS_PASSWORD` |

## Testes após o deploy

1. Acesse `https://SEU-DOMINIO.vercel.app/api/health` e confira o retorno `ok: true`.
2. Acesse `https://SEU-DOMINIO.vercel.app/api/supabase-config` e confira se a resposta contém `url` e `anonKey`. Não publique essa resposta em locais abertos.
3. Abra o site e teste o fluxo de cadastro e login.
4. Crie ou edite uma ficha e confira se ela permanece disponível após atualizar a página.
5. Entre na mesma conta em outro navegador e confira a sincronização das fichas.
6. Crie uma mesa e teste a entrada de um segundo usuário pelo código de convite.
7. Faça uma alteração na mesa e confira se os participantes recebem a atualização.
8. Teste o assistente de IA com a senha configurada.
9. Teste também o uso sem login, confirmando que o armazenamento local continua funcionando.

## Segurança e cuidados operacionais

- Nunca publique `GEMINI_API_KEY`, `IA_ACCESS_PASSWORD`, `service_role` ou `.env.local` no GitHub.
- A chave `SUPABASE_ANON_KEY`/Publishable key é pública por definição; a proteção dos dados depende das políticas RLS corretamente configuradas.
- Não desative RLS nas tabelas do projeto.
- O código de convite de uma mesa deve ser compartilhado apenas com os jogadores autorizados.
- A senha compartilhada do assistente não substitui autenticação individual. Para uso público ou em grupos maiores, considere controles adicionais de uso e rate limiting distribuído.
- O limite de requisições implementado em memória no endpoint de IA é por instância da função; não equivale a um limitador global distribuído.
- Faça backups/exportações periódicas das fichas e dos dados importantes. Monitore os limites de uso e a atividade do projeto no painel Supabase e na Vercel.

## Solução de problemas

**O site abre, mas a conta não carrega**
- Confirme se `supabase-client.js` está publicado na raiz do site.
- Confira se `SUPABASE_URL` e `SUPABASE_ANON_KEY` estão configuradas na Vercel.
- Verifique se `/api/supabase-config` responde corretamente e faça novo deploy após alterar variáveis.

**Cadastro ou login apresenta erro**
- Confira se o provedor Email está habilitado no Supabase.
- Revise Site URL e Redirect URLs.
- Se a confirmação de e-mail estiver habilitada, confirme o endereço antes de entrar.

**A ficha não sincroniza**
- Confirme se o usuário está autenticado.
- Verifique se `supabase/schema.sql` foi executado por inteiro.
- Confira as políticas RLS da tabela `characters` e os erros no console do navegador.

**Não é possível entrar em uma mesa**
- Confirme se o jogador está autenticado e se o código de convite está correto.
- Verifique se as funções `join_campaign` e `find_campaign_by_code` foram criadas pelo SQL.
- Confira as políticas de `campaigns` e `campaign_members` e se `migration_r15.sql` rodou depois do site novo.
- Pedidos de jogadores passam por `room_send`; se derem erro de permissão, confira se o jogador aparece em `campaign_members`.

**A mesa não atualiza em tempo real**
- Confira se `campaigns` e `rpg_documents` estão na publicação `supabase_realtime`.
- Revise as políticas de `realtime.messages` e as permissões dos canais privados.

**O assistente de IA não responde**
- Confira `GEMINI_API_KEY`, `GEMINI_MODEL` e `IA_ACCESS_PASSWORD` nas variáveis da Vercel.
- Verifique se a senha informada no site corresponde a `IA_ACCESS_PASSWORD`.
- Consulte os logs da função `api/assistente.js` em **Vercel → Deployments → Functions**.

## Atualização a partir do artefato Claude

Ao receber uma nova versão do artefato do Claude, compare-a com a versão independente antes de substituir arquivos. A atualização deve incorporar as mudanças de interface, ficha e funcionalidades do artefato sem remover as adaptações necessárias para execução própria.

Em especial, preserve e confira:

- `api/` e suas funções serverless da Vercel;
- `supabase/` e o schema do banco;
- `supabase-client.js` e a inicialização do Supabase;
- as chamadas do frontend para `/api/assistente`;
- os arquivos estáticos referenciados pela aplicação, como `arte/`, `icons/` e `ficha-v11.pdf`.

Não substitua esses componentes por endpoints específicos de ambientes de artefato, como rotas internas do Claude ou funções do Netlify, sem adaptar e testar a integração para a infraestrutura deste repositório.

## Autor

Desenvolvido por Pedro Lucas Almeida dos Santos.
