import { Task, TaskStatus, TaskType, User, UserRole, DriverLocation, ItemStatus, Notification, SystemSettings, ExpeditionStatus, LoadManifest, LoginCredentials, AuthResponse, Profile, CompanySettings } from '../types';

const API_URL = `/api`;

// Request controllers to prevent stacking
let tasksController: AbortController | null = null;
let notificationsController: AbortController | null = null;

// --- MOCK DATA GENERATORS (For Offline/Demo Mode) ---

const MOCK_DRIVERS: User[] = [
  { id: 'driver1', name: 'Carlos Silva', role: 'DRIVER', vehiclePlate: 'ABC-1234' },
  { id: 'driver2', name: 'Roberto Santos', role: 'DRIVER', vehiclePlate: 'XYZ-9876' },
  { id: 'driver3', name: 'Ana Pereira', role: 'DRIVER', vehiclePlate: 'LOG-5555' }
];

const GENERATE_MOCK_TASKS = (): Task[] => [
  {
    id: '101', nfeNumber: '5501', customerName: 'Supermercado Central', type: TaskType.DELIVERY, status: TaskStatus.PENDING, priority: 'ALTA', driverId: 'driver1', driverName: 'Carlos Silva', loadNumber: '100', expeditionStatus: ExpeditionStatus.PENDING,
    address: { street: 'Av. Paulista', number: '1000', city: 'São Paulo', state: 'SP', zip: '01310-100', lat: -23.561684, lng: -46.655981 }, items: [
      { id: 'item1', description: 'Caixa de Leite', quantity: 10, weight: 12, status: ItemStatus.PENDING },
      { id: 'item2', description: 'Arroz 5kg', quantity: 5, weight: 25, status: ItemStatus.PENDING }
    ], scheduledTime: new Date().toISOString()
  },
  {
    id: '102', nfeNumber: '5502', customerName: 'Padaria do João', type: TaskType.DELIVERY, status: TaskStatus.PENDING, priority: 'NORMAL', driverId: 'driver1', driverName: 'Carlos Silva', loadNumber: '100', expeditionStatus: ExpeditionStatus.PENDING,
    address: { street: 'Rua Augusta', number: '500', city: 'São Paulo', state: 'SP', zip: '01305-000', lat: -23.553180, lng: -46.653450 }, items: [
      { id: 'item3', description: 'Farinha de Trigo', quantity: 2, weight: 10, status: ItemStatus.PENDING }
    ], scheduledTime: new Date().toISOString()
  },
  {
    id: '103', nfeNumber: '5503', customerName: 'Restaurante Fogão', type: TaskType.DELIVERY, status: TaskStatus.PENDING, priority: 'ALTA', driverId: 'driver2', driverName: 'Roberto Santos', loadNumber: '200', expeditionStatus: ExpeditionStatus.PENDING,
    address: { street: 'Av. Brigadeiro Faria Lima', number: '2000', city: 'São Paulo', state: 'SP', zip: '01452-001', lat: -23.570450, lng: -46.687500 }, items: [
      { id: 'item4', description: 'Óleo de Soja', quantity: 20, weight: 18, status: ItemStatus.PENDING }
    ], scheduledTime: new Date().toISOString()
  }
];

// --- LOCAL STORAGE HELPERS ---
const STORAGE_KEYS = {
  TASKS: 'logistica_pro_mock_tasks',
  DRIVERS: 'logistica_pro_mock_drivers',
  NOTIFICATIONS: 'logistica_pro_mock_notifications',
  USER: 'logistica_pro_user',
  TOKEN: 'logistica_pro_token',
  SETTINGS: 'logistica_pro_settings',
  COMPANY: 'logistica_pro_company'
};

const getStored = <T>(key: string, defaultVal: T): T => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : defaultVal;
};

const setStored = <T>(key: string, val: T) => {
  localStorage.setItem(key, JSON.stringify(val));
};

