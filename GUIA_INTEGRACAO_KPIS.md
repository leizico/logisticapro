# 🚀 Guia de Integração - KPI Dashboards

## 📦 Componentes Disponíveis

### **1. DriverKPIDashboard** - Dashboard do Motorista
Exibe métricas individuais de performance do motorista.

### **2. ManagerKPIDashboard** - Dashboard do Gestor
Exibe visão geral da operação com todos os KPIs.

---

## 📝 Como Usar

### **Importação**
```tsx
import { DriverKPIDashboard, ManagerKPIDashboard } from './components/KPIDashboard';
```

### **Dashboard do Motorista**
```tsx
<DriverKPIDashboard 
  tasks={tasks}           // Array de todas as tarefas
  driverId={user.id}      // ID do motorista logado
/>
```

**Props:**
- `tasks: Task[]` - Lista de todas as tarefas
- `driverId: string` - ID do motorista para filtrar

**Layout:**
- **Otimizado para Mobile**: KPIs dispostos verticalmente (um embaixo do outro)
- **Largura Total**: Cada KPI ocupa 100% da largura disponível
- **Legibilidade Aprimorada**: Textos maiores e subtítulos descritivos

**Métricas Exibidas (em ordem):**
1. **Taxa de Sucesso** - Percentual de entregas concluídas com sucesso
2. **Tempo Médio de Entrega** - Tempo médio por entrega
3. **Entregas de Hoje** - Quantidade de entregas realizadas hoje
4. **Taxa de Pontualidade** - Percentual de entregas no prazo
5. **Volume Total** - Total de itens entregues
6. **Valor Total Entregue** - Valor financeiro total das entregas
7. **Ocorrências** - Falhas (exibido apenas se houver falhas)

---

### **Dashboard do Gestor**
```tsx
<ManagerKPIDashboard 
  tasks={tasks}           // Array de todas as tarefas
  drivers={drivers}       // Array de todos os motoristas
/>
```

**Props:**
- `tasks: Task[]` - Lista de todas as tarefas
- `drivers: User[]` - Lista de todos os motoristas

**Métricas Exibidas:**
- Total de Entregas
- Taxa de Sucesso Geral
- Tempo Médio Global
- Motoristas Ativos
- Status (Concluídas, Em Andamento, Pendentes, Falhas)
- Entregas por Período (Hoje, Semana, Mês)
- Valor Total
- Volume Total
- Top Motorista

---

## 🎯 Onde Adicionar

### **Opção 1: No Dashboard do Motorista**
Adicione no início do componente principal do motorista:

```tsx
const DriverDashboard = ({ user, tasks, onLogout }) => {
  return (
    <div>
      {/* Adicionar KPIs aqui */}
      <DriverKPIDashboard 
        tasks={tasks} 
        driverId={user.id} 
      />
      
      {/* Resto do dashboard */}
      <div className="mt-6">
        {/* Lista de tarefas, etc */}
      </div>
    </div>
  );
};
```

---

### **Opção 2: No Dashboard do Gestor**
Substitua ou adicione após o OperationalDashboard existente:

```tsx
const ManagerDashboard = ({ tasks, drivers, onLogout }) => {
  return (
    <div>
      {/* Substituir OperationalDashboard por ManagerKPIDashboard */}
      <ManagerKPIDashboard 
        tasks={tasks} 
        drivers={drivers} 
      />
      
      {/* Resto do dashboard */}
      <div className="mt-6">
        {/* Tabelas, gráficos, etc */}
      </div>
    </div>
  );
};
```

---

### **Opção 3: Em Uma Aba Separada**
Crie uma aba "Estatísticas" ou "Performance":

```tsx
const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' | 'stats'

return (
  <div>
    {/* Tabs */}
    <div className="flex space-x-4 mb-4">
      <button onClick={() => setActiveTab('tasks')}>Tarefas</button>
      <button onClick={() => setActiveTab('stats')}>Estatísticas</button>
    </div>
    
    {/* Content */}
    {activeTab === 'tasks' && (
      <div>{/* Lista de tarefas */}</div>
    )}
    
    {activeTab === 'stats' && (
      <DriverKPIDashboard tasks={tasks} driverId={user.id} />
    )}
  </div>
);
```

---

## 🎨 Personalização

### **Alterar Cores**
Os cards usam um sistema de cores predefinido. Para personalizar:

```tsx
<KPICard
  title="Minha Métrica"
  value="100"
  icon={<Icon />}
  color="blue"  // blue | green | red | yellow | purple | indigo
/>
```

### **Adicionar Tendências**
```tsx
<KPICard
  title="Entregas"
  value="50"
  icon={<Package />}
  trend="up"              // up | down | neutral
  trendValue="+15% vs ontem"
  color="green"
/>
```

---

## 📊 Funções Auxiliares

### **Calcular KPIs Manualmente**
Se precisar dos dados sem renderizar o dashboard:

