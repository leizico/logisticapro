import React, { useState } from 'react';
import { Task, TaskStatus, TaskType, User, TaskItem, ItemStatus, Address } from '../types';
import { GeminiService } from '../services/geminiService';
import { ImportHelpModal } from './ImportHelpModal';
import {
  Database,
  CircleHelp,
  X,
  Upload,
  Loader2,
  AlertTriangle,
  Download
} from 'lucide-react';

export const ImportModal = ({ onClose, onImport, drivers, existingTasks }: { onClose: () => void, onImport: (tasks: Task[], driver: User) => void, drivers: User[], existingTasks: Task[] }) => {
  const [dragActive, setDragActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewData, setPreviewData] = useState<Task[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<User | null>(null);
  const [loadNumber, setLoadNumber] = useState(''); // Número da carga

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) processFiles(e.target.files);
  };

  const processFiles = async (files: FileList) => {
    if (!selectedDriver) {
      setErrorMsg("Selecione um motorista antes de importar os arquivos.");
      return;
    }

    // Validação de Duplicidade de Carga
    if (loadNumber && loadNumber.trim()) {
      const cleanLoad = loadNumber.trim();
      const duplicate = existingTasks.find(t => t.loadNumber?.trim() === cleanLoad);
      if (duplicate) {
        setErrorMsg(`BLOQUEIO DE SEGURANÇA: A Carga Nº ${cleanLoad} já consta no sistema com status ${duplicate.expeditionStatus || duplicate.status}. Use um número de carga novo.`);
        setIsLoading(false);
        return;
      }
    }

    setIsLoading(true);
    setErrorMsg(null);
    setPreviewData([]);

    const filePromises = Array.from(files).map(file =>
      new Promise<{ status: 'fulfilled'; value: Task[] } | { status: 'rejected'; reason: string }>(async (resolve) => {
        try {
          const text = await file.text();
          let parsedTasks: Task[] = [];
          const fileNameLower = file.name.toLowerCase();

          if (fileNameLower.endsWith('.csv')) {
            throw new Error(`Importação CSV ainda não implementada.`);
          } else if (fileNameLower.endsWith('.json')) {
            parsedTasks = JSON.parse(text);
          } else if (fileNameLower.endsWith('.xml')) {
            parsedTasks = await parseNFeXML(text);
          } else {
            throw new Error(`Formato de arquivo não suportado: ${file.name}`);
          }

          if (!Array.isArray(parsedTasks) || parsedTasks.length === 0) {
            throw new Error(`Nenhum registro válido encontrado em: ${file.name}`);
          }

          const processed = parsedTasks.map(t => ({
            ...t,
            id: t.id || `IMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            status: TaskStatus.PENDING,
            type: t.type || TaskType.DELIVERY,
            priority: t.priority || 'NORMAL',
            items: (t.items || []).map(item => ({ ...item, status: ItemStatus.PENDING })),
            loadNumber: loadNumber || undefined, // Adiciona número da carga
            driverId: selectedDriver.id, // Atribui motorista imediatamente
            driverName: selectedDriver.name, // Atribui nome do motorista
          }));
          resolve({ status: 'fulfilled', value: processed });
        } catch (err: any) {
          resolve({ status: 'rejected', reason: `Erro em '${file.name}': ${err.message}` });
        }
      })
    );

    const results = await Promise.all(filePromises);

    const successfulTasks = results
      .filter(r => r.status === 'fulfilled')
      .flatMap(r => (r as { status: 'fulfilled'; value: Task[] }).value);

    const failedReasons = results
      .filter(r => r.status === 'rejected')
      .map(r => (r as { status: 'rejected'; reason: string }).reason);

    setPreviewData(current => [...current, ...successfulTasks]);

    if (failedReasons.length > 0) {
      setErrorMsg(failedReasons.join('\n'));
    }

    setIsLoading(false);
  };

  // Helper function to geocode address with delay
  const geocodeAddress = async (fullAddress: string, city: string, state: string): Promise<{ lat?: number, lng?: number }> => {
    // Add brief delay to respect Nominatim usage policy (max 1 request per second)
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?` +
        `format=json&` +
        `q=${encodeURIComponent(fullAddress)}&` +
        `limit=1&` +
        `countrycodes=br`,
        { headers: { 'User-Agent': 'LogisticaPro/1.0' } }
      );

      if (response.ok) {
        const results = await response.json();
        if (results && results.length > 0) {
          return {
            lat: parseFloat(results[0].lat),
            lng: parseFloat(results[0].lon)
          };
        }
      }
    } catch (error) {
      console.warn("Geocoding error:", error);
    }

    return {};
  };

  const parseNFeXML = async (text: string): Promise<Task[]> => {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(text, "text/xml");

    const infNFeNode = xmlDoc.getElementsByTagName("infNFe")[0];
    if (!infNFeNode) throw new Error("XML não parece ser uma NFe válida.");

    const nfeId = infNFeNode.getAttribute("Id") || `NFe-${Date.now()}`;

    // Check if NFe already exists
    const existingTask = existingTasks.find(t => t.nfeKey === nfeId || t.id === nfeId);
    if (existingTask) {
      throw new Error(`Nota Fiscal já importada/entregue! Chave: ${nfeId} (Status: ${existingTask.status})`);
    }

    const ide = infNFeNode.getElementsByTagName("ide")[0];
    const nfeNumber = ide?.getElementsByTagName("nNF")[0]?.textContent;

    // Extract issue date (dhEmi or dEmi)
    const issueDateStr = ide?.getElementsByTagName("dhEmi")[0]?.textContent || ide?.getElementsByTagName("dEmi")[0]?.textContent;
    const issueDate = issueDateStr ? new Date(issueDateStr).toISOString() : undefined;

    const dest = infNFeNode.getElementsByTagName("dest")[0];
    const enderDest = dest?.getElementsByTagName("enderDest")[0];
    const itemsDet = infNFeNode.getElementsByTagName("det");

    // Extract total value from ICMSTot
    const total = infNFeNode.getElementsByTagName("ICMSTot")[0];
    const totalValue = total?.getElementsByTagName("vNF")[0]?.textContent
      ? parseFloat(total.getElementsByTagName("vNF")[0].textContent)
      : undefined;

    if (!dest || !enderDest || itemsDet.length === 0) throw new Error("Dados de destinatário ou itens não encontrados.");

    const taskItems: TaskItem[] = Array.from(itemsDet).map((det, i) => {
      const prod = det.getElementsByTagName("prod")[0];

      // Extract financial data for each item
      const unitPrice = prod.getElementsByTagName("vUnCom")[0]?.textContent
        ? parseFloat(prod.getElementsByTagName("vUnCom")[0].textContent)
        : undefined;

      const totalPrice = prod.getElementsByTagName("vProd")[0]?.textContent
        ? parseFloat(prod.getElementsByTagName("vProd")[0].textContent)
        : undefined;

      return {
        id: prod.getElementsByTagName("cProd")[0]?.textContent || `item-${i + 1}`,
        description: prod.getElementsByTagName("xProd")[0]?.textContent || "Item sem descrição",
        quantity: parseFloat((prod.getElementsByTagName("qCom")[0]?.textContent || "1").replace(',', '.')),
        weight: parseFloat(prod.getElementsByTagName("pesoB")[0]?.textContent || "0.5"),
        unitPrice,
        totalPrice,
        priority: 'NORMAL',
        status: ItemStatus.PENDING
      };
    });

    // Extract all address fields from XML
    const street = enderDest.getElementsByTagName("xLgr")[0]?.textContent || "";
    const number = enderDest.getElementsByTagName("nro")[0]?.textContent || "";
    const neighborhood = enderDest.getElementsByTagName("xBairro")[0]?.textContent || "";
    const city = enderDest.getElementsByTagName("xMun")[0]?.textContent || "";
    const state = enderDest.getElementsByTagName("UF")[0]?.textContent || "";
    const zip = enderDest.getElementsByTagName("CEP")[0]?.textContent || "";
    const ibgeCode = enderDest.getElementsByTagName("cMun")[0]?.textContent || "";


    // Try to geocode using Nominatim (OpenStreetMap)
    let lat: number | undefined;
    let lng: number | undefined;

    // Build a complete address string for better geocoding
    const fullAddress = `${street}, ${number}, ${neighborhood}, ${city}, ${state}, Brasil, ${zip}`;
    const geocodeResult = await geocodeAddress(fullAddress, city, state);

    lat = geocodeResult.lat;
    lng = geocodeResult.lng;

    // If main geocoding failed, try with just city and state
    if (!lat || !lng) {
      const simplifiedAddress = `${city}, ${state}, Brasil`;
      const fallbackResult = await geocodeAddress(simplifiedAddress, city, state);
      lat = fallbackResult.lat;
      lng = fallbackResult.lng;

      if (lat && lng) {
        console.log(`⚠️ Geocoded with fallback (city only): ${city}, ${state} -> ${lat}, ${lng}`);
      }
    } else {
      console.log(`✅ Geocoded address: ${city}, ${state} -> ${lat}, ${lng}`);
    }


    // If geocoding failed, try AI enrichment as final fallback
    if (!lat || !lng) {
      console.log("🤖 Trying AI geocoding for:", city, state);
      const partialAddress: Omit<Address, 'lat' | 'lng'> = {
        street,
        number,
        city,
        state,
        zip,
        ibgeCode
      };
      const enrichedAddress = await GeminiService.enrichAddressWithAI(partialAddress);
      lat = enrichedAddress.lat;
      lng = enrichedAddress.lng;
    }

    const newTask: Task = {
      id: nfeId,
      nfeKey: nfeId,
      nfeNumber: nfeNumber || undefined,
      issueDate,
      totalValue,
      type: TaskType.DELIVERY,
      status: TaskStatus.PENDING,
      customerName: dest.getElementsByTagName("xNome")[0]?.textContent || "Cliente Desconhecido",
      address: {
        street,
        number,
        city,
        state,
        zip,
        ibgeCode,
        lat,
        lng
      },
      items: taskItems,
      scheduledTime: new Date().toISOString(),
      priority: 'NORMAL'
    };

    return [newTask];
  };

  const confirmImport = () => {
    if (selectedDriver) {
      onImport(previewData, selectedDriver);
      onClose();
    } else {
      setErrorMsg("Por favor, selecione um motorista para atribuir a carga.")
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-4xl h-[90vh] rounded-xl flex flex-col shadow-2xl overflow-hidden">
          <div className="bg-brand-900 text-white p-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Database className="w-6 h-6 text-accent-400" />
              <div>
                <h2 className="font-bold text-lg">Central de Integração</h2>
                <p className="text-xs text-brand-200">Importação e Distribuição de Cargas</p>
              </div>
              <button onClick={() => setShowHelp(true)} className="ml-4 p-1.5 text-brand-200 hover:text-white hover:bg-brand-800 rounded-full transition-colors">
                <CircleHelp className="w-5 h-5" />
              </button>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-brand-800 rounded-full transition-colors"> <X className="w-6 h-6" /> </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
            <div className="mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <label htmlFor="driver-select" className="block text-sm font-bold text-slate-700 mb-2">
                Passo 1: Atribuir Carga para Motorista
              </label>
              <select
                id="driver-select"
                value={selectedDriver?.id || ''}
                onChange={(e) => {
                  const driver = drivers.find(d => d.id === e.target.value);
                  setSelectedDriver(driver || null);
                }}
                className="w-full max-w-full md:max-w-sm border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
              >
                <option value="" disabled>Selecione um motorista...</option>
                {drivers.map(d => <option key={d.id} value={d.id}>{d.name} - {d.vehiclePlate}</option>)}
              </select>
              {!selectedDriver && <p className="text-xs text-red-500 mt-1">A seleção de um motorista é obrigatória para continuar.</p>}
            </div>

            {/* Campo para Número da Carga */}
            <div className="mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <label htmlFor="load-number" className="block text-sm font-bold text-slate-700 mb-2">
                Passo 2: Número/Nome da Carga (Opcional)
              </label>
              <input
                id="load-number"
                type="text"
                placeholder="Ex: CARGA-100"
                value={loadNumber}
                onChange={(e) => setLoadNumber(e.target.value.toUpperCase())}
                onBlur={() => {
                  if (loadNumber.trim()) {
                    const exists = existingTasks.some(t => t.loadNumber?.trim() === loadNumber.trim());
                    if (exists) alert(`Atenção: A carga ${loadNumber} já existe no histórico!`);
                  }
                }}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white uppercase"
                maxLength={100}
              />
              <p className="text-xs text-slate-500 mt-1">
                Informe o número ou nome da carga para controle de expedição. Este campo ajudará a cruzar informações entre expedição e entregas.
              </p>
            </div>

            <div className={!selectedDriver || isLoading ? 'opacity-40 pointer-events-none' : ''}>
              <div
                className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center transition-colors ${dragActive ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-white'}`}
                onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
              >
                <Upload className="w-12 h-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-700">Passo 3: Arraste os arquivos aqui</h3>
                <p className="text-slate-500 mb-6">Suporta múltiplos XML (NFe), CSV e JSON</p>
                <label className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 px-6 rounded-lg cursor-pointer transition-colors shadow-sm">
                  Selecionar Arquivos
                  <input type="file" className="hidden" onChange={handleFileChange} accept=".xml,.csv,.json" multiple />
                </label>
              </div>
            </div>

            {isLoading && <div className="text-center p-4 flex items-center justify-center text-brand-600"><Loader2 className="w-6 h-6 animate-spin mr-2" /> <span>Processando arquivos e enriquecendo endereços com IA...</span></div>}
            {errorMsg && <div className="whitespace-pre-wrap mt-4 p-4 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-start"><AlertTriangle className="w-5 h-5 mr-2 flex-shrink-0 mt-1" /><div>{errorMsg}</div></div>}

            {previewData.length > 0 && (
              <div className="mt-8">
                <h3 className="font-bold text-lg text-slate-800 mb-4">Pré-visualização ({previewData.length} registros)</h3>
                <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto max-h-64">
                    <table className="w-full text-sm text-left text-slate-600">
                      <thead className="text-xs text-slate-700 uppercase bg-slate-100 sticky top-0">
                        <tr><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">NFe</th><th className="px-4 py-3">Endereço</th><th className="px-4 py-3">Itens</th></tr>
                      </thead>
                      <tbody>
                        {previewData.map((task, index) => (
                          <tr key={index} className="border-b hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-slate-900">{task.customerName}</td>
                            <td className="px-4 py-3 font-mono">{task.nfeNumber}</td>
                            <td className="px-4 py-3 truncate max-w-[200px]">{task.address.street}, {task.address.number}</td>
                            <td className="px-4 py-3">{task.items.length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-white border-t border-slate-200 flex justify-end space-x-3">
            <button onClick={onClose} className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors">Cancelar</button>
            <button onClick={confirmImport} disabled={previewData.length === 0 || !selectedDriver || isLoading} className="px-6 py-2.5 rounded-lg bg-brand-600 text-white font-bold hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center">
              <Download className="w-5 h-5 mr-2" />
              Importar e Atribuir
            </button>
          </div>
        </div>
      </div>
      {showHelp && <ImportHelpModal onClose={() => setShowHelp(false)} />}
    </>
  );
};
