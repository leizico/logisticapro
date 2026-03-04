import React, { useMemo } from 'react';
import { Task, TaskStatus, User } from '../types';
import {
    TrendingUp,
    TrendingDown,
    Clock,
    CheckCircle,
    XCircle,
    Package,
    DollarSign,
    Target,
    Award,
    AlertTriangle,
    Truck,
    Calendar,
    BarChart3
} from 'lucide-react';

// Tipos para KPIs
interface KPICardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: React.ReactNode;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
    color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'indigo';
}

interface DriverKPIs {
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

interface ManagerKPIs {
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

// Helper para calcular KPIs do motorista
export const calculateDriverKPIs = (tasks: Task[], driverId: string, refDate?: Date): DriverKPIs => {
    const driverTasks = tasks.filter(t => t.driverId === driverId);

    const completed = driverTasks.filter(t => t.status === TaskStatus.COMPLETED || t.status === TaskStatus.PARTIAL);
    const failed = driverTasks.filter(t => t.status === TaskStatus.FAILED);

    const totalDeliveries = driverTasks.length;
    const completedDeliveries = completed.length;
    const failedDeliveries = failed.length;
    const successRate = totalDeliveries > 0 ? (completedDeliveries / totalDeliveries) * 100 : 0;

    // Tempo médio de entrega (apenas entregas concluídas com tempo registrado)
    const deliveriesWithTime = completed.filter(t => t.deliveryDurationMinutes);
    const avgDeliveryTime = deliveriesWithTime.length > 0
        ? deliveriesWithTime.reduce((sum, t) => sum + (t.deliveryDurationMinutes || 0), 0) / deliveriesWithTime.length
        : 0;

    // Volume total (soma de quantidades de itens)
    const totalVolume = driverTasks.reduce((sum, task) =>
        sum + task.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    );

    // Valor total
    const totalValue = driverTasks.reduce((sum, task) => sum + (task.totalValue || 0), 0);

    // Entregas no prazo (agendadas para hoje ou antes e já concluídas)
    const now = refDate || new Date();
    const onTimeDeliveries = completed.filter(t => {
        const scheduled = new Date(t.scheduledTime);
        const completed = t.deliveryEndTime ? new Date(t.deliveryEndTime) : now;
        return completed <= scheduled;
    }).length;
    const onTimeRate = completedDeliveries > 0 ? (onTimeDeliveries / completedDeliveries) * 100 : 0;

    // Entregas por período
    const today = refDate ? new Date(refDate) : new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    const todayDeliveries = completed.filter(t => {
        const deliveryDate = t.deliveryEndTime ? new Date(t.deliveryEndTime) : null;
        return deliveryDate && deliveryDate >= today;
    }).length;

    const weekDeliveries = completed.filter(t => {
        const deliveryDate = t.deliveryEndTime ? new Date(t.deliveryEndTime) : null;
        return deliveryDate && deliveryDate >= weekAgo;
    }).length;

    const monthDeliveries = completed.filter(t => {
        const deliveryDate = t.deliveryEndTime ? new Date(t.deliveryEndTime) : null;
        return deliveryDate && deliveryDate >= monthAgo;
    }).length;

    return {
        totalDeliveries,
        completedDeliveries,
        failedDeliveries,
        successRate,
        avgDeliveryTime,
        totalVolume,
        totalValue,
        onTimeDeliveries,
        onTimeRate,
        todayDeliveries,
        weekDeliveries,
        monthDeliveries
    };
};

// Helper para calcular KPIs do gestor
export const calculateManagerKPIs = (tasks: Task[], drivers: User[]): ManagerKPIs => {
    const completed = tasks.filter(t => t.status === TaskStatus.COMPLETED || t.status === TaskStatus.PARTIAL);
    const pending = tasks.filter(t => t.status === TaskStatus.PENDING);
    const inProgress = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS);
    const failed = tasks.filter(t => t.status === TaskStatus.FAILED);

    const totalDeliveries = tasks.length;
    const completedDeliveries = completed.length;
    const successRate = totalDeliveries > 0 ? (completedDeliveries / totalDeliveries) * 100 : 0;

