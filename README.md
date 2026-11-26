# Biblioteca Digital

Aplicação web full stack para consultar um catálogo, controlar exemplares físicos e registrar empréstimos e devoluções. O backend é uma API REST com Node.js, Express, Prisma ORM 7.10.0 e MySQL; a interface usa React e Tailwind CSS 4.3.0.

## Funcionalidades

- Cadastro e autenticação de usuários com senha armazenada em hash bcrypt e emissão de JWT.
- Perfis `USER` e `ADMIN`; usuários comuns consultam o catálogo e gerenciam apenas seus próprios empréstimos.
- CRUD administrativo de livros, exemplares e usuários, além do registro de empréstimos para outro usuário.
- Empréstimos com prazo de 1 a 60 dias, devolução e indicação de atrasos.
- Regra de negócio no backend: um exemplar só pode estar em um empréstimo ativo. A tentativa de emprestar um exemplar indisponível retorna HTTP 409.
- Painel administrativo com indicadores de acervo e empréstimos.

## Estrutura

- `backend/src/routes`: endpoints Express.
- `backend/src/controllers`: validação/orquestração HTTP e formato das respostas.
- `backend/src/services`: persistência Prisma e regras de negócio de catálogo, administração, autenticação e empréstimos.
- `backend/src/middlewares`: autenticação JWT, autorização por perfil e tratamento de erros.
- `backend/src/validators`: validação de payloads e parâmetros.
- `backend/prisma/schema.prisma` e `backend/prisma/migrations`: modelo relacional e migrações versionadas.
- `frontend/src/pages`: catálogo, detalhes, autenticação, empréstimos e painel administrativo.

## Requisitos

- Node.js 20.19.x, 22.12+ ou 24+ (faixas suportadas pelo Prisma 7.10).
- npm.
- Instância MySQL/MariaDB acessível pelo backend.

## Execução local no Windows

### 1. Configurar o backend

No terminal, a partir da pasta do projeto:

```powershell
Copy-Item backend/.env.example backend/.env
```

Edite `backend/.env` e preencha as credenciais do seu banco, um `JWT_SECRET` aleatório e as credenciais do administrador inicial. Não versionar o arquivo `.env`.
Crie antes um banco vazio chamado `biblioteca` no MySQL/MariaDB local (ou ajuste o nome na URL); as migrations criam as tabelas.

```powershell
cd backend
npm ci
npm run generate
npm run migrate:dev
npm run seed
npm run dev
```

A API fica em `http://localhost:3333`; verifique `/health` para confirmar que está ativa. Se a migration inicial já estiver registrada no banco, `migrate:dev -- --name init` não deve ser repetido; em um banco novo, a migration versionada também pode ser aplicada com `npm run migrate`.

### 2. Configurar o frontend

Em outro terminal, na raiz do projeto:

```powershell
Copy-Item frontend/.env.example frontend/.env
cd frontend
npm ci
npm run dev
```

Abra a URL apresentada pelo Vite (normalmente `http://localhost:5173`). A variável `VITE_API_URL` deve apontar para a URL da API incluindo `/api`.

### 3. Testes e build

```powershell
cd backend
npm test
```

```powershell
cd frontend
npm run build
```

Os testes do backend cobrem os validadores de dados. A regra de empréstimo deve também ser verificada com a API e um banco configurado (roteiro abaixo).

## Variáveis de ambiente

### Backend (`backend/.env`)

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `PORT` | não | Porta HTTP; padrão `3333`. |
| `DATABASE_URL` | sim | URL MySQL, por exemplo `mysql://usuario:senha@host:3306/biblioteca`. Codifique caracteres especiais do usuário/senha como URL-encoding. |
| `DATABASE_SSL` | não | Use `true` quando o provedor MySQL exigir TLS. |
| `JWT_SECRET` | sim | Segredo aleatório e privado para assinar tokens JWT. |
| `CORS_ORIGIN` | sim em produção | Origens autorizadas separadas por vírgula; em desenvolvimento, padrão `http://localhost:5173`. |
| `ADMIN_EMAIL` | sim para executar o seed | E-mail do administrador inicial. |
| `ADMIN_PASSWORD` | sim para executar o seed | Senha inicial do administrador; use uma senha forte e não a compartilhe. |

### Frontend (`frontend/.env`)

| Variável | Descrição |
| --- | --- |
| `VITE_API_URL` | URL pública da API incluindo `/api`, por exemplo `https://sua-api.example.com/api`. Não coloque segredos nessa variável: valores `VITE_*` são públicos. |