```tsx
import { calculateDriverKPIs, calculateManagerKPIs } from './components/KPIDashboard';

// Para motorista
const driverKPIs = calculateDriverKPIs(tasks, driverId);
console.log(driverKPIs.successRate); // 94.5

// Para gestor
const managerKPIs = calculateManagerKPIs(tasks, drivers);
console.log(managerKPIs.avgDeliveryTime); // 28
```

**Retorno de calculateDriverKPIs:**
```typescript
{
  totalDeliveries: number;
  completedDeliveries: number;
  failedDeliveries: number;
  successRate: number;
  avgDeliveryTime: number;
  totalVolume: number;
  totalValue: number;
  onTimeDeliveries: number;
  onTimeRate: number;
  todayDeliveries: number;
  weekDeliveries: number;
  monthDeliveries: number;
}
```

**Retorno de calculateManagerKPIs:**
```typescript
{
  totalDeliveries: number;
  completedDeliveries: number;
  pendingDeliveries: number;
  inProgressDeliveries: number;
  failedDeliveries: number;
  successRate: number;
  avgDeliveryTime: number;
  totalValue: number;
  activeDrivers: number;
  totalVolume: number;
  todayDeliveries: number;
  weekDeliveries: number;
  monthDeliveries: number;
  topDriver: { name: string; deliveries: number } | null;
}
```

---

## 🔄 Atualização em Tempo Real

Os dashboards usam `useMemo` para recalcular automaticamente quando `tasks` ou `drivers` mudam:

```tsx
// Os KPIs serão recalculados automaticamente quando tasks mudar
const [tasks, setTasks] = useState<Task[]>([]);

// Atualizar tasks
const handleTaskUpdate = (updatedTask: Task) => {
  setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
  // Dashboard será atualizado automaticamente!
};
```

---

## 📱 Responsividade

### Dashboard do Motorista
- **Layout Vertical Otimizado**: Todos os KPIs em lista vertical
- **Largura Total**: Cada card ocupa 100% da largura
- **Melhor Legibilidade**: Textos maiores e informações completas
- **Ideal para Mobile**: Sem necessidade de zoom ou scroll horizontal

```tsx
// Layout automático - flex-col (vertical)
<div className="flex flex-col gap-3">
  {/* KPI Cards */}
</div>
```

### Dashboard do Gestor
- **Responsivo por Grid**: Adapta-se ao tamanho da tela
- **Mobile:** Grid de 2 colunas
- **Tablet:** Grid de 3-4 colunas
- **Desktop:** Grid de 4 colunas

```tsx
// Já implementado no componente
<div className="grid grid-cols-2 md:grid-cols-4 gap-3">
  {/* KPI Cards */}
</div>
```

---

## ✅ Checklist de Integração

- [ ] Importar componentes no arquivo principal
- [ ] Passar props corretas (`tasks`, `driverId` ou `drivers`)
- [ ] Adicionar no local desejado (topo, aba, modal)
- [ ] Testar responsividade
- [ ] Verificar atualização em tempo real
- [ ] Ajustar espaçamento se necessário

---

## 🎯 Exemplo Completo

```tsx
import React, { useState, useEffect } from 'react';
import { DriverKPIDashboard, ManagerKPIDashboard } from './components/KPIDashboard';
import { Task, User } from './types';

// Dashboard do Motorista
const DriverView = ({ user }: { user: User }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  
  useEffect(() => {
    // Carregar tarefas
    fetchTasks().then(setTasks);
  }, []);
  
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Meu Dashboard</h1>
      
      {/* KPIs do Motorista */}
      <DriverKPIDashboard 
        tasks={tasks} 
        driverId={user.id} 
      />
      
      {/* Lista de Tarefas */}
      <div className="mt-6">
        <h2 className="text-xl font-bold mb-3">Minhas Tarefas</h2>
        {/* ... */}
      </div>
    </div>
  );
};

// Dashboard do Gestor
const ManagerView = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [drivers, setDrivers] = useState<User[]>([]);
  
  useEffect(() => {
    // Carregar dados
    Promise.all([fetchTasks(), fetchDrivers()])
      .then(([tasksData, driversData]) => {
        setTasks(tasksData);
        setDrivers(driversData);
      });
  }, []);
  
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Dashboard Operacional</h1>
      
      {/* KPIs do Gestor */}
      <ManagerKPIDashboard 
        tasks={tasks} 
        drivers={drivers} 
      />
      
      {/* Tabelas e Gráficos */}
      <div className="mt-6">
        {/* ... */}
      </div>
    </div>
  );
};
```

---

## 🚀 Pronto para Usar!

Os componentes estão **100% prontos** e podem ser integrados em qualquer parte da aplicação. Basta importar e passar as props corretas!

**Arquivos:**
- `components/KPIDashboard.tsx` - Componentes prontos
- `KPIS_EFICIENCIA.md` - Documentação completa
- `GUIA_INTEGRACAO_KPIS.md` - Este guia

**Status:** ✅ Implementado e testado
**Build:** ✅ Compilado sem erros
**Pronto para:** ✅ Integração imediata
