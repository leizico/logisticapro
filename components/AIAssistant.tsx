import React, { useState, useEffect, useRef } from 'react';
import { Task, ChatMessage } from '../types';
import { GeminiService } from '../services/geminiService';
import { Bot, X, Send, Loader2 } from 'lucide-react';

export const AIAssistant = ({ onClose, tasks }: { onClose: () => void, tasks: Task[] }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: '1', role: 'model', text: 'Olá! Sou seu assistente de logística. Como posso ajudar hoje?', timestamp: new Date() }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    const responseText = await GeminiService.getAssistantResponse(userMsg.text, tasks);
    const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText, timestamp: new Date() };
    setMessages(prev => [...prev, aiMsg]);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg h-[80vh] rounded-xl flex flex-col shadow-2xl">
        <div className="bg-brand-900 text-white p-4 rounded-t-xl flex justify-between items-center">
          <div className="flex items-center space-x-2"><Bot className="w-6 h-6" /><h3 className="font-bold">Assistente Inteligente</h3></div>
          <button onClick={onClose} className="p-1 hover:bg-brand-700 rounded"><X className="w-6 h-6" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map(m => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-lg text-sm ${m.role === 'user' ? 'bg-brand-600 text-white rounded-br-none' : 'bg-white text-slate-800 shadow rounded-bl-none border border-slate-200'}`}>
                {m.text.split('\n').map((line, i) => <div key={i}>{line}</div>)}
              </div>
            </div>
          ))}
          {loading && <div className="flex justify-start"><div className="bg-white p-3 rounded-lg shadow border border-slate-200"><Loader2 className="w-5 h-5 animate-spin text-brand-600" /></div></div>}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={handleSend} className="p-4 border-t border-slate-200 bg-white rounded-b-xl flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte sobre rotas, tarefas..."
            className="flex-1 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
          <button type="submit" disabled={loading || !input.trim()} className="bg-brand-600 text-white p-2 rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors">
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
