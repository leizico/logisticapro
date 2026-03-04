# 🚀 Como Iniciar a Aplicação Logística Pro

Este documento explica como iniciar a aplicação em diferentes modos.

## 📋 Pré-requisitos

1. **Node.js** instalado (versão 16 ou superior)
2. **MySQL** instalado e rodando
3. Arquivo `.env` configurado na pasta `backend/` com as credenciais do banco

## 🎯 Modos de Inicialização

### Opção 1: Script Principal (Recomendado)

Execute o arquivo `start_app.bat` que oferece um menu interativo:

```batch
start_app.bat
```

Você poderá escolher:
- **Modo 1**: Desenvolvimento (com hot-reload)
- **Modo 2**: Produção (otimizado)

---

### Opção 2: Modo Desenvolvimento

Para desenvolvimento com hot-reload (recarrega automaticamente ao salvar arquivos):

```batch
start_services.bat
```

**O que acontece:**
- ✅ Verifica se Node.js está instalado
- ✅ Instala dependências automaticamente (se necessário)
- ✅ Executa seed do banco de dados
- ✅ Inicia Backend na porta **3001** (janela separada)
- ✅ Inicia Frontend na porta **3000** (janela separada)

**Acesse:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

**Vantagens:**
- Hot-reload automático
- Logs separados para frontend e backend
- Fácil de debugar

---

### Opção 3: Modo Produção

Para produção (aplicação compilada e otimizada):

```batch
start_production.bat
```

**O que acontece:**
- ✅ Verifica se Node.js está instalado
- ✅ Verifica se o arquivo `.env` existe
- ✅ Instala dependências automaticamente (se necessário)
- ✅ Compila o frontend React para produção
- ✅ Inicia servidor único na porta **3001** (Backend serve o Frontend)

**Acesse:**
- Aplicação completa: http://localhost:3001

**Vantagens:**
- Aplicação otimizada e minificada
- Um único servidor (mais simples para deploy)
- Melhor performance

---

## 📝 Configuração do Banco de Dados

Antes de iniciar, certifique-se de ter o arquivo `backend/.env` configurado:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=logistica_pro
JWT_SECRET=seu_jwt_secret_aqui
PORT=3001
```

### Inicializar o Banco de Dados

Se for a primeira vez, execute:

```batch
cd backend
node init_database.js
```

Isso criará todas as tabelas necessárias.

---

## 🔧 Solução de Problemas

### "Node.js não encontrado"
- Instale o Node.js de https://nodejs.org/
- Reinicie o terminal após instalar

### "Arquivo .env não encontrado"
- Crie o arquivo `backend/.env` com as configurações do banco
- Veja o exemplo acima

### "Porta já em uso"
- Feche outros processos usando as portas 3000 ou 3001
- Ou altere as portas nos arquivos de configuração

### "Erro ao conectar no banco"
- Verifique se o MySQL está rodando
- Confirme as credenciais no arquivo `.env`
- Execute `node backend/init_database.js` para criar o banco

### "Dependências não instaladas"
- Os scripts tentam instalar automaticamente
- Se falhar, execute manualmente:
  ```batch
  npm install
  cd backend
  npm install
  ```

---

## 📦 Estrutura dos Scripts

```
logística-pro/
├── start_app.bat          # Script principal (menu interativo)
├── start_services.bat     # Modo desenvolvimento
├── start_production.bat   # Modo produção
└── start_fullscreen.bat  # Modo tela cheia (kiosk)
```

---

## 🎯 Qual Modo Usar?

### Use **Desenvolvimento** quando:
- Está desenvolvendo ou testando novas funcionalidades
- Precisa ver logs detalhados
- Quer hot-reload automático

### Use **Produção** quando:
- Vai fazer deploy
- Quer testar a versão final
- Precisa de melhor performance

---

## 💡 Dicas

1. **Primeira vez?** Execute `start_app.bat` e escolha a opção 1 (Desenvolvimento)
2. **Para produção?** Execute `start_app.bat` e escolha a opção 2 (Produção)
3. **Parar os servidores?** Feche as janelas do Backend e Frontend
4. **Reiniciar?** Feche tudo e execute o script novamente

---

## ✅ Checklist Rápido

Antes de iniciar, verifique:

- [ ] Node.js instalado
- [ ] MySQL rodando
- [ ] Arquivo `backend/.env` configurado
- [ ] Banco de dados inicializado (`node backend/init_database.js`)
- [ ] Dependências instaladas (os scripts fazem isso automaticamente)

---

**Pronto! Agora você pode iniciar a aplicação facilmente!** 🚀
