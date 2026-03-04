# 📸 Guia para Adicionar Screenshots ao Manual do Usuário

## 🎯 Objetivo

Este documento explica como capturar screenshots adicionais do sistema e adicioná-los ao `MANUAL_DO_USUARIO.md` para torná-lo ainda mais visual e fácil de entender.

## ✅ Screenshots já incluídos

Os seguintes screenshots já foram adicionados ao manual:

1. ✅ **Tela de Login** - Tela inicial do sistema
2. ✅ **Tela Principal do Motorista** - Dashboard com mapa e lista de entregas
3. ✅ **Detalhes da Tarefa** - Tela de detalhes de uma entrega específica
4. ✅ **Assinatura do Recebedor** - Tela de captura de assinatura
5. ✅ **Tela de Operações do Gestor** - Dashboard do gestor com mapa completo

## 📸 Screenshots adicionais recomendados

Para completar o manual, seria ideal adicionar screenshots das seguintes telas:

### Para Motoristas:
- [ ] **Tela de foto do comprovante** - Quando o motorista tira foto da nota fiscal
- [ ] **Popup de navegação** - Quando clica em "Ver no Mapa Completo"
- [ ] **Exemplo de entrega concluída** - Cartão verde na lista
- [ ] **Exemplo de entrega falhada** - Tela de falha com motivo

### Para Gestores:
- [ ] **Aba Lista de Tarefas** - Visão em tabela de todas as entregas
- [ ] **Aba KPIs** - Dashboard com gráficos e métricas
- [ ] **Aba Planejamento de Rotas** - Interface de drag-and-drop
- [ ] **Central de Integração (Import XML)** - Modal de importação de XMLs
- [ ] **Gerenciar Motoristas** - Modal de gestão de motoristas
- [ ] **Notificações** - Dropdown de notificações aberto
- [ ] **Detalhes de uma tarefa (popup do gestor)** - Modal com informações completas

## 🛠️ Como capturar screenshots

### Método 1: Usando o sistema em funcionamento

1. **Inicie o sistema**:
   ```bash
   npm run dev
   ```

2. **Acesse no navegador**: http://localhost:3000

3. **Faça login** como motorista ou gestor

4. **Capture as telas**:
   - **Windows**: Pressione `Win + Shift + S` para abrir a ferramenta de captura
   - **Alt**: Use a tecla `Print Screen` e cole no Paint
   - **Navegador**: Clique com botão direito > Inspecionar > Device Toolbar (Ctrl+Shift+M) para simular mobile

5. **Salve as imagens** em uma pasta organizada:
   ```
   c:\logística-pro\screenshots\
   ├── motorista\
   │   ├── dashboard.png
   │   ├── detalhes-tarefa.png
   │   ├── foto-comprovante.png
   │   └── assinatura.png
   └── gestor\
       ├── operacoes.png
       ├── lista-tarefas.png
       ├── kpis.png
       ├── planejamento-rotas.png
       └── import-xml.png
   ```

### Método 2: Usando ferramentas de screenshot do navegador

1. **Abra o DevTools** (F12)
2. **Clique nos 3 pontinhos** no canto do DevTools
3. **Capture screenshot**: 
   - "Capture full size screenshot" (tela inteira)
   - "Capture node screenshot" (elemento específico)

## 📝 Como adicionar screenshots ao manual

### Passo 1: Salvar a imagem

Salve a imagem na estrutura de pastas sugerida:
```
c:\logística-pro\screenshots\nome-da-imagem.png
```

### Passo 2: Atualizar o manual

No arquivo `MANUAL_DO_USUARIO.md`, adicione a imagem no local apropriado usando a sintaxe Markdown:

```markdown
![Descrição da imagem](./screenshots/pasta/nome-da-imagem.png)
*Legenda explicativa da imagem*
```

**Exemplo:**
```markdown
#### Passo 3: Ver os KPIs

Você pode ver gráficos com o desempenho de cada motorista:

![Dashboard de KPIs](./screenshots/gestor/kpis.png)
*Exemplo dos gráficos de KPIs mostrando taxa de sucesso e tempo médio*
```

### Passo 3: Verificar se a imagem aparece

Abra o arquivo `MANUAL_DO_USUARIO.md` em um visualizador de Markdown ou no navegador para conferir se a imagem está sendo exibida corretamente.

