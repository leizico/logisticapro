import React, { useState, useEffect } from 'react';
import { User, UserRole, Profile } from '../types';
import { DataService } from '../services/dataService';
import { Edit, Trash2, Plus, X, Save, Truck, UserCircle, Key, Search, AlertTriangle, Loader2, Shield } from 'lucide-react';

interface DriverManagerProps {
    onClose: () => void;
    onDriversUpdate: () => void;
}

export const DriverManager: React.FC<DriverManagerProps> = ({ onClose, onDriversUpdate }) => {
    const [drivers, setDrivers] = useState<User[]>([]);
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        vehiclePlate: '',
        password: '', // Only used for new drivers or password reset
        perfilId: ''
    });
    const [formError, setFormError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadDrivers();
        DataService.getProfiles().then(setProfiles);
    }, []);

    const loadDrivers = async () => {
        setIsLoading(true);
        try {
            const data = await DataService.getDrivers();
            setDrivers(data);
        } catch (error) {
            console.error("Failed to load drivers", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    const filteredDrivers = drivers.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.vehiclePlate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const resetForm = () => {
        setFormData({ name: '', vehiclePlate: '', password: '', perfilId: '' });
        setFormError('');
        setIsEditing(false);
        setEditingId(null);
    };

    const handleEdit = (driver: User) => {
        setFormData({
            name: driver.name,
            vehiclePlate: driver.vehiclePlate || '',
            password: '', // Don't show existing password
            perfilId: driver.perfilId ? driver.perfilId.toString() : ''
        });
        setEditingId(driver.id);
        setIsEditing(true);
        setFormError('');
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Tem certeza que deseja remover o usuário "${name}"?\nEsta ação não pode ser desfeita.`)) return;

        try {
            await DataService.deleteDriver(id);
            setDrivers(prev => prev.filter(d => d.id !== id));
            onDriversUpdate();
        } catch (error) {
            alert("Erro ao excluir usuário.");
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');

        if (!formData.name.trim()) {
            setFormError('Nome é obrigatório');
            return;
        }

        setIsSaving(true);
        try {
            if (editingId) {
                // Update
                const updatedDriver: User = {
                    id: editingId,
                    name: formData.name,
                    vehiclePlate: formData.vehiclePlate,
                    role: 'DRIVER', // Default, backend will adjust based on perfilId if needed for legacy
                    perfilId: formData.perfilId ? parseInt(formData.perfilId) : undefined
                };

                // If password provided, logic to update password would go here
                // Note: Current DataService.updateDriver might not handle password update explicitly unless backend supports it inside the User object.
                // For this implementation, we assume basic info update.
                const payload = { ...updatedDriver, password: formData.password || undefined };
                await DataService.updateDriver(payload);

                // Fetch fresh data to ensure we have the correct Role derived from Profile
                const freshDrivers = await DataService.getDrivers();
                setDrivers(freshDrivers);
            } else {
                // Create
                const newDriver = await DataService.addDriver(
                    formData.name,
                    formData.vehiclePlate,
                    formData.password || undefined, // Pass password if provided
                    undefined, // Role
                    formData.perfilId ? parseInt(formData.perfilId) : undefined
                );
                if (newDriver) {
                    const freshDrivers = await DataService.getDrivers(); // Refresh to get proper profile names
                    setDrivers(freshDrivers);
                }
            }
            onDriversUpdate();
            resetForm();
        } catch (error) {
            console.error("Error saving driver", error);
            setFormError("Erro ao salvar. Tente novamente.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-4xl h-[85vh] rounded-xl flex shadow-2xl overflow-hidden flex-col md:flex-row">

                {/* Left Panel: List */}
                <div className={`w-full md:w-1/2 flex flex-col border-r border-slate-200 ${isEditing && 'hidden md:flex'}`}>
                    <div className="bg-brand-50 p-4 border-b border-slate-200 flex justify-between items-center">
                        <div>
                            <h2 className="font-bold text-lg text-brand-900">Usuários</h2>
                            <p className="text-xs text-slate-500">{drivers.length} cadastrados</p>
                        </div>
                        <button
                            onClick={resetForm}
                            className={`p-2 rounded-full transition-colors ${!isEditing ? 'bg-brand-100 text-brand-600' : 'bg-white text-slate-400 hover:bg-slate-100'}`}
                            title="Novo Usuário"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-3 border-b border-slate-100">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Buscar por nome ou placa..."
                                className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                                value={searchTerm}
                                onChange={handleSearch}
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {isLoading ? (
                            <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-brand-300" /></div>
                        ) : filteredDrivers.length === 0 ? (
                            <div className="text-center py-10 text-slate-400">
                                <p>Nenhum usuário encontrado.</p>
                            </div>
                        ) : (
                            filteredDrivers.map(driver => (
                                <div
                                    key={driver.id}
                                    className={`p-3 rounded-lg border transition-all cursor-pointer hover:shadow-sm ${editingId === driver.id ? 'bg-brand-50 border-brand-200 ring-1 ring-brand-300' : 'bg-white border-slate-200 hover:border-brand-200'}`}
                                    onClick={() => handleEdit(driver)}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-start space-x-3">
                                            <div className="bg-slate-200 p-2 rounded-full">
                                                <UserCircle className="w-6 h-6 text-slate-500" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-800">{driver.name}</h3>
                                                <div className="flex items-center space-x-2 text-xs text-slate-500 mt-1">
                                                    <span className="flex items-center"><Truck className="w-3 h-3 mr-1" /> {driver.vehiclePlate || 'Sem placa'}</span>
                                                    <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-mono">ID: {driver.id}</span>
                                                </div>
                                            </div>
                                        </div>
                                        {/* Actions */}
                                        <div className="flex space-x-1">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDelete(driver.id, driver.name); }}
                                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Right Panel: Form */}
                <div className={`w-full md:w-1/2 bg-brand-50 flex flex-col ${!isEditing && 'hidden md:flex'}`}>
                    <div className="bg-white p-4 border-b border-slate-200 flex justify-between items-center shadow-sm">
                        <h2 className="font-bold text-lg text-brand-900">
                            {isEditing ? 'Editar Usuário' : 'Novo Cadastro'}
                        </h2>
                        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-red-500">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="flex-1 p-6 overflow-y-auto">
                        <div className="max-w-md mx-auto">
                            {!isEditing && !isSaving && (
                                <div className="mb-6 bg-brand-50 border border-brand-100 rounded-lg p-4 flex items-start space-x-3">
                                    <div className="bg-brand-100 p-1.5 rounded-full text-brand-600 flex-shrink-0">
                                        <Plus className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-brand-800 text-sm">Adicionar Novo</h4>
                                        <p className="text-xs text-brand-600 mt-1">Preencha os dados abaixo para cadastrar um novo usuário no sistema.</p>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSave} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1.5">Nome Completo</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <UserCircle className="w-5 h-5 text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-shadow outline-none"
                                            placeholder="Ex: Carlos Silva"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1.5">Perfil de Acesso</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Shield className="w-5 h-5 text-slate-400" />
                                        </div>
                                        <select
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-shadow outline-none appearance-none"
                                            value={formData.perfilId}
                                            onChange={(e) => setFormData({ ...formData, perfilId: e.target.value })}
                                            required
                                        >
                                            <option value="" disabled>Selecione um perfil...</option>
                                            {profiles.map(p => (
                                                <option key={p.id} value={p.id}>{p.nome}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1.5">Placa do Veículo</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Truck className="w-5 h-5 text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-shadow outline-none uppercase font-mono"
                                            placeholder="ABC-1234"
                                            value={formData.vehiclePlate}
                                            onChange={(e) => setFormData({ ...formData, vehiclePlate: e.target.value.toUpperCase() })}
                                        />
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1 ml-1">Opcional. Pode ser alterado depois.</p>
                                </div>

                                {/* Password field - Optional on Edit */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                                        {isEditing ? 'Nova Senha (Opcional)' : 'Senha de Acesso'}
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Key className="w-5 h-5 text-slate-400" />
                                        </div>
                                        <input
                                            type="password"
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-shadow outline-none"
                                            placeholder={isEditing ? "Manter atual" : "Opcional (Padrão: sem senha)"}
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {formError && (
                                    <div className="p-3 bg-red-50 text-red-700 rounded-lg flex items-center text-sm">
                                        <AlertTriangle className="w-4 h-4 mr-2" />
                                        {formError}
                                    </div>
                                )}

                                <div className="pt-4 flex items-center space-x-3">
                                    {isEditing && (
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            className="flex-1 py-3 px-4 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="flex-[2] py-3 px-4 bg-brand-600 text-white font-bold rounded-lg hover:bg-brand-700 shadow-md active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                                    >
                                        {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : (isEditing ? 'Salvar Alterações' : 'Cadastrar Usuário')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