## Rotas principais

Todas as rotas abaixo são prefixadas por `/api`. Exceto cadastro e login, as rotas requerem `Authorization: Bearer <JWT>`.

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | público | Cria conta comum. |
| `POST` | `/auth/login` | público | Autentica e retorna usuário e JWT. |
| `GET` | `/auth/me` | autenticado | Retorna o usuário atual. |
| `GET` | `/books?search=&category=` | autenticado | Lista e filtra livros com disponibilidade dos exemplares. |
| `GET` | `/books/:id` | autenticado | Detalha um livro. |
| `POST`, `PUT`, `DELETE` | `/books`, `/books/:id` | ADMIN | CRUD de livros. Exclusão é bloqueada se houver histórico de empréstimos. |
| `GET` | `/copies` | ADMIN | Lista todos os exemplares. |
| `GET` | `/books/:id/copies` | autenticado | Lista exemplares de um livro. |
| `POST` | `/books/:id/copies` | ADMIN | Cadastra exemplar para um livro. |
| `PUT`, `DELETE` | `/copies/:id` | ADMIN | Atualiza código ou exclui exemplar sem empréstimos. |
| `GET`, `PUT`, `DELETE` | `/users`, `/users/:id` | ADMIN | Gerencia usuários; senhas nunca são retornadas. |
| `GET`, `POST` | `/loans` | autenticado | Lista os próprios empréstimos ou, para ADMIN, todos; cria empréstimo. ADMIN pode informar `userId`. |
| `GET` | `/loans/:id` | dono ou ADMIN | Consulta um empréstimo. |
| `PATCH` | `/loans/:id/return` | dono ou ADMIN | Registra devolução. |
| `GET` | `/dashboard/stats` | ADMIN | Indicadores administrativos. |
| `GET` | `/health` | público | Health check do serviço. |

Respostas seguem o formato `{ "success": true, "data": ... }`; erros incluem `success: false` e uma mensagem. Códigos importantes: `400` validação, `401` token ausente/inválido, `403` permissão insuficiente, `404` recurso não encontrado, `409` conflito/regra de negócio e `429` excesso de tentativas de autenticação.

## Roteiro de demonstração da regra

1. Cadastre uma conta comum e entre no sistema.
2. Com um administrador, cadastre um livro e um exemplar disponível; também é possível registrar o empréstimo para um usuário pela seção **Empréstimos**.
3. Faça um empréstimo para esse exemplar. A resposta deve ser `201`.
4. Tente emprestar o mesmo exemplar novamente. A resposta esperada é `409` com a mensagem de indisponibilidade.
5. Autenticado como `USER`, solicite `GET /api/dashboard/stats`; a resposta esperada é `403`.
6. Sem token, solicite uma rota protegida; a resposta esperada é `401`.
7. Um usuário comum deve receber apenas os próprios empréstimos; tentar consultar/devolver empréstimo alheio não revela o registro.

## Publicação

### Banco de dados

Crie um banco MySQL/MariaDB externo e obtenha a URL de conexão. Configure TLS se exigido pelo provedor. Faça backup antes de aplicar migrations em um banco que já contenha dados.

### API no Render

O arquivo `render.yaml` configura o serviço web. No Render, conecte o repositório, confirme o Blueprint e preencha os valores protegidos de `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Configure `CORS_ORIGIN` com a origem final do frontend, sem barra final. O comando de inicialização executa migrations e atualiza/cria a conta administrativa antes de iniciar a API. Configure um banco MySQL externo compatível; não use `localhost` para um banco de produção.

### Frontend na Vercel

Importe o repositório na Vercel e defina o diretório raiz como `frontend`. Configure `VITE_API_URL` como `https://<domínio-da-api>/api` e publique. A configuração `frontend/vercel.json` mantém o roteamento SPA nas rotas internas.

Após publicar, atualize `CORS_ORIGIN` no Render para o domínio público exato da Vercel, aguarde o redeploy e teste login, CRUD, empréstimo, devolução e bloqueios diretamente pela URL pública. A URL pública ainda deve ser registrada nesta seção após o deploy efetivo.

## Licenças de componentes

A interface foi implementada com componentes próprios em React e classes utilitárias do Tailwind; não foram copiados componentes de terceiros. Tailwind CSS e suas integrações permanecem sob as licenças de seus respectivos pacotes npm.