    // Tempo médio de entrega
    const deliveriesWithTime = completed.filter(t => t.deliveryDurationMinutes);
    const avgDeliveryTime = deliveriesWithTime.length > 0
        ? deliveriesWithTime.reduce((sum, t) => sum + (t.deliveryDurationMinutes || 0), 0) / deliveriesWithTime.length
        : 0;

    // Valor total
    const totalValue = tasks.reduce((sum, task) => sum + (task.totalValue || 0), 0);

    // Motoristas ativos (com pelo menos uma tarefa)
    const activeDrivers = new Set(tasks.filter(t => t.driverId).map(t => t.driverId)).size;

    // Volume total
    const totalVolume = tasks.reduce((sum, task) =>
        sum + task.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    );

    // Entregas por período
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    const todayDeliveries = completed.filter(t => {
        const deliveryDate = t.deliveryEndTime ? new Date(t.deliveryEndTime) : null;
        return deliveryDate && deliveryDate >= today;
    }).length;

    const weekDeliveries = completed.filter(t => {
        const deliveryDate = t.deliveryEndTime ? new Date(t.deliveryEndTime) : null;
        return deliveryDate && deliveryDate >= weekAgo;
    }).length;

    const monthDeliveries = completed.filter(t => {
        const deliveryDate = t.deliveryEndTime ? new Date(t.deliveryEndTime) : null;
        return deliveryDate && deliveryDate >= monthAgo;
    }).length;

    // Top motorista
    const driverStats = drivers.map(driver => {
        const driverCompletedTasks = completed.filter(t => t.driverId === driver.id);
        return {
            name: driver.name,
            deliveries: driverCompletedTasks.length
        };
    }).sort((a, b) => b.deliveries - a.deliveries);

    const topDriver = driverStats.length > 0 && driverStats[0].deliveries > 0 ? driverStats[0] : null;

