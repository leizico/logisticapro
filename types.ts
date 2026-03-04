export enum TaskType {
  DELIVERY = 'ENTREGA',
  COLLECTION = 'RETIRADA'
}

export enum TaskStatus {
  PENDING = 'PENDENTE',
  IN_PROGRESS = 'EM_ANDAMENTO',
  COMPLETED = 'CONCLUIDO',
  PARTIAL = 'PARCIAL',
  FAILED = 'FALHA'
}

export enum ExpeditionStatus {
  PENDING = 'PENDING',
  CHECKED = 'CHECKED',
  DISPATCHED = 'DISPATCHED'
}

export enum ItemStatus {
  PENDING = 'PENDENTE',
  DELIVERED = 'ENTREGUE',
  FAILED = 'FALHA'
}

export interface Address {
  street: string;
  number: string;
  city: string;
  state: string;
  zip: string;
  lat?: number;
  lng?: number;
  ibgeCode?: string;
  neighborhood?: string;
}

export interface ItemProof {
  notes?: string;
  photoUrl?: string; // Base64
  timestamp: string;
  reason?: string; // For failures
}

export interface TaskItem {
  id: string;
  description: string;
  quantity: number;
  weight: number;
  unitPrice?: number;
  totalPrice?: number;
  driverNotes?: string;
  priority?: 'ALTA' | 'NORMAL' | 'BAIXA';
  status: ItemStatus;
  checked?: boolean; // Para conferência na expedição
  shippedQuantity?: number; // Para controle de expedição parcial (corte)
  proof?: ItemProof;
}

export interface ProofOfDelivery {
  signature?: string; // Base64
  timestamp: string;
  notes?: string;
  geoCoords?: { lat: number; lng: number };
  receiverName?: string;
  receiverCpf?: string;
  photoUrl?: string;
}

export interface Task {
  id: string;
  nfeKey?: string;
  nfeNumber?: string;
  issueDate?: string;
  totalValue?: number;
  type: TaskType;
  status: TaskStatus;
  customerName: string;
  address: Address;
  items: TaskItem[];
  scheduledTime: string;
  proof?: ProofOfDelivery;
  priority: 'ALTA' | 'NORMAL' | 'BAIXA';
  driverId?: string;
  driverName?: string;
  routeOrder?: number;
  deliveryStartTime?: string; // ISO timestamp quando motorista inicia a entrega
  deliveryEndTime?: string; // ISO timestamp quando motorista finaliza a entrega
  deliveryDurationMinutes?: number; // Duração calculada em minutos
  loadNumber?: string; // Número ou nome da carga para controle de expedição
  expeditionStatus?: ExpeditionStatus;
}

export interface Profile {
  id: number;
  nome: string;
  descricao?: string;
  permissoes?: string; // JSON string or array
}

export type UserRole = 'DRIVER' | 'MANAGER';

export interface User {
  id: string;
  name: string;
  vehiclePlate?: string;
  role: UserRole;
  perfilId?: number;
  perfilName?: string;
}

export interface LoginCredentials {
  id: string;
  password?: string;
  role: UserRole;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface DriverLocation {
  lat: number;
  lng: number;
  speed: number | null;
  timestamp: string;
}

export interface OfflineAction {
  id: string;
  type: 'UPDATE_TASK' | 'REGISTER_DISPATCHED_LOAD' | 'IMPORT_TASKS';
  payload: any;
  timestamp: number;
}

export interface Notification {
  id: string;
  taskId?: string;
  customerName?: string;
  title?: string;
  message: string;
  timestamp: string | number;
  read: boolean;
  driverName?: string;
}

export type ExpeditionMode = 'BY_TASK' | 'BY_LOAD';

export interface SystemSettings {
  expeditionMode: ExpeditionMode;
  allowPartialDispatch: boolean; // Permitir expedir com divergência? (Futuro)
}

export interface LoadManifest {
  loadNumber: string;
  driverId: string;
  dispatchedAt: string; // ISO Date
  status: 'DISPATCHED' | 'CANCELLED';
  totalTasks: number;
}

export interface CompanySettings {
  name: string;
  cnpj: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  logoUrl?: string; // Base64 string representing the resized logo
}
