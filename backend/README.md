# Backend - Logística Pro

## Configuração Inicial

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na pasta `backend/` com as seguintes variáveis:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=logistica_pro

# JWT Secret (mude em produção!)
JWT_SECRET=seu_jwt_secret_key_aqui

# Server Port
PORT=3001
```

### 3. Inicializar Banco de Dados

Execute o script de inicialização:

```bash
node init_database.js
```

Este script irá:
- Criar o banco de dados `logistica_pro` (se não existir)
- Criar todas as tabelas necessárias
- Adicionar colunas faltantes
- Inserir perfis padrão
- Criar índices de performance

### 4. Executar Migrações (Opcional)

Se você já tem um banco de dados existente, execute as migrações:

```bash
# Adicionar coluna de número de carga
node add_load_number_migration.js

# Adicionar colunas de tempo de entrega
node add_delivery_time_migration.js

# Adicionar status de expedição
node migrate_expedition.js

# Criar tabela de perfis
node create_profiles_migration.js
```

### 5. Iniciar o Servidor

**Desenvolvimento:**
```bash
npm run dev
```

**Produção:**
```bash
npm start
```

O servidor estará rodando em `http://localhost:3001`

## Estrutura do Projeto

```
backend/
├── src/
│   ├── controllers/    # Lógica de negócio
│   ├── middleware/     # Middlewares (auth, etc)
│   └── routes/         # Definição de rotas
├── schema.sql          # Schema completo do banco
├── init_database.js    # Script de inicialização
├── db.js              # Configuração do pool MySQL
├── server.js          # Servidor Express
└── package.json
```

## Endpoints da API

### Autenticação
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registro

### Tarefas
- `GET /api/tasks` - Listar tarefas
- `POST /api/tasks` - Criar tarefa (MANAGER)
- `PUT /api/tasks/:id` - Atualizar tarefa
- `POST /api/tasks/import` - Importar tarefas (MANAGER)
- `POST /api/tasks/bulk` - Atualização em lote (MANAGER)

### Usuários
- `GET /api/users/drivers` - Listar motoristas
- `GET /api/users/managers` - Listar gestores
- `POST /api/users/drivers` - Criar usuário (MANAGER)
- `PUT /api/users/:id` - Atualizar usuário (MANAGER)
- `DELETE /api/users/:id` - Deletar usuário (MANAGER)

### Manifestos de Carga
- `GET /api/dispatched-loads` - Listar manifestos
- `POST /api/dispatched-loads` - Criar manifesto (MANAGER)

### Notificações
- `GET /api/notifications?userId=:id` - Listar notificações
- `POST /api/notifications` - Criar notificação

### Relatórios
- `GET /api/reports?startDate=:date&endDate=:date&driverId=:id` - Gerar relatório (MANAGER)

### Perfis
- `GET /api/profiles` - Listar perfis
- `POST /api/profiles` - Criar perfil (MANAGER)

### Localização
- `POST /api/location` - Atualizar localização do motorista

## Autenticação

A maioria dos endpoints requer autenticação via JWT. Inclua o token no header:

```
Authorization: Bearer <token>
```

## Banco de Dados

### Tabelas Principais

- `usuarios` - Usuários do sistema (motoristas e gestores)
- `tarefas` - Tarefas de entrega/coleta
- `itens_tarefa` - Itens de cada tarefa
- `notificacoes` - Notificações do sistema
- `perfis` - Perfis de acesso
- `manifestos_carga` - Manifestos de carga expedida

### Schema Completo

Veja `schema.sql` para o schema completo do banco de dados.

## Troubleshooting

### Erro de Conexão com Banco
- Verifique se o MySQL está rodando
- Confirme as credenciais no arquivo `.env`
- Verifique se o banco `logistica_pro` existe

### Erro de Tabela Não Encontrada
- Execute `node init_database.js` para criar todas as tabelas

### Erro de Coluna Não Encontrada
- Execute as migrações necessárias (veja seção de migrações)