    return {
        totalDeliveries,
        completedDeliveries,
        pendingDeliveries: pending.length,
        inProgressDeliveries: inProgress.length,
        failedDeliveries: failed.length,
        successRate,
        avgDeliveryTime,
        totalValue,
        activeDrivers,
        totalVolume,
        todayDeliveries,
        weekDeliveries,
        monthDeliveries,
        topDriver
    };
};

// Componente de Card KPI - OTIMIZADO PARA MOBILE
const KPICard: React.FC<KPICardProps> = ({
    title,
    value,
    subtitle,
    icon,
    trend,
    trendValue,
    color = 'blue'
}) => {
    const colorClasses = {
        blue: 'bg-brand-50 border-brand-200 text-brand-700',
        green: 'bg-green-50 border-green-200 text-green-700',
        red: 'bg-red-50 border-red-200 text-red-700',
        yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
        purple: 'bg-accent-50 border-accent-200 text-accent-700',
        indigo: 'bg-brand-50 border-brand-200 text-brand-700'
    };

    const iconColorClasses = {
        blue: 'text-brand-600',
        green: 'text-green-600',
        red: 'text-red-600',
        yellow: 'text-yellow-600',
        purple: 'text-accent-600',
        indigo: 'text-brand-600'
    };

    return (
        <div className={`${colorClasses[color]} border-2 rounded-xl p-3 md:p-4 transition-all hover:shadow-md`}>
            <div className="flex items-start justify-between mb-1 md:mb-2">
                <div className="flex-1 min-w-0">
                    <p className="text-[10px] md:text-xs font-bold uppercase tracking-wide opacity-75 truncate">{title}</p>
                    <p className="text-xl md:text-2xl lg:text-3xl font-black mt-0.5 md:mt-1 truncate">{value}</p>
                    {subtitle && <p className="text-[10px] md:text-xs mt-0.5 md:mt-1 opacity-75 truncate">{subtitle}</p>}
                </div>
                <div className={`${iconColorClasses[color]} p-1.5 md:p-2 rounded-lg bg-white/50 flex-shrink-0 ml-2`}>
                    {icon}
                </div>
            </div>
            {trend && trendValue && (
                <div className="flex items-center mt-1 md:mt-2 text-[10px] md:text-xs font-medium">
                    {trend === 'up' && <TrendingUp className="w-3 h-3 md:w-4 md:h-4 mr-1 text-green-600" />}
                    {trend === 'down' && <TrendingDown className="w-3 h-3 md:w-4 md:h-4 mr-1 text-red-600" />}
                    <span className="truncate">{trendValue}</span>
                </div>
            )}
        </div>
    );
};

// Dashboard do Motorista - OTIMIZADO PARA MOBILE
export const DriverKPIDashboard: React.FC<{ tasks: Task[]; driverId: string }> = ({ tasks, driverId }) => {
    const [selectedDate, setSelectedDate] = React.useState(new Date().toISOString().substring(0, 10));

    const filteredTasks = useMemo(() => {
        return tasks.filter(t => {
            if (!t.scheduledTime) return false;
            return t.scheduledTime.substring(0, 10) === selectedDate;
        });
    }, [tasks, selectedDate]);

    const kpis = useMemo(() => {
        const [y, m, d] = selectedDate.split('-').map(Number);
        const refDate = new Date(y, m - 1, d);
        return calculateDriverKPIs(filteredTasks, driverId, refDate);
    }, [filteredTasks, driverId, selectedDate]);

    const formatTime = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = Math.round(minutes % 60);
        return hours > 0 ? `${hours}h ${mins}min` : `${mins}min`;
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                    <BarChart3 className="w-5 h-5 text-brand-600" />
                    <h2 className="text-lg font-bold text-slate-800">Meu Desempenho</h2>
                </div>
                <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-sm">
                    <Calendar className="w-4 h-4 text-slate-500 mr-2" />
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="text-sm border-none focus:ring-0 text-slate-700 font-medium bg-transparent p-0 w-28"
                    />
                </div>
            </div>

            {/* KPIs em Layout Vertical - Um embaixo do outro para melhor visualização */}
            <div className="flex flex-col gap-3">
                <KPICard
                    title="Taxa de Sucesso"
                    value={`${kpis.successRate.toFixed(1)}%`}
                    icon={<Target className="w-6 h-6" />}
                    color="green"
                    subtitle={`${kpis.completedDeliveries} de ${kpis.totalDeliveries} entregas concluídas`}
                />

                <KPICard
                    title="Tempo Médio de Entrega"
                    value={formatTime(kpis.avgDeliveryTime)}
                    icon={<Clock className="w-6 h-6" />}
                    color="blue"
                    subtitle="Tempo por entrega"
                />

                <KPICard
                    title="Entregas Concluídas"
                    value={kpis.completedDeliveries}
                    icon={<Calendar className="w-6 h-6" />}
                    color="purple"
                    subtitle="Nesta data"
                />

                <KPICard
                    title="Taxa de Pontualidade"
                    value={`${kpis.onTimeRate.toFixed(0)}%`}
                    icon={<CheckCircle className="w-6 h-6" />}
                    color="indigo"
                    subtitle={`${kpis.onTimeDeliveries} entregas no prazo`}
                />

                <KPICard
                    title="Volume Total"
                    value={`${kpis.totalVolume} itens`}
                    icon={<Package className="w-6 h-6" />}
                    color="blue"
                    subtitle="Total de itens entregues"
                />

                <KPICard
                    title="Valor Total Entregue"
                    value={formatCurrency(kpis.totalValue)}
                    icon={<DollarSign className="w-6 h-6" />}
                    color="green"
                    subtitle="Valor total das entregas"
                />

                {kpis.failedDeliveries > 0 && (
                    <KPICard
                        title="Ocorrências"
                        value={kpis.failedDeliveries}
                        icon={<XCircle className="w-6 h-6" />}
                        color="red"
                        subtitle={`${((kpis.failedDeliveries / kpis.totalDeliveries) * 100 || 0).toFixed(1)}% de falhas`}
                    />
                )}
            </div>
        </div>
    );
};

