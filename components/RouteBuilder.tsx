import React, { useState, useEffect, useRef } from 'react';
import { Task, User, TaskStatus } from '../types';
import { GeminiService } from '../services/geminiService';
import { DataService } from '../services/dataService';
import { Map, ArrowUp, ArrowDown, Trash2, Save, Sparkles, Loader2, X, Plus, User as UserIcon, Navigation } from 'lucide-react';

// Declare Leaflet
declare const L: any;

interface RouteBuilderProps {
    tasks: Task[];
    drivers: User[];
    onClose: () => void;
    onUpdateTasks: (tasks: Task[]) => void;
}

// Helper: Haversine Distance (km)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
};

const calculateCumulativeDistance = (tasks: Task[], currentIndex: number) => {
    let total = 0;
    let prevLat = -23.550520; // Default Start (SP)
    let prevLng = -46.633308;

    for (let i = 0; i <= currentIndex; i++) {
        const t = tasks[i];
        if (t.address.lat && t.address.lng) {
            total += calculateDistance(prevLat, prevLng, t.address.lat, t.address.lng);
            prevLat = t.address.lat;
            prevLng = t.address.lng;
        }
    }
    return total;
};

export const RouteBuilder: React.FC<RouteBuilderProps> = ({ tasks, drivers, onClose, onUpdateTasks }) => {
    const [selectedDriverId, setSelectedDriverId] = useState<string>('');
    const [availableTasks, setAvailableTasks] = useState<Task[]>([]);
    const [routeTasks, setRouteTasks] = useState<Task[]>([]);
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const mapRef = useRef<HTMLDivElement>(null);
    const leafletMap = useRef<any>(null);

    // Initialize lists based on selected driver
    // Initialize lists based on selected driver
    // FIX: Remove 'tasks' dependency to prevent external refresh timers from resetting unsaved route changes.
    // This addresses the user requirement: "Timer temporizador não deve influenciar na rotina".
    useEffect(() => {
        const unassigned = tasks.filter(t => !t.driverId && t.status !== TaskStatus.COMPLETED && t.status !== TaskStatus.FAILED);
        setAvailableTasks(unassigned);

        if (selectedDriverId) {
            const driverTasks = tasks
                .filter(t => t.driverId === selectedDriverId && t.status !== TaskStatus.COMPLETED && t.status !== TaskStatus.FAILED)
                .sort((a, b) => (a.routeOrder || 0) - (b.routeOrder || 0));
            setRouteTasks(driverTasks);
        } else {
            setRouteTasks([]);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedDriverId]);

    // Map Initialization & Update
    useEffect(() => {
        if (!mapRef.current || !L) return;

        if (!leafletMap.current) {
            leafletMap.current = L.map(mapRef.current).setView([-23.550520, -46.633308], 10);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap'
            }).addTo(leafletMap.current);
        }

        // Clear layers
        leafletMap.current.eachLayer((layer: any) => {
            if (layer instanceof L.Marker || layer instanceof L.Polyline) {
                leafletMap.current.removeLayer(layer);
            }
        });

        const latLngs: [number, number][] = [];

        // Plot Route Tasks (Numbered)
        routeTasks.forEach((task, index) => {
            if (task.address.lat && task.address.lng) {
                latLngs.push([task.address.lat, task.address.lng]);

                const iconHtml = `
          <div style="background-color: #002855; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 10px;">
            ${index + 1}
          </div>
        `;
                const customIcon = L.divIcon({
                    className: 'custom-map-marker',
                    html: iconHtml,
                    iconSize: [24, 24],
                    iconAnchor: [12, 12]
                });

                L.marker([task.address.lat, task.address.lng], { icon: customIcon })
                    .addTo(leafletMap.current)
                    .bindPopup(`<b>${index + 1}. ${task.customerName}</b><br/>${task.address.street}`);
            }
        });

        // Plot Available Tasks (Grey dots)
        availableTasks.forEach((task) => {
            if (task.address.lat && task.address.lng) {
                const iconHtml = `
          <div style="background-color: #94a3b8; width: 12px; height: 12px; border-radius: 50%; border: 1px solid white; box-shadow: 0 1px 2px rgba(0,0,0,0.3);"></div>
        `;
                const customIcon = L.divIcon({
                    className: 'custom-map-marker-dot',
                    html: iconHtml,
                    iconSize: [12, 12],
                    iconAnchor: [6, 6]
                });

                L.marker([task.address.lat, task.address.lng], { icon: customIcon })
                    .addTo(leafletMap.current)
                    .bindPopup(`<b>Disponível: ${task.customerName}</b><br/>${task.address.street}`);
            }
        });

        if (latLngs.length > 0) {
            const polyline = L.polyline(latLngs, { color: '#002855', weight: 4, opacity: 0.8 }).addTo(leafletMap.current);
            leafletMap.current.fitBounds(polyline.getBounds(), { padding: [50, 50] });
        } else if (availableTasks.length > 0) {
            // Fit bounds to all available tasks if no route
            const allPoints = availableTasks
                .filter(t => t.address.lat && t.address.lng)
                .map(t => [t.address.lat!, t.address.lng!] as [number, number]);

            if (allPoints.length > 0) {
                const bounds = L.latLngBounds(allPoints);
                leafletMap.current.fitBounds(bounds, { padding: [50, 50] });
            }
        }

        setTimeout(() => leafletMap.current?.invalidateSize(), 100);

    }, [routeTasks, availableTasks]);


    // Actions
    const addToRoute = (task: Task) => {
        setAvailableTasks(prev => prev.filter(t => t.id !== task.id));
        setRouteTasks(prev => [...prev, task]);
    };

    const removeFromRoute = (task: Task) => {
        setRouteTasks(prev => prev.filter(t => t.id !== task.id));
        setAvailableTasks(prev => [...prev, task]);
    };

    const moveUp = (index: number) => {
        if (index === 0) return;
        const newRoute = [...routeTasks];
        [newRoute[index - 1], newRoute[index]] = [newRoute[index], newRoute[index - 1]];
        setRouteTasks(newRoute);
    };

    const moveDown = (index: number) => {
        if (index === routeTasks.length - 1) return;
        const newRoute = [...routeTasks];
        [newRoute[index + 1], newRoute[index]] = [newRoute[index], newRoute[index + 1]];
        setRouteTasks(newRoute);
    };

    const handleOptimize = async () => {
        if (routeTasks.length < 2) return;
        setIsOptimizing(true);
        try {
            // Use existing Gemini Service
            const optimizedIds = await GeminiService.optimizeRoute(routeTasks);

            // Reorder based on returned IDs
            const optimizedRoute: Task[] = [];
            optimizedIds.forEach(id => {
                const task = routeTasks.find(t => t.id === id);
                if (task) optimizedRoute.push(task);
            });

            // Add any missing ones (fallback)
            routeTasks.forEach(t => {
                if (!optimizedIds.includes(t.id)) optimizedRoute.push(t);
            });

            setRouteTasks(optimizedRoute);
        } catch (error) {
            console.error("Optimization failed", error);
            alert("Falha na otimização automática.");
        } finally {
            setIsOptimizing(false);
        }
    };

    const handleSave = async () => {
        if (!selectedDriverId) {
            alert("Selecione um motorista para salvar a rota.");
            return;
        }
        setIsSaving(true);

        try {
            const driver = drivers.find(d => d.id === selectedDriverId);

            // 1. Update Route Tasks (Assigned + Order)
            const updates = routeTasks.map((t, index) => ({
                ...t,
                driverId: selectedDriverId,
                driverName: driver?.name,
                routeOrder: index + 1
            }));

            // 2. Update Available Tasks (Unassigned)
            // Note: We only need to update those that WERE assigned to this driver but were removed
            // But for simplicity, we can just save the 'updates' list. 
            // The 'availableTasks' in this view are unassigned. If a task was moved from Route -> Available, 
            // we need to clear its driverId.

            const unassignedUpdates = availableTasks
                .filter(t => t.driverId === selectedDriverId) // Only those that belonged to this driver
                .map(t => ({
                    ...t,
                    driverId: undefined,
                    driverName: undefined,
                    routeOrder: 0
                }));

            const allUpdates = [...updates, ...unassignedUpdates];

            // Save one by one (Backend limitation)
            for (const task of allUpdates) {
                await DataService.updateTask(task);
            }

            // Update parent state
            // We need to merge these updates into the full tasks list
            const currentTaskIds = new Set(allUpdates.map(t => t.id));
            const otherTasks = tasks.filter(t => !currentTaskIds.has(t.id));
            onUpdateTasks([...otherTasks, ...allUpdates]);

            alert("Rota salva com sucesso!");
            onClose();

        } catch (error) {
            console.error("Save failed", error);
            alert("Erro ao salvar a rota.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-50 flex flex-col">
            {/* Header */}
            <div className="bg-brand-900 text-white p-4 flex justify-between items-center shadow-md">
                <div className="flex items-center space-x-3">
                    <Navigation className="w-6 h-6 text-accent-400" />
                    <div>
                        <h2 className="font-bold text-lg">Roteirizador Inteligente</h2>
                        <p className="text-xs text-slate-400">Planejamento e Otimização de Rotas</p>
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                    <select
                        value={selectedDriverId}
                        onChange={(e) => setSelectedDriverId(e.target.value)}
                        className="bg-slate-800 border border-slate-700 text-white text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block p-2.5"
                    >
                        <option value="">Selecione um Motorista...</option>
                        {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Panel: Lists */}
                <div className="w-1/3 bg-slate-50 border-r border-slate-200 flex flex-col min-w-[350px]">

                    {/* Route List (Top) */}
                    <div className="flex-1 flex flex-col overflow-hidden border-b border-slate-200">
                        <div className="p-3 bg-white border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-700 flex items-center">
                                <Map className="w-4 h-4 mr-2 text-brand-700" />
                                Rota Atual ({routeTasks.length})
                            </h3>
                            <button
                                onClick={handleOptimize}
                                disabled={isOptimizing || routeTasks.length < 2}
                                className="text-xs flex items-center bg-brand-100 text-brand-800 px-2 py-1 rounded hover:bg-brand-200 disabled:opacity-50"
                            >
                                {isOptimizing ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Sparkles className="w-3 h-3 mr-1" />}
                                Otimizar IA
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-2 bg-slate-100">
                            {routeTasks.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm">
                                    <p>Nenhuma tarefa na rota.</p>
                                    <p className="text-xs mt-1">Selecione um motorista e adicione tarefas.</p>
                                </div>
                            ) : (
                                routeTasks.map((task, index) => (
                                    <div key={task.id} className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 flex items-center group">
                                        <div className="w-6 h-6 rounded-full bg-brand-700 text-white flex items-center justify-center text-xs font-bold mr-3 flex-shrink-0">
                                            {index + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-slate-800 truncate">{task.customerName}</p>
                                            <p className="text-xs text-slate-500 truncate">{task.address.city} - {task.address.street}, {task.address.number}</p>
                                            <p className="text-[10px] text-brand-700 font-mono mt-0.5">
                                                +{calculateDistance(
                                                    index === 0 ? -23.550520 : routeTasks[index - 1].address.lat || 0,
                                                    index === 0 ? -46.633308 : routeTasks[index - 1].address.lng || 0,
                                                    task.address.lat || 0,
                                                    task.address.lng || 0
                                                ).toFixed(1)} km (Total: {calculateCumulativeDistance(routeTasks, index).toFixed(1)} km)
                                            </p>
                                        </div>
                                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => moveUp(index)} className="p-1 hover:bg-slate-100 rounded text-slate-500"><ArrowUp className="w-4 h-4" /></button>
                                            <button onClick={() => moveDown(index)} className="p-1 hover:bg-slate-100 rounded text-slate-500"><ArrowDown className="w-4 h-4" /></button>
                                            <button onClick={() => removeFromRoute(task)} className="p-1 hover:bg-red-50 rounded text-red-500"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="p-3 bg-white border-t border-slate-200">
                            <button
                                onClick={handleSave}
                                disabled={isSaving || !selectedDriverId}
                                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 rounded-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                                Salvar Rota
                            </button>
                        </div>
                    </div>

                    {/* Available List (Bottom) */}
                    <div className="h-1/3 flex flex-col bg-slate-50">
                        <div className="p-2 bg-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider px-4">
                            Tarefas Disponíveis ({availableTasks.length})
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-2">
                            {availableTasks.map(task => (
                                <div key={task.id} className="bg-white p-2 rounded border border-slate-200 flex items-center justify-between hover:border-brand-300 transition-colors">
                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-slate-700 truncate">{task.customerName}</p>
                                        <p className="text-[10px] text-slate-500 truncate">{task.address.city} - {task.address.neighborhood}</p>
                                    </div>
                                    <button onClick={() => addToRoute(task)} className="p-1 bg-slate-100 hover:bg-brand-100 text-slate-600 hover:text-brand-700 rounded">
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Panel: Map */}
                <div className="flex-1 relative bg-slate-200">
                    <div ref={mapRef} className="absolute inset-0 z-0" />
                    {!selectedDriverId && (
                        <div className="absolute inset-0 bg-black/10 z-10 flex items-center justify-center pointer-events-none">
                            <div className="bg-white px-6 py-4 rounded-xl shadow-xl flex items-center space-x-3">
                                <UserIcon className="w-6 h-6 text-slate-400" />
                                <span className="text-slate-600 font-medium">Selecione um motorista para começar</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
