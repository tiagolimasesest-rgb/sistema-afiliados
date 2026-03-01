import React, { useState, useEffect } from 'react';
import { Check, X, Clock, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';

export default function AdminWithdrawals() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [enableDeletions, setEnableDeletions] = useState(false);

  useEffect(() => {
    fetchWithdrawals();
    fetchSettings();
  }, []);

  const fetchWithdrawals = async () => {
    const res = await fetch('/api/admin/withdrawals');
    const data = await res.json();
    setWithdrawals(data);
    setLoading(false);
  };

  const fetchSettings = async () => {
    const res = await fetch('/api/admin/settings');
    const data = await res.json();
    setEnableDeletions(data.enable_deletions === 'true');
  };

  const handleApprove = async (id: number) => {
    if (confirm('Aprovar este saque? Certifique-se de que já realizou o pagamento via PIX.')) {
      const res = await fetch(`/api/admin/withdrawals/${id}/approve`, { method: 'POST' });
      if (res.ok) {
        alert('Saque aprovado com sucesso!');
        fetchWithdrawals();
      } else {
        alert('Erro ao aprovar saque.');
      }
    }
  };

  const handleReject = async (id: number) => {
    if (confirm('Recusar este saque? O valor retornará ao saldo do afiliado.')) {
      const res = await fetch(`/api/admin/withdrawals/${id}/reject`, { method: 'POST' });
      if (res.ok) {
        alert('Saque recusado com sucesso!');
        fetchWithdrawals();
      } else {
        alert('Erro ao recusar saque.');
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Tem certeza que deseja excluir este registro de saque?')) {
      await fetch(`/api/admin/withdrawals/${id}`, { method: 'DELETE' });
      fetchWithdrawals();
    }
  };

  if (loading) return <div>Carregando solicitações...</div>;

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-slate-900">Solicitações de Saque</h3>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Afiliado</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Valor</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Chave PIX</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Data</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {withdrawals.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{w.user_name}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">{formatCurrency(w.amount)}</td>
                  <td className="px-6 py-4 text-slate-600 font-mono text-sm">{w.pix}</td>
                  <td className="px-6 py-4 text-slate-500 text-sm">{formatDate(w.created_at)}</td>
                  <td className="px-6 py-4">
                    {w.status === 'pending' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                        <Clock size={12} className="mr-1" /> Pendente
                      </span>
                    )}
                    {w.status === 'approved' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        <Check size={12} className="mr-1" /> Aprovado
                      </span>
                    )}
                    {w.status === 'rejected' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        <X size={12} className="mr-1" /> Recusado
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      {w.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleApprove(w.id)}
                            className="p-2 bg-primary/5 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            title="Aprovar"
                          >
                            <Check size={18} />
                          </button>
                          <button 
                            onClick={() => handleReject(w.id)}
                            className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            title="Recusar"
                          >
                            <X size={18} />
                          </button>
                        </>
                      )}
                      {enableDeletions && (
                        <button 
                          onClick={() => handleDelete(w.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir Registro"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {withdrawals.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    Nenhuma solicitação encontrada.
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
