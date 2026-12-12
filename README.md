# Perdedores — Ficha e Mesa

Aplicação web para criação e gerenciamento de personagens e mesas de RPG do universo **Perdedores — Era de Bronze**. O projeto preserva o frontend original em HTML, CSS e JavaScript e adiciona autenticação, persistência em nuvem e sincronização multiplayer com Supabase, mantendo a hospedagem na Vercel.

## Funcionalidades

### Ficha de personagem
- Criação e edição de personagens usando a ficha oficial V11.
- Distribuição de atributos, raças, origens, classes, armas, aprimoramentos, talentos e habilidades.
- Cálculos automatizados, buffs, debuffs e modificadores.
- Importação e processamento de PDF.
- Salvamento local no navegador como modo offline.
- Sincronização automática das fichas locais com a conta Supabase após o login.
- Recuperação das fichas da nuvem em outro navegador/dispositivo após entrar na mesma conta.

### Contas e perfis
- Cadastro e login com e-mail e senha pelo Supabase Auth.
- Perfil com apelido e avatar/ícone.
- A sessão de autenticação é mantida pelo SDK do Supabase no navegador.
- O usuário pode continuar no modo local sem entrar em uma conta.

### Mesas e combate
- Criação de mesas públicas ou privadas.
- Entrada em mesas por código de convite.
- Estado principal da mesa salvo no PostgreSQL.
- Participantes associados à mesa por `campaign_members`.
- Sincronização em tempo real do estado e dos documentos auxiliares do combate.
- Canal privado Realtime para pedidos, reações, rolagens e efeitos entre participantes.
- O mestre é o proprietário da mesa; jogadores acessam a mesa após validar o código e registrar a participação.

### Assistente de IA
- Integração com Google Gemini pela função serverless `api/assistente.js`.
- A chave Gemini permanece no backend da Vercel.
- O painel pode exigir uma senha compartilhada (`IA_ACCESS_PASSWORD`).

## Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5, CSS3 e JavaScript | Interface e lógica da ficha/combate |
| PDF-Lib | Leitura e manipulação de PDF |
| LocalStorage | Modo offline e cópia local das fichas |
| Supabase Auth | Cadastro, login e sessão |
| Supabase PostgreSQL | Perfis, fichas, mesas e estado persistente |
| Supabase Realtime | Atualização de mesas e eventos multiplayer |
| Vercel Functions | Endpoints de configuração e assistente Gemini |
| Google Gemini API | Assistente de criação de personagens |

O projeto não utiliza React, Vite ou Next.js. O frontend continua estático.

Para reduzir o risco de reescrever o motor de combate de uma só vez, `supabase-client.js` fornece uma camada de compatibilidade para as chamadas de banco que o motor já fazia. O objeto `window.claude` permanece apenas como uma ponte interna para essas chamadas antigas; ele não depende mais do serviço de banco do Claude. A autenticação, persistência e Realtime passam a ser fornecidos pelo Supabase.

## Estrutura

```text
Perdedores-Ficha/
├── api/
│   ├── assistente.js          # Endpoint serverless Gemini
│   ├── health.js              # Diagnóstico da aplicação
│   └── supabase-config.js     # Entrega URL e chave pública do Supabase
├── arte/                      # Ilustrações
├── icons/                     # Ícones de raças, classes e personagens
├── shots/                     # Capturas utilizadas pelo projeto
├── supabase/
│   └── schema.sql             # Tabelas, funções, índices e políticas RLS
├── ficha-v11.pdf              # Ficha oficial
├── index.html                 # Aplicação principal
├── supabase-client.js         # Cliente Supabase e adaptador de compatibilidade
├── vercel.json
├── .env.example
├── .gitignore
└── README.md
```

## 1. Criar o projeto Supabase

