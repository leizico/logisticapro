import React, { useState, useEffect, useRef } from 'react';
import { X, Building, Save, Upload, Trash2, FileText, MapPin, Phone, Mail, Globe } from 'lucide-react';
import { CompanySettings } from '../types';
import { DataService } from '../services/dataService';

interface CompanySettingsModalProps {
    onClose: () => void;
}

export const CompanySettingsModal: React.FC<CompanySettingsModalProps> = ({ onClose }) => {
    const [formData, setFormData] = useState<CompanySettings>({
        name: '',
        cnpj: '',
        address: '',
        phone: '',
        email: '',
        website: '',
        logoUrl: ''
    });
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const settings = DataService.getCompanySettings();
        if (settings) {
            setFormData(settings);
            if (settings.logoUrl) {
                setLogoPreview(settings.logoUrl);
            }
        }
    }, []);

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Resize logic: Max height 100px, keep aspect ratio
                const MAX_HEIGHT = 100;
                if (height > MAX_HEIGHT) {
                    width = width * (MAX_HEIGHT / height);
                    height = MAX_HEIGHT;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                
                const optimizedLogo = canvas.toDataURL('image/png');
                setLogoPreview(optimizedLogo);
                setFormData(prev => ({ ...prev, logoUrl: optimizedLogo }));
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveLogo = () => {
        setLogoPreview(null);
        setFormData(prev => ({ ...prev, logoUrl: '' }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        DataService.saveCompanySettings(formData);
        alert('Dados da empresa salvos com sucesso!');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-slate-100">
                    <div className="flex items-center space-x-2">
                        <Building className="w-6 h-6 text-brand-600" />
                        <h2 className="text-xl font-bold text-slate-800">Cadastro da Empresa</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <form onSubmit={handleSave} className="p-6 overflow-y-auto max-h-[80vh]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Logo Section */}
                        <div className="md:col-span-2 flex flex-col items-center justify-center p-6 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl">
                            {logoPreview ? (
                                <div className="relative group">
                                    <img src={logoPreview} alt="Logo Preview" className="h-24 object-contain" />
                                    <button
                                        type="button"
                                        onClick={handleRemoveLogo}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center text-slate-500">
                                    <Building className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                                    <p className="text-sm">Nenhum logotipo selecionado</p>
                                </div>
                            )}
                            <div className="mt-4">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    accept="image/*"
                                    onChange={handleLogoUpload}
                                    className="hidden"
                                    id="logo-upload"
                                />
                                <label
                                    htmlFor="logo-upload"
                                    className="cursor-pointer flex items-center space-x-2 px-4 py-2 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700"
                                >
                                    <Upload className="w-4 h-4" />
                                    <span>{logoPreview ? 'Alterar Logotipo' : 'Carregar Logotipo'}</span>
                                </label>
                                <p className="text-xs text-slate-400 mt-2 text-center">Recomendado: PNG ou JPG (Fundo Transparente)</p>
                            </div>
                        </div>

                        {/* Company Details */}
                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Razão Social / Nome Fantasia</label>
                            <div className="relative">
                                <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                                    placeholder="Ex: Logística Pro Ltda"
                                    required
                                />
                            </div>
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">CNPJ</label>
                            <div className="relative">
                                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    value={formData.cnpj}
                                    onChange={e => setFormData({ ...formData, cnpj: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                                    placeholder="00.000.000/0000-00"
                                />
                            </div>
                        </div>

                        <div className="col-span-2">
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Endereço Completo</label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                                    placeholder="Rua Exemplo, 123 - Bairro, Cidade - UF"
                                />
                            </div>
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Telefone</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                                    placeholder="(00) 0000-0000"
                                />
                            </div>
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">E-mail</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                                    placeholder="contato@empresa.com"
                                />
                            </div>
                        </div>

                         <div className="col-span-2">
                            <label className="block text-sm font-bold text-slate-700 mb-1.5">Site (Opcional)</label>
                            <div className="relative">
                                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    value={formData.website}
                                    onChange={e => setFormData({ ...formData, website: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                                    placeholder="www.empresa.com.br"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-bold transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-bold shadow-md hover:shadow-lg transition-all flex items-center"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            Salvar Alterações
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