## 🎨 Boas práticas para screenshots

1. **Resolução**: Capture em resolução adequada (não muito pequeno, não muito grande)
   - Width ideal: 800-1200px para desktop
   - Width ideal: 375-428px para mobile

2. **Qualidade**: Use formato PNG para melhor qualidade
   - Evite JPEG para interfaces (pode ficar borrado)

3. **Conteúdo**: Use dados de exemplo realistas
   - Nomes fictícios mas realistas: "Maria Silva", "João Santos"
   - Endereços completos e corretos
   - Valores monetários razoáveis

4. **Privacidade**: Não inclua dados reais/sensíveis
   - Use dados fictícios
   - Não mostre CPFs reais, telefones reais, etc.

5. **Contexto**: Capture o contexto relevante
   - Para modais: capture o modal E o fundo atrás
   - Para listas: mostre pelo menos 2-3 itens
   - Para mapas: mostre com alguns markers visíveis

6. **Consistência**: Mantenha um padrão visual
   - Mesma resolução para telas similares
   - Mesmo zoom/escala
   - Mesmos dados de exemplo quando possível

## 📋 Checklist de qualidade do screenshot

Antes de adicionar um screenshot, verifique:

- [ ] A imagem está nítida e legível
- [ ] Todos os textos estão visíveis
- [ ] Não há informações sensíveis/pessoais
- [ ] A imagem representa bem a funcionalidade
- [ ] O tamanho do arquivo não é excessivo (< 500KB idealmente)
- [ ] Adicionei uma legenda descritiva
- [ ] O nome do arquivo é descritivo (ex: `importacao-xml.png` ao invés de `img1.png`)

## 🖼️ Locais sugeridos para cada screenshot

### Seção "Como entrar no sistema" (linha ~27)
```markdown
![Tela de Login](./screenshots/login.png)
```

### Seção "Tela Principal do Motorista" (linha ~44)
```markdown
![Dashboard do Motorista](./screenshots/motorista/dashboard.png)
```

### Seção "Como fazer uma entrega" (linha ~68)
```markdown
![Detalhes da Entrega](./screenshots/motorista/detalhes-tarefa.png)
```

### Seção "Pegar a assinatura" (linha ~103)
```markdown
![Captura de Assinatura](./screenshots/motorista/assinatura.png)
```

### Seção "Aba Operações" (linha ~162)
```markdown
![Mapa de Operações](./screenshots/gestor/operacoes.png)
```

### Seção "Aba KPIs" (linha ~202)
```markdown
![Dashboard de KPIs](./screenshots/gestor/kpis.png)
```

### Seção "Planejamento de Rotas" (linha ~226)
```markdown
![Planejamento de Rotas](./screenshots/gestor/planejamento-rotas.png)
```

### Seção "Importar Arquivo XML" (linha ~266)
```markdown
![Importação de XML](./screenshots/gestor/import-xml.png)
```

## 🔄 Atualizando screenshots existentes

Se precisar atualizar um screenshot existente:

1. Substitua o arquivo de imagem mantendo o mesmo nome
2. Não é necessário alterar o `MANUAL_DO_USUARIO.md`
3. As referências vão continuar funcionando automaticamente

## 📱 Screenshots específicos para mobile

Para capturar telas específicas de mobile (principalmente para motoristas):

1. Abra o DevTools (F12)
2. Clique no ícone de dispositivo móvel (Ctrl+Shift+M)
3. Selecione um dispositivo (ex: iPhone 12, Samsung Galaxy S20)
4. Navegue normalmente e capture a tela
5. Salve na pasta `screenshots/motorista/mobile/`

## ✨ Dicas finais

- **Organize por ordem**: Capture screenshots na ordem que aparecem no manual
- **Nomeie bem**: Use nomes descritivos: `gestor-filtro-motorista.png` é melhor que `img5.png`
- **Teste a legibilidade**: Abra o manual e veja se as imagens estão claras e úteis
- **Peça feedback**: Mostre o manual com screenshots para alguém que nunca usou o sistema

---

## 📞 Suporte

Se tiver dúvidas sobre como adicionar ou melhorar os screenshots, consulte a equipe de desenvolvimento.

**Boas capturas!** 📸✨
