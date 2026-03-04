import React, { useState, useEffect } from 'react';
import { DataService } from '../services/dataService';
import { GeminiService } from '../services/geminiService';
import { Task, User, Notification, TaskStatus } from '../types';
import { OperationalDashboard } from './OperationalDashboard';
import { NotificationBell } from './NotificationBell';
import { DriverManager } from './DriverManager';
import { ManagerTaskDetailModal } from './ManagerTaskDetailModal';
import { ImportModal } from './ImportModal';
import { RouteBuilder } from './RouteBuilder';
import { ExpeditionControl } from './ExpeditionControl';
import { ReportsModule } from './ReportsModule';
import { OperationsMap } from './OperationsMap';
import { CompanySettingsModal } from './CompanySettingsModal';
import {
  LayoutDashboard,
  LogOut,
  RefreshCw,
  PlayCircle,
  PauseCircle,
  Users,
  Search,
  List,
  Map as MapIcon,
  Maximize,
  Navigation,
  Database,
  ClipboardCheck,
  BarChart3,
  Filter,
  XCircle,
  Eye
} from 'lucide-react';

// Assuming these are extracted or will be extracted. 
// If FullScreenOperationsMapModal is not extracted yet, I'll need to define it or extract it too.
// Based on previous turn, FullScreenOperationsMapModal was NOT in the list of extracted components explicitly mentioned in summary 
// ("Extracted ImportHelpModal.tsx... ImportModal.tsx, DriverManagerModal.tsx, OperationsMap.tsx, NotificationBell.tsx, ManagerTaskDetailModal.tsx, MapZoomControls.tsx, DriverLiveMapModal.tsx, DriverDashboard.tsx, ItemProofModal.tsx, TaskDetail.tsx, AIAssistant.tsx").
// Wait, I should check if FullScreenOperationsMapModal exists in components.

