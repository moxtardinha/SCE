# SCE – Sistema de Controle de Estoque

API REST para controle de estoque, feita com Express 5, TypeScript e MySQL 8.4. Ela gerencia funcionários, produtos e movimentações de entrada e saída, com login por cookie e dois níveis de acesso.

- [Tecnologias](#tecnologias)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Visão geral das rotas](#visão-geral-das-rotas)
- [Convenções da API](#convenções-da-api)
- [Autenticação](#autenticação)
- [Funcionários](#funcionários)
- [Produtos](#produtos)
- [Estoque](#estoque)
- [Banco de dados](#banco-de-dados)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Testes](#testes)
- [Limitações conhecidas](#limitações-conhecidas)

## Tecnologias

| Uso | Biblioteca |
|---|---|
| Servidor HTTP | Express 5 |
| Banco de dados | MySQL 8.4, com `mysql2` |
| Validação | Zod 4 |
| Hash de senha | Argon2 |
| Token de sessão | JWT (HS256), com `jose` |
| Segurança | Helmet, CORS e `express-rate-limit` |

## Como rodar

### Requisitos

- Node.js com npm
- TypeScript instalado globalmente, para o `npm run build` (`npm install -g typescript`)
- Docker com Docker Compose

### Passo a passo

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie um arquivo `.env` na raiz, com base em [Variáveis de ambiente](#variáveis-de-ambiente).

3. Suba o banco. As tabelas de `banco.sql` são criadas na primeira vez:

   ```bash
   docker compose up -d
   ```

4. Compile o projeto:

   ```bash
   npm run build
   ```

5. Crie o primeiro administrador. As rotas de funcionários exigem um `ADMIN` logado, então o primeiro é criado pelo terminal:

   ```bash
   npm run admin
   ```

   Se não houver nenhum `ADMIN` ativo, ele cria o `admin@teste.com` com a senha `senha123`. Se esse e-mail já existir, mas estiver desativado ou sem o cargo, ele é restaurado com essa senha. Se já houver um `ADMIN` ativo, nada muda.

   Para usar outra senha, defina `ADMIN_PASSWORD`. Com `NODE_ENV=production`, ela é obrigatória.

   Com a API rodando no Docker, use:

   ```bash
   npm run admin:docker
   ```

6. Inicie o servidor:

   ```bash
   npm start
   ```

A API fica em `http://localhost:3000`, ou na porta definida em `PORT`.

### Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Roda direto do TypeScript e reinicia a cada alteração |
| `npm run build` | Compila para a pasta `dist` |
| `npm start` | Roda a versão compilada |
| `npm run admin` | Cria ou restaura o `ADMIN`, se não houver nenhum ativo |
| `npm run admin:docker` | O mesmo, dentro do container `appsce` |
| `npm test` | Testa os endpoints com o servidor já rodando |

> **Mudou o `banco.sql`?** O Docker só executa esse arquivo quando o volume está vazio. Para recriar o banco, use `docker compose down -v` e suba de novo. Isso **apaga todos os dados**.

## Variáveis de ambiente

| Variável | Descrição | Padrão |
|---|---|---|
| `PORT` | Porta da API | `3000` |
| `MYSQLHOST` | Endereço do MySQL | `localhost` |
| `MYSQLUSER` | Usuário do MySQL | `root` |
| `MYSQLPASSWORD` | Senha do MySQL, também usada como senha do `root` no container | `root` (só na API) |
| `MYSQLDATABASE` | Nome do banco. Use `SCE`, o nome criado pelo `banco.sql` | `SCE` (só na API) |
| `JWT_SECRET` | Segredo que assina os tokens. **Obrigatório** | – |
| `MORGAN_STATUS` | Formato do log de requisições (`dev`, `combined`, `tiny`...) | `dev` |
| `DOCKER_RESTART_POLICY` | Política de reinício do container (`no`, `always`, `unless-stopped`) | – |

Exemplo de `.env`:

```env
PORT=3000
MYSQLHOST=localhost
MYSQLUSER=root
MYSQLPASSWORD=troque-esta-senha
MYSQLDATABASE=SCE
JWT_SECRET=cole-aqui-um-valor-longo-e-aleatorio
MORGAN_STATUS=dev
DOCKER_RESTART_POLICY=unless-stopped
```

Para gerar o `JWT_SECRET`:

```bash
openssl rand -hex 32
```

## Visão geral das rotas

| Método | Rota | Descrição | Acesso |
|---|---|---|---|
| `POST` | [`/auth/login`](#post-authlogin) | Entrar | Público |
| `POST` | [`/auth/logout`](#post-authlogout) | Sair | Público |
| `GET` | [`/auth/me`](#get-authme) | Dados de quem está logado | Logado |
| `GET` | [`/employees`](#get-employees) | Listar funcionários | `ADMIN` |
| `GET` | [`/employees/:id`](#get-employeesid) | Buscar funcionário | `ADMIN` |
| `POST` | [`/employees`](#post-employees) | Criar funcionário | `ADMIN` |
| `PUT` | [`/employees/:id`](#put-employeesid) | Atualizar funcionário | `ADMIN` |
| `DELETE` | [`/employees/:id`](#delete-employeesid) | Excluir funcionário | `ADMIN` |
| `GET` | [`/products`](#get-products) | Listar produtos | Logado |
| `GET` | [`/products/:id`](#get-productsid) | Buscar produto | Logado |
| `POST` | [`/products`](#post-products) | Criar produto | `ADMIN` |
| `PUT` | [`/products/:id`](#put-productsid) | Atualizar produto | `ADMIN` |
| `DELETE` | [`/products/:id`](#delete-productsid) | Excluir produto | `ADMIN` |
| `GET` | [`/stock`](#get-stock) | Listar movimentações | Logado |
| `GET` | [`/stock/:id`](#get-stockid) | Buscar movimentação | Logado |
| `POST` | [`/stock`](#post-stock) | Registrar entrada, saída ou estorno | Logado |

**Logado** significa qualquer funcionário autenticado, `ADMIN` ou `OPERATOR`.

## Convenções da API

### Formato

- Requisições e respostas usam JSON. Envie `Content-Type: application/json`.
- Toda resposta das rotas traz `message`. Consultas trazem também os dados, em `employee`, `employees`, `product`, `products`, `movement` ou `movements`.
- As datas vêm em ISO 8601, como `2026-12-23T14:30:00.000Z`.
- Nas respostas, `active` vem como `1` ou `0`. Nas requisições, envie `true` ou `false`.
- Campos desconhecidos no body são ignorados.
- As listagens devolvem todos os registros, sem paginação nem filtros.

### Códigos de status

| Código | Quando acontece |
|---|---|
| `200` | Deu certo |
| `201` | Registro criado |
| `400` | Dados inválidos no body ou no `:id`, ou estorno que não bate com a movimentação original |
| `401` | E-mail ou senha errados, token inválido ou expirado, ou conta desativada no `/auth/me` |
| `403` | Sem cookie de login, ou sem permissão de `ADMIN` |
| `404` | Registro ou rota não encontrados |
| `409` | Conflito: SKU repetido, estoque insuficiente ou movimentação já estornada |
| `429` | Limite de requisições atingido |
| `500` | Erro interno |

### Erros comuns às rotas protegidas

| Status | `message` | Motivo |
|---|---|---|
| `403` | `Not Authenticated, Log-in Please!` | O cookie não foi enviado |
| `401` | `Invalid Token!` | O token é inválido ou expirou |
| `403` | `Acess Denied` | A rota exige `ADMIN` |

### Erro de validação

Dados inválidos respondem `400` com a lista de problemas do Zod. O campo com erro está em `path`:

```json
{
  "message": "Invalid data",
  "errors": [
    {
      "code": "invalid_value",
      "values": ["IN", "OUT"],
      "path": ["type"],
      "message": "Type must be IN or OUT"
    }
  ]
}
```

### Limite de requisições

| Rotas | Limite por IP |
|---|---|
| Todas | 5000 a cada 15 minutos |
| `/auth/login` e `/auth/logout`, somadas | 10 a cada 15 minutos |

### CORS

Só a origem `http://localhost:5173` é aceita, com envio de cookies. No front, as chamadas precisam de `credentials`:

```js
fetch("http://localhost:3000/auth/me", { credentials: "include" });
```

## Autenticação

O login grava um JWT no cookie `auth_token`, que o navegador envia sozinho nas próximas requisições. O token vale por **3 horas**.

O cookie é `HttpOnly`, `Secure` e `SameSite=Strict`:

- O JavaScript do front não consegue lê-lo. Use `GET /auth/me` para saber quem está logado.
- Fora do `localhost`, a API precisa de HTTPS para o navegador aceitar o cookie.

### `POST /auth/login`

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `email` | string | Sim | E-mail válido, até 160 caracteres. Diferencia maiúsculas de minúsculas |
| `password` | string | Sim | – |

```bash
curl -c cookies.txt http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@teste.com","password":"senha123"}'
```

Resposta `200`, com o cookie `auth_token`:

```json
{
  "message": "Authentication successful",
  "employee": {
    "id": 1,
    "name": "Admin",
    "email": "admin@teste.com",
    "role": "ADMIN"
  }
}
```

| Status | `message` |
|---|---|
| `400` | `Invalid data` |
| `401` | `Invalid email or password` (também para contas desativadas) |
| `429` | `Too many login attempts. Please try again later.` |

Os próximos exemplos usam o `cookies.txt` gerado aqui.

### `POST /auth/logout`

Apaga o cookie. Não precisa de body.

```bash
curl -b cookies.txt -c cookies.txt -X POST http://localhost:3000/auth/logout
```

Resposta `200`:

```json
{ "message": "Logout successful" }
```

### `GET /auth/me`

Devolve os dados atuais de quem está logado, lidos do banco.

```bash
curl -b cookies.txt http://localhost:3000/auth/me
```

Resposta `200`:

```json
{
  "message": "Employee found successfully",
  "employee": {
    "id": 1,
    "name": "Admin",
    "email": "admin@teste.com",
    "role": "ADMIN",
    "active": 1,
    "createdAt": "2026-12-23T14:30:00.000Z",
    "updatedAt": "2026-12-23T14:30:00.000Z"
  }
}
```

Responde `401` se a conta foi desativada ou excluída depois do login.

## Funcionários

Todas as rotas exigem `ADMIN`. A senha e o hash nunca aparecem nas respostas.

### Campos

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `name` | string | Sim | 1 a 120 caracteres |
| `email` | string | Sim | E-mail válido e único, até 160 caracteres |
| `password` | string | Sim | Mínimo de 6 caracteres |
| `role` | string | Não | `ADMIN` ou `OPERATOR`. Padrão: `OPERATOR` |
| `active` | boolean | Não | Padrão: `true` |

### `GET /employees`

Resposta `200`:

```json
{
  "message": "Employees found successfully",
  "employees": [
    {
      "id": 2,
      "name": "Maria",
      "email": "maria@teste.com",
      "role": "OPERATOR",
      "active": 1,
      "createdAt": "2026-12-23T14:30:00.000Z",
      "updatedAt": "2026-12-23T14:30:00.000Z"
    }
  ]
}
```

### `GET /employees/:id`

Resposta `200`, com um único objeto em `employee`. Responde `404` (`Employee not found`) se o ID não existir.

### `POST /employees`

```bash
curl -b cookies.txt http://localhost:3000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"Maria","email":"maria@teste.com","password":"senha123","role":"OPERATOR"}'
```

Resposta `201`:

```json
{ "message": "Employee created successfully" }
```

### `PUT /employees/:id`

Substitui todos os dados do funcionário, inclusive a senha. Usa os mesmos campos da criação.

> **Atenção:** envie sempre `role` e `active`. Se faltarem, voltam ao padrão: um `ADMIN` vira `OPERATOR`, e uma conta desativada é reativada.

```bash
curl -b cookies.txt -X PUT http://localhost:3000/employees/2 \
  -H "Content-Type: application/json" \
  -d '{"name":"Maria Silva","email":"maria@teste.com","password":"senha123","role":"OPERATOR","active":true}'
```

Resposta `200` (`Employee updated successfully`) ou `404` (`Employee not found`).

### `DELETE /employees/:id`

Resposta `200` (`Employee deleted successfully`) ou `404` (`Employee not found`).

Funcionários com movimentações de estoque não podem ser excluídos. Nesse caso, desative-os com `"active": false` no `PUT`.

## Produtos

Qualquer funcionário logado pode consultar. Criar, atualizar e excluir exigem `ADMIN`.

### Campos

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `sku` | string | Sim | Único, 1 a 60 caracteres |
| `name` | string | Sim | 1 a 160 caracteres |
| `description` | string | Sim | 1 a 255 caracteres |
| `quantity` | inteiro | Não | Saldo inicial, 0 ou mais. **Só na criação.** Padrão: `0` |
| `minStock` | inteiro | Não | Estoque mínimo, 0 ou mais. Padrão: `0` |
| `active` | boolean | Não | Padrão: `true` |

### `GET /products`

Resposta `200`:

```json
{
  "message": "Products found successfully",
  "products": [
    {
      "id": 1,
      "sku": "CAN-01",
      "name": "Caneta",
      "description": "Caneta azul",
      "quantity": 6,
      "minStock": 5,
      "active": 1,
      "createdAt": "2026-12-23T14:30:00.000Z",
      "updatedAt": "2026-12-23T14:30:00.000Z"
    }
  ]
}
```

### `GET /products/:id`

Resposta `200`, com um único objeto em `product`. Responde `404` (`Product not found`) se o ID não existir.

### `POST /products`

```bash
curl -b cookies.txt http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"sku":"CAN-01","name":"Caneta","description":"Caneta azul","minStock":5}'
```

| Status | `message` |
|---|---|
| `201` | `Product created successfully` |
| `400` | `Invalid data` |
| `409` | `SKU already registered` |

### `PUT /products/:id`

Substitui os dados do produto, **exceto o saldo**: `quantity` é ignorado aqui e só muda por [movimentação de estoque](#post-stock).

> **Atenção:** envie sempre `minStock` e `active`. Se faltarem, voltam para `0` e `true`.

```bash
curl -b cookies.txt -X PUT http://localhost:3000/products/1 \
  -H "Content-Type: application/json" \
  -d '{"sku":"CAN-01","name":"Caneta azul","description":"Caneta azul 1.0","minStock":10,"active":true}'
```

| Status | `message` |
|---|---|
| `200` | `Product updated successfully` |
| `400` | `Invalid data` |
| `404` | `Product not found` |
| `409` | `SKU already registered` |

### `DELETE /products/:id`

Resposta `200` (`Product deleted successfully`) ou `404` (`Product not found`).

Produtos com movimentações não podem ser excluídos. Nesse caso, desative-os com `"active": false` no `PUT`.

## Estoque

Qualquer funcionário logado pode consultar e registrar movimentações. Elas **não podem ser editadas nem excluídas**: para corrigir um erro, registre um [estorno](#estorno).

### Campos

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `productId` | inteiro | Sim | ID de um produto existente |
| `type` | string | Sim | `IN` (entrada) ou `OUT` (saída) |
| `quantity` | inteiro | Sim | Maior que 0 |
| `reason` | string | Não | Até 255 caracteres |
| `reversalOf` | inteiro | Não | ID da movimentação que está sendo estornada |

O funcionário responsável (`employeeId`) é sempre quem está logado. Se vier no body, é ignorado.

### `GET /stock`

Resposta `200`:

```json
{
  "message": "Stock movements found successfully",
  "movements": [
    {
      "id": 1,
      "productId": 1,
      "employeeId": 2,
      "type": "IN",
      "quantity": 10,
      "reason": "Compra",
      "reversalOf": null,
      "createdAt": "2026-12-23T14:30:00.000Z"
    }
  ]
}
```

### `GET /stock/:id`

Resposta `200`, com um único objeto em `movement`. Responde `404` (`Stock movement not found`) se o ID não existir.

### `POST /stock`

Registra a movimentação e atualiza o saldo do produto na mesma transação: ou as duas coisas são gravadas, ou nenhuma. O saldo nunca fica negativo.

```bash
curl -b cookies.txt http://localhost:3000/stock \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"type":"OUT","quantity":4,"reason":"Venda"}'
```

| Status | `message` |
|---|---|
| `201` | `Stock movement created successfully` |
| `400` | `Invalid data` |
| `400` | `Reversal must have the same product and quantity and the opposite type` |
| `404` | `Product not found` |
| `404` | `Stock movement to reverse not found` |
| `409` | `Insufficient stock` |
| `409` | `Stock movement already reversed` |

#### Estorno

Um estorno é uma nova movimentação que desfaz outra. Informe em `reversalOf` o ID da original e envie:

- o mesmo `productId`;
- a mesma `quantity`;
- o `type` contrário.

Para estornar uma saída de 4 unidades com ID 2:

```bash
curl -b cookies.txt http://localhost:3000/stock \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"type":"IN","quantity":4,"reversalOf":2,"reason":"Venda cancelada"}'
```

Cada movimentação só pode ser estornada uma vez. Estornar uma entrada também exige saldo suficiente.

## Banco de dados

A estrutura completa está em [`banco.sql`](banco.sql).

```mermaid
erDiagram
    employees ||--o{ stock_movements : registra
    products ||--o{ stock_movements : possui
    stock_movements |o--o| stock_movements : estorna

    employees {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        enum role
        boolean active
        timestamp created_at
        timestamp updated_at
    }
    products {
        int id PK
        varchar sku UK
        varchar name
        text description
        int quantity
        int min_stock
        boolean active
        timestamp created_at
        timestamp updated_at
    }
    stock_movements {
        int id PK
        int product_id FK
        int employee_id FK
        enum type
        int quantity
        varchar reason
        int reversal_of FK
        timestamp created_at
    }
```

## Estrutura do projeto

```text
.
├── banco.sql              Estrutura do banco
├── docker-compose.yaml    Container do MySQL
└── src
    ├── index.ts           Configura o Express e registra as rotas
    ├── config             Banco, variáveis de ambiente, JWT e limite de requisições
    ├── routes             Endereços e middlewares de cada rota
    ├── middlewares        Login e permissão de ADMIN
    ├── controllers        Validam a entrada e montam a resposta
    ├── services           Regras de negócio
    ├── repositories       Consultas SQL
    ├── schemas            Schemas do Zod e tipos
    └── scripts            Criação do primeiro ADMIN e teste dos endpoints
```

Cada requisição passa pelas camadas nesta ordem:

```text
rota → middlewares → controller → service → repository → MySQL
```

## Testes

O `npm test` chama todos os endpoints com `curl` e confere os status, as permissões, o saldo e os estornos. Precisa de `curl` e `jq` instalados, do servidor rodando e de um `ADMIN` cadastrado.

```bash
npm test
```

Por padrão, ele usa `http://localhost:3000` e o login `admin@teste.com` / `senha123`. Para mudar:

```bash
npm test -- http://localhost:3001 seu@email.com suasenha
```

- **Use só em banco de desenvolvimento.** Cada rodada deixa um produto e um operador de teste desativados, com suas movimentações.
- **O limite do login permite duas rodadas a cada 15 minutos.** Para rodar mais, reinicie o servidor.

## Limitações conhecidas

- Estes casos respondem `500`, embora o erro seja da requisição:
  - criar ou atualizar um funcionário com e-mail já cadastrado;
  - excluir um funcionário ou produto que tem movimentações;
  - enviar um JSON malformado.
- Um token já emitido vale até expirar. Quem for desativado, excluído ou perder o cargo de `ADMIN` mantém o acesso anterior por até 3 horas, exceto no `/auth/me`.
- Produtos desativados ainda aceitam movimentações.
- `minStock` é só informativo: a API não avisa quando o saldo fica abaixo dele.

## Licença

Distribuído sob a licença MIT. Veja [`LICENSE`](LICENSE).
