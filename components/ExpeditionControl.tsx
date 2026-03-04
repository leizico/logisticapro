import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Task, TaskStatus, ExpeditionStatus, User, SystemSettings, ExpeditionMode } from '../types';
import { DataService } from '../services/dataService';
import OfflineService from '../services/offlineService';
import {
    Package,
    CheckCircle,
    Circle,
    Truck,
    Search,
    Filter,
    AlertTriangle,
    ClipboardCheck,
    Box,
    QrCode,
    ArrowRight,
    Settings,
    Grid,
    List as ListIcon,
    Layers
} from 'lucide-react';

interface ExpeditionControlProps {
    tasks: Task[];
    drivers: User[];
    onUpdateTask: (task: Task) => void;
    onBulkUpdate?: (tasks: Task[]) => Promise<void>;
    onClose: () => void;
}

export const ExpeditionControl: React.FC<ExpeditionControlProps> = ({
    tasks,
    drivers,
    onUpdateTask,
    onBulkUpdate,
    onClose
}) => {
    const [selectedDriverId, setSelectedDriverId] = useState<string>('all');
    const [selectedLoadNumber, setSelectedLoadNumber] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
    const [settings, setSettings] = useState<SystemSettings>({ expeditionMode: 'BY_TASK', allowPartialDispatch: false });
    const [showSettings, setShowSettings] = useState(false);
    const [showDispatched, setShowDispatched] = useState(false);
    const [dispatchedLoads, setDispatchedLoads] = useState<Set<string>>(new Set());
    const [barcodeInput, setBarcodeInput] = useState('');
    const barcodeInputRef = useRef<HTMLInputElement>(null);

    // Load settings and history on mount
    useEffect(() => {
        const init = async () => {
            setSettings(DataService.getSettings());
            const history = await DataService.getDispatchedLoads();
            setDispatchedLoads(new Set(history.map(h => h.loadNumber)));
        };
        init();
    }, []);

    const updateSettings = (newSettings: SystemSettings) => {
        setSettings(newSettings);
        DataService.saveSettings(newSettings);
        setSelectedLoadNumber(''); // Reset load when mode changes or settings update
    };



    // 1. Filtrar tarefas ativas (não canceladas, não concluídas e (NÃO EXPEDIDAS ou Mostrar Expedidas))
    const activeTasks = useMemo(() => {
        return tasks.filter(t =>
            t.status !== TaskStatus.COMPLETED &&
            t.status !== TaskStatus.FAILED &&
            t.status !== TaskStatus.PARTIAL &&
            (showDispatched || t.expeditionStatus !== ExpeditionStatus.DISPATCHED)
        );
    }, [tasks, showDispatched]);

    // 2. Listar Cargas Disponíveis para o Motorista Selecionado
    const availableLoads = useMemo(() => {
        if (selectedDriverId === 'all') return [];
        const driverTasks = activeTasks.filter(t => t.driverId === selectedDriverId);

        // Usar Set para garantir unicidade e trim para evitar duplicatas por espaço
        const loads = new Set<string>();
        driverTasks.forEach(t => {
            if (t.loadNumber) {
                const clean = t.loadNumber.trim();
                // Bloqueia cargas já registradas como expedidas no histórico permanente
                if (clean && !dispatchedLoads.has(clean)) loads.add(clean);
            }
        });

        return Array.from(loads).sort();
    }, [activeTasks, selectedDriverId]);

    // 3. Tarefas Finais da Tela (ExpeditionTasks)
    const expeditionTasks = useMemo(() => {
        return activeTasks.filter(t => {
            const driverMatch = selectedDriverId === 'all' || t.driverId === selectedDriverId;

            // Filtro por carga (Sanitizado)
            const taskLoad = t.loadNumber ? t.loadNumber.trim() : '';
            const loadMatch = settings.expeditionMode === 'BY_LOAD'
                ? taskLoad === selectedLoadNumber
                : (!selectedLoadNumber || taskLoad === selectedLoadNumber);

            const searchMatch = (
                t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (t.nfeNumber && t.nfeNumber.includes(searchTerm)) ||
                t.id.includes(searchTerm)
            );

            return driverMatch && loadMatch && searchMatch;
        });
    }, [activeTasks, selectedDriverId, selectedLoadNumber, searchTerm, settings.expeditionMode]);

    // Lógica para Agrupar Produtos (Funciona para ambos os modos para suportar o Scanner)
    const aggregatedProducts = useMemo(() => {
        if (expeditionTasks.length === 0) return [];

        const products: Record<string, { description: string, totalQty: number, totalShipped: number, totalWeight: number, checked: boolean, itemIds: { taskId: string, itemId: string }[] }> = {};

        expeditionTasks.forEach(task => {
            task.items.forEach(item => {
                const key = item.description.trim().toLowerCase();
                if (!products[key]) {
                    products[key] = {
                        description: item.description,
                        totalQty: 0,
                        totalShipped: 0,
                        totalWeight: 0,
                        checked: true,
                        itemIds: []
                    };
                }
                products[key].totalQty += item.quantity;
                products[key].totalWeight += item.weight;

                // Calculate shipped based on check status
                const shipped = item.checked ? (item.shippedQuantity ?? item.quantity) : 0;
                products[key].totalShipped += shipped;

                if (!item.checked) products[key].checked = false;
                products[key].itemIds.push({ taskId: task.id, itemId: item.id });
            });
        });

        return Object.values(products);
    }, [expeditionTasks, settings.expeditionMode, selectedDriverId, selectedLoadNumber]);


    // Ação Scanner
    const handleBarcodeScan = (code: string) => {
        const needle = code.trim().toLowerCase();
        if (!needle) return;

        console.log("Scanning:", needle);

        // Buscar no array de produtos agregados
        const match = aggregatedProducts.find(p => p.description.toLowerCase().includes(needle));

        if (match) {
            // Marca como conferido
            handleCheckAggregatedProduct(match.description, true);

            // Se estiver no modo Notas, expandir a task correspondente para feedback visual
            if (settings.expeditionMode === 'BY_TASK' && match.itemIds.length > 0) {
                // Pega a primeira task que contem este item e expande
                setExpandedTaskId(match.itemIds[0].taskId);
            }
        } else {
            console.warn(`Item não encontrado: ${code}`);
        }
    };

    // Estatísticas
    const stats = useMemo(() => {
        const total = expeditionTasks.length;
        const pending = expeditionTasks.filter(t => !t.expeditionStatus || t.expeditionStatus === ExpeditionStatus.PENDING).length;
        const checked = expeditionTasks.filter(t => t.expeditionStatus === ExpeditionStatus.CHECKED).length;
        const dispatched = expeditionTasks.filter(t => t.expeditionStatus === ExpeditionStatus.DISPATCHED).length;
        return { total, pending, checked, dispatched };
    }, [expeditionTasks]);

    // --- Actions ---

    const handleCheckItem = (task: Task, itemId: string) => {
        // Block edit if dispatched
        if (task.expeditionStatus === ExpeditionStatus.DISPATCHED) return;

        const updatedItems = task.items.map(item => {
            if (item.id === itemId) {
                const nextChecked = !item.checked;
                let nextShipped = undefined;

                if (nextChecked && item.quantity > 1) {
                    const input = prompt(`Conferir Item: ${item.description}\nQtd Esperada: ${item.quantity}\n\nInforme a quantidade física encontrada:`, item.quantity.toString());
                    if (input === null) return item; // Cancel
                    const val = parseInt(input);
                    if (isNaN(val) || val < 0) { alert("Valor inválido"); return item; }
                    if (val > item.quantity) { alert(`Quantidade excede o total (${item.quantity})`); return item; }

                    nextShipped = val;
                    if (val === 0) return { ...item, checked: false, shippedQuantity: undefined };
                } else if (nextChecked) {
                    nextShipped = 1;
                }

                return { ...item, checked: nextChecked, shippedQuantity: nextShipped };
            }
            return item;
        });

        // Check if ALL items are checked to update Task Expedition Status
        const allChecked = updatedItems.every(i => i.checked);
        const newStatus = allChecked ? ExpeditionStatus.CHECKED : ExpeditionStatus.PENDING;

        onUpdateTask({
            ...task,
            items: updatedItems,
            expeditionStatus: newStatus
        });
    };

    // Ação para conferir produto agregado (afeta múltiplas tasks)
    const handleCheckAggregatedProduct = async (description: string, targetState: boolean) => {
        const targetDesc = description.trim().toLowerCase();

        // 1. Filtrar tarefas relevantes (Ignorando expedidas)
        const relevantTasks = expeditionTasks
            .filter(t => t.expeditionStatus !== ExpeditionStatus.DISPATCHED)
            .filter(t => t.items.some(i => i.description.trim().toLowerCase() === targetDesc));

        if (relevantTasks.length === 0) return;

        // 2. Calcular total e Perguntar Quantidade (Distribuir FIFO)
        const totalExpected = relevantTasks.reduce((acc, t) => {
            const i = t.items.find(it => it.description.trim().toLowerCase() === targetDesc);
            return acc + (i?.quantity || 0);
        }, 0);

        let quantityToDistribute = totalExpected;

        if (targetState && totalExpected > 1) {
            const input = prompt(`Conferência Agrupada: ${description}\n\nTotal Esperado: ${totalExpected}\nInforme a quantidade física total encontrada:`, totalExpected.toString());
            if (input === null) return;
            const val = parseInt(input);
            if (isNaN(val) || val < 0) { alert("Valor inválido"); return; }
            if (val > totalExpected) { alert(`Quantidade excede o esperado (${totalExpected})`); return; }
            quantityToDistribute = val;
            if (val === 0) targetState = false;
        }

        let remaining = quantityToDistribute;

        // 3. Preparar Updates Distribuindo a Quantidade
        const updates = relevantTasks.map(task => {
            const updatedItems = task.items.map(item => {
                if (item.description.trim().toLowerCase() === targetDesc) {
                    let nextShipped = undefined;
                    let nextChecked = targetState;

                    if (targetState) {
                        const demand = item.quantity;
                        const take = Math.min(demand, remaining);
                        nextShipped = take;
                        remaining -= take;

                        // Se não sobrar nada, este item fica PENDENTE (unchecked) ou Checked Parcial?
                        // Se take > 0, Checked. Se take 0, Unchecked.
                        nextChecked = take > 0;
                    }

                    return { ...item, checked: nextChecked, shippedQuantity: targetState ? nextShipped : undefined };
                }
                return item;
            });

            // Check status
            const allChecked = updatedItems.every(i => i.checked);
            const newStatus = allChecked ? ExpeditionStatus.CHECKED : ExpeditionStatus.PENDING;

            return {
                ...task,
                items: updatedItems,
                expeditionStatus: newStatus
            };
        });

        if (updates.length === 0) return;

        // Se houver múltiplas tasks afetadas (comum para items repetidos), usar Bulk Update
        if (updates.length > 1 && onBulkUpdate) {
            console.log(`Conferindo item agregado em ${updates.length} tasks via Bulk Update`);
            await onBulkUpdate(updates);
        } else {
            // Se for apenas 1 ou não tiver suporte a bulk, atualiza individualmente
            updates.forEach(u => onUpdateTask(u));
        }
    };

    const handleDispatchTask = (task: Task) => {
        // Verificar completude
        const allChecked = task.items.every(i => i.checked);
        const isDispatched = task.expeditionStatus === ExpeditionStatus.DISPATCHED;

        // RULE: Dispatch is irreversible via this action. Block re-dispatch.
        if (isDispatched) return;

        // Se tentando expedir e não está completo
        if (!allChecked) {
            if (!confirm(`Nota incompleta. Deseja realizar EXPEDIÇÃO PARCIAL desta nota?`)) {
                return;
            }
        }

        const newStatus = ExpeditionStatus.DISPATCHED;

        onUpdateTask({
            ...task,
            expeditionStatus: newStatus
        });
    };

    const handleDispatchAllLoad = async () => {
        // Tarefas totais desta carga e motorista que estão visíveis
        const allLoadTasks = expeditionTasks;

        // Tarefas prontas (CHECKED)
        const readyTasks = allLoadTasks.filter(t => t.expeditionStatus === ExpeditionStatus.CHECKED);

        // Tarefas pendentes
        const pendingTasks = allLoadTasks.filter(t => t.expeditionStatus !== ExpeditionStatus.CHECKED && t.expeditionStatus !== ExpeditionStatus.DISPATCHED);

        if (readyTasks.length === 0) {
            alert("Nenhum item foi conferido completamente. Realize a conferência dos itens antes de expedir.");
            return;
        }

        let confirmMsg = '';
        const isPartial = pendingTasks.length > 0;

        if (isPartial) {
            confirmMsg = `⚠️ ATENÇÃO: Carga Incompleta!\n\n${readyTasks.length} tarefas PRONTAS.\n${pendingTasks.length} tarefas PENDENTES.\n\nDeseja realizar uma EXPEDIÇÃO PARCIAL (apenas itens conferidos)?\nA Carga permanecerá aberta para o restante.`;
        } else {
            confirmMsg = `Confirma a expedição COMPLETA da Carga ${selectedLoadNumber}?\n(${readyTasks.length} tarefas conferidas)`;
        }

        if (confirm(confirmMsg)) {
            const updates = readyTasks.map(t => ({ ...t, expeditionStatus: ExpeditionStatus.DISPATCHED }));

            // Registrar Carga como Finalizada PERMANENTEMENTE APENAS SE FULL
            if (!isPartial) {
                const manifest = {
                    loadNumber: selectedLoadNumber,
                    driverId: selectedDriverId,
                    dispatchedAt: new Date().toISOString(),
                    status: 'DISPATCHED' as const,
                    totalTasks: readyTasks.length,
                    taskIds: readyTasks.map(t => t.id)
                };

                await DataService.registerDispatchedLoad(manifest);

                // Queue for offline sync guarantee
                OfflineService.handleDispatchedLoad(manifest);

                // Atualizar estado local para sumir imediatamente da lista
                setDispatchedLoads(prev => {
                    const next = new Set(prev);
                    next.add(selectedLoadNumber);
                    return next;
                });

                // Resetar seleção
                setSelectedLoadNumber('');
            }





            if (onBulkUpdate) {
                try {
                    await onBulkUpdate(updates);
                    if (isPartial) {
                        alert(`Expedição PARCIAL realizada com sucesso!\n${updates.length} itens liberados.`);
                    }
                } catch (error) {
                    console.error("Erro no bulk update:", error);
                    alert("Erro ao expedir carga. Tente novamente.");
                }
            } else {
                // Fallback Sequencial com Delay
                console.warn("Usando fallback sequencial para evitar throttling.");
                for (const task of updates) {
                    onUpdateTask(task);
                    await new Promise(r => setTimeout(r, 100)); // Delay 100ms
                }
            }
        }
    };

    const handleCheckAll = (task: Task) => {
        if (task.expeditionStatus === ExpeditionStatus.DISPATCHED) return;

        const allChecked = task.items.every(i => i.checked);
        const updatedItems = task.items.map(item => ({ ...item, checked: !allChecked }));

        onUpdateTask({
            ...task,
            items: updatedItems,
            expeditionStatus: !allChecked ? ExpeditionStatus.CHECKED : ExpeditionStatus.PENDING
        });
    };

    useEffect(() => {
        // Limpar seleção de carga se o motorista mudar
        setSelectedLoadNumber('');
    }, [selectedDriverId]);

    return (
        <div className="fixed inset-0 bg-slate-100 z-50 flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
                <div className="flex items-center space-x-3">
                    <div className="bg-brand-600 p-2 rounded-lg">
                        <ClipboardCheck className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="font-bold text-xl text-slate-800">Controle de Expedição</h1>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span>Modo: </span>
                            <span className="font-bold bg-brand-50 text-brand-700 px-2 py-0.5 rounded border border-brand-100 uppercase">
                                {settings.expeditionMode === 'BY_TASK' ? 'Por Nota Fiscal' : 'Carga Consolidada'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* KPI Cards Mini */}
                <div className="hidden md:flex space-x-4">
                    <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-200 text-center">
                        <span className="block text-xs font-bold text-slate-500 uppercase">Pendentes</span>
                        <span className="text-lg font-bold text-slate-700">{stats.pending}</span>
                    </div>
                    <div className="bg-green-50 px-4 py-2 rounded-lg border border-green-200 text-center">
                        <span className="block text-xs font-bold text-green-600 uppercase">Conferidos</span>
                        <span className="text-lg font-bold text-green-700">{stats.checked}</span>
                    </div>
                    <div className="bg-brand-50 px-4 py-2 rounded-lg border border-brand-200 text-center">
                        <span className="block text-xs font-bold text-brand-600 uppercase">Expedidos</span>
                        <span className="text-lg font-bold text-brand-700">{stats.dispatched}</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowDispatched(!showDispatched)}
                        className={`p-2 rounded-lg transition-colors ${showDispatched ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        title={showDispatched ? "Ocultar Expedidos" : "Mostrar Expedidos"}
                    >
                        <Layers className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => setShowSettings(!showSettings)}
                        className={`p-2 rounded-lg transition-colors ${showSettings ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        title="Configurações de Expedição"
                    >
                        <Settings className="w-5 h-5" />
                    </button>
                    <button
                        onClick={onClose}
                        className="bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-lg font-bold transition-colors"
                    >
                        Fechar
                    </button>
                </div>
            </div>

            {/* Settings Panel */}
            {showSettings && (
                <div className="bg-slate-50 border-b border-brand-100 p-4 animate-in slide-in-from-top-2">
                    <div className="max-w-4xl mx-auto">
                        <h3 className="font-bold text-brand-900 mb-3 flex items-center"><Settings className="w-4 h-4 mr-2" /> Configurações do Módulo</h3>
                        <div className="flex flex-wrap gap-4">
                            <label className="flex items-center space-x-3 cursor-pointer p-3 bg-white border border-slate-200 rounded-lg hover:border-brand-300 transition-all w-64">
                                <input
                                    type="radio"
                                    name="mode"
                                    checked={settings.expeditionMode === 'BY_TASK'}
                                    onChange={() => updateSettings({ ...settings, expeditionMode: 'BY_TASK' })}
                                    className="w-4 h-4 text-brand-600"
                                />
                                <div>
                                    <span className="block font-medium text-slate-700 flex items-center"><ListIcon className="w-4 h-4 mr-1" /> Por Nota Fiscal</span>
                                    <span className="block text-xs text-slate-400">Confere item por item de cada nota individualmente.</span>
                                </div>
                            </label>

                            <label className="flex items-center space-x-3 cursor-pointer p-3 bg-white border border-slate-200 rounded-lg hover:border-brand-300 transition-all w-64">
                                <input
                                    type="radio"
                                    name="mode"
                                    checked={settings.expeditionMode === 'BY_LOAD'}
                                    onChange={() => updateSettings({ ...settings, expeditionMode: 'BY_LOAD' })}
                                    className="w-4 h-4 text-brand-600"
                                />
                                <div>
                                    <span className="block font-medium text-slate-700 flex items-center"><Layers className="w-4 h-4 mr-1" /> Carga Consolidada</span>
                                    <span className="block text-xs text-slate-400">Agrupa produtos iguais de todas as notas para conferência total.</span>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row">

                {/* Sidebar / Filters */}
                <div className="w-full md:w-80 bg-white border-r border-slate-200 p-4 flex flex-col gap-4 overflow-y-auto z-10 shadow-sm md:shadow-none">

                    {/* 1. SELEÇÃO DE MOTORISTA */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">1. Motorista / Veículo</label>
                        <div className="relative">
                            <Truck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                value={selectedDriverId}
                                onChange={(e) => setSelectedDriverId(e.target.value)}
                                className={`w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500 ${settings.expeditionMode === 'BY_LOAD' && selectedDriverId === 'all' ? 'border-red-300 ring-2 ring-red-50' : 'border-slate-300'}`}
                            >
                                <option value="all">Selecione um Motorista...</option>
                                {drivers.map(d => (
                                    <option key={d.id} value={d.id}>{d.name} {d.vehiclePlate ? `[${d.vehiclePlate}]` : ''}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* 2. SELEÇÃO DE CARGA (Aparece condicionalmente ou sempre, mas vital para BY_LOAD) */}
                    <div className={`transition-all duration-300 ${availableLoads.length > 0 ? 'opacity-100' : 'opacity-50 grayscale'}`}>
                        <label className="block text-sm font-bold text-slate-700 mb-1 flex justify-between">
                            <span>2. Carga / Romaneio</span>
                            <span className="text-xs font-normal text-slate-400">{availableLoads.length} disp.</span>
                        </label>
                        <div className="relative">
                            <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                value={selectedLoadNumber}
                                onChange={(e) => setSelectedLoadNumber(e.target.value)}
                                disabled={availableLoads.length === 0}
                                className={`w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500 
                                    ${settings.expeditionMode === 'BY_LOAD' && !selectedLoadNumber ? 'border-red-300 ring-2 ring-red-50' : 'border-slate-300'}
                                `}
                            >
                                <option value="">{availableLoads.length === 0 ? 'Nenhuma carga pendente' : 'Selecione a Carga...'}</option>
                                {availableLoads.map(load => (
                                    <option key={load} value={load}>Carga #{load}</option>
                                ))}
                            </select>
                        </div>
                        {settings.expeditionMode === 'BY_LOAD' && selectedDriverId !== 'all' && availableLoads.length === 0 && (
                            <p className="text-xs text-orange-500 mt-1">Este motorista não tem cargas pendentes registradas.</p>
                        )}
                    </div>

                    <hr className="border-slate-100" />

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Buscar Item</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Número NFe, Cliente, Produto..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-brand-500 focus:border-brand-500"
                            />
                        </div>
                    </div>

                    <div className="bg-brand-50 p-4 rounded-lg border border-brand-100">
                        <h3 className="text-sm font-bold text-brand-800 flex items-center mb-2">
                            <QrCode className="w-4 h-4 mr-2" /> Leitor Ativo
                        </h3>
                        <p className="text-xs text-brand-600 mb-3">Conferência automática por código de barras.</p>
                        <input
                            ref={barcodeInputRef}
                            type="text"
                            value={barcodeInput}
                            onChange={(e) => setBarcodeInput(e.target.value)}
                            placeholder="Aguardando..."
                            className="w-full bg-white border border-brand-200 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleBarcodeScan(barcodeInput);
                                    setBarcodeInput('');
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Task List / Load View */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50">
                    <div className="max-w-5xl mx-auto space-y-4">

                        {/* Scanner for BY_TASK Mode */}
                        {settings.expeditionMode === 'BY_TASK' && expeditionTasks.length > 0 && (
                            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-col md:flex-row items-center gap-4 mb-4">
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <div className="p-3 bg-brand-100 rounded-full text-brand-600">
                                        <QrCode className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-700">Scanner Notas</h3>
                                        <p className="text-xs text-slate-500">Bipe para conferir</p>
                                    </div>
                                </div>
                                <div className="relative flex-1 w-full">
                                    <input
                                        value={barcodeInput}
                                        onChange={(e) => setBarcodeInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                handleBarcodeScan(barcodeInput);
                                                setBarcodeInput('');
                                                e.currentTarget.focus();
                                            }
                                        }}
                                        placeholder="Código de Barras..."
                                        className="w-full bg-slate-50 border-2 border-slate-300 focus:border-brand-500 focus:bg-white rounded-lg px-4 py-3 pl-4 text-lg font-mono text-slate-800 shadow-inner outline-none transition-all"
                                    />
                                </div>
                            </div>
                        )}

                        {/* MODE: BY CONTENT (Aggregated Load) */}
                        {settings.expeditionMode === 'BY_LOAD' ? (
                            (!selectedDriverId || selectedDriverId === 'all' || !selectedLoadNumber) ? (
                                <div className="flex flex-col items-center justify-center h-full text-slate-400 min-h-[400px]">
                                    <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                                        <Layers className="w-10 h-10 text-slate-300" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-600 mb-2">Seleção Necessária</h3>
                                    <p className="max-w-md text-center">Para expedição consolidada, você deve selecionar um <strong>Motorista</strong> e o <strong>Número da Carga</strong> à esquerda.</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Leitor de Código de Barras REAL DESTACADO */}
                                    <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-col md:flex-row items-center gap-4">
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <div className="p-3 bg-brand-100 rounded-full text-brand-600">
                                                <QrCode className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-700">Scanner Rápido</h3>
                                                <p className="text-xs text-slate-500">Pronto para leitura</p>
                                            </div>
                                        </div>
                                        <div className="relative flex-1 w-full">
                                            <input
                                                value={barcodeInput}
                                                onChange={(e) => setBarcodeInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        handleBarcodeScan(barcodeInput);
                                                        setBarcodeInput('');
                                                        // Manter foco
                                                        e.currentTarget.focus();
                                                    }
                                                }}
                                                placeholder="Bipe o código aqui para conferir..."
                                                className="w-full bg-slate-50 border-2 border-slate-300 focus:border-brand-500 focus:bg-white rounded-lg px-4 py-3 pl-4 text-lg font-mono text-slate-800 shadow-inner outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-r from-brand-700 to-brand-600 p-6 rounded-xl text-white shadow-lg relative overflow-hidden">
                                        <div className="flex justify-between items-center relative z-10">
                                            <div>
                                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                                    <Layers className="w-6 h-6" /> Consolidação de Carga
                                                </h2>
                                                <div className="flex items-center gap-4 mt-2">
                                                    <p className="text-brand-100">Carga: <strong>{selectedLoadNumber}</strong></p>
                                                    <span className="text-brand-200">•</span>
                                                    <p className="text-brand-100">{expeditionTasks.length} Entregas</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-4xl font-bold">
                                                    {Math.round((stats.checked / stats.total) * 100 || 0)}%
                                                </div>
                                                <div className="text-xs uppercase opacity-80">Conferido</div>
                                            </div>
                                        </div>
                                        {/* Progress Bar Background */}
                                        <div className="absolute bottom-0 left-0 h-1.5 bg-black/20 w-full">
                                            <div
                                                className="h-full bg-green-400 transition-all duration-500"
                                                style={{ width: `${(stats.checked / stats.total) * 100 || 0}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                        <table className="w-full text-left">
                                            <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
                                                <tr>
                                                    <th className="px-6 py-4">Status</th>
                                                    <th className="px-6 py-4">Produto / Descrição</th>
                                                    <th className="px-6 py-4 text-center">Peso Total</th>
                                                    <th className="px-6 py-4 text-center">Quantidade Total</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 text-sm">
                                                {aggregatedProducts.map((prod, idx) => (
                                                    <tr key={idx}
                                                        className={`hover:bg-slate-50 cursor-pointer transition-colors ${prod.checked ? 'bg-green-50/50' : ''}`}
                                                        onClick={() => handleCheckAggregatedProduct(prod.description, !prod.checked)}
                                                    >
                                                        <td className="px-6 py-4">
                                                            {prod.checked ? <CheckCircle className="w-6 h-6 text-green-500" /> : <Circle className="w-6 h-6 text-slate-300" />}
                                                        </td>
                                                        <td className="px-6 py-4 font-bold text-slate-700">{prod.description}</td>
                                                        <td className="px-6 py-4 text-center font-mono text-slate-500">{prod.totalWeight.toFixed(1)}kg</td>
                                                        <td className="px-6 py-4 text-center">
                                                            <span className={`text-lg font-bold ${prod.checked ? 'text-green-600' : 'text-slate-800'}`}>
                                                                {prod.checked ? (prod.totalShipped ?? prod.totalQty) : prod.totalQty}
                                                            </span>
                                                            <span className="text-xs text-slate-400 ml-1">/ {prod.totalQty} un</span>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {aggregatedProducts.length === 0 && (
                                                    <tr><td colSpan={4} className="p-8 text-center text-slate-400">Nenhum produto encontrado nesta carga.</td></tr>
                                                )}
                                            </tbody>
                                            <tfoot className="bg-slate-50 font-bold text-slate-700">
                                                <tr>
                                                    <td colSpan={2} className="px-6 py-4 text-right">TOTAIS:</td>
                                                    <td className="px-6 py-4 text-center">{aggregatedProducts.reduce((acc, p) => acc + p.totalWeight, 0).toFixed(1)}kg</td>
                                                    <td className="px-6 py-4 text-center">{aggregatedProducts.reduce((acc, p) => acc + p.totalQty, 0)} items</td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>

                                    <div className="flex justify-end pt-4 gap-4">
                                        <button
                                            onClick={handleDispatchAllLoad}
                                            className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg flex items-center gap-2"
                                        >
                                            <Truck className="w-5 h-5" /> Expedir Carga Completa
                                        </button>
                                    </div>
                                </div>
                            )
                        ) : (

                            // MODE: BY TASK (Original)
                            expeditionTasks.length === 0 ? (
                                <div className="text-center py-20">
                                    <Box className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-slate-500">Nenhuma carga para conferir</h3>
                                    <p className="text-slate-400">Tente mudar os filtros de busca.</p>
                                </div>
                            ) : (
                                expeditionTasks.map(task => {
                                    const totalItems = task.items.length;
                                    const checkedItems = task.items.filter(i => i.checked).length;
                                    const isComplete = checkedItems === totalItems;
                                    const isDispatched = task.expeditionStatus === ExpeditionStatus.DISPATCHED;
                                    const progress = Math.round((checkedItems / totalItems) * 100);

                                    return (
                                        <div key={task.id} className={`bg-white rounded-xl shadow-sm border transition-all ${isDispatched ? 'border-green-200 opacity-75' : 'border-slate-200'}`}>
                                            {/* Task Header */}
                                            <div
                                                className="p-4 cursor-pointer hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                                                onClick={() => setExpandedTaskId(expandedTaskId === task.id ? null : task.id)}
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <div className={`p-2 rounded-full ${isDispatched ? 'bg-green-100 text-green-600' : isComplete ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                                                        {isDispatched ? <Truck className="w-5 h-5" /> : <Box className="w-5 h-5" />}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-slate-800">{task.customerName}</h3>
                                                        <p className="text-xs text-slate-500 font-mono">
                                                            NFe: {task.nfeNumber || 'S/N'} • {task.driverName || 'Sem motorista'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-4">
                                                    {/* Progress Bar */}
                                                    <div className="flex flex-col items-end w-32">
                                                        <div className="text-xs font-bold text-slate-600 mb-1">
                                                            {checkedItems}/{totalItems} conferidos
                                                        </div>
                                                        <div className="w-full bg-slate-100 rounded-full h-2">
                                                            <div
                                                                className={`h-2 rounded-full transition-all duration-500 ${isComplete ? 'bg-green-500' : 'bg-indigo-500'}`}
                                                                style={{ width: `${progress}%` }}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col items-end">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${isDispatched ? 'bg-blue-100 text-blue-700' :
                                                            isComplete ? 'bg-green-100 text-green-700' :
                                                                'bg-yellow-100 text-yellow-700'
                                                            }`}>
                                                            {task.expeditionStatus || 'PENDENTE'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Task Items (Expandable) */}
                                            {expandedTaskId === task.id && (
                                                <div className="border-t border-slate-100 p-4 bg-slate-50/50">
                                                    <div className="flex justify-between items-center mb-4">
                                                        <h4 className="text-sm font-bold text-slate-700 uppercase">Itens da Carga</h4>
                                                        <div className="space-x-2">
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); handleCheckAll(task); }}
                                                                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium underline"
                                                                disabled={isDispatched}
                                                            >
                                                                {task.items.every(i => i.checked) ? 'Desmarcar Todos' : 'Marcar Todos'}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                                                        {task.items.map(item => (
                                                            <div
                                                                key={item.id}
                                                                onClick={() => !isDispatched && handleCheckItem(task, item.id)}
                                                                className={`
                                                  p-3 rounded-lg border flex items-start space-x-3 cursor-pointer transition-all
                                                  ${item.checked
                                                                        ? 'bg-green-50 border-green-200 shadow-sm'
                                                                        : 'bg-white border-slate-200 hover:border-brand-300'
                                                                    }
                                                  ${isDispatched ? 'opacity-60 cursor-not-allowed' : ''}
                                              `}
                                                            >
                                                                <div className={`mt-0.5 ${item.checked ? 'text-green-500' : 'text-slate-300'}`}>
                                                                    {item.checked ? <CheckCircle className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                                                                </div>
                                                                <div>
                                                                    <p className={`text-sm font-medium ${item.checked ? 'text-green-900' : 'text-slate-700'}`}>
                                                                        {item.description}
                                                                    </p>
                                                                    <p className="text-xs text-slate-500">
                                                                        Qtd: <b className={item.checked && item.shippedQuantity !== undefined && item.shippedQuantity < item.quantity ? "text-orange-600" : ""}>{item.checked ? item.shippedQuantity ?? item.quantity : item.quantity}</b>/{item.quantity} | Peso: {item.weight}kg
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    <div className="flex justify-end pt-2 border-t border-slate-100">
                                                        <button
                                                            onClick={() => handleDispatchTask(task)}
                                                            disabled={isDispatched}
                                                            className={`
                                                flex items-center space-x-2 px-6 py-2 rounded-lg font-bold shadow-sm transition-all
                                                ${isDispatched
                                                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                                                    : isComplete
                                                                        ? 'bg-blue-600 hover:bg-blue-700 text-white animate-pulse'
                                                                        : 'bg-orange-100 text-orange-700 hover:bg-orange-200 ring-1 ring-orange-300'
                                                                }
                                            `}
                                                        >
                                                            {task.expeditionStatus === ExpeditionStatus.DISPATCHED ? (
                                                                <><span>Expedido</span> <CheckCircle className="w-5 h-5" /></>
                                                            ) : (
                                                                <><span>Expedir Carga</span> <ArrowRight className="w-5 h-5" /></>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
