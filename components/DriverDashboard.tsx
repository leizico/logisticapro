import React, { useState, useEffect } from 'react';
import { User, Task, Notification, TaskStatus, DriverLocation, ExpeditionStatus } from '../types';
import { DataService } from '../services/dataService';
import { GeminiService } from '../services/geminiService';
import OfflineService from '../services/offlineService';
import { NotificationBell } from './NotificationBell';
import { DriverLiveMapModal } from './DriverLiveMapModal';
import { DriverKPIDashboard } from './KPIDashboard';
import {
  Truck,
  RefreshCw,
  Loader2,
  Sparkles,
  Bot,
  LogOut,
  Wifi,
  WifiOff,
  MapPin,
  Package,
  Scale,
  ThumbsDown,
  ThumbsUp,
  Map
} from 'lucide-react';

export const DriverDashboard = ({ user, tasks, onSelectTask, onLogout, onOpenAI, onUpdateTask, onUpdateTasks, isOnline }: { user: User, tasks: Task[], onSelectTask: (t: Task) => void, onLogout: () => void, onOpenAI: () => void, onUpdateTask: (t: Task) => void, onUpdateTasks: (tasks: Task[]) => void, isOnline: boolean }) => {
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('PENDING');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [driverLocation, setDriverLocation] = useState<DriverLocation | null>(null);
  const [showLiveMap, setShowLiveMap] = useState(false);
  const [activeTab, setActiveTab] = useState<'tasks' | 'stats'>('tasks');
  const [isSyncing, setIsSyncing] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    DataService.getNotifications(user.id).then(setNotifications);
  }, [user.id]);

  useEffect(() => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const newLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          speed: pos.coords.speed,
          timestamp: new Date().toISOString()
        };
        setDriverLocation(newLocation);
        DataService.updateDriverLocation(user.id, newLocation);
      },
      (err) => {
        console.error("Error getting location:", err.message);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [user.id]);

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      // 1. Push local changes
      await OfflineService.processQueue();

      // 2. Fetch remote changes
      const [freshTasks, freshNotifications] = await Promise.all([
        DataService.getTasks(),
        DataService.getNotifications(user.id)
      ]);

      onUpdateTasks(freshTasks);
      setNotifications(freshNotifications);

      console.log('Sync complete');
    } catch (error) {
      console.error('Sync failed', error);
      alert('Erro ao sincronizar. Verifique sua conexão.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleNotificationClick = (notif: Notification) => {
    if (notif.taskId) {
      const task = tasks.find(t => t.id === notif.taskId);
      if (task) {
        onSelectTask(task);
      }
    }
    const updated = notifications.map(n => n.id === notif.id ? { ...n, read: true } : n);
    setNotifications(updated);
    DataService.saveNotifications(updated);
  };

  const handleMarkAllRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    DataService.saveNotifications(updated);
  };

  const handleAccept = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    onUpdateTask({ ...task, status: TaskStatus.IN_PROGRESS });
  };

  const handleRefuse = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    onUpdateTask({ ...task, driverId: undefined, driverName: undefined, status: TaskStatus.PENDING });
  };

  const handleOptimizeRoute = async () => {
    setIsOptimizing(true);
    const driverPendingTasks = tasks.filter(t => t.driverId === user.id && (t.status === TaskStatus.PENDING || t.status === TaskStatus.IN_PROGRESS));
    const otherTasks = tasks.filter(t => t.driverId !== user.id || t.status === TaskStatus.COMPLETED || t.status === TaskStatus.PARTIAL || t.status === TaskStatus.FAILED);

    if (driverPendingTasks.length > 1) {
      const startLocation = driverLocation ? { lat: driverLocation.lat, lng: driverLocation.lng } : undefined;
      const optimizedIds = await GeminiService.optimizeRoute(driverPendingTasks, startLocation);
      const reorderedPending = optimizedIds
        .map(id => driverPendingTasks.find(t => t.id === id))
        .filter((t): t is Task => !!t);
      const missing = driverPendingTasks.filter(t => !optimizedIds.includes(t.id));

      onUpdateTasks([...reorderedPending, ...missing, ...otherTasks]);
      alert('Sua rota foi otimizada com sucesso!');
    } else {
      alert('Não há tarefas suficientes para otimizar.');
    }
    setIsOptimizing(false);
  };

  const assignedTasks = tasks.filter(t =>
    t.driverId === user.id &&
    (t.expeditionStatus === ExpeditionStatus.DISPATCHED || t.status === TaskStatus.COMPLETED || t.status === TaskStatus.PARTIAL || t.status === TaskStatus.FAILED)
  );

  const filteredTasks = assignedTasks.filter(t => {
    if (filter === 'PENDING') return t.status !== TaskStatus.COMPLETED && t.status !== TaskStatus.PARTIAL && t.status !== TaskStatus.FAILED;
    if (filter === 'COMPLETED') return t.status === TaskStatus.COMPLETED || t.status === TaskStatus.PARTIAL || t.status === TaskStatus.FAILED;
    return true;
  }).sort((a, b) => (a.status === TaskStatus.IN_PROGRESS ? -1 : 1)); // Keep IN_PROGRESS on top

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETED: return 'bg-green-100 text-green-800';
      case TaskStatus.PARTIAL: return 'bg-amber-100 text-amber-800';
      case TaskStatus.IN_PROGRESS: return 'bg-brand-100 text-brand-800';
      case TaskStatus.FAILED: return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <>
      <div className="flex flex-col h-full bg-slate-50">
        <header className="bg-brand-900 text-white p-4 shadow-md sticky top-0 z-10">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center space-x-2"><Truck className="w-6 h-6" /><h1 className="font-bold text-lg truncate">Olá, {user.name.split(' ')[0]}</h1></div>
            <div className="flex items-center space-x-3">
              <NotificationBell notifications={notifications} onNotificationClick={handleNotificationClick} onMarkAllRead={handleMarkAllRead} />
              <button onClick={handleSync} disabled={isSyncing} className="p-2 bg-brand-600 rounded-full hover:bg-brand-500 disabled:opacity-50" title="Sincronizar">
                <RefreshCw className={`w-5 h-5 text-white ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
              <button onClick={handleOptimizeRoute} disabled={isOptimizing} className="p-2 bg-brand-600 rounded-full hover:bg-brand-500 disabled:opacity-50" title="Otimizar Rota">
                {isOptimizing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 text-white" />}
              </button>
              <button onClick={onOpenAI} className="p-2 bg-brand-600 rounded-full hover:bg-brand-500"><Bot className="w-5 h-5 text-white" /></button>
              <button onClick={onLogout}><LogOut className="w-5 h-5 opacity-80 hover:opacity-100" /></button>
            </div>
          </div>
          <div className="flex justify-between items-center text-xs opacity-90">
            <div className="flex items-center space-x-2">
              <span>Placa: {user.vehiclePlate}</span>
            </div>
            <div className={`flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-xs font-bold ${isOnline ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800 animate-pulse'}`}>
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}<span>{isOnline ? 'Online' : 'Offline'}</span>
            </div>
          </div>
        </header>

        {/* Tabs de Navegação */}
        <div className="flex bg-white shadow-sm border-b border-slate-200">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex-1 py-3 px-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'tasks'
              ? 'border-brand-600 text-brand-600 bg-brand-50'
              : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
          >
            📋 Tarefas
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex-1 py-3 px-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'stats'
              ? 'border-brand-600 text-brand-600 bg-brand-50'
              : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
          >
            📊 Estatísticas
          </button>
        </div>

        {/* Conteúdo da Aba Tarefas */}
        {activeTab === 'tasks' && (
          <>
            <div className="flex bg-white shadow-sm">
              <button onClick={() => setFilter('ALL')} className={`flex-1 py-3 text-sm font-medium border-b-2 ${filter === 'ALL' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500'}`}>Todas ({assignedTasks.length})</button>
              <button onClick={() => setFilter('PENDING')} className={`flex-1 py-3 text-sm font-medium border-b-2 ${filter === 'PENDING' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500'}`}>Pendentes ({assignedTasks.filter(t => t.status !== TaskStatus.COMPLETED && t.status !== TaskStatus.PARTIAL && t.status !== TaskStatus.FAILED).length})</button>
              <button onClick={() => setFilter('COMPLETED')} className={`flex-1 py-3 text-sm font-medium border-b-2 ${filter === 'COMPLETED' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500'}`}>Concluídas ({assignedTasks.filter(t => t.status === TaskStatus.COMPLETED || t.status === TaskStatus.PARTIAL || t.status === TaskStatus.FAILED).length})</button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-4">
              {filteredTasks.length === 0 ? (
                <div className="text-center py-10 text-slate-400"><Package className="w-12 h-12 mx-auto mb-2 opacity-50" /><p>Nenhuma tarefa na sua lista.</p></div>
              ) : (
                filteredTasks.map(task => (
                  <div
                    key={task.id}
                    onClick={() => (task.status === TaskStatus.IN_PROGRESS || task.status === TaskStatus.PENDING) && onSelectTask(task)}
                    className={`bg-white rounded-lg shadow border border-slate-200 p-4 transition-all ${(task.status === TaskStatus.IN_PROGRESS || task.status === TaskStatus.PENDING) ? 'active:scale-[0.99] cursor-pointer' : 'opacity-80'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs px-2 py-0.5 rounded font-bold ${getStatusColor(task.status)}`}>{task.status}</span>
                      </div>
                      <span className="text-xs text-slate-500 font-mono">
                        #{task.id} {task.nfeNumber && `| NFe: ${task.nfeNumber}`}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-800 mb-1">{task.customerName}</h3>
                    <p className="text-sm text-slate-600 flex items-start"><MapPin className="w-4 h-4 mr-1 mt-0.5 flex-shrink-0" />{task.address.street}, {task.address.number}</p>
                    <div className="flex items-center mt-2 space-x-4 text-sm text-slate-600">
                      <span className="flex items-center"><Package className="w-4 h-4 mr-1" />{task.items.reduce((acc, item) => acc + item.quantity, 0)} vol</span>
                      <span className="flex items-center"><Scale className="w-4 h-4 mr-1" />{task.items.reduce((acc, item) => acc + item.weight, 0).toFixed(1)}kg</span>
                    </div>

                    {task.status === TaskStatus.PENDING && (
                      <div className="mt-4 flex space-x-3 border-t border-slate-100 pt-3">
                        <button onClick={(e) => handleRefuse(e, task)} className="flex-1 flex items-center justify-center py-2 px-3 text-sm font-bold bg-red-100 text-red-700 rounded-md hover:bg-red-200"><ThumbsDown className="w-4 h-4 mr-2" /> Recusar</button>
                        <button onClick={(e) => handleAccept(e, task)} className="flex-1 flex items-center justify-center py-2 px-3 text-sm font-bold bg-green-100 text-green-700 rounded-md hover:bg-green-200"><ThumbsUp className="w-4 h-4 mr-2" /> Aceitar</button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
            <button onClick={() => setShowLiveMap(true)} className="fixed bottom-6 right-6 bg-brand-600 text-white rounded-full p-4 shadow-lg hover:bg-brand-700 active:scale-95 transition-transform z-20">
              <Map className="w-6 h-6" />
            </button>
            {showLiveMap && <DriverLiveMapModal tasks={assignedTasks} driverLocation={driverLocation} onClose={() => setShowLiveMap(false)} />}
          </>
        )}

        {/* Conteúdo da Aba Estatísticas */}
        {activeTab === 'stats' && (
          <div className="flex-1 overflow-y-auto p-2 md:p-4 pb-24 md:pb-8 bg-slate-50">
            <DriverKPIDashboard tasks={tasks} driverId={user.id} />
          </div>
        )}
      </div >
    </>
  );
};
