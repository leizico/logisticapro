# 🚀 Guia de Deploy no Netlify - Safrasul Logística Pro

## 📋 Índice

1. [O que é Netlify](#o-que-é-netlify)
2. [Pré-requisitos](#pré-requisitos)
3. [Método 1: Deploy Automático (Recomendado)](#método-1-deploy-automático)
4. [Método 2: Deploy Manual via Interface](#método-2-deploy-manual)
5. [Método 3: Deploy via Git (CI/CD)](#método-3-deploy-via-git)
6. [Configurações Pós-Deploy](#configurações-pós-deploy)
7. [Variáveis de Ambiente](#variáveis-de-ambiente)
8. [Domínio Personalizado](#domínio-personalizado)
9. [Troubleshooting](#troubleshooting)

---

## 🌐 O que é Netlify?

**Netlify** é uma plataforma de hospedagem moderna para aplicações web, especialmente otimizada para:

✅ **Single Page Applications (SPAs)** - React, Vue, Angular
✅ **Deploy Contínuo** - Integração com Git
✅ **HTTPS Gratuito** - Certificado SSL automático
✅ **CDN Global** - Distribuição rápida mundial
✅ **Plano Gratuito Generoso** - 100GB banda/mês

---

## 📦 Pré-requisitos

Antes de começar, você precisa:

- [x] **Node.js** instalado (versão 16 ou superior)
- [x] **npm** instalado (vem com Node.js)
- [x] **Conta Netlify** (gratuita) - https://app.netlify.com/signup
- [x] **Git** instalado (opcional, para deploy via Git)

### Verificar instalação:

```bash
node --version
npm --version
git --version
```

---

## 🤖 Método 1: Deploy Automático (Recomendado)

### **Usando o Script Batch**

O método mais fácil e rápido!

#### **Passo 1: Executar o script**

```bash
# No Windows
.\deploy-netlify.bat

# Ou clique duas vezes no arquivo deploy-netlify.bat
```

#### **Passo 2: Seguir o assistente**

O script irá:

1. ✓ Verificar se Node.js e npm estão instalados
2. ✓ Instalar Netlify CLI (se necessário)
3. ✓ Instalar dependências do projeto
4. ✓ Compilar a aplicação
5. ✓ Autenticar no Netlify
6. ✓ Fazer o deploy

#### **Passo 3: Escolher tipo de deploy**

Quando solicitado, escolha:

- **Deploy de Preview** - Para testar antes de publicar
- **Deploy de Produção** - Para publicar oficialmente

#### **Passo 4: Obter URL**

Após o deploy, você receberá uma URL como:

```
https://safrasul-logistica-abc123.netlify.app
```

---

## 🖱️ Método 2: Deploy Manual via Interface

### **Passo a Passo:**

#### **1. Build da aplicação**

```bash
npm install
npm run build
```

Isso criará a pasta `dist/` com os arquivos compilados.

#### **2. Acessar Netlify**

1. Acesse: https://app.netlify.com/
2. Faça login ou crie uma conta
3. Clique em **"Add new site"** → **"Deploy manually"**

#### **3. Upload da pasta dist**

1. Arraste a pasta `dist/` para a área de upload
2. Aguarde o upload e processamento
3. Pronto! Site publicado

---

## 🔄 Método 3: Deploy via Git (CI/CD)

### **Deploy Contínuo com Git**

Este método permite que cada commit faça um deploy automático!

#### **Passo 1: Criar repositório Git**

```bash
# Inicializar Git (se ainda não fez)
git init

# Adicionar arquivos
git add .
git commit -m "Initial commit"

# Criar repositório no GitHub/GitLab/Bitbucket
# Seguir instruções da plataforma escolhida

# Conectar ao repositório remoto
git remote add origin https://github.com/seu-usuario/safrasul-logistica.git
git push -u origin main
```

#### **Passo 2: Conectar ao Netlify**

1. Acesse https://app.netlify.com/
2. Clique em **"Add new site"** → **"Import an existing project"**
3. Escolha **GitHub/GitLab/Bitbucket**
4. Autorize o acesso
5. Selecione o repositório

#### **Passo 3: Configurar Build**

**Build command:**
```
npm run build
```

**Publish directory:**
```
dist
```

**Build settings** (opcional):
```
Node version: 18
```

#### **Passo 4: Deploy!**

1. Clique em **"Deploy site"**
2. Aguarde o build (2-5 minutos)
3. Site publicado!

### **Vantagens do Deploy via Git:**

✅ Deploy automático a cada commit
✅ Versionamento completo
✅ Rollback fácil para versões anteriores
✅ Preview de Pull Requests
✅ Histórico de deploys

---

## ⚙️ Configurações Pós-Deploy

### **1. Configurar netlify.toml**

O arquivo `netlify.toml` já está incluído no projeto com:

- ✓ Configurações de build otimizadas
- ✓ Redirects para SPA (React Router)
- ✓ Headers de segurança
- ✓ Cache de assets estáticos
- ✓ Compressão de imagens

**Não precisa alterar nada!**

### **2. Verificar Redirects**

Para SPA funcionar corretamente:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

Isso garante que rotas como `/dashboard`, `/vehicles`, etc. funcionem corretamente.

---

## 🔐 Variáveis de Ambiente

### **Configurar no Netlify:**

1. Acesse o site no Netlify Dashboard
2. Vá em **Site settings** → **Environment variables**
3. Adicione as variáveis necessárias

#### **Variáveis do Frontend:**

```bash
# API Backend URL (se aplicável)
VITE_API_URL=https://seu-backend.herokuapp.com

# Google Maps API (se usar)
VITE_GOOGLE_MAPS_KEY=sua-chave-aqui

# Outras variáveis
VITE_APP_NAME=Safrasul Logística Pro
```

### **Usar variáveis no código:**

```typescript
// src/config.ts
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
```

---

## 🌍 Domínio Personalizado

### **Configurar domínio próprio:**

#### **Passo 1: Adicionar domínio**

1. No Netlify Dashboard, vá em **Domain settings**
2. Clique em **"Add custom domain"**
3. Digite seu domínio (ex: `logistica.safrasul.com.br`)

#### **Passo 2: Configurar DNS**

**Opção A: Usar Netlify DNS (Recomendado)**

1. Netlify fornecerá nameservers
2. Configure no seu registrador de domínio:
   ```
   dns1.p01.nsone.net
   dns2.p01.nsone.net
   dns3.p01.nsone.net
   dns4.p01.nsone.net
   ```

**Opção B: Usar DNS Externo**

Configure um registro CNAME:
```
Type:  CNAME
Name:  logistica (ou @)
Value: seu-site.netlify.app
```

#### **Passo 3: Aguardar propagação**

- DNS pode levar até 48h para propagar
- HTTPS será ativado automaticamente

---

## 🔒 HTTPS e Segurança

### **Certificado SSL Gratuito:**

O Netlify fornece **certificado SSL gratuito** via Let's Encrypt.

**Configuração automática:**
1. HTTPS é ativado automaticamente
2. HTTP redireciona para HTTPS
3. Renovação automática do certificado

### **Headers de Segurança:**

Já configurados no `netlify.toml`:

```toml
X-Frame-Options = "DENY"
X-XSS-Protection = "1; mode=block"
X-Content-Type-Options = "nosniff"
Content-Security-Policy = "..."
```

---

## 📊 Monitoramento e Analytics

### **Netlify Analytics:**

1. Acesse **Analytics** no dashboard
2. Veja:
   - Visitantes únicos
   - Pageviews
   - Top páginas
   - Bandwidth usado

### **Google Analytics (Opcional):**

Adicione no `index.html`:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

---

## 🐛 Troubleshooting

### **Problema 1: 404 em rotas do React Router**

**Causa:** Falta configuração de redirects

**Solução:**

Verificar `netlify.toml`:
```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### **Problema 2: Build falhou**

**Causa:** Erro no código ou dependências

**Solução:**

1. Verificar logs de build no Netlify
2. Testar build localmente:
   ```bash
   npm run build
   ```
3. Corrigir erros encontrados
4. Fazer commit e push novamente

---

### **Problema 3: Variáveis de ambiente não funcionam**

**Causa:** Variáveis não configuradas ou prefixo errado

**Solução:**

1. Verificar se variáveis estão em **Site settings** → **Environment variables**
2. Variáveis devem ter prefixo `VITE_`:
   ```bash
   VITE_API_URL=...
   ```
3. Rebuild do site após adicionar variáveis

---

### **Problema 4: Site lento**

**Causa:** Assets não otimizados

**Solução:**

1. Habilitar compressão no `netlify.toml`:
   ```toml
   [build.processing.images]
     compress = true
   ```

2. Otimizar imagens antes do upload:
   ```bash
   npm install -D imagemin imagemin-mozjpeg imagemin-pngquant
   ```

3. Usar lazy loading para imagens:
   ```jsx
   <img loading="lazy" src="..." alt="..." />
   ```

---

### **Problema 5: API CORS Error**

**Causa:** Backend não permite requisições do domínio Netlify

**Solução:**

No backend, adicionar domínio Netlify ao CORS:

```javascript
// Node.js/Express
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://seu-site.netlify.app',
    'https://logistica.safrasul.com.br'
  ],
  credentials: true
}));
```

---

## 📱 Deploy de Preview para Mobile

### **Testar em dispositivos móveis:**

1. Fazer deploy de preview:
   ```bash
   netlify deploy --dir=dist
   ```

2. Abrir URL no celular

3. Usar ferramentas de dev:
   - Chrome DevTools (Remote Debugging)
   - Safari Web Inspector

---

## 🔄 Rollback (Reverter Deploy)

### **Voltar para versão anterior:**

**Via Interface:**
1. Acesse **Deploys** no dashboard
2. Encontre o deploy anterior
3. Clique em **"Publish deploy"**

**Via CLI:**
```bash
netlify deploy --dir=dist --prod --alias=previous-version
```

---

## 💡 Dicas e Boas Práticas

### **1. Build Local antes de Deploy:**

```bash
# Sempre testar antes
npm run build
npm run preview
```

### **2. Usar Deploy de Preview:**

```bash
# Preview primeiro
netlify deploy --dir=dist

# Depois produção
netlify deploy --dir=dist --prod
```

### **3. Monitorar Banda:**

- Plano grátis: 100GB/mês
- Monitore em **Site settings** → **Usage**

### **4. Otimizar Assets:**

- Comprimir imagens (JPG/PNG → WebP)
- Minificar JS e CSS (Vite já faz)
- Usar lazy loading
- Implementar code splitting

### **5. Cache de Builds:**

Netlify cacheia `node_modules` automaticamente para builds mais rápidos.

---

## 📚 Recursos Úteis

### **Documentação:**

- [Netlify Docs](https://docs.netlify.com/)
- [Netlify CLI](https://cli.netlify.com/)
- [Vite Deploy](https://vitejs.dev/guide/static-deploy.html#netlify)

### **Comandos Úteis:**

```bash
# Ver status
netlify status

# Listar sites
netlify sites:list

# Abrir dashboard
netlify open

# Abrir site
netlify open:site

# Ver logs
netlify logs

# Deletar site
netlify sites:delete
```

---

## ✅ Checklist de Deploy

- [ ] Build local funciona sem erros
- [ ] Variáveis de ambiente configuradas
- [ ] `netlify.toml` configurado
- [ ] `.gitignore` atualizado
- [ ] Redirects para SPA configurados
- [ ] Headers de segurança configurados
- [ ] Deploy de preview testado
- [ ] Deploy de produção realizado
- [ ] HTTPS funcionando
- [ ] Domínio personalizado configurado (opcional)
- [ ] Analytics configurado (opcional)
- [ ] CORS configurado no backend

---

## 🎉 Parabéns!

Seu site Safrasul Logística Pro está no ar!

**URL Netlify:**
```
https://seu-site.netlify.app
```

**Dashboard:**
```
https://app.netlify.com/
```

---

## 🆘 Suporte

Em caso de problemas:

1. Consulte este guia
2. Veja logs de build no Netlify
3. Teste build localmente
4. Verifique [Netlify Status](https://www.netlifystatus.com/)
5. Comunidade: https://answers.netlify.com/

---

**Deploy realizado com sucesso! 🚀✨**