export const ManagerDashboard = ({ user, tasks, onLogout, onImportData, onUpdateTasks, onBulkUpdate, onUpdateTask }: { user: User, tasks: Task[], onLogout: () => void, onImportData: (tasks: Task[], driver: User) => void, onUpdateTasks: (tasks: Task[]) => void, onBulkUpdate: (tasks: Task[]) => Promise<void>, onUpdateTask: (task: Task) => void }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [showDriverManager, setShowDriverManager] = useState(false);
  const [drivers, setDrivers] = useState<User[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [filters, setFilters] = useState({ driverId: 'all', status: 'all', priority: 'all', date: new Date().toISOString().split('T')[0] });
  const [isMapFullScreen, setIsMapFullScreen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showImport, setShowImport] = useState(false);
  const [showRouteBuilder, setShowRouteBuilder] = useState(false);
  const [showExpedition, setShowExpedition] = useState(false); // Novo Estado
  const [showReports, setShowReports] = useState(false);
  const [showCompanySettings, setShowCompanySettings] = useState(false);

  // Auto-refresh system
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date>(new Date());
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number>(30); // seconds
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);

  // Manual refresh function
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      const [updatedTasks, updatedDrivers, updatedNotifications] = await Promise.all([
        DataService.getTasks(),
        DataService.getDrivers(),
        DataService.getNotifications(user.id)
      ]);
      onUpdateTasks(updatedTasks);
      setDrivers(updatedDrivers);
      setNotifications(updatedNotifications);
      setLastRefreshTime(new Date());
      console.log('✅ Dashboard refreshed successfully');
    } catch (error) {
      console.error('❌ Error refreshing dashboard:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Initial data load
  useEffect(() => {
    DataService.getDrivers().then(setDrivers);
    DataService.getNotifications(user.id).then(setNotifications);
  }, []);

  // Auto-refresh timer
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const intervalId = setInterval(() => {
      console.log(`🔄 Auto - refresh triggered(interval: ${autoRefreshInterval}s)`);
      handleManualRefresh();
    }, autoRefreshInterval * 1000);

    return () => clearInterval(intervalId);
  }, [autoRefreshInterval, autoRefreshEnabled]);

  const refreshDrivers = () => DataService.getDrivers().then(setDrivers);

  const filteredTasks = tasks.filter(t => {
    const searchMatch = (
      t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.driverName && t.driverName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.nfeNumber && t.nfeNumber.includes(searchTerm)) ||
      t.address.street.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const driverMatch = filters.driverId === 'all' || t.driverId === filters.driverId || (filters.driverId === 'unassigned' && !t.driverId);
    const statusMatch = filters.status === 'all' || t.status === filters.status;
    const priorityMatch = filters.priority === 'all' || t.priority === filters.priority;

    return searchMatch && driverMatch && statusMatch && priorityMatch;
  }).sort((a, b) => new Date(b.scheduledTime).getTime() - new Date(a.scheduledTime).getTime());

  const handleOptimizeRoute = async () => {
    setIsOptimizing(true);

    const getCurrentLocation = (): Promise<{ lat: number; lng: number }> => {
      return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          return reject(new Error("Geolocalização não é suportada pelo navegador."));
        }
        navigator.geolocation.getCurrentPosition(
          (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
          (error) => reject(error),
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      });
    };

    let startLocation: { lat: number, lng: number } | undefined;
    try {
      startLocation = await getCurrentLocation();
      console.log("Otimizando a partir da localização do gestor:", startLocation);
    } catch (error) {
      console.warn("Não foi possível obter a localização do gestor:", error);
      alert("Não foi possível obter sua localização. A rota será otimizada a partir da base padrão.");
    }

    const todoTasks = tasks.filter(t => t.status === TaskStatus.PENDING || t.status === TaskStatus.IN_PROGRESS);
    const otherTasks = tasks.filter(t => t.status === TaskStatus.COMPLETED || t.status === TaskStatus.FAILED || t.status === TaskStatus.PARTIAL);

    if (todoTasks.length > 1) {
      const optimizedIds = await GeminiService.optimizeRoute(todoTasks, startLocation);
      const reorderedTodo = optimizedIds
        .map(id => todoTasks.find(t => t.id === id))
        .filter((t): t is Task => !!t);
      const missing = todoTasks.filter(t => !optimizedIds.includes(t.id));
      onUpdateTasks([...reorderedTodo, ...missing, ...otherTasks]);
      alert('Rota otimizada com sucesso via IA!');
    } else {
      alert('Não há tarefas pendentes suficientes para otimizar.');
    }
    setIsOptimizing(false);
  };

  const handleAssignTask = (taskId: string, driverId: string) => {
    const driver = drivers.find(d => d.id === driverId);
    if (!driver && driverId !== '') return;

    const updatedTasks = tasks.map(t =>
      t.id === taskId ? { ...t, driverId: driver ? driver.id : undefined, driverName: driver ? driver.name : undefined } : t
    );
    onUpdateTasks(updatedTasks);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleNotificationClick = (notif: Notification) => {
    const task = tasks.find(t => t.id === notif.taskId);
    if (task) {
      setSelectedTask(task);
    }
  };

  const handleMarkAllNotificationsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    DataService.saveNotifications(updated);
  };

  const openGoogleMapsRoute = () => {
    const waypoints = filteredTasks
      .filter(t => t.status !== TaskStatus.COMPLETED && t.status !== TaskStatus.PARTIAL && t.address.lat && t.address.lng)
      .map(t => `${t.address.lat},${t.address.lng} `)
      .join('|');

    if (!waypoints) {
      alert("Não há pontos de entrega pendentes para roteirizar.");
      return;
    }

    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=My+Location&destination=${waypoints}`;
    window.open(googleMapsUrl, '_blank');
  };

  // Inline definition for FullScreenOperationsMapModal if it doesn't exist
  // Or I can extract it to a separate file. Let's assume I'll extract it to a separate file or it's just OperationsMap in a modal.
  // Actually, looking at the code in App.tsx:
  // {isMapFullScreen && <FullScreenOperationsMapModal ... />}
  // It seems I need to create this component too if it's not already there.

  return (
    <div className="flex flex-col h-full bg-slate-100">
      <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 md:py-4 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center space-x-2 md:space-x-3">
          <div className="bg-brand-600 p-1.5 md:p-2 rounded-lg"><LayoutDashboard className="w-5 h-5 md:w-6 md:h-6 text-white" /></div>
          <div>
            <h1 className="font-bold text-base md:text-xl text-slate-800">Torre de Controle</h1>
            <p className="text-[10px] md:text-xs text-slate-500 hidden sm:block">Gestão de Operações Logísticas</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 md:space-x-4">
          <NotificationBell notifications={notifications} onNotificationClick={handleNotificationClick} onMarkAllRead={handleMarkAllNotificationsRead} />

          {/* Refresh Controls */}
          <div className="flex items-center gap-2 border-l pl-2 md:pl-4">
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-2 md:px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-brand-600 hover:bg-brand-50 disabled:opacity-50 transition-colors"
              title="Atualizar dados"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Atualizar</span>
            </button>

            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500">
              <button
                onClick={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
                className={`p-1 rounded ${autoRefreshEnabled ? 'text-green-600' : 'text-slate-400'}`}
                title={autoRefreshEnabled ? 'Auto-refresh ativo' : 'Auto-refresh desativado'}
              >
                {autoRefreshEnabled ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
              </button>
              <select
                value={autoRefreshInterval}
                onChange={(e) => setAutoRefreshInterval(Number(e.target.value))}
                className="text-xs border border-slate-300 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-brand-500"
                title="Intervalo de atualização"
              >
                <option value={10}>10s</option>
                <option value={30}>30s</option>
                <option value={60}>1min</option>
                <option value={120}>2min</option>
                <option value={300}>5min</option>
              </select>
            </div>
          </div>

          <button onClick={() => setShowDriverManager(true)} className="flex items-center space-x-2 text-sm font-medium text-slate-600 hover:text-brand-600">
            <Users className="w-5 h-5" /><span className="hidden md:inline">Gerenciar Usuários</span>
          </button>
          <span className="text-xs md:text-sm font-medium text-slate-600 border-l pl-2 md:pl-4 hidden sm:inline">Olá, {user.name.split(' ')[0]}</span>
          <button onClick={onLogout} className="text-slate-400 hover:text-red-600"><LogOut className="w-5 h-5" /></button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Operational Dashboard with KPIs */}
          <OperationalDashboard tasks={filteredTasks} />

          <div className="bg-white p-3 md:p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="Buscar..." className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="p-1 bg-slate-100 rounded-lg flex space-x-1">
                  <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 rounded-md flex items-center text-xs md:text-sm font-bold ${viewMode === 'list' ? 'bg-white shadow text-brand-600' : 'text-slate-500'}`}><List className="w-4 h-4 mr-1 md:mr-2" /><span className="hidden sm:inline">Lista</span></button>
                  <button onClick={() => setViewMode('map')} className={`px-3 py-1.5 rounded-md flex items-center text-xs md:text-sm font-bold ${viewMode === 'map' ? 'bg-white shadow text-brand-600' : 'text-slate-500'}`}><MapIcon className="w-4 h-4 mr-1 md:mr-2" /><span className="hidden sm:inline">Mapa</span></button>
                </div>
                {viewMode === 'map' && (
                  <>
                    <button onClick={() => setIsMapFullScreen(true)} className="px-2 md:px-3 py-1.5 rounded-md flex items-center text-xs md:text-sm font-bold text-slate-500 bg-slate-100 hover:bg-slate-200">
                      <Maximize className="w-4 h-4 mr-1 md:mr-2" /><span className="hidden sm:inline">Tela Cheia</span>
                    </button>
                    <button onClick={openGoogleMapsRoute} className="px-2 md:px-3 py-1.5 rounded-md flex items-center text-xs md:text-sm font-bold text-slate-500 bg-slate-100 hover:bg-slate-200">
                      <Navigation className="w-4 h-4 mr-1 md:mr-2" /><span className="hidden sm:inline">Google Maps</span>
                    </button>
                  </>
                )}
                    <button onClick={() => setShowRouteBuilder(true)} className="px-2 md:px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-lg shadow-sm flex items-center justify-center text-xs md:text-sm">
                  <Navigation className="w-4 h-4 mr-1 md:mr-2" /><span className="hidden sm:inline">Roteirizador</span>
                </button>
                <button onClick={() => setShowImport(true)} className="px-2 md:px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-lg shadow-sm flex items-center justify-center text-xs md:text-sm">
                  <Database className="w-4 h-4 mr-1 md:mr-2" /><span className="hidden sm:inline">Importar</span>
                </button>
                <button onClick={() => setShowExpedition(true)} className="px-2 md:px-4 py-2 bg-brand-700 hover:bg-brand-800 text-white font-bold rounded-lg shadow-sm flex items-center justify-center text-xs md:text-sm">
                  <ClipboardCheck className="w-4 h-4 mr-1 md:mr-2" /><span className="hidden sm:inline">Expedição</span>
                </button>
                <button onClick={() => setShowReports(true)} className="px-2 md:px-4 py-2 bg-brand-800 hover:bg-brand-900 text-white font-bold rounded-lg shadow-sm flex items-center justify-center text-xs md:text-sm">
                  <BarChart3 className="w-4 h-4 mr-1 md:mr-2" /><span className="hidden sm:inline">Relatórios</span>
                </button>
              </div>
            </div>
            <div className="flex flex-col md:flex-row gap-3 border-t border-slate-100 pt-4">
              <div className="flex items-center space-x-2 text-sm font-bold text-slate-600"><Filter className="w-4 h-4" /><span>Filtros:</span></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
                <input
                  type="date"
                  name="date"
                  value={filters.date}
                  onChange={handleFilterChange}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-sm text-slate-600"
                />
                <select name="driverId" value={filters.driverId} onChange={handleFilterChange} className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-sm text-slate-600">
                  <option value="all">Todos Usuários</option>
                  <option value="unassigned">Não Atribuído</option>
                  {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select name="status" value={filters.status} onChange={handleFilterChange} className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-sm text-slate-600">
                  <option value="all">Todos Status</option>
                  {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select name="priority" value={filters.priority} onChange={handleFilterChange} className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-sm text-slate-600">
                  <option value="all">Todas Prioridades</option>
                  <option value="ALTA">Alta</option><option value="NORMAL">Normal</option><option value="BAIXA">Baixa</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden" style={{ height: 'calc(100vh - 420px)', minHeight: '400px' }}>
            {viewMode === 'list' ? (
              <div className="overflow-auto h-full">
                <div className="min-w-[800px]">
                  <table className="w-full text-sm text-left text-slate-600">
                    <thead className="bg-slate-50 text-xs text-slate-700 uppercase font-bold sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-3">Status</th><th className="px-6 py-3">Cliente / NFe</th><th className="px-6 py-3">Usuário</th><th className="px-6 py-3">Prioridade</th><th className="px-6 py-3">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTasks.length === 0 ? (
                        <tr><td colSpan={5} className="text-center py-10 text-slate-400">Nenhum registro encontrado.</td></tr>
                      ) : (
                        filteredTasks.map((task) => (
                          <tr key={task.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setSelectedTask(task)}>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${task.status === TaskStatus.COMPLETED ? 'bg-green-100 text-green-700' : task.status === TaskStatus.PARTIAL ? 'bg-amber-100 text-amber-700' : task.status === TaskStatus.IN_PROGRESS ? 'bg-brand-100 text-brand-700' : task.status === TaskStatus.FAILED ? 'bg-red-100 text-red-700' : 'bg-slate-200 text-slate-600'}`}>{task.status}</span>
                            </td>
                            <td className="px-6 py-4 font-medium text-slate-900">
                              <div>{task.customerName}</div>
                              {task.nfeNumber && <div className="text-xs text-slate-500 font-mono mt-1">NFe: {task.nfeNumber}</div>}
                            </td>
                            <td className="px-6 py-4">
                              {!task.driverId ? (
                                <select onClick={e => e.stopPropagation()} onChange={(e) => handleAssignTask(task.id, e.target.value)} defaultValue="" className="text-xs p-1.5 rounded-md border-slate-300 focus:ring-brand-500 focus:border-brand-500 bg-white shadow-sm">
                                  <option value="" disabled>Atribuir...</option>
                                  {drivers.map(driver => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
                                </select>
                              ) : (
                                <div className="flex items-center space-x-2 group">
                                  <span className="bg-slate-200 text-slate-800 text-xs font-bold px-2 py-1 rounded-full border border-slate-300">
                                    {/* Fallback to lookup from drivers list if driverName is empty */}
                                    {task.driverName || drivers.find(d => d.id === task.driverId)?.name || 'Motorista Desconhecido'}
                                  </span>
                                  {/* Quick Unassign Button (Optional polish) */}
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleAssignTask(task.id, ''); }}
                                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity"
                                    title="Desatribuir"
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <select
                                onClick={e => e.stopPropagation()}
                                value={task.priority}
                                onChange={(e) => {
                                  const newPriority = e.target.value as 'ALTA' | 'NORMAL' | 'BAIXA';
                                  onUpdateTask({ ...task, priority: newPriority });
                                }}
                                className={`text-xs font-bold border-none bg-transparent focus:ring-0 cursor-pointer rounded px-2 py-1 ${task.priority === 'ALTA' ? 'text-red-600 bg-red-50 hover:bg-red-100' :
                                  task.priority === 'BAIXA' ? 'text-blue-600 bg-blue-50 hover:bg-blue-100' :
                                    'text-slate-600 hover:bg-slate-100'
                                  }`}
                              >
                                <option value="ALTA">ALTA</option>
                                <option value="NORMAL">NORMAL</option>
                                <option value="BAIXA">BAIXA</option>
                              </select>
                            </td>
                            <td className="px-6 py-4"><button className="p-1.5 text-slate-400 hover:text-brand-600"><Eye className="w-5 h-5" /></button></td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <OperationsMap tasks={filteredTasks} onTaskSelect={setSelectedTask} />
            )}
          </div>
        </div>
      </div>
      {showDriverManager && <DriverManager onClose={() => setShowDriverManager(false)} onDriversUpdate={refreshDrivers} />}
      {selectedTask && <ManagerTaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />}

      {/* Assuming FullScreenOperationsMapModal will be available or replaced */}
      {isMapFullScreen && (
        <div className="fixed inset-0 z-50 bg-white">
          <div className="absolute top-4 right-4 z-[1000]">
            <button onClick={() => setIsMapFullScreen(false)} className="p-2 bg-white rounded-full shadow-lg hover:bg-slate-100">
              <XCircle className="w-8 h-8 text-slate-600" />
            </button>
          </div>
          <OperationsMap tasks={filteredTasks} onTaskSelect={(task) => { setSelectedTask(task); setIsMapFullScreen(false); }} />
        </div>
      )}

      {showImport && <ImportModal onClose={() => setShowImport(false)} onImport={onImportData} drivers={drivers} existingTasks={tasks} />}
      {showRouteBuilder && <RouteBuilder tasks={tasks} drivers={drivers} onClose={() => setShowRouteBuilder(false)} onUpdateTasks={onUpdateTasks} />}
      {showExpedition && <ExpeditionControl tasks={tasks} drivers={drivers} onClose={() => setShowExpedition(false)} onUpdateTask={onUpdateTask} onBulkUpdate={onBulkUpdate} />}
      {showReports && <ReportsModule tasks={tasks} drivers={drivers} onClose={() => setShowReports(false)} />}
      {showCompanySettings && (
        <CompanySettingsModal onClose={() => setShowCompanySettings(false)} />
      )}
    </div>
  );
};
