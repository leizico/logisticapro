import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, TaskType, TaskItem, ItemStatus, ItemProof, ProofOfDelivery } from '../types';
import { DataService } from '../services/dataService';
import { GeminiService } from '../services/geminiService';
import { RouteMap, RouteMapModal } from './RouteMap';
import { ItemProofModal } from './ItemProofModal';
import { SignatureCanvas } from './SignatureCanvas';
import {
  ChevronLeft,
  UserCheck,
  Camera,
  X,
  Fingerprint,
  Loader2,
  CheckCircle,
  Maximize,
  MapPin,
  LocateFixed,
  PlayCircle,
  Clock,
  Package,
  AlertTriangle,
  XCircle,
  Circle,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

export const TaskDetail = ({ task, allTasks, onBack, onUpdateStatus }: { task: Task, allTasks: Task[], onBack: () => void, onUpdateStatus: (t: Task) => void }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [updatingItem, setUpdatingItem] = useState<{ item: TaskItem; mode: 'success' | 'failure' } | null>(null);
  const [currentStep, setCurrentStep] = useState<'details' | 'receiver_info' | 'photo' | 'signature'>('details');
  const [finalSignature, setFinalSignature] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverCpf, setReceiverCpf] = useState('');
  const [finalPhoto, setFinalPhoto] = useState('');
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Reset all states when task changes (critical for multiple deliveries)
  useEffect(() => {
    console.log('🔄 Task changed, resetting states...', {
      taskId: task.id
    });
    setIsSubmitting(false);
    setUpdatingItem(null);
    setCurrentStep('details');
    setFinalSignature('');
    setReceiverName('');
    setReceiverCpf('');
    setFinalPhoto('');
    setIsGeocoding(false);
    setExpandedItems(new Set());
  }, [task.id]); // Reset when task ID changes

  const handleItemUpdateConfirm = (itemToUpdate: TaskItem, proof: ItemProof, status: ItemStatus) => {
    const updatedItems = task.items.map(item => item.id === itemToUpdate.id ? { ...item, status, proof } : item);
    onUpdateStatus({ ...task, items: updatedItems });
    setUpdatingItem(null);
  };

  const handleFinalizeTask = async () => {
    console.log('🚀 Starting task finalization...', {
      taskId: task.id,
      hasSignature: !!finalSignature,
      receiverName,
      receiverCpf,
      allItemsProcessed: task.items.every(i => i.status !== ItemStatus.PENDING)
    });

    // Validation
    if (!finalSignature) {
      console.warn('⚠️ Missing signature');
      alert('Por favor, colete a assinatura do recebedor.');
      return;
    }

    if (!receiverName || receiverName.trim().length < 3) {
      console.warn('⚠️ Invalid receiver name:', receiverName);
      alert('Por favor, informe o nome completo do recebedor.');
      return;
    }

    if (!receiverCpf || receiverCpf.replace(/\D/g, '').length !== 11) {
      console.warn('⚠️ Invalid CPF:', receiverCpf);
      alert('Por favor, informe um CPF válido.');
      return;
    }

    // Check if all items are processed BEFORE setting submitting
    const allProcessed = task.items.every(i => i.status !== ItemStatus.PENDING);
    if (!allProcessed) {
      console.warn('⚠️ Not all items processed');
      alert('Todos os itens devem ser processados antes de finalizar.');
      return;
    }

    setIsSubmitting(true);

    try {
      const hasDeliveries = task.items.some(i => i.status === ItemStatus.DELIVERED);
      const hasFailures = task.items.some(i => i.status === ItemStatus.FAILED);

      let finalStatus = TaskStatus.FAILED;
      if (hasDeliveries && !hasFailures) {
        finalStatus = TaskStatus.COMPLETED;
      } else if (hasDeliveries && hasFailures) {
        finalStatus = TaskStatus.PARTIAL;
      }

      const finalProof: ProofOfDelivery = {
        signature: finalSignature,
        timestamp: new Date().toISOString(),
        receiverName: receiverName.trim(),
        receiverCpf: receiverCpf,
        photoUrl: finalPhoto,
      };

      const updatedTask = {
        ...task,
        status: finalStatus,
        proof: finalProof,
        deliveryEndTime: new Date().toISOString() // Register delivery end time
      };

      console.log('✅ Task data prepared:', {
        id: updatedTask.id,
        status: finalStatus,
        hasProof: !!updatedTask.proof,
        itemsCount: updatedTask.items.length,
        deliveredCount: hasDeliveries
      });

      // CRITICAL: Wait for onUpdateStatus to complete
      console.log('📤 Sending task update to backend...');
      await onUpdateStatus(updatedTask);
      console.log('✅ Backend update confirmed');

      // Small delay for UI feedback
      await new Promise(resolve => setTimeout(resolve, 300));

      console.log('✅ Task finalized successfully, navigating back...');

      // Go back to task list
      onBack();

    } catch (error: any) {
      console.error('❌ FINALIZATION ERROR:', {
        message: error?.message,
        stack: error?.stack,
        name: error?.name,
        taskId: task.id
      });

      // Show detailed error message
      const errorMsg = error?.message || 'Erro desconhecido';
      const isNetworkError = errorMsg.includes('fetch') || errorMsg.includes('network') || errorMsg.includes('Failed');

      if (isNetworkError) {
        alert('Erro de conexão. Verifique sua internet e tente novamente.\n\n' + errorMsg);
      } else {
        alert(`Erro ao finalizar tarefa:\n${errorMsg}\n\nSe o problema persistir, recarregue a página.`);
      }

    } finally {
      // ALWAYS reset submitting state
      setIsSubmitting(false);
      console.log('🏁 Finalization process complete (isSubmitting reset)');
    }
  };

  const handleGeocode = async () => {
    if (isGeocoding) return;
    setIsGeocoding(true);
    try {
      const {
        lat,
        lng,
        ...partialAddress
      } = task.address;

      const enrichedAddress = await GeminiService.enrichAddressWithAI(partialAddress);

      if (enrichedAddress.lat && enrichedAddress.lng) {
        onUpdateStatus({
          ...task,
          address: enrichedAddress
        });
        alert("Coordenadas GPS atualizadas com sucesso via IA!");
      } else {
        alert("Não foi possível encontrar as coordenadas para este endereço via IA.");
      }
    } catch (error) {
      console.error("Geocoding error with AI:", error);
      alert("Ocorreu um erro ao buscar as coordenadas com a IA.");
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);

    if (value.length > 9) {
      value = value.replace(/^(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
    } else if (value.length > 6) {
      value = value.replace(/^(\d{3})(\d{3})(\d+)/, '$1.$2.$3');
    } else if (value.length > 3) {
      value = value.replace(/^(\d{3})(\d+)/, '$1.$2');
    }

    setReceiverCpf(value);
  };

  const handleFinalPhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFinalPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const toggleItemExpansion = (itemId: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const isReceiverInfoValid = receiverName.trim().length > 2 && receiverCpf.replace(/\D/g, '').length === 11;
  const areAllItemsProcessed = task.items.every(i => i.status !== ItemStatus.PENDING);

  const itemStatusIcon = (status: ItemStatus) => {
    switch (status) {
      case ItemStatus.DELIVERED: return <CheckCircle className="w-5 h-5 text-green-500" />;
      case ItemStatus.FAILED: return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Circle className="w-5 h-5 text-slate-300" />;
    }
  };

  if (currentStep === 'receiver_info') {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="bg-slate-100 p-4 border-b border-slate-200 flex items-center">
          <button onClick={() => setCurrentStep('details')} className="mr-3 p-1.5 rounded-full hover:bg-slate-200"><ChevronLeft className="w-6 h-6 text-slate-600" /></button>
          <h2 className="font-bold text-lg">Identificação do Recebedor</h2>
        </div>
        <div className="flex-1 px-6 py-6 pb-32 space-y-6 overflow-y-auto">
          <div className="text-center">
            <div className="flex justify-center mb-4"><UserCheck className="w-12 h-12 text-brand-600" /></div>
            <h3 className="text-xl font-bold text-slate-800">Quem está recebendo?</h3>
            <p className="text-slate-600 mt-2">Por favor, informe o nome completo e o CPF de quem está recebendo a entrega.</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Nome Completo do Recebedor</label>
              <input
                type="text"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                className="w-full text-lg px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="Digite o nome completo"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">CPF do Recebedor</label>
              <input
                type="tel"
                value={receiverCpf}
                onChange={handleCpfChange}
                className="w-full text-lg px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="000.000.000-00"
                maxLength={14}
              />
            </div>
          </div>
        </div>
        <div className="p-4 pb-20 md:pb-6 border-t border-slate-200 bg-white" style={{
          paddingBottom: 'calc(max(5rem, env(safe-area-inset-bottom)) + 1rem)'
        }}>
          <button
            onClick={() => setCurrentStep('photo')}
            disabled={!isReceiverInfoValid}
            className="w-full py-3 rounded-lg font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:bg-slate-400 disabled:cursor-not-allowed active:scale-95 transition-all touch-manipulation"
            style={{
              WebkitTapHighlightColor: 'transparent'
            }}
          >
            Continuar para Foto
          </button>
        </div>
      </div>
    );
  }

  if (currentStep === 'photo') {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="bg-slate-100 p-4 border-b border-slate-200 flex items-center">
          <button onClick={() => setCurrentStep('receiver_info')} className="mr-3 p-1.5 rounded-full hover:bg-slate-200"><ChevronLeft className="w-6 h-6 text-slate-600" /></button>
          <h2 className="font-bold text-lg">Foto do Comprovante</h2>
        </div>
        <div className="flex-1 px-6 py-6 pb-32 flex flex-col items-center justify-center space-y-6 overflow-y-auto">
          <div className="text-center">
            <div className="flex justify-center mb-4"><Camera className="w-12 h-12 text-brand-600" /></div>
            <h3 className="text-xl font-bold text-slate-800">Tire uma foto do comprovante</h3>
            <p className="text-slate-600 mt-2">Pode ser o canhoto da nota, o local da entrega ou o produto entregue.</p>
          </div>
          <div className="w-full max-w-sm">
            <div className="border-2 border-dashed border-slate-300 rounded-lg bg-slate-50 text-slate-500 overflow-hidden relative min-h-[200px] flex items-center justify-center">
              {finalPhoto ? (
                <div className="relative w-full h-full p-2">
                  <img src={finalPhoto} alt="Preview" className="w-full h-48 object-contain rounded-md bg-slate-100" />
                  <button onClick={() => setFinalPhoto('')} className="absolute top-3 right-3 bg-white text-red-600 p-1.5 rounded-full shadow-md hover:bg-slate-100"><X className="w-5 h-5" /></button>
                </div>
              ) : (
                <><input type="file" accept="image/*" capture="environment" className="hidden" id="final-photo-upload" onChange={handleFinalPhotoCapture} />
                  <label htmlFor="final-photo-upload" className="cursor-pointer flex flex-col items-center justify-center p-8 hover:bg-slate-100 transition-colors w-full h-full">
                    <Camera className="w-10 h-10 mb-2 text-brand-500 opacity-80" /><span className="text-sm font-medium text-slate-600 text-center">Toque para abrir a câmera</span>
                  </label></>
              )}
            </div>
          </div>
        </div>
        <div className="p-4 pb-20 md:pb-6 border-t border-slate-200 bg-white" style={{
          paddingBottom: 'calc(max(5rem, env(safe-area-inset-bottom)) + 1rem)'
        }}>
          <button
            onClick={() => setCurrentStep('signature')}
            disabled={!finalPhoto}
            className="w-full py-3 rounded-lg font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:bg-slate-400 active:scale-95 transition-all touch-manipulation"
            style={{
              WebkitTapHighlightColor: 'transparent'
            }}
          >
            Continuar para Assinatura
          </button>
        </div>
      </div>
    );
  }


  if (currentStep === 'signature') {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="bg-slate-100 p-4 border-b border-slate-200 flex items-center">
          <button onClick={() => setCurrentStep('photo')} className="mr-3 p-1.5 rounded-full hover:bg-slate-200"><ChevronLeft className="w-6 h-6 text-slate-600" /></button>
          <h2 className="font-bold text-lg">Finalizar Tarefa</h2>
        </div>
        <div className="flex-1 px-4 py-4 pb-32 flex flex-col items-center justify-center space-y-6 overflow-y-auto">
          <div className="text-center">
            <div className="flex justify-center mb-4"><Fingerprint className="w-12 h-12 text-brand-600" /></div>
            <h3 className="text-xl font-bold text-slate-800">Assinatura do Recebedor</h3>
            <p className="text-slate-600 mt-2">Peça para <span className="font-bold">{receiverName.split(' ')[0]}</span> assinar abaixo para confirmar.</p>
          </div>
          <SignatureCanvas onEnd={setFinalSignature} />
        </div>
        <div className="p-4 pb-20 md:pb-6 border-t border-slate-200 bg-white" style={{
          paddingBottom: 'calc(max(5rem, env(safe-area-inset-bottom)) + 1rem)'
        }}>
          <button
            onClick={handleFinalizeTask}
            disabled={isSubmitting || !finalSignature}
            className="w-full py-3 rounded-lg font-bold text-white bg-green-600 hover:bg-green-700 disabled:bg-slate-400 active:scale-95 transition-all touch-manipulation flex items-center justify-center"
            style={{
              WebkitTapHighlightColor: 'transparent'
            }}
          >
            {isSubmitting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Finalizando...</> : <><CheckCircle className="w-5 h-5 mr-2" /> Confirmar e Finalizar Tarefa</>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white p-4 shadow-sm flex items-center sticky top-0 z-10">
        <button onClick={onBack} className="mr-3 p-1 rounded-full hover:bg-slate-100"><ChevronLeft className="w-6 h-6 text-slate-700" /></button>
        <div className="flex-1">
          <h2 className="font-bold text-slate-800 text-lg leading-tight">{task.customerName}</h2>
          <span className="text-xs text-slate-500 font-mono">
            Tarefa #{task.id} {task.nfeNumber && `| NFe: ${task.nfeNumber}`}
          </span>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-bold ${task.status === TaskStatus.COMPLETED ? 'bg-green-100 text-green-700' : task.status === TaskStatus.PARTIAL ? 'bg-amber-100 text-amber-700' : 'bg-brand-100 text-brand-700'}`}>{task.status}</div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-4">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <div
            className="h-48 w-full cursor-pointer relative group"
            onClick={() => setShowMapModal(true)}
          >
            <RouteMap tasks={allTasks.filter(t => t.driverId === task.driverId)} currentTaskId={task.id} />
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="bg-white/80 backdrop-blur-sm text-slate-800 font-bold px-4 py-2 rounded-full flex items-center space-x-2">
                <Maximize className="w-5 h-5" />
                <span>Ver em Tela Cheia</span>
              </div>
            </div>
          </div>
          <div className="p-4 border-t border-slate-200">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-sm font-bold text-slate-400 uppercase mb-2 flex items-center"><MapPin className="w-4 h-4 mr-1" /> Endereço</h3>
                <p className="text-lg text-slate-800 font-medium">{task.address.street}, {task.address.number}</p>
                <p className="text-slate-600">{task.address.city} - {task.address.state}</p>
                <p className="text-slate-500 text-sm mt-1">{task.address.zip}</p>
              </div>
              <button onClick={handleGeocode} disabled={isGeocoding} className="px-3 py-1.5 text-xs font-bold bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 flex items-center space-x-1.5 disabled:opacity-50">
                {isGeocoding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LocateFixed className="w-3.5 h-3.5" />}
                <span>{isGeocoding ? 'Buscando...' : 'Buscar GPS'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Delivery Time Control Section - Redesigned */}
        <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl shadow-lg border-2 border-slate-100 p-6 mb-4">

          {/* State 1: Button to Start Delivery */}
          {!task.deliveryStartTime && task.status === TaskStatus.IN_PROGRESS && (
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-brand-100 rounded-full mb-2">
                <PlayCircle className="w-12 h-12 text-brand-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-1">Pronto para Iniciar?</h3>
                <p className="text-sm text-slate-500">Clique no botão abaixo para começar a cronometrar</p>
              </div>
              <button
                onClick={() => {
                  const startTime = new Date().toISOString();
                  onUpdateStatus({ ...task, deliveryStartTime: startTime });
                }}
                className="w-full bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-700 hover:to-brand-800 text-white font-bold py-4 px-6 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center space-x-3 text-lg"
              >
                <PlayCircle className="w-6 h-6" />
                <span>Iniciar Entrega</span>
              </button>
            </div>
          )}

          {/* State 2: Delivery In Progress - Live Timer */}
          {task.deliveryStartTime && !task.deliveryEndTime && (
            <div className="text-center space-y-4">
              <div className="relative inline-flex items-center justify-center w-24 h-24 mb-2">
                <div className="absolute inset-0 bg-brand-200 rounded-full animate-ping opacity-75"></div>
                <div className="relative inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-brand-500 to-brand-600 rounded-full shadow-xl">
                  <Clock className="w-14 h-14 text-white animate-pulse" />
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-brand-600 uppercase tracking-wide mb-2">Entrega em Andamento</p>
                <p className="text-5xl font-black text-brand-700 mb-2 tabular-nums">
                  {(() => {
                    const start = new Date(task.deliveryStartTime);
                    const now = new Date();
                    const diffMinutes = Math.floor((now.getTime() - start.getTime()) / 1000 / 60);
                    const hours = Math.floor(diffMinutes / 60);
                    const minutes = diffMinutes % 60;
                    return hours > 0 ? `${hours}h ${minutes}min` : `${minutes} min`;
                  })()}
                </p>
                <div className="inline-flex items-center space-x-2 bg-brand-100 px-4 py-2 rounded-full">
                  <Clock className="w-4 h-4 text-brand-600" />
                  <p className="text-sm font-medium text-brand-700">
                    Início: {new Date(task.deliveryStartTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* State 3: Delivery Completed */}
          {task.deliveryStartTime && task.deliveryEndTime && task.deliveryDurationMinutes !== undefined && (
            <div className="text-center space-y-4">
              <div className="relative inline-flex items-center justify-center w-24 h-24 mb-2">
                <div className="absolute inset-0 bg-green-200 rounded-full opacity-50"></div>
                <div className="relative inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-500 to-green-600 rounded-full shadow-xl">
                  <CheckCircle className="w-14 h-14 text-white" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-center mb-2 text-green-600">
                  <CheckCircle className="w-5 h-5 mr-1" />
                  <p className="text-sm font-bold uppercase tracking-wide">Entrega Finalizada</p>
                </div>
                <p className="text-5xl font-black text-green-700 mb-3 tabular-nums">
                  {(() => {
                    const hours = Math.floor(task.deliveryDurationMinutes / 60);
                    const minutes = task.deliveryDurationMinutes % 60;
                    return hours > 0 ? `${hours}h ${minutes}min` : `${minutes} min`;
                  })()}
                </p>
                <div className="space-y-2">
                  <div className="inline-flex items-center space-x-2 bg-green-100 px-4 py-2 rounded-full">
                    <PlayCircle className="w-4 h-4 text-green-600" />
                    <p className="text-sm font-medium text-green-700">
                      Início: {new Date(task.deliveryStartTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="inline-flex items-center space-x-2 bg-green-100 px-4 py-2 rounded-full ml-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <p className="text-sm font-medium text-green-700">
                      Fim: {new Date(task.deliveryEndTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* State 0: Pending - Not Started */}
          {!task.deliveryStartTime && task.status === TaskStatus.PENDING && (
            <div className="text-center space-y-4 py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-2">
                <Clock className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-700 mb-1">Aguardando Início</h3>
                <p className="text-sm text-slate-500 max-w-xs mx-auto">
                  Aceite a tarefa primeiro para poder iniciar o cronômetro de entrega
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-bold text-slate-400 uppercase flex items-center"><Package className="w-4 h-4 mr-1" /> Itens ({task.items.length}) &bull; Total: {task.items.reduce((acc, item) => acc + (item.quantity || 0), 0)} vol</h3>
            {task.totalValue && <span className="text-sm font-bold text-brand-600">{formatCurrency(task.totalValue)}</span>}
          </div>

          {/* Warning banner when delivery not started */}
          {!task.deliveryStartTime && task.status === TaskStatus.IN_PROGRESS && (
            <div className="bg-amber-50 border-l-4 border-amber-400 p-3 mb-3 rounded-r-lg">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-amber-800">Inicie a entrega primeiro</p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Você precisa clicar em "Iniciar Entrega" acima para poder confirmar ou registrar ocorrências nos itens.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {task.items.map(item => (
              <div key={item.id} className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1 pr-2 flex items-start space-x-3">
                    <div className="flex items-center space-x-1.5 flex-shrink-0 mt-0.5">
                      {itemStatusIcon(item.status)}
                      {item.status === ItemStatus.FAILED && (
                        <AlertTriangle className="w-5 h-5 text-orange-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-800 leading-tight">{item.description}</p>
                      <div className="mt-1 flex items-baseline space-x-4">
                        <span className="text-xs text-slate-500">Qtd: <span className="font-bold text-lg text-slate-900">{item.quantity}</span></span>
                        <span className="text-xs text-slate-500">Peso: <span className="font-bold">{item.weight}kg</span></span>
                        {item.totalPrice && <span className="text-xs text-slate-500">Val: <span className="font-bold text-slate-700">{formatCurrency(item.totalPrice)}</span></span>}
                      </div>
                    </div>
                  </div>
                  {item.status === ItemStatus.PENDING && (
                    <div className="flex flex-col space-y-2 items-end">
                      {!task.deliveryStartTime ? (
                        // Buttons disabled - Delivery not started
                        <div className="flex flex-col space-y-2 items-end opacity-50">
                          <div className="relative group">
                            <button
                              disabled
                              className="px-3 py-1.5 text-xs font-bold bg-red-100 text-red-700 rounded-md flex items-center space-x-1.5 cursor-not-allowed"
                            >
                              <XCircle className="w-3.5 h-3.5" /> <span>Ocorrência</span>
                            </button>
                            <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block w-48 bg-slate-800 text-white text-xs rounded-lg p-2 shadow-lg z-10">
                              Inicie a entrega primeiro para registrar ocorrências
                            </div>
                          </div>
                          <div className="relative group">
                            <button
                              disabled
                              className="px-3 py-1.5 text-xs font-bold bg-green-100 text-green-700 rounded-md flex items-center space-x-1.5 cursor-not-allowed"
                            >
                              <Camera className="w-3.5 h-3.5" /> <span>Confirmar</span>
                            </button>
                            <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block w-48 bg-slate-800 text-white text-xs rounded-lg p-2 shadow-lg z-10">
                              Inicie a entrega primeiro para confirmar itens
                            </div>
                          </div>
                        </div>
                      ) : (
                        // Buttons enabled - Delivery started
                        <div className="flex flex-col space-y-2 items-end">
                          <button
                            onClick={() => setUpdatingItem({ item, mode: 'failure' })}
                            className="px-3 py-1.5 text-xs font-bold bg-red-100 text-red-700 rounded-md hover:bg-red-200 flex items-center space-x-1.5 active:scale-95 transition-transform"
                          >
                            <XCircle className="w-3.5 h-3.5" /> <span>Ocorrência</span>
                          </button>
                          <button
                            onClick={() => setUpdatingItem({ item, mode: 'success' })}
                            className="px-3 py-1.5 text-xs font-bold bg-green-100 text-green-700 rounded-md hover:bg-green-200 flex items-center space-x-1.5 active:scale-95 transition-transform"
                          >
                            <Camera className="w-3.5 h-3.5" /> <span>Confirmar</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  <button onClick={() => toggleItemExpansion(item.id)} className="p-1.5 text-slate-400 hover:text-slate-700">
                    {expandedItems.has(item.id) ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
                {expandedItems.has(item.id) && (
                  <div className="mt-3 ml-8 pl-1 border-l-2 border-slate-200">
                    <div className="space-y-2 text-xs text-slate-600 pl-3">
                      <p><strong>Código:</strong> {item.id}</p>
                      <p><strong>Peso Unitário:</strong> {item.weight}kg</p>
                      <div>
                        <label className="font-bold block mb-1">Observações do Motorista:</label>
                        <textarea
                          className="w-full border border-slate-300 rounded p-2 text-xs"
                          rows={2}
                          defaultValue={item.driverNotes}
                          onBlur={(e) => {
                            const updatedItems = task.items.map(i => i.id === item.id ? { ...i, driverNotes: e.target.value } : i);
                            onUpdateStatus({ ...task, items: updatedItems });
                          }}
                          placeholder="Anotações sobre este item..."
                        />
                      </div>
                    </div>
                  </div>
                )}
                {item.proof && (
                  <div className="mt-3 ml-8 pl-1 border-l-2 border-slate-200">
                    <div className="bg-slate-100 p-3 rounded-lg text-sm">
                      <p className="text-xs font-bold text-slate-500 mb-1">{item.status === ItemStatus.FAILED ? `Motivo: ${item.proof.reason}` : 'Observação'}</p>
                      <p className="text-slate-700 italic">"{item.proof.notes || 'Nenhuma observação.'}"</p>
                      {item.proof.photoUrl && <span className="text-blue-600 text-xs font-medium mt-1">1 foto anexada</span>}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      {task.status !== TaskStatus.COMPLETED && (
        <div className="p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] sticky bottom-0 z-10">
          {areAllItemsProcessed ? (
            <button onClick={() => setCurrentStep('receiver_info')} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-lg shadow-lg active:scale-[0.98] transition-all flex items-center justify-center"><CheckCircle className="w-5 h-5 mr-2" />Finalizar Tarefa</button>
          ) : (
            <div className="text-center text-sm text-slate-500 py-2">Confirme ou registre ocorrência para todos os itens para poder finalizar.</div>
          )}
        </div>
      )}
      {showMapModal && <RouteMapModal tasks={allTasks.filter(t => t.driverId === task.driverId)} currentTaskId={task.id} onClose={() => setShowMapModal(false)} />}
      {updatingItem && <ItemProofModal item={updatingItem.item} taskType={task.type} task={task} onClose={() => setUpdatingItem(null)} onConfirm={handleItemUpdateConfirm} initialMode={updatingItem.mode} />}
    </div>
  );
};
