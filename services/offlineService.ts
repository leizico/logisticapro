import { OfflineAction, Task, LoadManifest } from '../types';
import { DataService } from './dataService';

const QUEUE_STORAGE_KEY = 'logistica_pro_offline_queue';

let isSyncing = false;

const OfflineService = {
  // --- Queue Management ---
  getQueue: (): OfflineAction[] => {
    try {
      const stored = localStorage.getItem(QUEUE_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Error reading offline queue:', e);
      return [];
    }
  },

  saveQueue: (queue: OfflineAction[]) => {
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
    } catch (e) {
      console.error('Error saving offline queue:', e);
    }
  },

  // --- Action Handlers ---

  // Called when a task is updated in the UI
  handleTaskUpdate: (updatedTask: Task) => {
    const queue = OfflineService.getQueue();
    // Optimization: If there's already an update for this task, replace it with the latest one
    // This reduces the number of calls significantly.
    const existingIndex = queue.findIndex(
      action => action.type === 'UPDATE_TASK' && action.payload.id === updatedTask.id
    );

    const newAction: OfflineAction = {
      id: `task-${updatedTask.id}-${Date.now()}`,
      type: 'UPDATE_TASK',
      payload: updatedTask,
      timestamp: Date.now(),
    };

    if (existingIndex > -1) {
      queue[existingIndex] = newAction;
    } else {
      queue.push(newAction);
    }

    OfflineService.saveQueue(queue);

    // Try to sync immediately if online
    if (navigator.onLine) {
      OfflineService.processQueue();
    }
  },

  // Called when a load is dispatched
  handleDispatchedLoad: (manifest: LoadManifest & { taskIds?: string[] }) => {
    const queue = OfflineService.getQueue();
    // Optimization: De-dupe by loadNumber to avoid double submission
    const existingIndex = queue.findIndex(
      action => action.type === 'REGISTER_DISPATCHED_LOAD' && action.payload.loadNumber === manifest.loadNumber
    );

    const newAction: OfflineAction = {
      id: `dispatch-${manifest.loadNumber}-${Date.now()}`,
      type: 'REGISTER_DISPATCHED_LOAD',
      payload: manifest,
      timestamp: Date.now(),
    };

    if (existingIndex > -1) {
      queue[existingIndex] = newAction;
    } else {
      queue.push(newAction);
    }

    OfflineService.saveQueue(queue);

    if (navigator.onLine) {
      OfflineService.processQueue();
    }
  },

  // Called when tasks are imported
  handleImportTasks: (tasks: Task[]) => {
    const queue = OfflineService.getQueue();
    const newAction: OfflineAction = {
      id: `import-${Date.now()}`,
      type: 'IMPORT_TASKS',
      payload: tasks,
      timestamp: Date.now(),
    };
    queue.push(newAction);
    OfflineService.saveQueue(queue);

    if (navigator.onLine) {
      OfflineService.processQueue();
    }
  },

  // --- Synchronization Process ---
  processQueue: async () => {
    if (isSyncing || !navigator.onLine) {
      return;
    }

    isSyncing = true;
    const initialQueue = OfflineService.getQueue();

    if (initialQueue.length > 0) {
      console.log(`📡 Offline Sync: Starting processing of ${initialQueue.length} items...`);
    } else {
      isSyncing = false;
      return;
    }

    let successfulSyncs = 0;
    // We process a copy, but we read the queue again before saving 
    // to handle any new items added during sync (though single thread JS makes this simpler).
    const actionsToProcess = [...initialQueue];

    for (const action of actionsToProcess) {
      try {
        let success = false;

        switch (action.type) {
          case 'UPDATE_TASK':
            // DataService.updateTask now returns boolean indicating SERVER success
            success = await DataService.updateTask(action.payload as Task);
            break;

          case 'REGISTER_DISPATCHED_LOAD':
            success = await DataService.registerDispatchedLoad(action.payload);
            break;

          case 'IMPORT_TASKS':
            success = await DataService.importTasks(action.payload as Task[]);
            break;

          default:
            console.warn('Unknown offline action type:', (action as any).type);
            success = true; // Remove unknown items to avoid blocking
            break;
        }

        if (success) {
          // Remove the processed item from the master queue
          const currentQueue = OfflineService.getQueue();
          const updatedQueue = currentQueue.filter(a => a.id !== action.id);
          OfflineService.saveQueue(updatedQueue);
          successfulSyncs++;
          console.log(`✅ Synced action: ${action.type} (${action.id})`);
        } else {
          console.warn(`❌ Sync failed for ${action.id} (Backend rejected or unreachable). Stopping queue.`);
          break; // Stop processing to preserve order and wait for better connection
        }

      } catch (error) {
        console.error(`❌ Unexpected error syncing action ${action.id}:`, error);
        break; // Stop processing
      }
    }

    if (successfulSyncs > 0) {
      console.log(`🏁 Sync cycle finished. ${successfulSyncs} items uploaded.`);
      // Optional: Trigger a UI event here if needed
    }

    isSyncing = false;
  },

  // --- Initialization ---
  init: () => {
    window.addEventListener('online', () => {
      console.log('🌐 Connection restored. Triggering sync...');
      OfflineService.processQueue();
    });

    // Initial check
    if (navigator.onLine) {
      OfflineService.processQueue();
    }
  },
};

export default OfflineService;