// Dashboard do Gestor - RESPONSIVO
export const ManagerKPIDashboard: React.FC<{ tasks: Task[]; drivers: User[] }> = ({ tasks, drivers }) => {
    const kpis = useMemo(() => calculateManagerKPIs(tasks, drivers), [tasks, drivers]);

    const formatTime = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = Math.round(minutes % 60);
        return hours > 0 ? `${hours}h ${mins}min` : `${mins} min`;
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    return (
        <div className="space-y-3 md:space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-3 md:mb-4">
                <div className="flex items-center space-x-2">
                    <BarChart3 className="w-5 h-5 md:w-6 md:h-6 text-brand-600" />
                    <h2 className="text-base md:text-lg lg:text-xl font-bold text-slate-800">Indicadores de Performance</h2>
                </div>
                {kpis.topDriver && (
                    <div className="flex items-center space-x-2 bg-yellow-50 border-2 border-yellow-200 px-3 py-1.5 rounded-lg">
                        <Award className="w-3 h-3 md:w-4 md:h-4 text-yellow-600" />
                        <span className="text-xs md:text-sm font-bold text-yellow-700">
                            Top: {kpis.topDriver.name} ({kpis.topDriver.deliveries})
                        </span>
                    </div>
                )}
            </div>

            {/* KPIs Principais */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
                <KPICard
                    title="Total"
                    value={kpis.totalDeliveries}
                    icon={<Package className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6" />}
                    color="blue"
                    subtitle={`${kpis.completedDeliveries} ok`}
                />

                <KPICard
                    title="Sucesso"
                    value={`${kpis.successRate.toFixed(1)}%`}
                    icon={<Target className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6" />}
                    color="green"
                    subtitle="eficiência"
                />

                <KPICard
                    title="Tempo Médio"
                    value={formatTime(kpis.avgDeliveryTime)}
                    icon={<Clock className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6" />}
                    color="purple"
                    subtitle="entrega"
                />

                <KPICard
                    title="Motoristas"
                    value={kpis.activeDrivers}
                    icon={<Truck className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6" />}
                    color="indigo"
                    subtitle={`de ${drivers.length}`}
                />
            </div>

            {/* Status das Entregas */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
                <KPICard
                    title="Concluídas"
                    value={kpis.completedDeliveries}
                    icon={<CheckCircle className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5" />}
                    color="green"
                    subtitle={`${((kpis.completedDeliveries / kpis.totalDeliveries) * 100 || 0).toFixed(0)}%`}
                />

                <KPICard
                    title="Andamento"
                    value={kpis.inProgressDeliveries}
                    icon={<Truck className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5" />}
                    color="blue"
                    subtitle="ativas"
                />

                <KPICard
                    title="Pendentes"
                    value={kpis.pendingDeliveries}
                    icon={<AlertTriangle className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5" />}
                    color="yellow"
                    subtitle="aguardando"
                />

                <KPICard
                    title="Falhas"
                    value={kpis.failedDeliveries}
                    icon={<XCircle className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5" />}
                    color="red"
                    subtitle={`${((kpis.failedDeliveries / kpis.totalDeliveries) * 100 || 0).toFixed(1)}%`}
                />
            </div>

            {/* Métricas de Período */}
            <div className="grid grid-cols-3 gap-2 md:gap-3">
                <KPICard
                    title="Hoje"
                    value={kpis.todayDeliveries}
                    icon={<Calendar className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5" />}
                    color="blue"
                    subtitle="entregas"
                />

                <KPICard
                    title="Semana"
                    value={kpis.weekDeliveries}
                    icon={<Calendar className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5" />}
                    color="purple"
                    subtitle="7 dias"
                />

                <KPICard
                    title="Mês"
                    value={kpis.monthDeliveries}
                    icon={<Calendar className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5" />}
                    color="indigo"
                    subtitle="30 dias"
                />
            </div>

            {/* Métricas Financeiras e Volume */}
            <div className="grid grid-cols-2 gap-2 md:gap-3">
                <KPICard
                    title="Valor Total"
                    value={formatCurrency(kpis.totalValue)}
                    icon={<DollarSign className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6" />}
                    color="green"
                    subtitle="entregas"
                />

                <KPICard
                    title="Volume"
                    value={kpis.totalVolume}
                    icon={<Package className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6" />}
                    color="blue"
                    subtitle="itens"
                />
            </div>
        </div>
    );
};
