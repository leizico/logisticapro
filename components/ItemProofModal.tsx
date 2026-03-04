import React, { useState } from 'react';
import { TaskItem, TaskType, Task, ItemProof, ItemStatus } from '../types';
import { DataService } from '../services/dataService';
import { X, AlertTriangle, Camera } from 'lucide-react';

export const ItemProofModal = ({ item, taskType, task, onClose, onConfirm, initialMode = 'success' }: { item: TaskItem, taskType: TaskType, task: Task, onClose: () => void, onConfirm: (item: TaskItem, proof: ItemProof, status: ItemStatus) => void, initialMode?: 'success' | 'failure' }) => {
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState('');
  const [reason, setReason] = useState('');
  const [mode, setMode] = useState<'success' | 'failure'>(initialMode);
  const failureReasons = ["Item Danificado", "Cliente Recusou", "Endereço Incorreto", "Cliente Ausente", "Outro"];

  const handleSubmit = (status: ItemStatus) => {
    if (status === ItemStatus.FAILED && !reason) {
      alert("Por favor, selecione um motivo para a ocorrência.");
      return;
    }

    if (status === ItemStatus.FAILED && !photo) {
      alert("A foto é obrigatória ao registrar uma ocorrência.");
      return;
    }

    const proof: ItemProof = { notes, photoUrl: photo, timestamp: new Date().toISOString(), reason: status === ItemStatus.FAILED ? reason : undefined };
    onConfirm(item, proof, status);

    if (status === ItemStatus.FAILED) {
      DataService.addNotification({
        taskId: task.id,
        customerName: task.customerName,
        driverName: task.driverName || 'Motorista',
        message: `Ocorrência: ${reason || 'Motivo não especificado'} - ${item.description}`
      });
    }
  };

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const title = mode === 'failure' ? `Registrar Ocorrência` : `Confirmar ${taskType === TaskType.DELIVERY ? 'Entrega' : 'Coleta'}`;

  return (
    <div className="fixed inset-0 bg-black/70 z-[70] flex flex-col items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-xl flex flex-col shadow-2xl overflow-hidden h-[90vh]">
        <div className="bg-brand-50 p-4 border-b border-brand-100 flex justify-between items-center">
          <div><h2 className="font-bold text-lg text-brand-900">{title}</h2><p className="text-sm text-brand-600 truncate">{item.description}</p></div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-brand-100"><X className="w-5 h-5 text-brand-600" /></button>
        </div>
        <div className="flex-1 p-4 overflow-y-auto space-y-6">
          <div className="flex rounded-lg border border-slate-300 p-1 bg-slate-100">
            <button onClick={() => setMode('success')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-colors ${mode === 'success' ? 'bg-white shadow text-green-600' : 'text-slate-500'}`}>Confirmar Sucesso</button>
            <button onClick={() => setMode('failure')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-colors ${mode === 'failure' ? 'bg-white shadow text-red-600' : 'text-slate-500'}`}>Registrar Ocorrência</button>
          </div>
          {mode === 'failure' && (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center"><AlertTriangle className="w-4 h-4 mr-2 text-red-500" /> Motivo da Ocorrência</label>
              <select value={reason} onChange={e => setReason(e.target.value)} className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white">
                <option value="" disabled>Selecione um motivo...</option>
                {failureReasons.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center">
              <Camera className="w-4 h-4 mr-2" />
              <span>Foto do Item/Local</span>
              {mode === 'failure' && <span className="ml-2 text-xs font-normal text-red-500">(Obrigatório)</span>}
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-lg bg-slate-50 text-slate-500 overflow-hidden relative min-h-[160px] flex items-center justify-center">
              {photo ? (
                <div className="relative w-full h-full p-2">
                  <img src={photo} alt="Preview" className="w-full h-48 object-contain rounded-md bg-slate-100" />
                  <button onClick={() => setPhoto('')} className="absolute top-4 right-4 bg-white text-red-600 p-1.5 rounded-full shadow-md hover:bg-slate-100"><X className="w-5 h-5" /></button>
                </div>
              ) : (
                <><input type="file" accept="image/*" capture="environment" className="hidden" id="item-photo-upload" onChange={handlePhotoCapture} />
                  <label htmlFor="item-photo-upload" className="cursor-pointer flex flex-col items-center justify-center p-8 hover:bg-slate-100 transition-colors w-full h-full">
                    <Camera className="w-10 h-10 mb-2 text-brand-500 opacity-80" /><span className="text-sm font-medium text-slate-600 text-center">Toque para abrir a câmera</span>
                  </label></>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              {mode === 'failure' ? 'Observações da Falha (Opcional)' : 'Observações do Item'}
            </label>
            <textarea className="w-full border border-slate-300 rounded p-3 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none" rows={3} placeholder={mode === 'failure' ? "Ex: Cliente recusou pois a caixa estava aberta." : "Ex: Entregue em mãos para o responsável."} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
        <div className="p-4 border-t border-slate-200">
          <button onClick={() => handleSubmit(mode === 'failure' ? ItemStatus.FAILED : ItemStatus.DELIVERED)} className={`w-full py-3 rounded-lg font-bold text-white transition-colors ${mode === 'failure' ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-600 hover:bg-brand-700'}`}>{mode === 'failure' ? 'Confirmar Falha' : 'Confirmar Entrega'}</button>
        </div>
      </div>
    </div>
  );
};
