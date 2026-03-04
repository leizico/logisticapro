# 📦 Guia de Deploy para o Cliente - Logística Pro

## 🎯 Objetivo

Este guia explica como gerar uma **versão de produção** do sistema Logística Pro para entregar ao cliente, contendo apenas os arquivos necessários para funcionamento, **sem código-fonte**.

---

## 🚀 Gerar Build de Produção

### **Passo 1: Execute o Script de Build**

```powershell
cd "C:\logística-pro"
.\build-production.bat
```

### **O que o script faz:**

1. ✅ **Limpa builds anteriores**
2. ✅ **Compila o Frontend** (React → HTML/JS/CSS otimizado)
3. ✅ **Prepara o Backend** (Node.js com apenas dependências de produção)
4. ✅ **Cria scripts de inicialização** (Windows e Linux)
5. ✅ **Gera documentação** de instalação para o cliente
6. ✅ **Compacta tudo** em um arquivo ZIP

### **Resultado:**

- 📦 **Arquivo:** `logistica-pro-production.zip`
- 📂 **Pasta:** `production-build/`

---

## 📦 O que está incluído no ZIP

### ✅ **Incluído (para funcionamento):**

```
logistica-pro-production.zip
├── frontend/                    # Frontend compilado (HTML/JS/CSS)
│   ├── index.html              # Página principal
│   ├── assets/                 # JS, CSS, imagens otimizados
│   └── ...                     # Outros assets
│
├── backend/                     # Backend Node.js
│   ├── server.js               # Servidor principal
│   ├── db.js                   # Conexão com banco
│   ├── package.json            # Dependências
│   ├── node_modules/           # Dependências de produção
│   ├── .env.example            # Exemplo de configuração
│   └── src/                    # Controllers, routes, etc
│
├── start-windows.bat            # Iniciar no Windows
├── start-linux.sh               # Iniciar no Linux
└── INSTALACAO.md                # Guia para o cliente
```

### ❌ **NÃO Incluído (protegido):**

- ❌ Código-fonte TypeScript/React (`.tsx`, `.ts`)
- ❌ Arquivos de configuração de desenvolvimento
- ❌ node_modules de desenvolvimento
- ❌ Git (`.git/`, `.gitignore`)
- ❌ Testes e documentação de desenvolvimento

---

## 📋 Requisitos para o Cliente

Informe ao cliente que ele precisará ter instalado:

### **Obrigatório:**
- ✅ **Node.js 18+** - [Download](https://nodejs.org/)
- ✅ **MySQL 8.0+** - [Download](https://dev.mysql.com/downloads/mysql/)
- ✅ **Porta 5000 disponível**

---

## 📝 Instruções para o Cliente

### **1. Instalação Básica**

1. Extrair o arquivo `logistica-pro-production.zip`
2. Criar o banco de dados MySQL:
   ```sql
   CREATE DATABASE logistica_pro;
   ```
3. Configurar o arquivo `.env`:
   ```bash
   cd backend
   cp .env.example .env
   # Editar .env com as configurações
   ```
4. Instalar dependências (se necessário):
   ```bash
   cd backend
   npm install --production
   ```
5. Iniciar o sistema:
   - **Windows:** Execute `start-windows.bat`
   - **Linux:** Execute `./start-linux.sh`
6. Acessar: `http://localhost:5000`

### **2. Configuração do .env**

O cliente deve editar `backend/.env` com:

```env
# Banco de Dados
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=senha_do_mysql
DB_NAME=logistica_pro

# Servidor
PORT=5000
NODE_ENV=production

# Segurança
JWT_SECRET=chave_secreta_unica_e_segura
```

### **3. Primeiro Acesso**

O sistema criará automaticamente as tabelas na primeira execução.

---

## 🌐 Deploy em Servidor (Produção)

### **Opção 1: Servidor Linux (Recomendado)**

```bash
# 1. Enviar arquivos via SCP
scp logistica-pro-production.zip usuario@servidor:/home/usuario/

# 2. Conectar ao servidor
ssh usuario@servidor

# 3. Extrair
unzip logistica-pro-production.zip
cd production-build

# 4. Configurar
cd backend
cp .env.example .env
nano .env  # Editar configurações

# 5. Instalar dependências
npm install --production

# 6. Iniciar com PM2 (gerenciador de processos)
npm install -g pm2
pm2 start server.js --name "logistica-pro"
pm2 save
pm2 startup
```

---

## 🔧 Configuração Nginx (Produção)

```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    # Frontend
    location / {
        root /caminho/para/production-build/frontend;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 50M;
}
```

---

## 🔄 Atualização do Sistema

### **1. Gerar nova versão:**
```powershell
cd "C:\logística-pro"
.\build-production.bat
```

### **2. Instruções para o cliente:**

```bash
# 1. Fazer backup
mysqldump -u root -p logistica_pro > backup.sql
cp backend/.env backup.env

# 2. Parar servidor
pm2 stop logistica-pro

# 3. Substituir arquivos
# (extrair novo ZIP)

# 4. Restaurar configurações
cp backup.env backend/.env

# 5. Reinstalar dependências (se necessário)
cd backend
npm install --production

# 6. Reiniciar
pm2 restart logistica-pro
```

---

## 📊 Monitoramento com PM2

```bash
# Ver status
pm2 status

# Ver logs
pm2 logs logistica-pro

# Monitoramento em tempo real
pm2 monit
```

---

## 🐛 Solução de Problemas

### **Erro de conexão com MySQL**

```bash
# Verificar MySQL
systemctl status mysql  # Linux
net start | findstr mysql  # Windows

# Testar conexão
cd backend
node check-mysql.js
```

### **Porta em uso**

Edite `backend/.env` e mude `PORT` para outro valor.

### **Erro ao iniciar**

```bash
# Ver logs
pm2 logs logistica-pro --lines 100

# Verificar dependências
cd backend
npm install --production
```

---

## 🔐 Segurança

- [ ] Configurar JWT_SECRET único
- [ ] Usar HTTPS (SSL/TLS)
- [ ] Configurar firewall
- [ ] Backup automático do banco
- [ ] Proteger arquivo .env (chmod 600)
- [ ] Logs configurados

---

## 📋 Checklist de Entrega

- [ ] Build gerado com sucesso
- [ ] ZIP criado e testado
- [ ] Documentação incluída
- [ ] Scripts funcionando
- [ ] .env.example completo
- [ ] Instruções claras

---

## 🎯 Resumo Rápido

```powershell
# 1. Gerar build
.\build-production.bat

# 2. Arquivo gerado
# logistica-pro-production.zip

# 3. Enviar ao cliente

# 4. Cliente instala seguindo INSTALACAO.md
```

---

**Pronto para deploy! 🚀**
