# 🚀 Deploy Rápido - Safrasul Logística Pro

## 📦 Arquivos de Deploy Incluídos

| Arquivo | Descrição |
|---------|-----------|
| `deploy-netlify.bat` | ✅ Script completo e interativo (recomendado para primeira vez) |
| `deploy-netlify-rapido.bat` | ⚡ Deploy rápido direto para produção |
| `netlify.toml` | ⚙️ Configuração otimizada do Netlify |
| `.gitignore` | 🔒 Arquivos a ignorar no Git |
| `GUIA-DEPLOY-NETLIFY.md` | 📚 Documentação completa |

---

## ⚡ Uso Rápido

### **Primeira vez (Setup completo):**

```bash
# Clique duas vezes ou execute:
.\deploy-netlify.bat
```

Este script irá:
- ✅ Verificar pré-requisitos
- ✅ Instalar Netlify CLI
- ✅ Compilar aplicação
- ✅ Autenticar no Netlify
- ✅ Fazer deploy interativo

---

### **Deploys subsequentes (Rápido):**

```bash
# Para deploy direto:
.\deploy-netlify-rapido.bat
```

Ou via linha de comando:

```bash
# Build + Deploy em um comando
npm run build && netlify deploy --dir=dist --prod
```

---

## 📋 Pré-requisitos

Antes de fazer o deploy, certifique-se de ter:

- [x] Node.js instalado (v16+)
- [x] npm instalado
- [x] Conta Netlify (gratuita) - https://app.netlify.com/signup

---

## 🎯 Passo a Passo Resumido

### **1. Primeira vez:**

```bash
# Execute o script de setup
.\deploy-netlify.bat

# Siga as instruções na tela:
# - Escolha "Login via navegador"
# - Autorize o Netlify no navegador
# - Escolha "Deploy de Preview" para testar
# - Se tudo OK, execute novamente e escolha "Produção"
```

### **2. Próximos deploys:**

```bash
# Deploy rápido
.\deploy-netlify-rapido.bat
```

---

## 🌐 Acessar Site Publicado

Após o deploy, você receberá uma URL:

```
https://safrasul-logistica-xyz123.netlify.app
```

### **Comandos úteis:**

```bash
# Abrir site no navegador
netlify open:site

# Abrir dashboard Netlify
netlify open

# Ver status
netlify status

# Ver lista de sites
netlify sites:list
```

---

## 🎨 Configurar Domínio Personalizado

### **Opção 1: Subdomínio Netlify**

Por padrão, você recebe:
```
https://seu-site.netlify.app
```

Para personalizar:
1. Acesse o dashboard: `netlify open`
2. Vá em **Site settings** → **Domain management**
3. Clique em **Options** → **Edit site name**
4. Digite: `safrasul-logistica`
5. Resultado: `https://safrasul-logistica.netlify.app`

### **Opção 2: Domínio Próprio**

1. No dashboard: **Domain settings** → **Add custom domain**
2. Digite seu domínio: `logistica.safrasul.com.br`
3. Configure DNS (veja guia completo)

---

## ⚙️ Variáveis de Ambiente

Se sua aplicação usar variáveis de ambiente:

### **1. Configure no Netlify:**

```bash
# Via CLI
netlify env:set VITE_API_URL "https://seu-backend.herokuapp.com"
netlify env:set VITE_GOOGLE_MAPS_KEY "sua-chave-aqui"
```

### **2. Ou via Dashboard:**

1. `netlify open`
2. **Site settings** → **Environment variables**
3. **Add a variable**

### **3. Use no código:**

```typescript
// src/config.ts
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
```

---

## 🔄 Deploy Contínuo (Git)

Para deploy automático a cada commit:

### **1. Criar repositório:**

```bash
# Inicializar Git
git init

# Adicionar arquivos
git add .
git commit -m "Initial commit"

# Criar repo no GitHub e conectar
git remote add origin https://github.com/seu-usuario/safrasul-logistica.git
git push -u origin main
```

### **2. Conectar ao Netlify:**

