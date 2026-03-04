# 🏗️ Guia de Build para Produção - Frontend + Backend

## 📋 Índice

1. [Scripts Disponíveis](#scripts-disponíveis)
2. [Build Completo](#build-completo)
3. [Build Rápido](#build-rápido)
4. [Estrutura Gerada](#estrutura-gerada)
5. [Deploy Frontend](#deploy-frontend)
6. [Deploy Backend](#deploy-backend)
7. [Configuração](#configuração)
8. [Troubleshooting](#troubleshooting)

---

## 🚀 Scripts Disponíveis

| Script | Descrição | Uso |
|--------|-----------|-----|
| `build-completo.bat` | ✅ Build completo com documentação e scripts | Primeira vez / Deploy completo |
| `build-rapido.bat` | ⚡ Build rápido sem extras | Rebuilds rápidos |
| `deploy-netlify.bat` | 🌐 Deploy do frontend no Netlify | Deploy frontend |
| `deploy-netlify-rapido.bat` | ⚡ Deploy rápido no Netlify | Redeploy frontend |

---

## 🏗️ Build Completo

### **O que faz:**

1. ✅ Limpa builds anteriores
2. ✅ Compila frontend (otimizado)
3. ✅ Prepara backend (apenas produção)
4. ✅ Cria scripts de inicialização
5. ✅ Gera documentação completa
6. ✅ Cria arquivo .env de exemplo
7. ✅ Gera relatório detalhado

### **Como usar:**

```bash
# Clique duas vezes ou execute:
.\build-completo.bat
```

### **Saída gerada:**

```
build-producao/
├── frontend/
│   ├── dist/                  # 📦 Pronto para Netlify
│   │   ├── index.html
│   │   ├── assets/
│   │   │   ├── index-*.js
│   │   │   ├── vendor-*.js
│   │   │   └── *.css
│   │   └── logo-safrasul.png
│   ├── package.json
│   ├── vite.config.ts
│   └── netlify.toml
│
├── backend/
│   ├── src/                   # 📂 Código fonte
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── utils/
│   ├── node_modules/          # 📦 Dependências (produção)
│   ├── package.json
│   ├── server.js              # 🚀 Arquivo principal
│   ├── db.js                  # 🗄️ Conexão banco
│   ├── .env.example           # ⚙️ Config exemplo
│   ├── start-backend.bat      # 🪟 Iniciar (Windows)
│   ├── start-backend.sh       # 🐧 Iniciar (Linux)
│   └── ecosystem.config.js    # PM2 config
│
├── docs/                      # 📚 Documentação
│   ├── GUIA-DEPLOY-NETLIFY.md
│   ├── README-DEPLOY.md
│   ├── OTIMIZACOES-BUILD.md
│   └── ...
│
└── README.md                  # 📖 Instruções principais
```

---

## ⚡ Build Rápido

### **O que faz:**

1. ✅ Compila frontend
2. ✅ Copia backend básico
3. ✅ Pronto!

### **Como usar:**

```bash
.\build-rapido.bat
```

**Uso recomendado:** Para rebuilds rápidos durante desenvolvimento.

---

## 📦 Deploy Frontend (Netlify)

### **Método 1: Script Automático**

```bash
# Build + Deploy
.\deploy-netlify.bat

# Ou rápido:
.\deploy-netlify-rapido.bat
```

### **Método 2: Manual**

```bash
# 1. Build completo
.\build-completo.bat

# 2. Deploy
cd build-producao\frontend
netlify deploy --dir=dist --prod
```

### **Método 3: Drag & Drop**

1. Executar `build-completo.bat`
2. Acessar https://app.netlify.com/
3. Arrastar pasta `build-producao/frontend/dist/`
4. Pronto!

---

## 🖥️ Deploy Backend (Servidor Próprio)

### **Pré-requisitos:**

- Node.js 16+ instalado
- MySQL instalado e rodando
- Porta 5000 disponível (ou configurar outra)

---

### **Passo 1: Transferir Arquivos**

```bash
# Windows (exemplo)
xcopy /E /I build-producao\backend C:\servidor\safrasul-backend

# Linux (exemplo)
scp -r build-producao/backend usuario@servidor:/var/www/safrasul-backend
```

---

### **Passo 2: Configurar Banco de Dados**

```sql
-- 1. Criar banco
CREATE DATABASE logistica_pro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2. Criar usuário
CREATE USER 'logistica'@'localhost' IDENTIFIED BY 'senha_forte_aqui';

-- 3. Dar permissões
GRANT ALL PRIVILEGES ON logistica_pro.* TO 'logistica'@'localhost';
FLUSH PRIVILEGES;
```

---

### **Passo 3: Configurar .env**

```bash
cd build-producao\backend

# Copiar exemplo
copy .env.example .env

# Editar
notepad .env
```

**Exemplo de .env:**

```env
# Banco de Dados
DB_HOST=localhost
DB_USER=logistica
DB_PASSWORD=senha_forte_aqui
DB_NAME=logistica_pro
DB_PORT=3306

# Servidor
PORT=5000
NODE_ENV=production

# JWT
JWT_SECRET=chave_super_secreta_e_longa_mude_isso_agora
JWT_EXPIRES_IN=7d

# CORS (domínio do frontend)
FRONTEND_URL=https://safrasul-logistica.netlify.app

# Uploads
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

---

### **Passo 4: Iniciar Backend**

#### **Windows:**

```bash
# Método 1: Script direto
start-backend.bat

# Método 2: Manual
node server.js
```

#### **Linux:**

```bash
# Dar permissão
chmod +x start-backend.sh

# Iniciar
./start-backend.sh

# Ou manual:
node server.js
```

#### **Com PM2 (Recomendado para Produção):**

```bash
# 1. Instalar PM2 (uma vez)
npm install -g pm2

# 2. Iniciar aplicação
pm2 start ecosystem.config.js

# 3. Verificar status
pm2 status

# 4. Ver logs
pm2 logs safrasul-backend

# 5. Salvar configuração (iniciar automaticamente)
pm2 save
pm2 startup

# 6. Comandos úteis
pm2 restart safrasul-backend  # Reiniciar
pm2 stop safrasul-backend     # Parar
pm2 delete safrasul-backend   # Remover
```

---

## ⚙️ Configuração Detalhada

### **Variáveis de Ambiente (.env)**

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `DB_HOST` | Host do MySQL | `localhost` ou IP |
| `DB_USER` | Usuário do banco | `logistica` |
| `DB_PASSWORD` | Senha do banco | `senha123` |
| `DB_NAME` | Nome do banco | `logistica_pro` |
| `DB_PORT` | Porta do MySQL | `3306` |
| `PORT` | Porta do servidor | `5000` |
| `NODE_ENV` | Ambiente | `production` |
| `JWT_SECRET` | Chave JWT | String longa e aleatória |
| `JWT_EXPIRES_IN` | Expiração token | `7d`, `24h`, etc |
| `FRONTEND_URL` | URL do frontend | Domínio Netlify |
| `UPLOAD_DIR` | Pasta de uploads | `./uploads` |
| `MAX_FILE_SIZE` | Tamanho máx arquivo | `10485760` (10MB) |

---

### **Gerar JWT_SECRET Seguro:**

**PowerShell:**
```powershell
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes([guid]::NewGuid().ToString() + [guid]::NewGuid().ToString()))
```

**Node.js:**
```javascript
require('crypto').randomBytes(64).toString('hex')
```

**Online:**
```
https://www.grc.com/passwords.htm
```

---

## 🔒 Segurança

### **Checklist de Segurança:**

- [ ] **JWT_SECRET forte e único** (mínimo 32 caracteres)
- [ ] **Senha do banco forte** (letras, números, símbolos)
- [ ] **FRONTEND_URL correto** (CORS)
- [ ] **Firewall configurado** (apenas porta 5000)
- [ ] **HTTPS no frontend** (Netlify fornece)
- [ ] **HTTPS no backend** (usar reverse proxy)
- [ ] **Não expor .env** publicamente
- [ ] **Backups regulares** do banco
- [ ] **Logs monitorados**
- [ ] **Atualizações de segurança** aplicadas

---

### **Configurar HTTPS no Backend (Nginx):**

```nginx
server {
    listen 80;
    server_name api.seudominio.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.seudominio.com;

    ssl_certificate /etc/letsencrypt/live/api.seudominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.seudominio.com/privkey.pem;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 🐛 Troubleshooting

### **Erro: "Cannot find module"**

```bash
# Reinstalar dependências
cd backend
npm install --production
```

---

### **Erro: "ECONNREFUSED" (Banco)**

**Verificar:**
1. MySQL está rodando?
   ```bash
   # Windows
   net start MySQL80
   
   # Linux
   sudo systemctl status mysql
   ```

2. Credenciais corretas no .env?
3. Banco criado?
4. Firewall bloqueando?

---

### **Erro: "Port 5000 already in use"**

**Solução 1: Matar processo**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID [numero] /F

# Linux
lsof -ti:5000 | xargs kill -9
```

**Solução 2: Mudar porta**
```env
# .env
PORT=5001
```

---

### **Erro: "JWT malformed"**

**Causa:** JWT_SECRET diferente entre builds ou não configurado.

**Solução:**
1. Definir JWT_SECRET no .env
2. Mesmo valor sempre
3. Fazer logout/login novamente

---

### **Frontend não conecta ao Backend**

**Verificar:**

1. **CORS configurado?**
   ```javascript
   // backend/server.js
   app.use(cors({
     origin: process.env.FRONTEND_URL,
     credentials: true
   }));
   ```

2. **URL correta no frontend?**
   ```typescript
   // Frontend: config.ts
   export const API_URL = 'https://api.seudominio.com';
   ```

3. **Backend rodando?**
   ```bash
   curl http://localhost:5000/api/health
   ```

---

## 📊 Monitoramento

### **PM2 Dashboard:**

```bash
# Status de todos os processos
pm2 status

# Logs em tempo real
pm2 logs

# Monitoramento de CPU/RAM
pm2 monit

# Informações detalhadas
pm2 show safrasul-backend

# Histórico de reinicializações
pm2 info safrasul-backend
```

---

### **Logs do Sistema:**

```bash
# Ver logs do backend
pm2 logs safrasul-backend --lines 100

# Salvar logs em arquivo
pm2 logs safrasul-backend --out /var/log/safrasul-out.log --error /var/log/safrasul-error.log
```

---

## 🔄 Atualização

### **Atualizar Aplicação:**

```bash
# 1. Fazer novo build
.\build-completo.bat

# 2. Parar backend
pm2 stop safrasul-backend

# 3. Substituir arquivos
xcopy /E /Y build-producao\backend\src C:\servidor\safrasul-backend\src\

# 4. Reiniciar
pm2 restart safrasul-backend

# 5. Verificar
pm2 logs safrasul-backend
```

---

## 📚 Recursos

### **Documentação:**

- `README.md` - Instruções principais
- `docs/GUIA-DEPLOY-NETLIFY.md` - Deploy frontend
- `docs/OTIMIZACOES-BUILD.md` - Otimizações implementadas
- `docs/RESULTADOS-OTIMIZACAO.md` - Análise de performance

### **Scripts:**

- `build-completo.bat` - Build completo
- `build-rapido.bat` - Build rápido
- `deploy-netlify.bat` - Deploy frontend
- `start-backend.bat` - Iniciar backend (Windows)
- `start-backend.sh` - Iniciar backend (Linux)

---

## ✅ Checklist de Deploy

### **Antes do Build:**

- [ ] Código testado localmente
- [ ] Sem erros de linting
- [ ] Dependências atualizadas
- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados pronto

### **Build:**

- [ ] Executar `build-completo.bat`
- [ ] Verificar saída sem erros
- [ ] Conferir pasta `build-producao/`

### **Frontend (Netlify):**

- [ ] Deploy realizado
- [ ] Site carregando corretamente
- [ ] Todas as rotas funcionando
- [ ] HTTPS ativo
- [ ] Domínio configurado (se aplicável)

### **Backend (Servidor):**

- [ ] Arquivos transferidos
- [ ] `.env` configurado corretamente
- [ ] Banco de dados criado
- [ ] Usuário do banco criado
- [ ] Backend iniciado
- [ ] PM2 configurado
- [ ] Logs sem erros
- [ ] Endpoints respondendo
- [ ] CORS configurado
- [ ] HTTPS configurado (se aplicável)

### **Pós-Deploy:**

- [ ] Teste de login
- [ ] Teste de CRUD (criar, ler, editar, deletar)
- [ ] Teste de upload de arquivos
- [ ] Teste em mobile
- [ ] Monitoramento configurado
- [ ] Backups agendados

---

## 🎉 Pronto!

Seu sistema está em produção!

**URLs:**

- **Frontend:** https://safrasul-logistica.netlify.app
- **Backend:** http://seu-servidor:5000
- **API:** http://seu-servidor:5000/api

**Comandos úteis:**

```bash
# Ver status
pm2 status

# Ver logs
pm2 logs

# Reiniciar
pm2 restart safrasul-backend

# Parar
pm2 stop safrasul-backend
```

---

**Deploy realizado com sucesso! 🚀✨**
