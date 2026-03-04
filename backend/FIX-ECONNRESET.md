# 🔧 Como Resolver o Erro ECONNRESET no MySQL

## 📋 O que é o erro ECONNRESET?

O erro `ECONNRESET` significa que a conexão com o banco de dados MySQL foi **fechada inesperadamente**. Isso pode acontecer por vários motivos.

---

## ✅ CORREÇÕES APLICADAS

Já implementei as seguintes melhorias no código:

### 1. **Configuração Melhorada da Pool** (`db.js`)
- ✅ Keep-alive ativado (mantém conexões vivas)
- ✅ Timeouts aumentados (60 segundos)
- ✅ Reconexão automática
- ✅ Health check periódico (a cada 2 minutos)

### 2. **Retry Automático** (`queryWithRetry`)
- ✅ Tenta novamente automaticamente em caso de falha
- ✅ 3 tentativas por query
- ✅ Reconexão entre tentativas

### 3. **Melhor Tratamento de Erros** (`notificationController.js`)
- ✅ Mensagens de erro específicas
- ✅ Status codes apropriados (503 para erro de conexão)
- ✅ Logs detalhados

---

## 🔍 DIAGNÓSTICO

Execute o script de diagnóstico para verificar o MySQL:

```powershell
cd "C:\logística-pro\backend"
node check-mysql.js
```

Este script irá:
- ✅ Verificar conexão com MySQL
- ✅ Listar databases e tabelas
- ✅ Testar pool de conexões
- ✅ Dar sugestões específicas de solução

---

## 🛠️ SOLUÇÕES PASSO A PASSO

### **Solução 1: Verificar se MySQL está rodando** ⭐ (Mais comum)

#### Windows:
```powershell
# Verificar status
net start | findstr -i mysql

# Iniciar MySQL (se não estiver rodando)
net start MySQL80

# Ou abrir serviços:
services.msc
# Procure "MySQL" → Botão direito → Iniciar
```

#### Linux/Mac:
```bash
# Status
sudo systemctl status mysql

# Iniciar
sudo systemctl start mysql
```

---

### **Solução 2: Verificar configurações do .env**

Crie ou edite o arquivo `.env` em `C:\logística-pro\backend\.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=logistix_db
PORT=5000
JWT_SECRET=seu_secret_aqui
NODE_ENV=development
```

**⚠️ IMPORTANTE:**
- Use `localhost` ou `127.0.0.1` como host
- Confirme que a senha está correta
- O database deve existir no MySQL

---

### **Solução 3: Aumentar Limites do MySQL**

Edite o arquivo de configuração do MySQL:

**Windows:** `C:\ProgramData\MySQL\MySQL Server 8.0\my.ini`
**Linux:** `/etc/mysql/my.cnf`

Adicione ou modifique:

```ini
[mysqld]
max_connections=200
wait_timeout=28800
interactive_timeout=28800
connect_timeout=60
net_read_timeout=60
net_write_timeout=60
```

Depois reinicie o MySQL:

```powershell
net stop MySQL80
net start MySQL80
```

---

### **Solução 4: Limpar conexões antigas**

Entre no MySQL:

```sql
-- Ver conexões ativas
SHOW PROCESSLIST;

-- Matar conexões problemáticas (substitua ID)
KILL 123;

-- Ver configurações
SHOW VARIABLES LIKE 'max_connections';
SHOW VARIABLES LIKE '%timeout%';
```

---

### **Solução 5: Reiniciar tudo**

```powershell
# 1. Parar o servidor Node.js
# Ctrl+C no terminal ou:
taskkill /F /IM node.exe

# 2. Reiniciar MySQL
net stop MySQL80
net start MySQL80

# 3. Reiniciar servidor Node.js
cd "C:\logística-pro\backend"
npm start
```

---

## 🔄 RESTART DOS SERVIDORES

### **Backend do projeto logística-pro:**

```powershell
cd "C:\logística-pro\backend"
npm start
```

### **Frontend do projeto logística-pro:**

```powershell
cd "C:\logística-pro"
npm run dev
```

### **Ambos ao mesmo tempo:**

```powershell
# Terminal 1: Backend
cd "C:\logística-pro\backend"
npm start

# Terminal 2: Frontend
cd "C:\logística-pro"
npm run dev
```

---

## 📊 VERIFICAR SE FUNCIONOU

1. **Logs do backend** devem mostrar:
   ```
   ✅ Banco de dados conectado com sucesso!
   🎉 Sistema de banco de dados inicializado com sucesso!
   ```

2. **Teste a API:**
   ```powershell
   # Abra no navegador ou use curl:
   curl http://localhost:5000/api/notifications?userId=1
   ```

3. **Verifique os logs periódicos:**
   ```
   💓 Health check: Conexão OK
   ```

---

## 🐛 AINDA NÃO FUNCIONA?

### **Opção 1: Verificar portas**

```powershell
# Ver processos usando porta 3306 (MySQL)
netstat -ano | findstr :3306

# Ver processos usando porta 5000 (Backend)
netstat -ano | findstr :5000
```

### **Opção 2: Verificar firewall**

```powershell
# Adicionar regra de entrada para MySQL
netsh advfirewall firewall add rule name="MySQL" dir=in action=allow protocol=TCP localport=3306

# Adicionar regra de entrada para Backend
netsh advfirewall firewall add rule name="Backend" dir=in action=allow protocol=TCP localport=5000
```

### **Opção 3: Reinstalar dependências**

```powershell
cd "C:\logística-pro\backend"
rm -rf node_modules
rm package-lock.json
npm install
```

### **Opção 4: Verificar logs do MySQL**

**Windows:** `C:\ProgramData\MySQL\MySQL Server 8.0\Data\*.err`

Procure por erros recentes relacionados a conexões.

---

## 📞 CHECKLIST FINAL

- [ ] MySQL está rodando (`net start | findstr -i mysql`)
- [ ] Arquivo `.env` existe e está correto
- [ ] Database existe (`CREATE DATABASE IF NOT EXISTS logistix_db;`)
- [ ] Tabelas existem (rode `node check-mysql.js`)
- [ ] Firewall não está bloqueando
- [ ] Servidor Node.js foi reiniciado
- [ ] Logs mostram "✅ Banco de dados conectado"

---

## 💡 DICAS DE PREVENÇÃO

1. **Sempre use o queryWithRetry** em vez de `pool.query` direto
2. **Monitore os logs** para detectar problemas cedo
3. **Configure alerts** quando health check falhar
4. **Mantenha o MySQL atualizado**
5. **Use connection pooling** (já configurado)
6. **Evite queries muito longas** (timeout após 60s)

---

## 🔗 RECURSOS ÚTEIS

- [MySQL Connection Pool Docs](https://github.com/sidorares/node-mysql2#using-connection-pools)
- [MySQL Error Codes](https://dev.mysql.com/doc/mysql-errors/8.0/en/server-error-reference.html)
- [Node.js MySQL Best Practices](https://github.com/mysqljs/mysql#pooling-connections)

---

## 📝 LOGS ÚTEIS

Para debug detalhado, ative logs no MySQL:

```sql
-- Ver logs gerais
SHOW VARIABLES LIKE 'general_log%';
SET GLOBAL general_log = 'ON';

-- Ver logs de erro
SHOW VARIABLES LIKE 'log_error%';
```

---

**Se o problema persistir após seguir todos os passos, execute:**

```powershell
node check-mysql.js
```

E compartilhe a saída completa para análise detalhada! 🔍