1. `netlify open`
2. **Site settings** → **Build & deploy**
3. **Link repository**
4. Conectar GitHub/GitLab/Bitbucket
5. Selecionar repositório

### **3. Configurar build:**

```
Build command: npm run build
Publish directory: dist
```

### **4. Deploy automático:**

Agora, a cada `git push`, o Netlify fará deploy automaticamente! 🎉

---

## 🐛 Problemas Comuns

### **Erro: "netlify command not found"**

```bash
# Instalar Netlify CLI globalmente
npm install -g netlify-cli

# Verificar instalação
netlify --version
```

### **Erro: "Build failed"**

```bash
# Testar build localmente
npm run build

# Se funcionar localmente, verificar:
# 1. Variáveis de ambiente no Netlify
# 2. Logs de build no dashboard
```

### **Erro: "404 Not Found" em rotas**

Verificar se `netlify.toml` tem:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### **Erro: "API CORS"**

Configurar backend para aceitar domínio Netlify:

```javascript
// No backend
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://seu-site.netlify.app'
  ]
}));
```

---

## 📊 Monitorar Uso

### **Plano Gratuito inclui:**

- ✅ 100GB banda/mês
- ✅ 300 minutos build/mês
- ✅ HTTPS gratuito
- ✅ Deploy ilimitados

### **Ver uso atual:**

```bash
netlify open
# Ir em: Site settings → Usage and billing
```

---

## 🔄 Rollback (Reverter)

Se algo der errado, reverter para versão anterior:

### **Via Dashboard:**

1. `netlify open`
2. **Deploys**
3. Encontre deploy anterior
4. **Publish deploy**

### **Via CLI:**

```bash
# Ver histórico
netlify deploy:list

# Publicar deploy específico
netlify deploy:publish <deploy-id>
```

---

## 💡 Dicas Pro

### **1. Deploy de Preview primeiro:**

```bash
# Testar antes de publicar
netlify deploy --dir=dist

# Verificar no navegador
# Se OK, publicar:
netlify deploy --dir=dist --prod
```

### **2. Alias para comandos:**

```bash
# Adicionar ao package.json
"scripts": {
  "deploy:preview": "npm run build && netlify deploy --dir=dist",
  "deploy:prod": "npm run build && netlify deploy --dir=dist --prod"
}

# Usar:
npm run deploy:preview
npm run deploy:prod
```

### **3. CI/CD com GitHub Actions:**

Criar `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Netlify

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm run build
      - uses: netlify/actions/cli@master
        with:
          args: deploy --dir=dist --prod
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

---

## 📚 Recursos

### **Documentação:**

- [Guia Completo](./GUIA-DEPLOY-NETLIFY.md)
- [Netlify Docs](https://docs.netlify.com/)
- [Netlify CLI](https://cli.netlify.com/)

### **Suporte:**

- [Netlify Status](https://www.netlifystatus.com/)
- [Netlify Community](https://answers.netlify.com/)

---

## ✅ Checklist

Antes do primeiro deploy:

- [ ] Node.js e npm instalados
- [ ] Conta Netlify criada
- [ ] Build local funciona (`npm run build`)
- [ ] Executar `deploy-netlify.bat`
- [ ] Fazer login no Netlify
- [ ] Deploy de preview testado
- [ ] Deploy de produção realizado
- [ ] URL funcionando
- [ ] Testar todas as rotas
- [ ] Testar em mobile

Após deploy:

- [ ] Configurar domínio (opcional)
- [ ] Adicionar variáveis de ambiente
- [ ] Configurar Git (para CI/CD)
- [ ] Configurar analytics (opcional)
- [ ] Testar HTTPS
- [ ] Compartilhar URL

---

## 🎉 Pronto!

Seu site está no ar!

### **Links Importantes:**

```bash
# Seu site
https://seu-site.netlify.app

# Dashboard
https://app.netlify.com/

# Abrir site
netlify open:site

# Abrir dashboard
netlify open
```

---

**Deploy realizado com sucesso! 🚀✨**

Em caso de dúvidas, consulte o [Guia Completo](./GUIA-DEPLOY-NETLIFY.md).
