# 📦 Campo Número da Carga - Controle de Expedição

## 🎯 Objetivo

Implementar campo **alfanumérico** `numero_carga` (loadNumber) para permitir o controle de expedição e cruzamento de informações entre a expedição e as entregas.

---

## ✅ Implementação Completa

### **1. Banco de Dados** ✅

**Coluna Adicionada:**
```sql
ALTER TABLE tarefas 
ADD COLUMN numero_carga VARCHAR(100) NULL;

CREATE INDEX idx_numero_carga ON tarefas(numero_carga);
```

**Características:**
- ✅ Tipo: `VARCHAR(100)` - Suporta até 100 caracteres
- ✅ Nullable: Sim - Campo opcional
- ✅ Índice criado para otimizar buscas
- ✅ Alfanumérico - Aceita letras, números e caracteres especiais

---

### **2. TypeScript (types.ts)** ✅

**Interface Task Atualizada:**
```typescript
export interface Task {
  // ... outros campos
  loadNumber?: string; // Número ou nome da carga para controle de expedição
}
```

---

### **3. Backend (server.js)** ✅

**Mapeamento (mapTask):**
```javascript
const mapTask = (row, items) => ({
  // ... outros campos
  loadNumber: row.numero_carga || undefined
});
```

**Endpoint POST /api/tasks:**
```javascript
INSERT INTO tarefas (..., numero_carga)
VALUES (..., ?)

// Parâmetros incluem: t.loadNumber
```

---

### **4. Frontend - Modal de Importação** ✅

**Estado Adicionado:**
```typescript
const [loadNumber, setLoadNumber] = useState('');
```

**Campo de Input:**
```tsx
<div className="mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
  <label htmlFor="load-number" className="block text-sm font-bold text-slate-700 mb-2">
    Passo 2: Número/Nome da Carga (Opcional)
  </label>
  <input
    id="load-number"
    type="text"
    value={loadNumber}
    onChange={(e) => setLoadNumber(e.target.value)}
    placeholder="Ex: CARGA-2024-001 ou Expedição SP"
    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
    maxLength={100}
  />
  <p className="text-xs text-slate-500 mt-1">
    Informe o número ou nome da carga para controle de expedição. 
    Este campo ajudará a cruzar informações entre expedição e entregas.
  </p>
</div>
```

**Processamento:**
```typescript
const processed = parsedTasks.map(t => ({
  ...t,
  loadNumber: loadNumber || undefined, // Adiciona número da carga
}));
```

---

## 🔄 Fluxo de Uso

### **Passo a Passo - Importação com Número da Carga:**

1. **Gestor abre modal de importação**
   - Clica em "Importar Dados" ou similar

2. **Passo 1: Seleciona o motorista**
   - Escolhe qual motorista receberá as tarefas

3. **Passo 2: Informa número da carga (NOVO!)**
   - Campo opcional
   - Exemplos:
     - `CARGA-2024-001`
     - `Expedição SP 11/12`
     - `ROMANEIO-456`
     - `Lote A`

4. **Passo 3: Importa os arquivos**
   - XML, CSV ou JSON
   - Todas as tarefas importadas receberão o mesmo `loadNumber`

5. **Sistema salva as tarefas**
   - Cada tarefa fica vinculada ao número da carga
   - Permite rastreamento e cruzamento de dados

---

## 📊 Casos de Uso

### **Caso 1: Controle de Expedição**
```
Expedição prepara carga: CARGA-2024-123
↓
Gestor importa NFes com loadNumber: "CARGA-2024-123"
↓
Todas as entregas ficam vinculadas à carga
↓
Possível cruzar dados: Expedição ↔ Entregas
```

### **Caso 2: Múltiplas Cargas no Mesmo Dia**
```
Manhã:  loadNumber = "CARGA-MANHA-001"
Tarde:  loadNumber = "CARGA-TARDE-002"
Noite:  loadNumber = "CARGA-NOITE-003"
```

### **Caso 3: Rastreamento por Região**
```
loadNumber = "EXP-SP-ZONA-LESTE"
loadNumber = "EXP-RJ-CENTRO"
loadNumber = "EXP-MG-SUL"
```

---

## 🎨 Interface do Usuário

### **Modal de Importação - Estrutura Atualizada:**

```
┌─────────────────────────────────────────┐
│  Central de Integração                  │
├─────────────────────────────────────────┤
│                                         │
│  Passo 1: Atribuir Carga para Motorista│
│  [Dropdown: Selecione motorista...]     │
│                                         │
│  Passo 2: Número/Nome da Carga (Opcional)│
│  [Input: Ex: CARGA-2024-001...]         │
│  ℹ️ Informe o número ou nome da carga   │
│     para controle de expedição          │
│                                         │
│  Passo 3: Arraste os arquivos aqui     │
│  [Área de upload...]                    │
│                                         │
└─────────────────────────────────────────┘
```

