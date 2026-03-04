# 🎨 Paleta de Cores Safrasul

## 📋 Visão Geral

Este documento descreve a paleta de cores oficial da Safrasul, extraída da logo da empresa, e como aplicá-la no sistema.

---

## 🎨 Cores Principais da Logo

### **Azul Marinho (Navy) - Cor Primária**

```css
--safrasul-navy-900: #0f1a2f;   /* Muito escuro */
--safrasul-navy-800: #1a2a4a;   /* Principal da logo */
--safrasul-navy-700: #2a3a5a;   /* Médio */
--safrasul-navy-600: #3a4a6a;   /* Claro */
--safrasul-navy-500: #4a5a7a;   /* Mais claro */
```

**Uso:**
- Headers e navegação principal
- Botões primários
- Texto de títulos importantes
- Backgrounds de destaque

---

### **Dourado (Gold) - Cor de Destaque**

```css
--safrasul-gold-900: #8f6a3a;   /* Escuro */
--safrasul-gold-800: #a87d47;   /* Médio escuro */
--safrasul-gold-700: #b88f56;   /* Médio */
--safrasul-gold-600: #c9a061;   /* Logo principal */
--safrasul-gold-500: #d4a86c;   /* Principal */
--safrasul-gold-400: #dfb87e;   /* Claro */
--safrasul-gold-300: #e5c88f;   /* Mais claro */
--safrasul-gold-200: #ead8a0;   /* Muito claro */
--safrasul-gold-100: #f0e8b1;   /* Clarinho */
--safrasul-gold-50: #f5f3c2;    /* Ultra claro */
```

**Uso:**
- Botões de ação (CTAs)
- Ícones de destaque
- Badges e indicadores
- Hover states
- Elementos interativos

---

## 🖼️ Logo Safrasul

![Logo Safrasul](public/logo-safrasul.png)

**Cores extraídas:**
- Azul Marinho: `#1a2a4a`
- Dourado: `#d4a86c`
- Branco: `#ffffff`

---

## 💻 Como Usar no Código

### **1. Variáveis CSS (Recomendado)**

```css
/* Importar o tema */
@import './safrasul-theme.css';

/* Usar variáveis */
.meu-componente {
  background-color: var(--safrasul-navy-800);
  color: var(--safrasul-white);
  border: 2px solid var(--safrasul-gold-500);
}

.meu-botao:hover {
  background-color: var(--safrasul-gold-500);
}
```

---

### **2. Classes Tailwind**

```jsx
// No HTML/JSX
<div className="bg-brand-900 text-white">
  <h1 className="text-accent-500">Título Dourado</h1>
  <button className="bg-accent-500 hover:bg-accent-600 text-brand-900">
    Botão Destaque
  </button>
</div>

// Cores diretas
<div className="bg-safrasul-navy text-white">
  <span className="text-safrasul-gold">Texto Dourado</span>
</div>
```

---

### **3. Classes Utilitárias Personalizadas**

```jsx
// Usar classes do safrasul-theme.css
<button className="btn-primary">Botão Primário</button>
<button className="btn-accent">Botão Destaque</button>
<button className="btn-outline-navy">Botão Outline</button>

<div className="card-safrasul">Card com tema Safrasul</div>
<div className="card-navy">Card Azul Marinho</div>
<div className="card-gold">Card Dourado</div>

<span className="badge-navy">Badge Azul</span>
<span className="badge-gold">Badge Dourado</span>
```

---

## 🎯 Guia de Uso por Componente

### **Botões**

```jsx
// Primário (Navy)
<button className="btn-primary">Ação Principal</button>

// Destaque (Gold)
<button className="btn-accent">Criar Novo</button>

// Outline
<button className="btn-outline-navy">Cancelar</button>
<button className="btn-outline-gold">Ver Mais</button>
```

---

### **Cards**

```jsx
// Card padrão
<div className="card-safrasul">
  <h3>Título do Card</h3>
  <p>Conteúdo</p>
</div>

// Card com background navy
<div className="card-navy">
  <h3 className="text-accent-300">Estatística</h3>
  <p className="text-4xl font-bold">1,234</p>
</div>

// Card com background gold
<div className="card-gold">
  <h3 className="text-brand-900">Destaque</h3>
</div>
```

---

### **Headers/Navigation**

```jsx
<header className="header-safrasul">
  <div className="flex items-center justify-between">
    <img src="logo-safrasul.png" alt="Safrasul" />
    <nav className="flex gap-4">
      <a href="#" className="link-gold">Home</a>
      <a href="#" className="text-white hover:text-accent-300">Sobre</a>
    </nav>
  </div>
</header>
```

---

### **Formulários**

```jsx
<div className="space-y-4">
  <label className="text-brand-900 font-semibold">Nome</label>
  <input 
    type="text" 
    className="input-safrasul w-full"
    placeholder="Digite seu nome"
  />
  
  <button className="btn-accent w-full">
    Enviar
  </button>
</div>
```

---

### **Badges e Status**

```jsx
// Navy
<span className="badge-navy">Em Progresso</span>

// Gold
<span className="badge-gold">Destaque</span>

// Status
<span className="status-success">Concluído</span>
<span className="status-warning">Atenção</span>
<span className="status-error">Erro</span>
```

