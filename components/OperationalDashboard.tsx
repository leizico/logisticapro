// Dashboard Operacional - KPIs do Gestor
import React from 'react';
import { Task, TaskStatus } from '../types';
import { TrendingUp, TrendingDown, DollarSign, Package, Truck, Clock, MapPin, AlertCircle } from 'lucide-react';

interface OperationalDashboardProps {
    tasks: Task[];
}

export const OperationalDashboard: React.FC<OperationalDashboardProps> = ({ tasks }) => {
    // Calculate KPIs
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === TaskStatus.COMPLETED).length;
    const inProgressTasks = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length;
    const pendingTasks = tasks.filter(t => t.status === TaskStatus.PENDING).length;
    const failedTasks = tasks.filter(t => t.status === TaskStatus.FAILED).length;

    const completionRate = totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(1) : '0';
    const failureRate = totalTasks > 0 ? ((failedTasks / totalTasks) * 100).toFixed(1) : '0';

    // Financial KPIs
    const totalRevenue = tasks
        .filter(t => t.totalValue && t.status === TaskStatus.COMPLETED)
        .reduce((sum, t) => sum + (t.totalValue || 0), 0);

    const pendingRevenue = tasks
        .filter(t => t.totalValue && (t.status === TaskStatus.PENDING || t.status === TaskStatus.IN_PROGRESS))
        .reduce((sum, t) => sum + (t.totalValue || 0), 0);

    const lostRevenue = tasks
        .filter(t => t.totalValue && t.status === TaskStatus.FAILED)
        .reduce((sum, t) => sum + (t.totalValue || 0), 0);

    // Delivery metrics
    const totalItems = tasks.reduce((sum, t) => sum + t.items.length, 0);
    const deliveredItems = tasks
        .filter(t => t.status === TaskStatus.COMPLETED)
        .reduce((sum, t) => sum + t.items.length, 0);

    const uniqueDrivers = new Set(tasks.filter(t => t.driverId).map(t => t.driverId)).size;

    // Today's tasks
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter(t => {
        if (!t.issueDate) return false;
        return t.issueDate.split('T')[0] === today;
    }).length;

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Total Revenue */}
            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-5 rounded-xl shadow-lg">
                <div className="flex items-center justify-between mb-2">
                    <div className="bg-white/20 p-2 rounded-lg">
                        <DollarSign className="w-6 h-6" />
                    </div>
                    <TrendingUp className="w-5 h-5 opacity-80" />
                </div>
                <h3 className="text-sm font-medium opacity-90">Receita Entregue</h3>
                <p className="text-2xl font-bold mt-1">{formatCurrency(totalRevenue)}</p>
                <p className="text-xs mt-2 opacity-80">{completedTasks} entregas concluídas</p>
            </div>

            {/* Pending Revenue */}
            <div className="bg-gradient-to-br from-accent-500 to-accent-600 text-white p-5 rounded-xl shadow-lg">
                <div className="flex items-center justify-between mb-2">
                    <div className="bg-white/20 p-2 rounded-lg">
                        <Clock className="w-6 h-6" />
                    </div>
                    <Package className="w-5 h-5 opacity-80" />
                </div>
                <h3 className="text-sm font-medium opacity-90">Em Trânsito</h3>
                <p className="text-2xl font-bold mt-1">{formatCurrency(pendingRevenue)}</p>
                <p className="text-xs mt-2 opacity-80">{inProgressTasks + pendingTasks} entregas pendentes</p>
            </div>

            {/* Completion Rate */}
            <div className="bg-gradient-to-br from-brand-500 to-brand-600 text-white p-5 rounded-xl shadow-lg">
                <div className="flex items-center justify-between mb-2">
                    <div className="bg-white/20 p-2 rounded-lg">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded-full">{completionRate}%</span>
                </div>
                <h3 className="text-sm font-medium opacity-90">Taxa de Êxito</h3>
                <p className="text-2xl font-bold mt-1">{deliveredItems}/{totalItems}</p>
                <p className="text-xs mt-2 opacity-80">itens entregues</p>
            </div>

            {/* Active Drivers */}
            <div className="bg-gradient-to-br from-brand-700 to-brand-800 text-white p-5 rounded-xl shadow-lg">
                <div className="flex items-center justify-between mb-2">
                    <div className="bg-white/20 p-2 rounded-lg">
                        <Truck className="w-6 h-6" />
                    </div>
                    <MapPin className="w-5 h-5 opacity-80" />
                </div>
                <h3 className="text-sm font-medium opacity-90">Motoristas Ativos</h3>
                <p className="text-2xl font-bold mt-1">{uniqueDrivers}</p>
                <p className="text-xs mt-2 opacity-80">{inProgressTasks} em rota</p>
            </div>

            {/* Lost Revenue (if any) */}
            {lostRevenue > 0 && (
                <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-5 rounded-xl shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                        <div className="bg-white/20 p-2 rounded-lg">
                            <AlertCircle className="w-6 h-6" />
                        </div>
                        <TrendingDown className="w-5 h-5 opacity-80" />
                    </div>
                    <h3 className="text-sm font-medium opacity-90">Ocorrências</h3>
                    <p className="text-2xl font-bold mt-1">{formatCurrency(lostRevenue)}</p>
                    <p className="text-xs mt-2 opacity-80">{failedTasks} entregas falhadas ({failureRate}%)</p>
                </div>
            )}
        </div>
    );
};
