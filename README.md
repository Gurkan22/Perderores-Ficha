# Perdedores — Ficha e Mesa

> Aplicação web para criação e gerenciamento de personagens e mesas de RPG do universo **Perdedores — Era de Bronze**. Inclui ficha interativa, cálculos automatizados, processamento da ficha PDF V11, gerenciamento de combate e um assistente de criação de personagens com IA.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)
[![Gemini API](https://img.shields.io/badge/IA-Gemini%20API-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev/gemini-api)

---

## Sobre o projeto

O **Perdedores — Ficha e Mesa** é uma aplicação web desenvolvida para auxiliar jogadores e mestres na criação de personagens e na condução de partidas de RPG.

A aplicação reúne ferramentas de construção e edição de fichas, cálculo de atributos e habilidades, leitura da ficha PDF V11 e gerenciamento de combates. Também possui um assistente de IA que sugere elementos para a criação e otimização de personagens, considerando as opções e regras presentes no próprio sistema.

O frontend original foi mantido em HTML, CSS e JavaScript. Para a publicação independente, foi adicionada uma API serverless compatível com **Vercel Functions**, responsável por intermediar as chamadas ao Google Gemini sem expor a chave da IA no navegador.

## Funcionalidades

### Ficha de personagem

- Criação, edição e gerenciamento de personagens.
- Distribuição de atributos e características.
- Seleção de raças, classes e origens.
- Gerenciamento de armas, aprimoramentos, talentos e habilidades.
- Cálculos automatizados de atributos, custos e estatísticas.
- Gerenciamento de buffs, debuffs e modificadores.
- Salvamento local de personagens no navegador.
- Importação, leitura e processamento de fichas PDF.
- Compatibilidade com a ficha oficial V11 incluída no projeto.

### Assistente de IA

- Sugestões para criação de personagens completos ou por etapa.
- Recomendações de raça, classe, origem, atributos e talentos.
- Sugestões de armas, habilidades, passivas e habilidades supremas.
- Recomendações orientadas a estilos de jogo, como dano, cura, suporte, defesa e controle.
- Avaliação e ajustes de uma ficha existente.
- Integração com Google Gemini por meio de uma função serverless.
- Chave da IA armazenada exclusivamente nas variáveis de ambiente do servidor.
- Opção de proteger o assistente com uma senha compartilhada.

### Mesa e combate

- Interface de mesa de combate para jogadores e mestres.
- Organização de participantes, turnos e rodadas.
- Gerenciamento de personagens em combate.
- Registro de ações e efeitos durante a partida.

**Limitação importante da versão Vercel:** o código original de contas, sincronização de fichas na nuvem e salas compartilhadas utiliza `window.claude.use("db")` e `window.claude.use("user")`. Essa API pertence ao ambiente Claude e não é fornecida pela Vercel. Portanto, a publicação deste pacote não migra automaticamente autenticação, banco de dados ou multiplayer para a Vercel. A ficha local e o assistente via Gemini podem funcionar independentemente; para contas e mesas online será necessária uma migração específica para um backend próprio (por exemplo, Supabase/Firebase).

---

## Tecnologias utilizadas

| Tecnologia | Uso |
|---|---|
| `HTML5` | Estrutura da aplicação |
| `CSS3` | Estilização e interface responsiva |
| `JavaScript` | Lógica de negócio, cálculos e interatividade |
| `PDF-Lib` | Leitura e manipulação da ficha PDF |
| `LocalStorage` | Persistência local de personagens e configurações |
| `Vercel Functions` | API serverless para o assistente de IA |
| `Google Gemini API` | Geração das sugestões do assistente |

Não é necessário migrar o frontend para React, Vite ou Next.js para realizar o deploy.

---

## Estrutura do projeto

```text
Perdedores/
├── api/
│   ├── assistente.js        # API serverless que chama o Gemini
│   └── health.js            # Endpoint de diagnóstico da publicação
│
├── arte/                    # Ilustrações e recursos visuais
├── icons/                   # Ícones de raças, classes e personagens
├── shots/                   # Imagens e capturas utilizadas pelo projeto
│
├── ficha-v11.pdf            # Ficha oficial utilizada pela aplicação
├── index.html               # Aplicação web (HTML, CSS e JS incorporados)
├── vercel.json              # Configurações de publicação e cache
├── .env.example             # Exemplo das variáveis de ambiente
├── .gitignore               # Protege arquivos locais e credenciais
└── README.md
```

Os estilos e módulos JavaScript do frontend continuam incorporados ao `index.html`. A API foi separada em arquivos próprios dentro de `api/`, conforme a convenção de Vercel Functions.

---

## Configuração da API de IA

A aplicação foi ajustada para chamar:

```text
/api/assistente
```

A função `api/assistente.js` recebe o histórico de mensagens do assistente e encaminha a solicitação ao Google Gemini. O retorno mantém o formato esperado pelo frontend:

```json
{
  "text": "Resposta gerada pelo modelo",
  "truncado": false
}
```

### Variáveis de ambiente

Configure as variáveis abaixo no painel da Vercel. Não coloque chaves reais no `index.html`, no GitHub ou em arquivos versionados.

| Variável | Obrigatória | Descrição |
|---|---|---|
| `GEMINI_API_KEY` | Sim, para IA | Chave criada no Google AI Studio |
| `GEMINI_MODEL` | Não | Modelo Gemini. Padrão: `gemini-3.8-flash` |
| `IA_ACCESS_PASSWORD` | Sim | Senha compartilhada exigida para proteger o endpoint público do assistente |

O endpoint exige `IA_ACCESS_PASSWORD` para não deixar a API de IA aberta a qualquer visitante. O frontend exibirá um campo de senha no painel do assistente. Compartilhe essa senha apenas com os jogadores autorizados.

A API possui validação de método, formato e tamanho da solicitação, timeout de conexão e um limitador simples de chamadas por IP em memória. Esse limitador é apenas uma proteção básica por instância serverless; não substitui rate limiting distribuído, autenticação individual ou controle de custos no provedor.

### Criar uma chave Gemini

1. Acesse [Google AI Studio](https://aistudio.google.com/).
2. Entre com sua conta Google.
3. Crie uma API key.
4. Copie a chave.
5. Cadastre-a na Vercel como `GEMINI_API_KEY`.

Consulte as condições, disponibilidade e cotas gratuitas do Gemini diretamente no Google AI Studio e na documentação oficial. A hospedagem Vercel gratuita não significa que o uso do provedor de IA seja ilimitado ou necessariamente gratuito.

---

## Executar localmente

### Pré-requisitos

- Node.js em versão LTS.
- npm.
- Conta Vercel (para testar a função localmente).
- Chave Gemini, quando quiser testar o assistente.

### 1. Clone o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd Perdedores
```

### 2. Instale a Vercel CLI

```bash
npm install -g vercel
```

### 3. Configure as variáveis locais

Crie um arquivo `.env.local` na raiz do projeto:

```env
GEMINI_API_KEY=sua_chave_aqui
GEMINI_MODEL=gemini-3.8-flash
IA_ACCESS_PASSWORD=crie_uma_senha_forte
```

O arquivo `.env.local` já está no `.gitignore` e não deve ser enviado ao GitHub.

### 4. Inicie o ambiente local da Vercel

```bash
vercel dev
```

Acesse o endereço informado no terminal (normalmente `http://localhost:3000`). A Vercel CLI serve o `index.html` e executa os arquivos da pasta `api/`.

### 5. Verifique a API

Abra no navegador:

```text
http://localhost:3000/api/health
```

A resposta deve indicar `"ok": true`. O campo `aiConfigured` informa se `GEMINI_API_KEY` foi reconhecida.

O endpoint `/api/assistente` também aceita `GET` para informar se o assistente está configurado e `POST` para receber mensagens.

---

## Deploy na Vercel

### 1. Envie o projeto ao GitHub

Crie um repositório no GitHub e envie todos os arquivos do projeto, mantendo a estrutura de pastas:

```bash
git init
git add .
git commit -m "Preparar projeto para deploy na Vercel"
git branch -M main
git remote add origin <URL_DO_REPOSITORIO>
git push -u origin main
```

Antes de enviar, confirme que `.env.local` não aparece em `git status`.

### 2. Importe o repositório na Vercel

1. Acesse [Vercel Dashboard](https://vercel.com/dashboard).
2. Entre com GitHub.
3. Clique em **Add New → Project**.
4. Escolha o repositório do Perdedores.
5. Importe o projeto.

### 3. Configure o projeto

Como o frontend é estático e não utiliza um processo de build:

- **Framework Preset:** Other.
- **Root Directory:** `./` (raiz do repositório).
- **Build Command:** deixe vazio ou desativado.
- **Output Directory:** deixe vazio ou use `.` se o painel exigir um valor.
- **Install Command:** deixe vazio; não há dependências npm no frontend/API.

A pasta `api/` deve permanecer na raiz do projeto para que a Vercel reconheça as funções serverless.

### 4. Cadastre as variáveis de ambiente

Antes ou depois do primeiro deploy, abra:

**Project → Settings → Environment Variables**

Cadastre:

```text
GEMINI_API_KEY = sua_chave_do_google_ai_studio
GEMINI_MODEL = gemini-3.8-flash
IA_ACCESS_PASSWORD = sua_senha_compartilhada_forte
```

Marque **Production** e, se desejar testar versões de desenvolvimento, também **Preview** e **Development**. Salve as variáveis.

> Não use o prefixo `VITE_` ou `NEXT_PUBLIC_` para a chave Gemini. Ela deve existir somente no ambiente server-side da função.

### 5. Faça o deploy

Se as variáveis foram adicionadas após o primeiro deploy, faça um novo deploy para que elas sejam aplicadas:

1. Abra a aba **Deployments**.
2. Selecione o menu do último deployment.
3. Escolha **Redeploy**.

Aguarde a conclusão e abra o domínio `.vercel.app` fornecido pela plataforma.

### 6. Teste a publicação

Verifique os seguintes endereços e funcionalidades:

- `https://SEU-PROJETO.vercel.app/` — aplicação principal.
- `https://SEU-PROJETO.vercel.app/api/health` — diagnóstico da API.
- `https://SEU-PROJETO.vercel.app/api/assistente` — configuração do assistente (GET).
- Crie uma ficha e confira se o salvamento local funciona.
- Abra o assistente e faça uma sugestão de personagem.
- Se configurou `IA_ACCESS_PASSWORD`, teste também a senha.

---

## Solução de problemas

### O assistente aparece como indisponível

- Confira se `GEMINI_API_KEY` foi cadastrada corretamente.
- Confirme que a variável está habilitada para o ambiente do deployment (Production/Preview).
- Faça um novo deploy após alterar variáveis.
- Verifique `/api/health` e os logs da função no painel da Vercel.

### Erro de senha no assistente

Se `IA_ACCESS_PASSWORD` estiver definida, informe exatamente a mesma senha no campo do assistente. Para remover a proteção, apague essa variável na Vercel e faça um novo deploy.

### Erro de cota ou limite do Gemini

O erro pode vir da cota do provedor de IA, e não da Vercel. Consulte o painel do Google AI Studio, o modelo configurado e as condições de uso da API.

### As mesas online ou contas não funcionam fora do Claude

Isso é esperado nesta versão: a sincronização e as contas originais dependem de `window.claude`. Para habilitar essas funções em hospedagem independente, implemente uma migração de autenticação, banco de dados e permissões para Supabase, Firebase ou outro backend.

### O PDF da ficha não carrega

Confirme se `ficha-v11.pdf` está na raiz do projeto, com o mesmo nome e letras minúsculas. O arquivo é carregado pelo frontend usando caminho relativo.

---

## Segurança

- Nunca publique chaves de API no frontend ou no repositório.
- Não compartilhe o conteúdo de `.env.local`.
- Configure `IA_ACCESS_PASSWORD`: ela é obrigatória para habilitar o endpoint público do assistente.
- Uma senha compartilhada não substitui autenticação individual e pode ser repassada entre usuários.
- Configure limites e alertas de uso no provedor de IA para evitar consumo inesperado.
- O limitador em memória da função é apenas uma proteção básica; para uso público maior, adicione rate limiting distribuído e autenticação.

---

## Desenvolvimento e possíveis evoluções

- Migrar contas, fichas na nuvem e mesas compartilhadas do ambiente Claude para Supabase/Firebase.
- Implementar autenticação individual de jogadores e mestres.
- Sincronizar combates em tempo real.
- Separar o frontend em módulos JavaScript e arquivos CSS.
- Adicionar testes automatizados para cálculos e regras da ficha.
- Adicionar monitoramento, rate limiting distribuído e limites de uso da IA.

---

## Autor

Desenvolvido por **Pedro Lucas Almeida dos Santos**.

Projeto voltado à criação de ferramentas digitais para RPG, com foco em automação de cálculos, gerenciamento de personagens e suporte à condução de partidas.

---

## Referências

- [Vercel Functions](https://vercel.com/docs/functions)
- [Vercel — Deploying](https://vercel.com/docs/deployments)
- [Google AI Studio](https://aistudio.google.com/)
- [Gemini API — Documentação](https://ai.google.dev/gemini-api/docs)
