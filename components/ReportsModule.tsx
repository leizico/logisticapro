import React, { useState, useMemo } from 'react';
import { DataService } from '../services/dataService';
import { Task, User, TaskStatus, ItemStatus, CompanySettings } from '../types';
import {
    X, BarChart3, Truck, Package, DollarSign, Calendar, Filter, Download, Printer,
    TrendingUp, AlertTriangle, CheckCircle, Clock, Warehouse, ClipboardList, PieChart, RefreshCw, HelpCircle,
    Mail, Globe, Phone
} from 'lucide-react';

interface ReportsModuleProps {
    tasks: Task[];
    drivers: User[];
    onClose: () => void;
}

const isWithinInterval = (dateStr: string, start: string, end: string) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    const s = start ? new Date(start) : new Date(0);
    const e = end ? new Date(end) : new Date(9999, 11, 31);
    e.setHours(23, 59, 59, 999);
    return d >= s && d <= e;
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

export const ReportsModule: React.FC<ReportsModuleProps> = ({ tasks, drivers, onClose }) => {
    const [activeTab, setActiveTab] = useState<'MANAGEMENT' | 'FINANCIAL' | 'DRIVERS' | 'WAREHOUSE'>('MANAGEMENT');
    const [startDate, setStartDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedDriver, setSelectedDriver] = useState<string>('all');

    const filteredTasks = useMemo(() => {
        return tasks.filter(t => {
            const dateMatch = isWithinInterval(t.scheduledTime, startDate, endDate);
            const driverMatch = selectedDriver === 'all' || t.driverId === selectedDriver;
            return dateMatch && driverMatch;
        });
    }, [tasks, startDate, endDate, selectedDriver]);

    const [backendMetrics, setBackendMetrics] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [company, setCompany] = useState<CompanySettings | null>(null);

    // Centralized refresh function that can be triggered manually or by effects
    const refreshReports = React.useCallback(async () => {
        setLoading(true);
        try {
            const data = await DataService.getReports(startDate, endDate, selectedDriver);
            setBackendMetrics(data);
        } catch (err) {
            console.error("Failed to fetch report data:", err);
        } finally {
            setLoading(false);
        }
    }, [startDate, endDate, selectedDriver]);

    // Auto-refresh when filters or task list changes
    React.useEffect(() => {
        refreshReports();
        setCompany(DataService.getCompanySettings());
    }, [refreshReports, tasks]);

    const metrics = useMemo(() => {
        // Prefer backend metrics if available
        if (backendMetrics && backendMetrics.metrics) {
            const m = backendMetrics.metrics;
            const total = m.total || 0;
            const completed = m.completed || 0;
            const partial = m.partial || 0;
            const failed = m.failed || 0;
            const totalValue = typeof m.totalValue === 'number' ? m.totalValue : parseFloat(m.totalValue || '0');
            const deliveredValue = typeof m.deliveredValue === 'number' ? m.deliveredValue : parseFloat(m.deliveredValue || '0');
            const totalItems = m.totalItems || 0;
            // Note: Server doesn't send failedItems yet, using estimate based on failed tasks vs total tasks ratio for estimated item impact if needed, or 0.
            const failedItems = 0;

            return {
                ...m,
                total,
                totalItems,
                totalValue,
                deliveredValue,
                successRate: total > 0 ? ((completed + partial) / total) * 100 : 0,
                failureRate: total > 0 ? (failed / total) * 100 : 0,
                itemFailureRate: totalItems > 0 ? (failedItems / totalItems) * 100 : 0,
                lostValue: totalValue - deliveredValue
            };
        }

        // Fallback: Client-side calculation (Offline Mode)
        const total = filteredTasks.length;
        const completed = filteredTasks.filter(t => t.status === TaskStatus.COMPLETED).length;
        const partial = filteredTasks.filter(t => t.status === TaskStatus.PARTIAL).length;
        const failed = filteredTasks.filter(t => t.status === TaskStatus.FAILED).length;

        const totalValue = filteredTasks.reduce((acc, t) => acc + (t.totalValue || 0), 0);
        const deliveredValue = filteredTasks
            .filter(t => t.status === TaskStatus.COMPLETED || t.status === TaskStatus.PARTIAL)
            .reduce((acc, t) => acc + (t.totalValue || 0), 0);

        const totalItems = filteredTasks.reduce((acc, t) => acc + t.items.length, 0);
        const failedItems = filteredTasks.reduce((acc, t) => acc + t.items.filter(i => i.status === ItemStatus.FAILED).length, 0);

        return {
            total,
            totalItems,
            completed,
            partial,
            failed,
            successRate: total > 0 ? ((completed + partial) / total) * 100 : 0,
            failureRate: total > 0 ? (failed / total) * 100 : 0,
            itemFailureRate: totalItems > 0 ? (failedItems / totalItems) * 100 : 0,
            totalValue,
            deliveredValue,
            lostValue: totalValue - deliveredValue
        };
    }, [filteredTasks, backendMetrics]);

    const warehouseMetrics = useMemo(() => {
        // Backend Data Strategy
        if (backendMetrics && backendMetrics.metrics) {
            const m = backendMetrics.metrics;
            const b = backendMetrics.bottlenecks || [];

            // Backend provides pre-calculated stats
            return {
                pendingCount: m.pendingExpedition || 0,
                dispatchedCount: m.dispatchedCount || 0,
                totalItems: m.totalItems || 0,
                dispatchedItems: m.dispatchedItems || 0, // Now from Backend
                expeditionRate: m.total > 0 ? (m.dispatchedCount / m.total) * 100 : 0,
                agingCount: m.agingCount || 0, // Now from Backend
                bottlenecks: b.map((item: any) => ({
                    ...item,
                    items: Array(item.itemCount || 1).fill({}) // Mock items to satisfy length check in UI
                })),
            };
        }

        // --- Fallback / Local Logic (Original) ---
        const pendingExpedition = filteredTasks.filter(t => t.expeditionStatus !== 'DISPATCHED' && t.status !== TaskStatus.COMPLETED && t.status !== TaskStatus.FAILED);
        const dispatched = filteredTasks.filter(t => t.expeditionStatus === 'DISPATCHED' || t.status === TaskStatus.COMPLETED);

        const totalItems = filteredTasks.reduce((acc, t) => acc + t.items.length, 0);
        const dispatchedItems = dispatched.reduce((acc, t) => acc + t.items.length, 0);

        const now = new Date();
        const agingTasks = pendingExpedition.filter(t => {
            const date = new Date(t.scheduledTime);
            const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
            return diffHours > 24;
        });

        const bottlenecks = [...pendingExpedition].sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime()).slice(0, 5);

        return {
            pendingCount: pendingExpedition.length,
            dispatchedCount: dispatched.length,
            totalItems,
            dispatchedItems,
            expeditionRate: filteredTasks.length > 0 ? (dispatched.length / filteredTasks.length) * 100 : 0,
            agingCount: agingTasks.length,
            bottlenecks
        };
    }, [filteredTasks, backendMetrics]);

    const driverPerformance = useMemo(() => {
        // Backend Data Strategy
        if (backendMetrics && backendMetrics.drivers && backendMetrics.drivers.length > 0) {
            return backendMetrics.drivers;
        }

        // Fallback: Client-side calculation
        return drivers.map(d => {
            const driverTasks = filteredTasks.filter(t => t.driverId === d.id);
            const total = driverTasks.length;
            const completed = driverTasks.filter(t => t.status === TaskStatus.COMPLETED).length;
            const failed = driverTasks.filter(t => t.status === TaskStatus.FAILED).length;
            const value = driverTasks.reduce((acc, t) => acc + (t.totalValue || 0), 0);

            let score = 10;
            if (total > 0) {
                score -= (failed / total) * 50;
                score = Math.max(0, Math.min(10, score));
            } else {
                score = 0;
            }

            return {
                ...d,
                metrics: { total, completed, failed, value, score }
            };
        }).sort((a, b) => b.metrics.score - a.metrics.score);
    }, [drivers, filteredTasks, backendMetrics]);

    const exportManagementReport = () => {
        const headers = ['Total Entregas', 'Realizadas', 'Falhas', 'Taxa Sucesso', 'Valor Total', 'Valor Realizado'];
        const row = [
            metrics.total,
            metrics.completed + metrics.partial,
            metrics.failed,
            `${metrics.successRate.toFixed(1)}%`,
            metrics.totalValue,
            metrics.deliveredValue
        ];

        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n" + row.join(",");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "relatorio_gerencial.csv");
        document.body.appendChild(link);
        link.click();
    };

    const exportDriverReport = () => {
        const headers = ['Motorista', 'Total Tarefas', 'Realizadas', 'Falhas', 'Valor Transportado', 'Score'];
        const rows = driverPerformance.map(d => [
            d.name,
            d.metrics.total,
            d.metrics.completed,
            d.metrics.failed,
            d.metrics.value,
            d.metrics.score.toFixed(1)
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "performance_motoristas.csv");
        document.body.appendChild(link);
        link.click();
    }

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4 print:p-0 print:bg-white inset-0">
            <div className="bg-white w-full max-w-6xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden print:h-auto print:shadow-none">
                {/* Header */}
                <div className="p-6 bg-brand-900 text-white flex justify-between items-start shrink-0">
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <BarChart3 className="w-8 h-8 text-accent-400" />
                            Relatórios Gerenciais
                        </h2>
                        <p className="text-slate-400 text-sm mt-1">Análise de performance e indicadores operacionais</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors print:hidden">
                        <X className="w-8 h-8" />
                    </button>
                </div>

                {/* Filters */}
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-4 items-end shrink-0 print:hidden">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Período</label>
                        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-slate-300">
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="border-none text-sm focus:ring-0 text-slate-700"
                            />
                            <span className="text-slate-400">-</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="border-none text-sm focus:ring-0 text-slate-700"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Motorista</label>
                        <select
                            value={selectedDriver}
                            onChange={(e) => setSelectedDriver(e.target.value)}
                            className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block w-full p-2"
                        >
                            <option value="all">Todos os Motoristas</option>
                            {drivers.map(d => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex-1"></div>
                    <button onClick={refreshReports} disabled={loading} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors font-medium disabled:opacity-50">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        {loading ? 'Atualizando...' : 'Atualizar'}
                    </button>
                    <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors font-medium">
                        <Printer className="w-4 h-4" /> Imprimir
                    </button>
                    {(activeTab === 'MANAGEMENT' || activeTab === 'FINANCIAL') && (
                        <button onClick={exportManagementReport} className="flex items-center gap-2 px-4 py-2 bg-brand-700 text-white rounded-lg hover:bg-brand-800 transition-colors shadow-sm text-sm font-medium">
                            <Download className="w-4 h-4" /> Exportar CSV
                        </button>
                    )}
                </div>

                {/* Tabs */}
                <div className="bg-white border-b border-slate-200 px-6 flex gap-6 shrink-0 overflow-x-auto print:hidden">
                    <button
                        onClick={() => setActiveTab('MANAGEMENT')}
                        className={`py-4 text-sm font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${activeTab === 'MANAGEMENT' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        <PieChart className="w-4 h-4" /> Visão Geral
                    </button>
                    <button
                        onClick={() => setActiveTab('WAREHOUSE')}
                        className={`py-4 text-sm font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${activeTab === 'WAREHOUSE' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        <Warehouse className="w-4 h-4" /> Armazenagem & Expedição
                    </button>
                    <button
                        onClick={() => setActiveTab('FINANCIAL')}
                        className={`py-4 text-sm font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${activeTab === 'FINANCIAL' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        <DollarSign className="w-4 h-4" /> Financeiro
                    </button>
                    <button
                        onClick={() => setActiveTab('DRIVERS')}
                        className={`py-4 text-sm font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${activeTab === 'DRIVERS' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        <Truck className="w-4 h-4" /> Motoristas
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 print:p-0 print:overflow-visible">
                    <div className="max-w-7xl mx-auto space-y-6">

                        {/* Company Header for Print/View */}
                        {company && (
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm print:shadow-none print:border-none mb-6">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-6 mb-2">
                                    <div className="flex items-center space-x-6">
                                        {company.logoUrl ? (
                                            <img src={company.logoUrl} alt="Logo" className="h-20 object-contain max-w-[200px]" />
                                        ) : (
                                            <div className="h-20 w-20 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                                                <span className="text-xs">Sem Logo</span>
                                            </div>
                                        )}
                                        <div>
                                            <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">{company.name}</h1>
                                            <div className="text-sm text-slate-500 flex flex-col mt-1 space-y-0.5">
                                                <span className="font-mono">{company.cnpj}</span>
                                                <span>{company.address}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right text-sm text-slate-500 space-y-1">
                                        {company.phone && <div className="flex items-center justify-end font-medium"><Phone className="w-3.5 h-3.5 mr-2 text-brand-500" /> {company.phone}</div>}
                                        {company.email && <div className="flex items-center justify-end"><Mail className="w-3.5 h-3.5 mr-2 text-brand-500" /> {company.email}</div>}
                                        {company.website && <div className="flex items-center justify-end"><Globe className="w-3.5 h-3.5 mr-2 text-brand-500" /> {company.website}</div>}
                                    </div>
                                </div>
                                <div className="text-xs text-slate-400 text-right uppercase font-bold tracking-wider">
                                    Relatório Gerado em: {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}
                                </div>
                            </div>
                        )}

                        {activeTab === 'MANAGEMENT' && (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group">
                                        <div>
                                            <p className="text-sm font-bold text-slate-500 mb-1 flex items-center gap-1">Total Entregas <HelpCircle className="w-3 h-3 text-slate-300" /></p>
                                            <h3 className="text-3xl font-black text-slate-800">{metrics.total}</h3>
                                            <p className="text-xs text-slate-400 mt-1">Quantas visitas precisamos fazer.</p>
                                        </div>
                                        <div className="p-3 bg-brand-50 rounded-full text-brand-600">
                                            <Package className="w-8 h-8" />
                                        </div>
                                    </div>
                                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group">
                                        <div>
                                            <p className="text-sm font-bold text-slate-500 mb-1 flex items-center gap-1">Taxa de Sucesso <HelpCircle className="w-3 h-3 text-slate-300" /></p>
                                            <h3 className="text-3xl font-black text-green-600">{metrics.successRate.toFixed(1)}%</h3>
                                            <p className="text-xs text-slate-400 mt-1">Quantas entregas deram certo de primeira.</p>
                                        </div>
                                        <div className="p-3 bg-green-50 rounded-full text-green-600">
                                            <TrendingUp className="w-8 h-8" />
                                        </div>
                                    </div>
                                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group">
                                        <div>
                                            <p className="text-sm font-bold text-slate-500 mb-1 flex items-center gap-1">Devoluções / Falhas <HelpCircle className="w-3 h-3 text-slate-300" /></p>
                                            <h3 className="text-3xl font-black text-red-600">{metrics.failureRate.toFixed(1)}%</h3>
                                            <p className="text-xs text-slate-400 mt-1">Entregas que não conseguimos completar.</p>
                                        </div>
                                        <div className="p-3 bg-red-50 rounded-full text-red-600">
                                            <AlertTriangle className="w-8 h-8" />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                        <h3 className="font-bold text-slate-800 mb-4 flex items-center"><PieChart className="w-5 h-5 mr-2" /> O que aconteceu com as cargas?</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-slate-600">Entregues com Sucesso</span>
                                                    <span className="font-bold text-slate-800">{metrics.completed}</span>
                                                </div>
                                                <div className="w-full bg-slate-100 rounded-full h-2.5">
                                                    <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${(metrics.completed / metrics.total) * 100}%` }}></div>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-slate-600">Entregas Parciais (Faltou item)</span>
                                                    <span className="font-bold text-slate-800">{metrics.partial}</span>
                                                </div>
                                                <div className="w-full bg-slate-100 rounded-full h-2.5">
                                                    <div className="bg-yellow-500 h-2.5 rounded-full" style={{ width: `${(metrics.partial / metrics.total) * 100}%` }}></div>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-slate-600">Falhas / Voltaram para o Galpão</span>
                                                    <span className="font-bold text-slate-800">{metrics.failed}</span>
                                                </div>
                                                <div className="w-full bg-slate-100 rounded-full h-2.5">
                                                    <div className="bg-red-500 h-2.5 rounded-full" style={{ width: `${(metrics.failed / metrics.total) * 100}%` }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                        <h3 className="font-bold text-slate-800 mb-4">Motivos das Falhas</h3>
                                        <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-lg bg-slate-50">
                                            <div className="text-center">
                                                <p className="text-slate-400 text-sm">Gráfico de Pizza aparecerá aqui</p>
                                                <p className="text-xs text-slate-300 mt-1">Ex: Cliente Ausente vs Recusa</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'WAREHOUSE' && (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative">
                                        <div className="absolute right-0 top-0 p-3 opacity-10 text-brand-600"><ClipboardList className="w-16 h-16" /></div>
                                        <p className="text-xs text-slate-500 font-bold uppercase">Aguardando Saída</p>
                                        <h3 className="text-3xl font-black text-brand-600 mt-1">{warehouseMetrics.pendingCount}</h3>
                                        <p className="text-xs text-slate-400 mt-1">Tarefas ainda no galpão.</p>
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative">
                                        <div className="absolute right-0 top-0 p-3 opacity-10 text-accent-600"><Clock className="w-16 h-16" /></div>
                                        <p className="text-xs text-accent-600 font-bold uppercase">Atraso (+24h)</p>
                                        <h3 className="text-3xl font-black text-accent-600 mt-1">{warehouseMetrics.agingCount}</h3>
                                        <p className="text-xs text-accent-400 mt-1">Paradas há mais de 1 dia.</p>
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative">
                                        <div className="absolute right-0 top-0 p-3 opacity-10 text-green-600"><CheckCircle className="w-16 h-16" /></div>
                                        <p className="text-xs text-green-600 font-bold uppercase">Velocidade de Saída</p>
                                        <h3 className="text-3xl font-black text-green-600 mt-1">{warehouseMetrics.expeditionRate.toFixed(1)}%</h3>
                                        <p className="text-xs text-green-600 mt-1">Do total planejado.</p>
                                        <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                                            <div className="bg-green-500 h-full transition-all duration-500" style={{ width: `${warehouseMetrics.expeditionRate}%` }}></div>
                                        </div>
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative">
                                        <div className="absolute right-0 top-0 p-3 opacity-10 text-blue-600"><Package className="w-16 h-16" /></div>
                                        <p className="text-xs text-blue-600 font-bold uppercase">Total de Itens</p>
                                        <h3 className="text-3xl font-black text-blue-600 mt-1">{warehouseMetrics.dispatchedItems} <span className="text-sm font-normal text-slate-400">/ {warehouseMetrics.totalItems}</span></h3>
                                        <p className="text-xs text-blue-400 mt-1">Caixas processadas.</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                                <AlertTriangle className="w-5 h-5 text-orange-500" />
                                                Fila de Atraso (Top 5 mais antigos)
                                            </h3>
                                        </div>
                                        <table className="w-full text-left text-sm">
                                            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                                                <tr>
                                                    <th className="px-4 py-3">ID / Quem Recebe</th>
                                                    <th className="px-4 py-3">Era pra ter saído em</th>
                                                    <th className="px-4 py-3">Volume</th>
                                                    <th className="px-4 py-3">Situação</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {warehouseMetrics.bottlenecks.map(t => (
                                                    <tr key={t.id} className="hover:bg-slate-50">
                                                        <td className="px-4 py-3">
                                                            <p className="font-bold text-slate-800">{t.customerName}</p>
                                                            <p className="text-xs text-slate-400">#{t.id}</p>
                                                        </td>
                                                        <td className="px-4 py-3 text-slate-600">
                                                            {new Date(t.scheduledTime).toLocaleDateString()}
                                                            <br />
                                                            <span className="text-xs text-red-500 font-bold">
                                                                {Math.floor((new Date().getTime() - new Date(t.scheduledTime).getTime()) / (1000 * 60 * 60))}h de espera
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3">{t.items.length} caixas</td>
                                                        <td className="px-4 py-3">
                                                            <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-bold uppercase">
                                                                {t.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {warehouseMetrics.bottlenecks.length === 0 && (
                                                    <tr><td colSpan={4} className="p-8 text-center text-slate-400">Tudo em dia! Nenhuma carga atrasada. 🎉</td></tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl">
                                        <h3 className="font-bold text-slate-800 mb-4">Saúde do Armazém</h3>
                                        <div className="space-y-6">
                                            <div>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-slate-600">Precisão (Itens certos)</span>
                                                    <span className="font-bold text-slate-800">99.8%</span>
                                                </div>
                                                <div className="h-2 bg-slate-200 rounded-full overflow-hidden"><div className="w-[99.8%] h-full bg-green-500"></div></div>
                                            </div>
                                            <div>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-slate-600">Espaço Ocupado</span>
                                                    <span className="font-bold text-slate-800">76%</span>
                                                </div>
                                                <div className="h-2 bg-slate-200 rounded-full overflow-hidden"><div className="w-[76%] h-full bg-brand-500"></div></div>
                                            </div>
                                            <div className="p-4 bg-white rounded-lg border border-slate-200 mt-4">
                                                <p className="text-xs text-slate-500 font-bold uppercase mb-2">💡 Dica do Sistema</p>
                                                <p className="text-sm text-slate-600">
                                                    Priorize carregar as tarefas da "Fila de Atraso" primeiro. Quanto mais tempo elas ficam paradas, maior a chance de multa ou reclamação.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'FINANCIAL' && (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                                        <p className="text-sm font-bold text-slate-500">Valor Total (Meta)</p>
                                        <p className="text-2xl font-bold text-slate-800">{formatCurrency(metrics.totalValue)}</p>
                                        <p className="text-xs text-slate-400 mt-1">Soma de todas as notas fiscais nos caminhões.</p>
                                    </div>
                                    <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                                        <p className="text-sm font-bold text-slate-500">Receita Garantida (Entregue)</p>
                                        <p className="text-2xl font-bold text-green-600">{formatCurrency(metrics.deliveredValue)}</p>
                                        <p className="text-xs text-slate-400 mt-1">Dinheiro das entregas que foram confirmadas com sucesso.</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-red-50 border border-red-100 p-6 rounded-xl">
                                        <h3 className="font-bold text-red-800 mb-2 flex items-center"><AlertTriangle className="w-5 h-5 mr-2" /> Dinheiro em Risco (Prejuízo)</h3>
                                        <p className="text-sm text-red-700 mb-4">Valor das mercadorias que voltaram ou não foram entregues.</p>

                                        <div className="flex items-center gap-4">
                                            <div className="p-4 bg-white rounded-full text-red-600 shadow-sm">
                                                <DollarSign className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <p className="text-3xl font-bold text-slate-800">{formatCurrency(metrics.lostValue)}</p>
                                                <p className="text-sm text-red-500 font-bold mt-1">
                                                    {metrics.totalValue > 0 ? ((metrics.lostValue / metrics.totalValue) * 100).toFixed(1) : 0}% da receita total
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl">
                                        <h3 className="font-bold text-blue-800 mb-2 flex items-center"><DollarSign className="w-5 h-5 mr-2" /> Eficiência de Faturamento</h3>
                                        <p className="text-sm text-blue-700 mb-4">Métricas sobre o valor médio das suas operações.</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="bg-white p-4 rounded-lg shadow-sm">
                                                <p className="text-xs text-slate-500 uppercase font-bold">Ticket Médio</p>
                                                <p className="text-2xl font-bold text-slate-800">{formatCurrency(metrics.total > 0 ? metrics.totalValue / metrics.total : 0)}</p>
                                                <p className="text-[10px] text-slate-400">Valor médio de cada entrega.</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-lg shadow-sm">
                                                <p className="text-xs text-slate-500 uppercase font-bold">Densidade (Pacotes/Parada)</p>
                                                <p className="text-2xl font-bold text-blue-600">{metrics.total > 0 ? (metrics.totalItems / metrics.total).toFixed(1) : 0}</p>
                                                <p className="text-[10px] text-slate-400">Média de caixas entregues por vez.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'DRIVERS' && (
                            <>
                                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                    <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                                        <h3 className="font-bold text-slate-800">Ranking de Motoristas (Quem entregou mais?)</h3>
                                        <button onClick={exportDriverReport} className="text-sm text-brand-600 font-bold hover:underline flex items-center">
                                            <Download className="w-4 h-4 mr-1" /> Baixar Tabela
                                        </button>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                                                <tr>
                                                    <th className="px-6 py-3">Motorista</th>
                                                    <th className="px-6 py-3 text-center">Entregas</th>
                                                    <th className="px-6 py-3 text-center">Realizadas</th>
                                                    <th className="px-6 py-3 text-center">Falhas</th>
                                                    <th className="px-6 py-3">Valor (R$)</th>
                                                    <th className="px-6 py-3 text-center">Score</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {driverPerformance.map((d, index) => (
                                                    <tr key={index} className="hover:bg-slate-50 transition-colors">
                                                        <td className="px-6 py-4 font-medium text-slate-800 flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                                                {(d.name || '?').charAt(0)}
                                                            </div>
                                                            {d.name || 'Sem Nome'}
                                                        </td>
                                                        <td className="px-6 py-4 text-center">{d.metrics.total}</td>
                                                        <td className="px-6 py-4 text-center text-green-600 font-bold">{d.metrics.completed}</td>
                                                        <td className="px-6 py-4 text-center text-red-500">{d.metrics.failed}</td>
                                                        <td className="px-6 py-4">{formatCurrency(d.metrics.value)}</td>
                                                        <td className="px-6 py-4 text-center">
                                                            <span className={`px-2 py-1 rounded text-xs font-bold ${d.metrics.score >= 8 ? 'bg-green-100 text-green-700' :
                                                                d.metrics.score >= 5 ? 'bg-yellow-100 text-yellow-700' :
                                                                    'bg-red-100 text-red-700'
                                                                }`}>
                                                                {d.metrics.score.toFixed(1)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
