import React, { useState, useEffect } from 'react';
import { Phone, Calendar, Package } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function AffiliateLeads({ user }: { user: any }) {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/affiliate/leads/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setLeads(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Carregando suas indicações...</div>;

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-slate-900">Minhas Indicações</h3>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Nome</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">WhatsApp</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Produto</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{lead.name}</td>
                  <td className="px-6 py-4">
                    <a 
                      href={`https://wa.me/${lead.whatsapp.replace(/\D/g, '')}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center text-emerald-600 hover:underline font-medium"
                    >
                      <Phone size={14} className="mr-1" />
                      {lead.whatsapp}
                    </a>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{lead.product_name}</td>
                  <td className="px-6 py-4 text-slate-500 text-sm">{formatDate(lead.created_at)}</td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                    Você ainda não tem indicações. Compartilhe seus links!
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