const getAuthHeaders = () => {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const DataService = {
  // --- Auth ---
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Login failed');
      }

      return await res.json();
    } catch (error) {
      if (error instanceof TypeError) {
        console.warn('Backend unavailable for login, using mock fallback.');
        if (credentials.role === 'MANAGER') {
          return {
            user: { id: credentials.id, name: 'Gestor Logística', role: 'MANAGER' },
            token: 'mock-token-manager-' + Date.now()
          };
        }
        return {
          user: { id: credentials.id, name: 'Carlos Silva', role: 'DRIVER', vehiclePlate: 'ABC-1234' },
          token: 'mock-token-driver-' + Date.now()
        };
      }
      throw error;
    }
  },

  register: async (name: string, password: string, role: UserRole, vehiclePlate?: string): Promise<AuthResponse> => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password, role, vehiclePlate })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error?.name?._errors?.[0] || errorData.error || 'Registration failed');
      }

      return await res.json();
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  },

  // --- Task Management ---
  getTasks: async (): Promise<Task[]> => {
    // Abort previous request if pending
    if (tasksController) tasksController.abort();
    tasksController = new AbortController();

    try {
      const res = await fetch(`${API_URL}/tasks`, {
        signal: tasksController.signal,
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const tasks = await res.json();
      
      // Update cache only if data changed or is empty
      const stored = getStored<Task[] | null>(STORAGE_KEYS.TASKS, null);
      if (!stored || JSON.stringify(stored) !== JSON.stringify(tasks)) {
         setStored(STORAGE_KEYS.TASKS, tasks);
      }
      
      return tasks;
    } catch (error: any) {
      if (error.name === 'AbortError') return []; // Ignore aborted
      console.warn('Backend unavailable during getTasks, using LocalStorage fallback.');

      const stored = getStored<Task[] | null>(STORAGE_KEYS.TASKS, null);
      if (stored) return stored;

      const initial = GENERATE_MOCK_TASKS();
      setStored(STORAGE_KEYS.TASKS, initial);
      return initial;
    }
  },

  importTasks: async (tasks: Task[]): Promise<boolean> => {
    try {
      const res = await fetch(`${API_URL}/tasks/import`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(tasks)
      });

      if (!res.ok) {
        throw new Error(`Falha ao importar tarefas (${res.status})`);
      }

      await DataService.getTasks();
      return true;
    } catch (e) {
      console.warn('Backend unavailable during importTasks');
      return false;
    }
  },

  saveLocalTasks: (tasks: Task[]) => {
    setStored(STORAGE_KEYS.TASKS, tasks);
  },

  saveTasks: async (tasks: Task[]): Promise<boolean> => {
    try {
      const res = await fetch(`${API_URL}/tasks/import`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(tasks)
      });

      if (!res.ok) {
        throw new Error(`Falha ao sincronizar (${res.status})`);
      }

      await DataService.getTasks();
      return true;
    } catch (e) {
      setStored(STORAGE_KEYS.TASKS, tasks);
      return false;
    }
  },

  addTasks: async (newTasks: Task[]): Promise<Task[]> => {
    // Try backend
    try {
      const added = [];
      for (const task of newTasks) {
        const res = await fetch(`${API_URL}/tasks`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(task)
        });
        if (res.ok) added.push(task);
      }
      if (added.length === newTasks.length) {
        // If successful, re-fetch to sync
        return DataService.getTasks();
      }
      throw new Error('Partial or failed backend add');
    } catch (err) {
      console.warn('Backend unavailable during addTasks, using LocalStorage fallback.');
      const current = getStored<Task[]>(STORAGE_KEYS.TASKS, []);
      const updated = [...current, ...newTasks];
      setStored(STORAGE_KEYS.TASKS, updated);
      return updated;
    }
  },

  updateTask: async (updatedTask: Task): Promise<boolean> => {
    try {
      await fetch(`${API_URL}/tasks/${updatedTask.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedTask)
      });
      console.log('Task updated online:', updatedTask.id);

      // Update local cache as well to keep in sync
      const current = getStored<Task[]>(STORAGE_KEYS.TASKS, []);
      setStored(STORAGE_KEYS.TASKS, current.map(t => t.id === updatedTask.id ? updatedTask : t));
      return true;

    } catch (err) {
      console.warn(`Backend unavailable during updateTask ${updatedTask.id}, using LocalStorage fallback.`);
      const current = getStored<Task[]>(STORAGE_KEYS.TASKS, []);
      const newTasks = current.map(t => t.id === updatedTask.id ? updatedTask : t);

      // Check if it exists, if not add it (robustness)
      if (!current.find(t => t.id === updatedTask.id)) {
        newTasks.push(updatedTask);
      }

      setStored(STORAGE_KEYS.TASKS, newTasks);
      return false;
    }
  },

  // --- User / Auth Management ---
  getUser: (): User | null => {
    return getStored<User | null>(STORAGE_KEYS.USER, null);
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  },

  // --- Driver / Manager Management ---
  getManagers: async (): Promise<User[]> => {
    try {
      const res = await fetch(`${API_URL}/users/managers`, {
        headers: getAuthHeaders()
      });
      return await res.json();
    } catch (err) {
      // Fallback: Read from local storage (same as drivers) but filter for MANAGERS
      const stored = getStored<User[] | null>(STORAGE_KEYS.DRIVERS, null);
      
      // Default admin if nothing exists or just to ensure admin is always there
      const defaultAdmin = { id: 'admin', name: 'Admin', role: 'MANAGER' as UserRole };
      
      if (stored) {
        const managers = stored.filter(u => u.role === 'MANAGER');
        // Ensure default admin exists if no other managers
        if (managers.length === 0) return [defaultAdmin];
        
        // If admin is not in the list, add it (optional, but good for safety)
        if (!managers.find(m => m.id === 'admin')) {
          return [defaultAdmin, ...managers];
        }
        return managers;
      }
      
      return [defaultAdmin];
    }
  },

  getDrivers: async (): Promise<User[]> => {
    try {
      const res = await fetch(`${API_URL}/users/drivers`, {
        headers: getAuthHeaders()
      });
      return await res.json();
    } catch (err) {
      console.warn('Backend unavailable during getDrivers, using mocks.');
      const stored = getStored<User[] | null>(STORAGE_KEYS.DRIVERS, null);
      
      if (stored) {
        // Filter only DRIVERS to avoid showing managers in the driver list
        return stored.filter(u => u.role === 'DRIVER');
      }
      
      setStored(STORAGE_KEYS.DRIVERS, MOCK_DRIVERS);
      return MOCK_DRIVERS;
    }
  },

  saveDrivers: (drivers: User[]) => {
    setStored(STORAGE_KEYS.DRIVERS, drivers);
  },

  addDriver: async (name: string, vehiclePlate: string, password?: string, role?: UserRole, perfilId?: number): Promise<User | null> => {
    const newDriver: User = { id: `driver-${Date.now()}`, name, vehiclePlate, role: role || 'DRIVER', perfilId };
    try {
      await fetch(`${API_URL}/users/drivers`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ name, vehiclePlate, password, role, perfilId })
      });
      // Sync local
      const current = getStored<User[]>(STORAGE_KEYS.DRIVERS, MOCK_DRIVERS);
      setStored(STORAGE_KEYS.DRIVERS, [...current, newDriver]);
      return newDriver;
    } catch (err) {
      console.warn('Backend unavailable during addDriver, using LocalStorage fallback.');
      const current = getStored<User[]>(STORAGE_KEYS.DRIVERS, MOCK_DRIVERS);
      setStored(STORAGE_KEYS.DRIVERS, [...current, newDriver]);
      return newDriver;
    }
  },

  updateDriver: async (driver: User): Promise<void> => {
    try {
      await fetch(`${API_URL}/users/${driver.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(driver)
      });
      // Sync local
      const current = getStored<User[]>(STORAGE_KEYS.DRIVERS, MOCK_DRIVERS);
      setStored(STORAGE_KEYS.DRIVERS, current.map(d => d.id === driver.id ? driver : d));
    } catch (err) {
      console.warn('Backend unavailable during updateDriver, using LocalStorage fallback.');
      const current = getStored<User[]>(STORAGE_KEYS.DRIVERS, MOCK_DRIVERS);
      setStored(STORAGE_KEYS.DRIVERS, current.map(d => d.id === driver.id ? driver : d));
    }
  },

  deleteDriver: async (driverId: string): Promise<void> => {
    try {
      await fetch(`${API_URL}/users/${driverId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      // Sync local
      const current = getStored<User[]>(STORAGE_KEYS.DRIVERS, MOCK_DRIVERS);
      setStored(STORAGE_KEYS.DRIVERS, current.filter(d => d.id !== driverId));
    } catch (err) {
      console.warn('Backend unavailable during deleteDriver, using LocalStorage fallback.');
      const current = getStored<User[]>(STORAGE_KEYS.DRIVERS, MOCK_DRIVERS);
      setStored(STORAGE_KEYS.DRIVERS, current.filter(d => d.id !== driverId));
    }
  },

  // --- Profile Management ---
  getProfiles: async (): Promise<Profile[]> => {
    try {
      const res = await fetch(`${API_URL}/profiles`, {
        headers: getAuthHeaders()
      });
      if (res.ok) return await res.json();
      return [];
    } catch (err) {
      console.warn('Backend unavailable for profiles, returning default.');
      // Mock fallback
      return [
        { id: 1, nome: 'Administrador', descricao: 'Acesso total' },
        { id: 2, nome: 'Gestor', descricao: 'Gestão de tarefas' },
        { id: 3, nome: 'Motorista', descricao: 'Realiza entregas' }
      ];
    }
  },

  // --- Real-time Location ---
  updateDriverLocation: async (userId: string, location: DriverLocation) => {
    try {
      await fetch(`${API_URL}/location`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userId, ...location })
      });
    } catch (err) {
      // Silent fail for location updates in mock mode, just log
      // console.log('Location update mock:', userId, location);
    }
  },

  // --- Notification Management ---
  getNotifications: async (userId: string): Promise<Notification[]> => {
    if (notificationsController) notificationsController.abort();
    notificationsController = new AbortController();

    try {
      const res = await fetch(`${API_URL}/notifications?userId=${userId}`, {
        signal: notificationsController.signal,
        headers: getAuthHeaders()
      });
      return await res.json();
    } catch (err: any) {
      if (err.name === 'AbortError') return [];
      // Mock notifications
      const stored = getStored<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
      return stored.filter(n => !n.read); // Return mostly unread or filtered by logic
    }
  },

  saveNotifications: (notifications: Notification[]) => {
    setStored(STORAGE_KEYS.NOTIFICATIONS, notifications);
  },

  addNotification: async (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: Notification = {
      ...notification,
      id: `notif-${Date.now()}`,
      timestamp: Date.now(),
      read: false
    };

    // Try backend
    try {
      await fetch(`${API_URL}/notifications`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newNotif)
      });
    } catch (e) {
      console.warn('Backend unavailable for notification, saving locally.');
    }

    const current = getStored<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    setStored(STORAGE_KEYS.NOTIFICATIONS, [newNotif, ...current]);
  },

  // --- System Settings ---
  getSettings: (): SystemSettings => {
    return getStored<SystemSettings>(STORAGE_KEYS.SETTINGS, {
      expeditionMode: 'BY_TASK',
      allowPartialDispatch: false
    });
  },

  saveSettings: (settings: SystemSettings) => {
    setStored(STORAGE_KEYS.SETTINGS, settings);
  },

  // --- Company Settings ---
  getCompanySettings: (): CompanySettings | null => {
    return getStored<CompanySettings | null>(STORAGE_KEYS.COMPANY, null);
  },

  saveCompanySettings: (settings: CompanySettings) => {
    setStored(STORAGE_KEYS.COMPANY, settings);
  },

  // --- Load Manifest Management (Expedition Control) ---
  getDispatchedLoads: async (): Promise<LoadManifest[]> => {
    try {
      const res = await fetch(`${API_URL}/dispatched-loads`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setStored('logistica_pro_dispatched_loads', data);
        return data;
      }
    } catch (e) {
      console.warn('Backend unavailable for dispatched loads, using cache.');
    }
    return getStored<LoadManifest[]>('logistica_pro_dispatched_loads', []);
  },

  registerDispatchedLoad: async (manifest: LoadManifest & { taskIds?: string[] }): Promise<boolean> => {
    // 1. Optimistic Local Update
    const current = getStored<LoadManifest[]>('logistica_pro_dispatched_loads', []);
    if (!current.some(m => m.loadNumber === manifest.loadNumber)) {
      setStored('logistica_pro_dispatched_loads', [...current, manifest]);
    }

    // 2. Sync with Backend
    try {
      await fetch(`${API_URL}/dispatched-loads`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(manifest)
      });
      return true;
    } catch (e) {
      console.warn('Offline: Saved load manifest locally only');
      return false;
    }
  },
  // --- Reporting ---
  getReports: async (startDate: string, endDate: string, driverId: string): Promise<any> => {
    // Attempt to fetch from backend first
    try {
      const queryParams = new URLSearchParams({ startDate, endDate, driverId });
      const res = await fetch(`${API_URL}/reports?${queryParams.toString()}`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('API Report Error');
      return await res.json();
    } catch (err) {
      console.warn('Backend unavailable for reports, returning null to force local calculation.');
      return null; // Signals component to use local calculation logic
    }
  },
};
