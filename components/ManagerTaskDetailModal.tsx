import React from 'react';
import { Task, TaskStatus, ItemStatus } from '../types';
import {
  X,
  Package,
  CheckCircle,
  XCircle,
  Circle,
  PenTool
} from 'lucide-react';

export const ManagerTaskDetailModal = ({ task, onClose }: { task: Task, onClose: () => void }) => {
  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETED: return 'bg-green-100 text-green-700';
      case TaskStatus.PARTIAL: return 'bg-amber-100 text-amber-700';
      case TaskStatus.IN_PROGRESS: return 'bg-brand-100 text-brand-700';
      case TaskStatus.FAILED: return 'bg-red-100 text-red-700';
      default: return 'bg-slate-200 text-slate-600';
    }
  };

  const itemStatusIcon = (status: ItemStatus) => {
    switch (status) {
      case ItemStatus.DELIVERED: return <CheckCircle className="w-5 h-5 text-green-500" />;
      case ItemStatus.FAILED: return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Circle className="w-5 h-5 text-slate-300" />;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-brand-50 w-full max-w-4xl h-[90vh] rounded-xl flex flex-col shadow-2xl overflow-hidden">
        <div className="bg-white p-4 flex justify-between items-center border-b">
          <div>
            <h2 className="font-bold text-lg text-brand-900">{task.customerName}</h2>
            <p className="text-xs text-slate-500 font-mono">
              ID: {task.id} {task.nfeNumber && `| NFe: ${task.nfeNumber} `}
            </p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-brand-100 rounded-full transition-colors"><X className="w-6 h-6 text-slate-500" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg border"><p className="text-xs text-slate-500 font-bold uppercase">Status</p><span className={`mt-1 text-sm font-bold px-2 py-1 rounded inline-block ${getStatusColor(task.status)}`}>{task.status}</span></div>
            <div className="bg-white p-4 rounded-lg border"><p className="text-xs text-slate-500 font-bold uppercase">Motorista</p><p className="mt-1 font-bold text-slate-800">{task.driverName || 'Não Atribuído'}</p></div>
            <div className="bg-white p-4 rounded-lg border"><p className="text-xs text-slate-500 font-bold uppercase">Prioridade</p><p className={`mt-1 font-bold ${task.priority === 'ALTA' ? 'text-red-600' : 'text-slate-800'}`}>{task.priority}</p></div>
            <div className="bg-white p-4 rounded-lg border"><p className="text-xs text-slate-500 font-bold uppercase">Valor Total</p><p className="mt-1 font-bold text-slate-800">{task.totalValue ? formatCurrency(task.totalValue) : '-'}</p></div>
          </div>
          <div className="bg-white p-4 rounded-lg border">
            <h3 className="text-sm font-bold text-slate-400 uppercase mb-3 flex items-center"><Package className="w-4 h-4 mr-2" /> Itens da Carga ({task.items.length})</h3>
            <ul className="divide-y divide-slate-100">
              {task.items.map(item => (
                <li key={item.id} className="py-3">
                  <div className="flex items-start space-x-3">
                    {itemStatusIcon(item.status)}
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{item.description}</p>
                      <p className="text-xs text-slate-500">Qtd: {item.quantity} | Peso: {item.weight}kg</p>
                      {item.totalPrice && (
                        <p className="text-xs text-slate-500 font-mono mt-0.5">
                          {item.unitPrice && `Unit: ${formatCurrency(item.unitPrice)} | `} Total: {formatCurrency(item.totalPrice)}
                        </p>
                      )}
                      {item.proof && (
                        <div className="mt-2 bg-slate-50 p-3 rounded-lg text-sm border">
                          <p className="font-bold text-slate-600 text-xs">{item.status === ItemStatus.FAILED ? `Ocorrência: ${item.proof.reason} ` : 'Comprovante'}</p>
                          <p className="text-slate-700 italic mt-1">"{item.proof.notes || 'Nenhuma observação.'}"</p>
                          {item.proof.photoUrl && <img src={item.proof.photoUrl} alt="Comprovante" className="mt-2 max-h-40 rounded-md border" />}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          {task.proof && (
            <div className="bg-white p-4 rounded-lg border">
              <h3 className="text-sm font-bold text-slate-400 uppercase mb-3 flex items-center"><PenTool className="w-4 h-4 mr-2" /> Comprovante Final</h3>
              {task.proof.receiverName && (
                <div className="mb-4 text-center">
                  <p className="text-xs text-slate-500">Recebido por:</p>
                  <p className="font-bold text-slate-700">{task.proof.receiverName}</p>
                  <p className="text-sm text-slate-600 font-mono">{task.proof.receiverCpf}</p>
                </div>
              )}
              {task.proof.photoUrl && (
                <div className="flex flex-col items-center mb-4">
                  <p className="text-xs font-medium text-slate-600">Foto do Comprovante:</p>
                  <img src={task.proof.photoUrl} alt="Foto do Comprovante" className="mt-1 bg-slate-100 border p-2 rounded-md max-w-xs" />
                </div>
              )}
              <div className="flex flex-col items-center">
                <p className="text-xs font-medium text-slate-600">Assinatura do Recebedor:</p>
                <img src={task.proof.signature} alt="Assinatura" className="mt-1 bg-slate-100 border p-2 rounded-md max-w-xs" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
