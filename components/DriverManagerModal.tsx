import React, { useState, useEffect } from 'react';
import { DataService } from '../services/dataService';
import { User, UserRole } from '../types';
import {
  Shield,
  X,
  Search,
  UserPlus,
  Truck,
  MoreHorizontal,
  ChevronLeft,
  ChevronDown,
  Key,
  Check,
  Info,
  Edit2,
  Users
} from 'lucide-react';

export const DriverManagerModal = ({ onClose, onDriversUpdate }: { onClose: () => void, onDriversUpdate: () => void }) => {
  const [view, setView] = useState<'LIST' | 'CREATE'>('LIST');
  const [drivers, setDrivers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form State
  const [newName, setNewName] = useState('');
  const [newPlate, setNewPlate] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('DRIVER');

  useEffect(() => {
    // Carrega todos os usuários (drivers e managers) do storage
    // O DataService.getDrivers agora retorna drivers filtrados, mas precisamos de todos para gerenciamento
    // Vamos combinar getDrivers e getManagers para ter a lista completa
    const loadUsers = async () => {
      const driversList = await DataService.getDrivers();
      const managersList = await DataService.getManagers();
      // Remove duplicatas se houver e o admin padrão se não for editável (opcional)
      // Aqui vamos mostrar todos
      const allUsers = [...managersList.filter(m => m.id !== 'admin'), ...driversList];
      setDrivers(allUsers);
    };
    loadUsers();
  }, []);

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newName && (newPlate || newRole === 'MANAGER')) {
      if (editingUser) {
        // Atualizar existente
        const updatedUser: User = {
          ...editingUser,
          name: newName,
          vehiclePlate: newPlate,
          role: newRole
        };
        await DataService.updateDriver(updatedUser); // updateDriver funciona para qualquer usuário pois salva na mesma lista
      } else {
        // Criar novo
        await DataService.addDriver(newName, newPlate, newPassword, newRole);
      }
      
      // Reset
      setNewName(''); setNewPlate(''); setNewPassword(''); setNewRole('DRIVER');
      setEditingUser(null);
      setView('LIST');
      
      // Refresh
      const driversList = await DataService.getDrivers();
      const managersList = await DataService.getManagers();
      setDrivers([...managersList.filter(m => m.id !== 'admin'), ...driversList]);
      onDriversUpdate();
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setNewName(user.name);
    setNewPlate(user.vehiclePlate || '');
    setNewRole(user.role);
    setNewPassword(''); // Senha não é recuperada por segurança
    setView('CREATE');
  };

  const handleCreateNew = () => {
    setEditingUser(null);
    setNewName('');
    setNewPlate('');
    setNewRole('DRIVER');
    setNewPassword('');
    setView('CREATE');
  };

  const filteredUsers = drivers.filter(d =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (d.vehiclePlate && d.vehiclePlate.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-brand-50 w-full max-w-4xl h-[85vh] rounded-xl flex flex-col shadow-2xl overflow-hidden border border-slate-200">

        {/* Enterprise Header */}
        <div className="bg-brand-900 text-white px-6 py-4 flex justify-between items-center shadow-md shrink-0">
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 p-2 rounded-lg">
              <Shield className="w-6 h-6 text-accent-400" />
            </div>
            <div>
              <h2 className="font-bold text-lg leading-tight">Gestão de Usuários Corporativos</h2>
              <p className="text-xs text-brand-200 opacity-80">Controle de acesso e colaboradores</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* content Area */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {view === 'LIST' ? (
            <div className="flex-1 flex flex-col">
              {/* Toolbar */}
              <div className="bg-white px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 w-64"
                    placeholder="Buscar colaborador..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button
                  onClick={handleCreateNew}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
                >
                  <UserPlus className="w-4 h-4" /> Novo Usuário
                </button>
              </div>

              {/* Data Grid */}
              <div className="flex-1 overflow-auto p-6">
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-xs text-slate-500 uppercase font-semibold border-b border-slate-200">
                        <th className="px-6 py-3">Colaborador</th>
                        <th className="px-6 py-3">Credenciais</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.length === 0 ? (
                        <tr><td colSpan={4} className="p-8 text-center text-slate-400">Nenhum usuário encontrado.</td></tr>
                      ) : (
                        filteredUsers.map(user => (
                          <tr key={user.id} className="hover:bg-slate-50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-sm">
                                  {user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-800">{user.name}</div>
                                  <div className="text-xs text-slate-500 flex items-center gap-1">
                                    {user.role === 'MANAGER' ? <Shield className="w-3 h-3 text-accent-600" /> : <Truck className="w-3 h-3" />}
                                    {user.role === 'MANAGER' ? 'Gestor Administrativo' : 'Motorista / Entregador'}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-slate-600">
                                <span className="block font-mono text-xs text-slate-400">ID: {user.id}</span>
                                {user.vehiclePlate && (
                                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-xs font-mono font-medium mt-1">
                                    {user.vehiclePlate}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-100">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Ativo
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button 
                                onClick={() => handleEdit(user)}
                                className="text-slate-400 hover:text-brand-700 p-2 rounded hover:bg-slate-100 transition-colors"
                                title="Editar Usuário"
                              >
                                <Edit2 className="w-5 h-5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col bg-white">
              {/* Toolbar */}
              <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                <button onClick={() => setView('LIST')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h3 className="font-bold text-lg text-slate-800">{editingUser ? 'Editar Usuário' : 'Cadastrar Novo Usuário'}</h3>
              </div>

              <div className="flex-1 overflow-auto p-8">
                <form onSubmit={handleSaveUser} className="max-w-2xl mx-auto space-y-8">

                  {/* Section 1 */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                      <Users className="w-5 h-5 text-brand-700" />
                      <h4 className="font-bold text-brand-900 text-sm uppercase tracking-wide">Informações Pessoais</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="col-span-2">
                        <label className="block text-sm font-bold text-slate-700 mb-1.5">Nome Completo</label>
                        <input
                          autoFocus
                          type="text"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder="Ex: João da Silva"
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-shadow"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1.5">Cargo / Função</label>
                        <div className="relative">
                          <select
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value as UserRole)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg appearance-none focus:ring-2 focus:ring-brand-500 bg-white"
                          >
                            <option value="DRIVER">Motorista Operacional</option>
                            <option value="MANAGER">Gestor Administrativo</option>
                          </select>
                          <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Define as permissões de acesso ao sistema.</p>
                      </div>

                      <div>
                        <label className={`block text-sm font-bold mb-1.5 ${newRole === 'MANAGER' ? 'text-slate-400' : 'text-slate-700'}`}>Placa do Veículo</label>
                        <div className="relative">
                          <input
                            type="text"
                            value={newPlate}
                            onChange={(e) => setNewPlate(e.target.value.toUpperCase())}
                            placeholder="ABC-1234"
                            disabled={newRole === 'MANAGER'}
                            required={newRole === 'DRIVER'}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 disabled:bg-slate-50 disabled:text-slate-400 font-mono uppercase"
                          />
                          <Truck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 2 */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                      <Key className="w-5 h-5 text-brand-700" />
                      <h4 className="font-bold text-brand-900 text-sm uppercase tracking-wide">Segurança de Acesso</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="col-span-1">
                        <label className="block text-sm font-bold text-slate-700 mb-1.5">Senha de Acesso</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Padrão: 123456"
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500"
                        />
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><Info className="w-3 h-3" /> Deixe em branco para usar a senha padrão.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 flex items-center justify-end gap-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => { setView('LIST'); setEditingUser(null); }}
                      className="px-6 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all transform active:scale-95 flex items-center gap-2"
                    >
                      <Check className="w-5 h-5" /> {editingUser ? 'Atualizar Usuário' : 'Salvar Usuário'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
