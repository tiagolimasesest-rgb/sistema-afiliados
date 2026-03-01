import React, { useState, useEffect } from 'react';
import { Save, Shield, Settings as SettingsIcon, Bell, Globe } from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminSettings() {
  const [settings, setSettings] = useState<any>({
    site_name: 'Afiliados VIP',
    min_withdrawal: '50',
    default_commission: '10',
    support_email: 'suporte@affilimaster.com',
    allow_new_registrations: true,
    primary_color: '#10b981',
    logo_text: 'Afiliados VIP',
    hero_title: 'Oportunidade Única',
    hero_subtitle: 'Comece a lucrar hoje mesmo com nossos produtos exclusivos.',
    footer_text: '© 2024 Afiliados VIP. Todos os direitos reservados.',
    benefit_1_title: 'Acesso Imediato',
    benefit_1_desc: 'Receba seus dados de acesso logo após a confirmação do pagamento.',
    benefit_2_title: 'Garantia Total',
    benefit_2_desc: '7 dias de garantia incondicional para você testar o produto sem riscos.',
    benefit_3_title: 'Suporte 24/7',
    benefit_3_desc: 'Nossa equipe está pronta para te ajudar em qualquer dúvida ou problema.'
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(res => res.json())
      .then(data => {
        if (Object.keys(data).length > 0) {
          setSettings({
            ...data,
            allow_new_registrations: data.allow_new_registrations === 'true'
          });
        }
        setIsLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      
      if (res.ok) {
        alert('Configurações salvas com sucesso!');
      } else {
        alert('Erro ao salvar configurações');
      }
    } catch (err) {
      alert('Erro de conexão');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="p-8">Carregando configurações...</div>;

  return (
    <div className="max-w-4xl space-y-8">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center">
          <SettingsIcon className="text-primary mr-3" size={24} />
          <div>
            <h3 className="text-xl font-bold text-slate-900">Configurações do Sistema</h3>
            <p className="text-sm text-slate-500">Gerencie as regras globais da plataforma</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center">
                <Globe size={16} className="mr-2" /> Geral & Identidade
              </h4>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nome da Plataforma</label>
                <input 
                  type="text"
                  value={settings.site_name}
                  onChange={(e) => setSettings({...settings, site_name: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Texto do Logo</label>
                <input 
                  type="text"
                  value={settings.logo_text}
                  onChange={(e) => setSettings({...settings, logo_text: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Cor Principal</label>
                <div className="flex gap-3">
                  <input 
                    type="color"
                    value={settings.primary_color}
                    onChange={(e) => setSettings({...settings, primary_color: e.target.value})}
                    className="h-12 w-20 p-1 bg-slate-50 border border-slate-200 rounded-xl outline-none cursor-pointer"
                  />
                  <input 
                    type="text"
                    value={settings.primary_color}
                    onChange={(e) => setSettings({...settings, primary_color: e.target.value})}
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">E-mail de Suporte</label>
                <input 
                  type="email"
                  value={settings.support_email}
                  onChange={(e) => setSettings({...settings, support_email: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center">
                <Shield size={16} className="mr-2" /> Regras Financeiras
              </h4>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Saque Mínimo (R$)</label>
                <input 
                  type="number"
                  value={settings.min_withdrawal}
                  onChange={(e) => setSettings({...settings, min_withdrawal: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Comissão Padrão (%)</label>
                <input 
                  type="number"
                  value={settings.default_commission}
                  onChange={(e) => setSettings({...settings, default_commission: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 space-y-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Conteúdo das Páginas Públicas</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-slate-700">Título Hero</label>
                <input 
                  type="text"
                  value={settings.hero_title}
                  onChange={(e) => setSettings({...settings, hero_title: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-slate-700">Subtítulo Hero</label>
                <input 
                  type="text"
                  value={settings.hero_subtitle}
                  onChange={(e) => setSettings({...settings, hero_subtitle: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="md:col-span-2 space-y-4">
                <label className="block text-sm font-semibold text-slate-700">Texto do Rodapé</label>
                <input 
                  type="text"
                  value={settings.footer_text}
                  onChange={(e) => setSettings({...settings, footer_text: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <p className="text-xs font-bold text-slate-400 uppercase">Benefício 1</p>
                <input 
                  type="text"
                  placeholder="Título"
                  value={settings.benefit_1_title}
                  onChange={(e) => setSettings({...settings, benefit_1_title: e.target.value})}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm font-bold"
                />
                <textarea 
                  placeholder="Descrição"
                  value={settings.benefit_1_desc}
                  onChange={(e) => setSettings({...settings, benefit_1_desc: e.target.value})}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm h-20"
                />
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <p className="text-xs font-bold text-slate-400 uppercase">Benefício 2</p>
                <input 
                  type="text"
                  placeholder="Título"
                  value={settings.benefit_2_title}
                  onChange={(e) => setSettings({...settings, benefit_2_title: e.target.value})}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm font-bold"
                />
                <textarea 
                  placeholder="Descrição"
                  value={settings.benefit_2_desc}
                  onChange={(e) => setSettings({...settings, benefit_2_desc: e.target.value})}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm h-20"
                />
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <p className="text-xs font-bold text-slate-400 uppercase">Benefício 3</p>
                <input 
                  type="text"
                  placeholder="Título"
                  value={settings.benefit_3_title}
                  onChange={(e) => setSettings({...settings, benefit_3_title: e.target.value})}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm font-bold"
                />
                <textarea 
                  placeholder="Descrição"
                  value={settings.benefit_3_desc}
                  onChange={(e) => setSettings({...settings, benefit_3_desc: e.target.value})}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm h-20"
                />
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 flex flex-col space-y-4">
            <div className="flex items-center space-x-3">
              <input 
                type="checkbox"
                id="allow_reg"
                checked={settings.allow_new_registrations}
                onChange={(e) => setSettings({...settings, allow_new_registrations: e.target.checked})}
                className="w-5 h-5 text-primary rounded focus:ring-primary"
              />
              <label htmlFor="allow_reg" className="text-sm font-semibold text-slate-700 cursor-pointer">Permitir novos cadastros de afiliados</label>
            </div>

            <div className="flex items-center space-x-3">
              <input 
                type="checkbox"
                id="enable_deletions"
                checked={settings.enable_deletions === true || settings.enable_deletions === 'true'}
                onChange={(e) => setSettings({...settings, enable_deletions: e.target.checked})}
                className="w-5 h-5 text-red-600 rounded focus:ring-red-500"
              />
              <label htmlFor="enable_deletions" className="text-sm font-semibold text-slate-700 cursor-pointer">Habilitar botões de exclusão (Produtos e Afiliados)</label>
            </div>

            <div className="flex justify-end pt-4">
              <button 
                type="submit"
                disabled={isSaving}
                className="bg-primary hover:bg-primary-dark text-white font-bold px-8 py-3 rounded-xl transition-colors flex items-center shadow-lg shadow-primary/20"
              >
                <Save size={20} className="mr-2" />
                {isSaving ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <div className="flex items-center mb-6">
          <Bell className="text-blue-500 mr-3" size={24} />
          <h3 className="text-xl font-bold text-slate-900">Notificações do Sistema</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
            <span className="text-slate-700 font-medium">Notificar novo lead por e-mail</span>
            <div className="w-12 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
            <span className="text-slate-700 font-medium">Notificar nova solicitação de saque</span>
            <div className="w-12 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