1. Acesse [https://supabase.com/dashboard](https://supabase.com/dashboard) e crie um projeto.
2. Escolha um nome, defina uma senha forte para o banco e selecione uma região próxima dos jogadores (São Paulo, se disponível).
3. Aguarde a criação do banco.
4. Em **Project Settings → API** (ou no diálogo **Connect**), copie:
   - **Project URL**;
   - **Publishable key** (ou a chave `anon` legada).
5. Não use nem exponha a `service_role`/secret key no navegador, HTML, JavaScript ou GitHub.

## 2. Criar as tabelas e políticas

1. No painel Supabase, abra **SQL Editor → New query**.
2. Abra `supabase/schema.sql` deste repositório.
3. Copie o arquivo inteiro para o editor SQL.
4. Clique em **Run**.
5. Confira em **Table Editor** se foram criadas as tabelas:
   - `profiles`
   - `characters`
   - `campaigns`
   - `campaign_members`
   - `rpg_documents`

O script também cria os gatilhos de perfil, as funções de convite e as políticas Row Level Security (RLS). Não desative RLS para “fazer funcionar”: ela é a camada que impede um usuário de acessar as fichas privadas de outra pessoa.

### Modelo dos dados

- `profiles`: um registro por usuário autenticado; guarda apelido e avatar/ícone.
- `characters`: guarda a ficha V11 completa em `data` (JSONB), preservando os campos atuais sem remodelar cada atributo do PDF.
- `campaigns`: guarda o mestre, código de convite, visibilidade e estado completo da mesa em `data` (JSONB).
- `campaign_members`: relaciona jogadores às mesas e define o papel.
- `rpg_documents`: guarda documentos auxiliares usados pelo motor de combate, como estado do jogador e histórico.

### Realtime

O SQL adiciona `campaigns` e `rpg_documents` à publicação `supabase_realtime` e cria políticas para os canais privados. No painel Supabase, confira em **Database → Publications** se as duas tabelas aparecem na publicação `supabase_realtime`.

Em **Project Settings → Realtime**, desative **Allow public access** para exigir autorização nos canais privados. Os participantes entram no canal `mesa-{codigo}`; as políticas em `realtime.messages` permitem comunicação apenas ao mestre e aos membros daquela mesa.

## 3. Configurar autenticação e e-mail

1. Abra **Authentication → Providers → Email** e mantenha Email habilitado.
2. Em **Authentication → URL Configuration**:
   - Site URL: `https://perdedores-web.vercel.app`
   - Redirect URLs: adicione `https://perdedores-web.vercel.app/**`
   - Para desenvolvimento local, adicione `http://localhost:3000/**`.
3. Para teste inicial, você pode decidir se a confirmação de e-mail ficará habilitada. Para uso público, mantenha a confirmação e configure um SMTP próprio em **Authentication → SMTP Settings**, respeitando os limites do serviço padrão do Supabase.

O cadastro é feito no próprio painel de conta do site. Se a confirmação estiver habilitada, o jogador precisa confirmar o e-mail antes de entrar.

## 4. Configurar variáveis na Vercel

No projeto Vercel, abra **Settings → Environment Variables** e adicione:

| Nome | Valor |
|---|---|
| `GEMINI_API_KEY` | Sua chave do Google AI Studio |
| `GEMINI_MODEL` | `gemini-3.8-flash` (ou modelo habilitado na sua conta) |
| `IA_ACCESS_PASSWORD` | Senha compartilhada do painel de IA |
| `SUPABASE_URL` | Project URL do Supabase |
| `SUPABASE_ANON_KEY` | Publishable key ou anon key do Supabase |

Marque Production e Preview; Development é opcional. Salve e faça **Redeploy** para aplicar as variáveis.

A rota `GET /api/supabase-config` entrega ao navegador somente a URL e a chave pública. A chave pública não substitui RLS. A `service_role` nunca é necessária no frontend.

## 5. Configuração local

Pré-requisitos: Node.js LTS e npm.

```bash
git clone https://github.com/Gurkan22/Perderores-Ficha.git
cd Perderores-Ficha
npm install -g vercel
```

Crie `.env.local` na raiz (não envie esse arquivo ao GitHub):

```env
GEMINI_API_KEY=sua_chave_gemini
GEMINI_MODEL=gemini-3.8-flash
IA_ACCESS_PASSWORD=sua_senha_da_ia
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_ANON_KEY=sua_publishable_ou_anon_key
```

Execute:

```bash
vercel dev
```

Abra o endereço local informado (normalmente `http://localhost:3000`). O endpoint `/api/supabase-config` precisa responder com `url` e `anonKey`.

## 6. Enviar as alterações ao GitHub

Extraia o ZIP atualizado em uma pasta, confira se `.env.local` não está presente e substitua os arquivos do repositório local pelos arquivos atualizados. Depois:

```bash
git status
git add .
git commit -m "Migrar persistência e mesas para Supabase"
git push origin main
```

Como o projeto já está conectado à Vercel pelo GitHub, o push na branch `main` dispara um novo deploy automaticamente. Se não disparar, abra **Deployments** e execute Redeploy.

## 7. Migração das fichas locais existentes

As fichas que já estão no `LocalStorage` não são apagadas pela atualização. Ao abrir a versão atualizada no mesmo domínio e entrar em uma conta, o cliente tenta mesclar automaticamente:

- fichas que existem somente no navegador são enviadas para `characters`;
- fichas que existem somente na nuvem são baixadas para o navegador;
- quando há uma ficha local e outra na nuvem com o mesmo ID, é usada a versão com o horário mais recente.

Faça um backup/exportação das fichas importantes antes da primeira sincronização. Dados que estavam armazenados exclusivamente no antigo ambiente Claude não são importados automaticamente; será necessário exportá-los desse ambiente e carregá-los no Perdedores.

## 8. Testes recomendados

1. Abra `https://perdedores-web.vercel.app/api/health` e confira `ok: true`.
2. Abra `https://perdedores-web.vercel.app/api/supabase-config` e confira se aparecem `url` e `anonKey` (não compartilhe a resposta em público).
3. Crie uma conta com e-mail e senha.
4. Crie ou edite uma ficha; confira a linha correspondente em `characters`.
5. Abra o site em outro navegador/dispositivo, entre com a mesma conta e confira se a ficha aparece.
6. Crie uma mesa com uma conta mestre.
7. Entre com uma segunda conta usando o código da mesa.
8. Faça uma alteração no combate e confira se o outro participante recebe a atualização.
9. Teste uma mesa privada com código e uma mesa pública.

## 9. Segurança e limites

- Nunca publique `GEMINI_API_KEY`, senha do assistente ou `service_role` no GitHub.
- `SUPABASE_ANON_KEY`/publishable key pode estar no cliente, mas somente com as políticas RLS aplicadas.
- Não desative RLS nas tabelas.
- O código de convite é uma credencial compartilhável; envie somente aos jogadores autorizados.
- A senha compartilhada do Gemini não é autenticação individual. Para grupos maiores, prefira limitar o uso da IA por usuário autenticado e aplicar rate limiting distribuído.
- O estado da mesa fica em JSONB para preservar a estrutura atual do motor. Em caso de crescimento, considere normalizar eventos e histórico.
- O plano gratuito tem cotas e pode pausar projetos inativos. Monitore uso de banco, Storage, egress e Realtime no painel Supabase.
- Faça backups/exportações periódicas. O plano Free não oferece backups automáticos gerenciados como os planos pagos.

## 10. Solução de problemas

**“Supabase não configurado”**
- Confira `SUPABASE_URL` e `SUPABASE_ANON_KEY` na Vercel.
- Faça Redeploy depois de salvar variáveis.

**Erro ao cadastrar ou entrar**
- Confira se o provedor Email está habilitado.
- Confira Site URL e Redirect URLs.
- Se a confirmação de e-mail estiver ativa, confirme a mensagem recebida.

**A conta entra, mas não salva fichas**
- Confirme que `supabase/schema.sql` foi executado por inteiro.
- Confira se RLS está habilitado e se as políticas foram criadas.
- Veja os erros do navegador e o log da função `/api/supabase-config`.

**Jogador não consegue entrar na mesa**
- Confira o código de seis caracteres.
- Confirme se o SQL criou a função `join_campaign` e `find_campaign_by_code`.
- Confira se o jogador está autenticado.

**Mesa não atualiza em tempo real**
- Confira se `campaigns` e `rpg_documents` estão em `supabase_realtime`.
- Confira as políticas de `realtime.messages`.
- Confirme que **Allow public access** está desativado para canais privados.

## Autor

Desenvolvido por Pedro Lucas Almeida dos Santos.
