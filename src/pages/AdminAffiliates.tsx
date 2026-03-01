import React, { useState, useEffect } from 'react';
import { Edit2, Trash2, X, Eye, EyeOff, Save, Wallet, Plus } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminAffiliates() {
  const [affiliates, setAffiliates] = useState<any[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBalanceModalOpen, setIsBalanceModalOpen] = useState(false);
  const [enableDeletions, setEnableDeletions] = useState(false);
  const [editingAffiliate, setEditingAffiliate] = useState<any>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [balanceToAdd, setBalanceToAdd] = useState<string>('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    whatsapp: '',
    pix: '',
    balance: 0
  });

  useEffect(() => {
    fetchAffiliates();
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    const res = await fetch('/api/admin/settings');
    const data = await res.json();
    setEnableDeletions(data.enable_deletions === 'true');
  };

  const fetchAffiliates = async () => {
    const res = await fetch('/api/admin/affiliates');
    const data = await res.json();
    setAffiliates(data);
  };

  const handleEdit = (affiliate: any) => {
    setEditingAffiliate(affiliate);
    setFormData({
      name: affiliate.name,
      email: affiliate.email,
      password: affiliate.password,
      whatsapp: affiliate.whatsapp || '',
      pix: affiliate.pix || '',
      balance: affiliate.balance
    });
    setIsModalOpen(true);
  };

  const handleOpenBalanceModal = (affiliate: any) => {
    setEditingAffiliate(affiliate);
    setBalanceToAdd('');
    setIsBalanceModalOpen(true);
  };

  const handleAddBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(balanceToAdd);
    if (isNaN(amount)) return;

    if (!confirm(`Deseja realmente alterar o saldo de ${editingAffiliate.name} em ${formatCurrency(amount)}?`)) {
      return;
    }

    const res = await fetch(`/api/admin/affiliates/${editingAffiliate.id}/add-balance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount }),
    });
    
    if (res.ok) {
      alert('Saldo atualizado com sucesso!');
      setIsBalanceModalOpen(false);
      fetchAffiliates();
    } else {
      alert('Erro ao atualizar saldo.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/admin/affiliates/${editingAffiliate.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    
    if (res.ok) {
      alert('Alterações salvas com sucesso!');
      setIsModalOpen(false);
      fetchAffiliates();
    } else {
      alert('Erro ao salvar alterações.');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Tem certeza que deseja excluir este afiliado? Esta ação é irreversível.')) {
      await fetch(`/api/admin/affiliates/${id}`, { method: 'DELETE' });
      fetchAffiliates();
    }
  };

  const filteredAffiliates = affiliates.filter(affiliate => {
    const matchesSearch = 
      affiliate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      affiliate.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-xl font-bold text-slate-900">Gerenciar Afiliados</h3>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <form 
            onSubmit={(e) => { e.preventDefault(); setSearchTerm(searchInput); }}
            className="flex gap-2"
          >
            <div className="relative">
              <input 
                type="text"
                placeholder="Buscar por nome ou e-mail..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary w-full sm:w-64 text-sm"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              </div>
            </div>
            <button 
              type="submit"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
            >
              Pesquisar
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Nome</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">E-mail</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">WhatsApp</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Saldo</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAffiliates.map((affiliate) => (
                <tr key={affiliate.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold mr-3">
                        {affiliate.name[0]}
                      </div>
                      <span className="font-medium text-slate-900">{affiliate.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{affiliate.email}</td>
                  <td className="px-6 py-4 text-slate-600">{affiliate.whatsapp || '-'}</td>
                  <td className="px-6 py-4 font-bold text-primary">{formatCurrency(affiliate.balance)}</td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      <button onClick={() => handleOpenBalanceModal(affiliate)} className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors" title="Adicionar Saldo">
                        <Wallet size={18} />
                      </button>
                      <button onClick={() => handleEdit(affiliate)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                        <Edit2 size={18} />
                      </button>
                      {enableDeletions && (
                        <button onClick={() => handleDelete(affiliate.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Excluir">
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isBalanceModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-900">Adicionar Saldo</h3>
                <button onClick={() => setIsBalanceModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
              </div>

              <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-sm text-slate-500 mb-1">Saldo Atual de {editingAffiliate?.name}</p>
                <p className="text-xl font-bold text-primary">{formatCurrency(editingAffiliate?.balance || 0)}</p>
              </div>

              <form onSubmit={handleAddBalance} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Valor a Adicionar (R$)</label>
                  <input 
                    type="number" step="0.01" required autoFocus
                    value={balanceToAdd}
                    onChange={(e) => setBalanceToAdd(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0,00"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center"
                >
                  <Plus size={20} className="mr-2" />
                  Confirmar Adição
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-900">Editar Afiliado</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Nome</label>
                  <input 
                    type="text" required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">E-mail</label>
                  <input 
                    type="email" required
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Senha</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"} required
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">WhatsApp</label>
                    <input 
                      type="text"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                      placeholder="(00) 00000-0000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Chave PIX</label>
                    <input 
                      type="text"
                      value={formData.pix}
                      onChange={(e) => setFormData({...formData, pix: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                      placeholder="CPF, E-mail ou Celular"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Saldo (R$)</label>
                    <input 
                      type="number" step="0.01" required
                      value={formData.balance}
                      onChange={(e) => setFormData({...formData, balance: parseFloat(e.target.value)})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center"
                >
                  <Save size={20} className="mr-2" />
                  Salvar Alterações
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
