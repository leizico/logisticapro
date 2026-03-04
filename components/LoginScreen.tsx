import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { DataService } from '../services/dataService';
import { Truck, LayoutDashboard } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (user: User, password: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [selectedManagerId, setSelectedManagerId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('DRIVER');
  const [drivers, setDrivers] = useState<User[]>([]);
  const [managers, setManagers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    setLoadingUsers(true);
    if (role === 'DRIVER') {
      DataService.getDrivers().then(availableDrivers => {
        // Filter to ensure only drivers are shown (managers might be returned by backend getDrivers if not filtered)
        const driversOnly = availableDrivers.filter(u => u.role === 'DRIVER');
        setDrivers(driversOnly);
        if (driversOnly.length > 0) {
          setSelectedDriverId(driversOnly[0].id);
        }
        setLoadingUsers(false);
      }).catch(() => setLoadingUsers(false));
    } else {
      DataService.getManagers().then(availableManagers => {
        setManagers(availableManagers);
        if (availableManagers.length > 0) {
          setSelectedManagerId(availableManagers[0].id);
        }
        setLoadingUsers(false);
      }).catch(() => setLoadingUsers(false));
    }
  }, [role]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (role === 'MANAGER') {
      if (selectedManagerId) {
        const manager = managers.find(m => m.id === selectedManagerId);
        if (manager) onLogin(manager, password);
      }
    } else { // DRIVER
      if (selectedDriverId) {
        const driver = drivers.find(d => d.id === selectedDriverId);
        if (driver) {
          onLogin(driver, password);
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-brand-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setRole('DRIVER')}
            className={`flex-1 py-4 text-sm font-bold flex items-center justify-center transition-colors ${role === 'DRIVER' ? 'bg-white text-brand-600 border-t-4 border-brand-600' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
          >
            <Truck className="w-5 h-5 mr-2" />
            Motorista
          </button>
          <button
            onClick={() => setRole('MANAGER')}
            className={`flex-1 py-4 text-sm font-bold flex items-center justify-center transition-colors ${role === 'MANAGER' ? 'bg-white text-brand-600 border-t-4 border-brand-600' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
          >
            <LayoutDashboard className="w-5 h-5 mr-2" />
            Gestor Logístico
          </button>
        </div>

        <div className="p-8">
          <div className="flex flex-col items-center justify-center mb-6">
            <img src="/logo-safrasul.png" alt="Safra Sul" className="h-24 object-contain mb-4" />
          </div>
          <p className="text-center text-slate-500 mb-8">
            {role === 'DRIVER' ? 'App de Coleta e Entrega' : 'Painel de Controle de Operações'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {role === 'DRIVER' ? (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Identificação</label>
                <select
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  required
                  disabled={loadingUsers}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white disabled:bg-slate-100"
                >
                  {loadingUsers ? (
                    <option>Carregando motoristas...</option>
                  ) : drivers.length === 0 ? (
                    <option value="" disabled>Nenhum motorista cadastrado</option>
                  ) : (
                    drivers.map(driver => (
                      <option key={driver.id} value={driver.id}>{driver.name} - {driver.vehiclePlate}</option>
                    ))
                  )}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Selecione o Gestor</label>
                <select
                  value={selectedManagerId}
                  onChange={(e) => setSelectedManagerId(e.target.value)}
                  required
                  disabled={loadingUsers}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white disabled:bg-slate-100"
                >
                  {loadingUsers ? (
                    <option>Carregando gestores...</option>
                  ) : managers.length === 0 ? (
                    <option value="" disabled>Nenhum gestor encontrado</option>
                  ) : (
                    managers.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))
                  )}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Digite sua senha"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={(role === 'DRIVER' && drivers.length === 0) || (role === 'MANAGER' && managers.length === 0)}
              className={`w-full font-bold py-3 rounded-lg transition-colors text-white ${role === 'DRIVER' ? 'bg-brand-600 hover:bg-brand-700' : 'bg-brand-800 hover:bg-brand-900'} disabled:bg-slate-400`}
            >
              {role === 'DRIVER' ? 'Iniciar Turno' : 'Acessar Painel'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
