import React, { useState } from 'react';
import {
  FileCode,
  FileSpreadsheet,
  FileJson,
  Database,
  CircleHelp,
  X
} from 'lucide-react';

export const ImportHelpModal = ({ onClose }: { onClose: () => void }) => {
  const [activeTab, setActiveTab] = useState('XML');

  const models = {
    XML: {
      icon: FileCode,
      title: 'XML de NFe (Nota Fiscal)',
      description: 'Importe tarefas diretamente de arquivos .xml de NFe. O sistema extrai o destinatário e os produtos automaticamente.',
      code: `<nfeProc>
  <NFe>
    <infNFe Id="NFe352511...">
      <ide>
        <nNF>7266</nNF>
      </ide>
      <dest>
        <xNome>CEREALISTA SAFRASUL LTDA</xNome>
        <enderDest>
          <xLgr>RUA EUROPA</xLgr>
          <nro>356</nro>
          <xBairro>DISTRITO INDUSTRIAL</xBairro>
          <xMun>LENCOIS PAULISTA</xMun>
          <UF>SP</UF>
          <CEP>18685800</CEP>
        </enderDest>
      </dest>
      <det nItem="1">
        <prod>
          <cProd>5752</cProd>
          <xProd>CATRACA ESQ. TRACIONAMENTO LONA</xProd>
          <qCom>1.0000</qCom>
        </prod>
      </det>
    </infNFe>
  </NFe>
</nfeProc>`
    },
    CSV: {
      icon: FileSpreadsheet,
      title: 'CSV',
      description: 'O arquivo deve ter um cabeçalho e os campos separados por vírgula (,) ou ponto e vírgula (;).',
      code: `customerName;street;number;city;state;zip;priority;item_description;item_quantity;item_weight
Supermercado Central;Av. Paulista;1000;São Paulo;SP;01310-100;ALTA;Caixa de Leite;50;600`
    },
    JSON: {
      icon: FileJson,
      title: 'JSON (API)',
      description: 'Um array de objetos. Ideal para integrações de sistema via API.',
      code: `[
  {
    "id": "PEDIDO-1123",
    "customerName": "Cliente Exemplo JSON",
    "address": { "street": "Rua das Flores", "number": "123", "city": "Rio de Janeiro", "state": "RJ", "zip": "20000-000" },
    "items": [ { "id": "SKU-A1", "description": "Produto Eletrônico", "quantity": 1, "weight": 15.5 } ]
  }
]`
    },
    SQL: {
      icon: Database,
      title: 'Consulta SQL',
      description: 'Cole uma query SQL. Os nomes das colunas devem corresponder aos campos do sistema (use "AS" para renomear).',
      code: `SELECT 
    p.nome_cliente AS "customerName",
    p.endereco_rua AS "street",
    p.endereco_numero AS "number",
    p.endereco_cidade AS "city",
    p.endereco_estado AS "state",
    p.endereco_cep AS "zip",
    i.descricao_produto AS "item_description",
    i.quantidade AS "item_quantity"
FROM Pedidos p JOIN Itens i ON p.id = i.pedido_id
WHERE p.status = 'AGUARDANDO_ENVIO';`
    }
  };

  const currentModel = models[activeTab as keyof typeof models];

  return (
    <div className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4">
      <div className="bg-slate-50 w-full max-w-3xl h-[85vh] rounded-xl flex flex-col shadow-2xl overflow-hidden">
        <div className="bg-white p-4 flex justify-between items-center border-b">
          <div className="flex items-center space-x-3">
            <CircleHelp className="w-6 h-6 text-brand-600" />
            <div>
              <h2 className="font-bold text-lg text-slate-800">Modelos de Importação</h2>
              <p className="text-xs text-slate-500">Exemplos de formato para cada tipo de integração.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          <div className="w-full md:w-1/4 bg-slate-100 border-r-0 md:border-r border-b md:border-b-0 p-2 overflow-x-auto md:overflow-y-auto flex md:block whitespace-nowrap md:whitespace-normal gap-2 md:gap-0">
            {Object.entries(models).map(([key, value]) => {
              const Icon = value.icon;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex-shrink-0 md:w-full text-left text-sm font-medium p-3 rounded-md flex items-center space-x-3 transition-colors ${activeTab === key ? 'bg-brand-100 text-brand-700' : 'text-slate-600 hover:bg-slate-200'}`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{key}</span>
                </button>
              )
            })}
          </div>
          <div className="w-full md:w-3/4 flex flex-col bg-white overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-800 mb-2">{currentModel.title}</h3>
              <p className="text-sm text-slate-600 mb-4">{currentModel.description}</p>
            </div>
            <div className="flex-1 bg-brand-950 p-4 font-mono text-sm text-accent-300 overflow-auto mx-4 mb-4 rounded-lg">
              <pre><code>{currentModel.code}</code></pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
