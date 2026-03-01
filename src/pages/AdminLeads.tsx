import React, { useState, useEffect } from 'react';
import { User, Phone, Package, Calendar, Trash2 } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function AdminLeads() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [enableDeletions, setEnableDeletions] = useState(false);

  useEffect(() => {
    fetchLeads();
    fetchSettings();
  }, []);

  const fetchLeads = () => {
    fetch('/api/admin/leads')
      .then(res => res.json())
      .then(data => {
        setLeads(data);
        setLoading(false);
      });
  };

  const fetchSettings = async () => {
    const res = await fetch('/api/admin/settings');
    const data = await res.json();
    setEnableDeletions(data.enable_deletions === 'true');
  };

  const handleDelete = async (id: number) => {
    if (confirm('Tem certeza que deseja excluir esta indicação?')) {
      await fetch(`/api/admin/leads/${id}`, { method: 'DELETE' });
      fetchLeads();
    }
  };

  if (loading) return <div>Carregando indicações...</div>;

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-slate-900">Indicações Recentes</h3>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Novo Lead</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">WhatsApp</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Produto</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Afiliado</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Data</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold mr-3">
                        {lead.name[0]}
                      </div>
                      <span className="font-medium text-slate-900">{lead.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <a 
                      href={`https://wa.me/${lead.whatsapp.replace(/\D/g, '')}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center text-primary hover:underline font-medium"
                    >
                      <Phone size={14} className="mr-1" />
                      {lead.whatsapp}
                    </a>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{lead.product_name}</td>
                  <td className="px-6 py-4 text-slate-600 font-medium">{lead.affiliate_name}</td>
                  <td className="px-6 py-4 text-slate-500 text-sm">{formatDate(lead.created_at)}</td>
                  <td className="px-6 py-4">
                    {enableDeletions && (
                      <button 
                        onClick={() => handleDelete(lead.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    Nenhuma indicação registrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