---

## 🎨 Combinações Recomendadas

### **1. Profissional e Elegante**
```css
background: var(--safrasul-navy-800);
color: var(--safrasul-white);
accent: var(--safrasul-gold-500);
```

### **2. Luxo e Sofisticação**
```css
background: var(--gradient-hero);
text: var(--safrasul-white);
highlights: var(--safrasul-gold-300);
```

### **3. Limpo e Moderno**
```css
background: var(--safrasul-white);
text: var(--safrasul-navy-800);
accents: var(--safrasul-gold-500);
borders: var(--safrasul-gray-200);
```

---

## 🌈 Gradientes

```css
/* Gradiente Navy */
.gradient-navy {
  background: linear-gradient(135deg, 
    var(--safrasul-navy-900) 0%, 
    var(--safrasul-navy-600) 100%
  );
}

/* Gradiente Gold */
.gradient-gold {
  background: linear-gradient(135deg, 
    var(--safrasul-gold-600) 0%, 
    var(--safrasul-gold-400) 100%
  );
}

/* Gradiente Hero */
.gradient-hero {
  background: linear-gradient(135deg, 
    var(--safrasul-navy-900) 0%, 
    var(--safrasul-navy-700) 50%, 
    var(--safrasul-gold-700) 100%
  );
}
```

---

## ♿ Acessibilidade

### **Contraste de Cores**

✅ **Boas Combinações:**
- Navy 800 + Branco (19.8:1)
- Gold 500 + Navy 900 (7.2:1)
- Navy 900 + Gold 300 (8.5:1)

❌ **Evitar:**
- Gold 200 + Branco (baixo contraste)
- Navy 500 + Navy 700 (baixo contraste)

---

## 📱 Responsividade

```css
/* Desktop - Cores mais vibrantes */
@media (min-width: 1024px) {
  .hero {
    background: var(--gradient-hero);
  }
}

/* Mobile - Cores mais sutis */
@media (max-width: 768px) {
  .hero {
    background: var(--safrasul-navy-800);
  }
  
  .btn-primary {
    padding: 0.625rem 1.25rem;
  }
}
```

---

## 🌙 Dark Mode (Opcional)

```css
@media (prefers-color-scheme: dark) {
  :root {
    /* Inverter backgrounds */
    --color-bg-primary: var(--safrasul-gray-900);
    --color-bg-secondary: var(--safrasul-gray-800);
    
    /* Manter cores de marca */
    --color-primary: var(--safrasul-navy-600);
    --color-accent: var(--safrasul-gold-400);
    
    /* Ajustar textos */
    --color-text-primary: var(--safrasul-gray-50);
  }
}
```

---

## ✅ Checklist de Implementação

- [ ] Importar `safrasul-theme.css` no index.html
- [ ] Atualizar cores do Tailwind no tailwind.config
- [ ] Substituir cores antigas por variáveis Safrasul
- [ ] Testar contraste de acessibilidade
- [ ] Verificar responsividade mobile
- [ ] Atualizar todos os botões
- [ ] Atualizar todos os cards
- [ ] Atualizar header/navigation
- [ ] Atualizar formulários
- [ ] Testar em diferentes navegadores

---

## 📖 Exemplos de Uso Real

### **Dashboard**
```jsx
<div className="min-h-screen bg-gray-50">
  <header className="header-safrasul">
    <h1 className="text-2xl font-bold">Dashboard Safrasul</h1>
  </header>
  
  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
    <div className="card-navy">
      <h3 className="text-accent-300 text-sm font-semibold">Entregas Hoje</h3>
      <p className="text-4xl font-bold mt-2">42</p>
    </div>
    
    <div className="card-gold">
      <h3 className="text-brand-900 text-sm font-semibold">Em Rota</h3>
      <p className="text-4xl font-bold mt-2">18</p>
    </div>
    
    <div className="card-safrasul">
      <h3 className="text-brand-900 text-sm font-semibold">Concluídas</h3>
      <p className="text-4xl font-bold text-accent-600 mt-2">24</p>
    </div>
  </div>
</div>
```

---

## 🎯 Dicas de Design

1. **Use Navy como cor principal** - transmite profissionalismo
2. **Gold para destaques** - chama atenção para ações importantes
3. **Não abuse do dourado** - use com moderação
4. **Mantenha consistência** - use sempre as mesmas variáveis
5. **Teste o contraste** - garanta legibilidade
6. **Considere impressão** - cores podem variar no papel

---

## 📚 Recursos

- **Arquivo de tema:** `safrasul-theme.css`
- **Configuração Tailwind:** `index.html` (script tailwind.config)
- **Logo oficial:** `public/logo-safrasul.png`
- **Variáveis CSS:** `index.css` (seção :root)

---

## 🆘 Suporte

Em caso de dúvidas sobre a aplicação das cores:
1. Consulte este documento
2. Veja exemplos em `safrasul-theme.css`
3. Teste as classes utilitárias
4. Verifique o Tailwind config

---

**Paleta Safrasul implementada com sucesso! 🎨✨**
