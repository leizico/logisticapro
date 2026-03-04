import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginScreen } from './components/LoginScreen';
import { ManagerDashboard } from './components/ManagerDashboard';
import { DriverDashboard } from './components/DriverDashboard';
import { TaskDetailWrapper } from './components/TaskDetailWrapper';
import { AIAssistant } from './components/AIAssistant';
import { DataService } from './services/dataService';
import OfflineService from './services/offlineService';
import { Task, User, TaskStatus, Notification } from './types';

// Declare Leaflet globally
declare const L: any;

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
  return <>{children}</>;
};

const AppContent = () => {
  const { user, login, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Global Sync & Online Status
  useEffect(() => {
    const handleOnline = () => { setIsOnline(true); OfflineService.processQueue(); };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load Tasks
  const loadTasks = async () => {
    try {
      const data = await DataService.getTasks();
      setTasks(data);
    } catch (error) {
      console.error("Failed to load tasks", error);
    }
  };

  useEffect(() => {
    if (user) {
      loadTasks();
      DataService.getNotifications(user.id).then(setNotifications);
    }
  }, [user]);

  // Handlers
  const handleUpdateTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    DataService.saveTasks(newTasks);
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));

    // Actual update
    await DataService.updateTask(updatedTask);
  };

  const handleBulkUpdate = async (updatedTasks: Task[]) => {
    const newTasks = tasks.map(t => {
      const updated = updatedTasks.find(u => u.id === t.id);
      return updated || t;
    });
    setTasks(newTasks);
    const synced = await DataService.saveTasks(newTasks);
    if (!synced) {
      alert('Sem conexão com o servidor. Alterações salvas apenas neste dispositivo.');
    }
  };

  const handleImportData = async (importedTasks: Task[], driver: User) => {
    const finalTasks = [...tasks, ...importedTasks];
    setTasks(finalTasks);

    // Save locally immediately
    DataService.saveLocalTasks(finalTasks);

    // Queue sync for imported tasks
    OfflineService.handleImportTasks(importedTasks);

    if (driver) await DataService.updateDriver(driver);
  };

  // Login handler wrapper
  const handleLogin = async (user: User, password: string) => {
    try {
      await login({ id: user.id, password, role: user.role });
    } catch (error) {
      alert('Erro ao fazer login. Verifique suas credenciais.');
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center bg-brand-50 text-brand-600 font-bold animate-pulse">Carregando aplicação...</div>;
  }

  if (!user) {
    return <Routes>
      <Route path="/login" element={<LoginScreen onLogin={handleLogin} />} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  }

  return (
    <>
      <Routes>
        <Route path="/" element={
          user.role === 'MANAGER'
            ? <ManagerDashboard
              user={user}
              tasks={tasks}
              onLogout={logout}
              onImportData={handleImportData}
              onUpdateTasks={handleUpdateTasks}
              onBulkUpdate={handleBulkUpdate}
              onUpdateTask={handleUpdateTask}
            />
            : <DriverDashboard
              user={user}
              tasks={tasks}
              onSelectTask={(t) => navigate(`/task/${t.id}`)}
              onLogout={logout}
              onOpenAI={() => setShowAIAssistant(true)}
              onUpdateTask={handleUpdateTask}
              onUpdateTasks={handleUpdateTasks}
              isOnline={isOnline}
            />
        } />
        <Route path="/task/:taskId" element={
          <ProtectedRoute allowedRoles={['DRIVER', 'MANAGER']}>
            <TaskDetailWrapper tasks={tasks} onUpdateTask={handleUpdateTask} />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {showAIAssistant && <AIAssistant onClose={() => setShowAIAssistant(false)} tasks={tasks} />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}