---

## 🔍 Consultas e Relatórios Futuros

### **Exemplos de Queries Úteis:**

**1. Listar todas as entregas de uma carga:**
```sql
SELECT * FROM tarefas 
WHERE numero_carga = 'CARGA-2024-001';
```

**2. Status de uma carga:**
```sql
SELECT 
  numero_carga,
  COUNT(*) as total,
  SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as concluidas,
  SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pendentes
FROM tarefas
WHERE numero_carga = 'CARGA-2024-001'
GROUP BY numero_carga;
```

**3. Tempo médio de entrega por carga:**
```sql
SELECT 
  numero_carga,
  AVG(tempo_entrega_minutos) as tempo_medio,
  COUNT(*) as total_entregas
FROM tarefas
WHERE numero_carga IS NOT NULL 
  AND tempo_entrega_minutos IS NOT NULL
GROUP BY numero_carga;
```

---

## 📈 Benefícios

### **1. Rastreabilidade**
- ✅ Vínculo direto entre expedição e entregas
- ✅ Histórico completo por carga
- ✅ Auditoria facilitada

### **2. Controle Operacional**
- ✅ Acompanhamento em tempo real
- ✅ Identificação rápida de problemas
- ✅ Cruzamento de dados expedição ↔ entrega

### **3. Relatórios e Análises**
- ✅ Performance por carga
- ✅ Tempo médio de entrega por expedição
- ✅ Taxa de sucesso por carga

### **4. Integração Futura**
- ✅ Preparado para sistema de expedição
- ✅ API pronta para consultas
- ✅ Dados estruturados para BI

---

## 🧪 Testes Recomendados

### **Teste 1: Importação com Número da Carga**
1. Abrir modal de importação
2. Selecionar motorista
3. Informar: `CARGA-TEST-001`
4. Importar XML
5. **Verificar:** Tarefa salva com `loadNumber = "CARGA-TEST-001"`

### **Teste 2: Importação sem Número da Carga**
1. Abrir modal de importação
2. Selecionar motorista
3. **Deixar campo vazio**
4. Importar XML
5. **Verificar:** Tarefa salva com `loadNumber = null`

### **Teste 3: Caracteres Especiais**
1. Informar: `CARGA-2024/12-SP_ZONA-LESTE`
2. Importar
3. **Verificar:** Aceita caracteres especiais

### **Teste 4: Limite de Caracteres**
1. Informar texto com 100 caracteres
2. **Verificar:** Aceita até 100
3. Tentar digitar mais
4. **Verificar:** Bloqueia após 100

---

## 📝 Exemplos de Números de Carga

### **Formatos Sugeridos:**

**Por Data:**
- `CARGA-2024-12-11`
- `EXP-11122024`

**Por Sequência:**
- `CARGA-001`
- `CARGA-002`
- `ROMANEIO-456`

**Por Região:**
- `SP-ZONA-LESTE-001`
- `RJ-CENTRO-002`

**Por Turno:**
- `MANHA-001`
- `TARDE-002`
- `NOITE-003`

**Combinado:**
- `CARGA-2024-12-11-SP-MANHA`
- `EXP-SP-ZL-001-11DEC`

---

## ✅ Status da Implementação

- ✅ Banco de dados atualizado
- ✅ Migração executada com sucesso
- ✅ Tipos TypeScript atualizados
- ✅ Backend mapeando e salvando
- ✅ Interface de importação com campo
- ✅ Validação de tamanho (max 100 chars)
- ✅ Build compilado sem erros
- ✅ **100% Pronto para uso!**

---

## 🚀 Próximos Passos Sugeridos

### **Fase 2 - Visualização:**
1. Exibir `loadNumber` na lista de tarefas do gestor
2. Filtro por número de carga
3. Badge visual com número da carga

### **Fase 3 - Relatórios:**
1. Dashboard de cargas
2. Status consolidado por carga
3. Tempo médio por carga

### **Fase 4 - Integração:**
1. API para sistema de expedição
2. Webhook de atualização de status
3. Sincronização bidirecional

---

## 📁 Arquivos Criados/Modificados

- ✅ `backend/add_load_number_column.sql` - Script SQL
- ✅ `backend/add_load_number_migration.js` - Migração Node.js
- ✅ `types.ts` - Interface Task atualizada
- ✅ `backend/server.js` - Mapeamento e INSERT
- ✅ `App.tsx` - Interface de importação

---

## 🎉 Resultado Final

O campo **número da carga** foi implementado com sucesso! Agora o gestor pode informar o número ou nome da carga durante a importação, permitindo:

- ✅ Controle de expedição
- ✅ Rastreabilidade completa
- ✅ Cruzamento de dados
- ✅ Relatórios por carga
- ✅ Integração futura com sistema de expedição

**O sistema está preparado para o controle completo de expedição e entregas!** 📦🚚✅
