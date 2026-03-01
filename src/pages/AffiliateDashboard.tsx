import React, { useState, useEffect } from 'react';
import { DollarSign, MousePointer2, UserPlus, Wallet, Send, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export default function AffiliateDashboard({ user }: { user: any }) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const res = await fetch(`/api/affiliate/stats/${user.id}`);
    const data = await res.json();
    setStats(data);
    setLoading(false);
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsWithdrawing(true);
    
    try {
      const res = await fetch('/api/affiliate/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          amount: parseFloat(withdrawAmount),
          pix: user.pix
        }),
      });
      
      if (res.ok) {
        alert('Solicitação de saque enviada com sucesso!');
        setWithdrawAmount('');
        fetchStats();
      } else {
        const data = await res.json();
        alert(data.error || 'Erro ao solicitar saque');
      }
    } catch (err) {
      alert('Erro de conexão');
    } finally {
      setIsWithdrawing(false);
    }
  };

  if (loading) return <div>Carregando seu painel...</div>;

  const cards = [
    { label: 'Ganhos Totais', value: formatCurrency(stats.totalEarnings), icon: DollarSign, color: 'bg-emerald-500' },
    { label: 'Cliques', value: stats.totalClicks, icon: MousePointer2, color: 'bg-blue-500' },
    { label: 'Indicações', value: stats.totalLeads, icon: UserPlus, color: 'bg-purple-500' },
    { label: 'Saldo Disponível', value: formatCurrency(stats.balance), icon: Wallet, color: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div 
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{card.value}</h3>
              </div>
              <div className={`${card.color} p-3 rounded-xl text-white`}>
                <card.icon size={24} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Performance Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-900 flex items-center">
              <TrendingUp size={20} className="mr-2 text-emerald-500" />
              Desempenho (Últimos 7 dias)
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.performance}>
                <defs>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="clicks" 
                  name="Cliques"
                  stroke="#3b82f6" 
                  fillOpacity={1} 
                  fill="url(#colorClicks)" 
                  strokeWidth={3}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  name="Vendas"
                  stroke="#10b981" 
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Withdrawal Section */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Solicitar Saque</h3>
          <form onSubmit={handleWithdraw} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Valor do Saque</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">R$</span>
                <input 
                  type="number" 
                  step="0.01"
                  required
                  min="1"
                  max={stats.balance}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="0,00"
                />
              </div>
              <p className="text-xs text-slate-400 mt-2">Saldo disponível: {formatCurrency(stats.balance)}</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <p className="text-xs text-slate-400 uppercase font-bold mb-1">Sua Chave PIX</p>
              <p className="text-sm font-medium text-slate-700">{user.pix || 'Não cadastrada'}</p>
            </div>

            <button 
              type="submit"
              disabled={isWithdrawing || stats.balance <= 0}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center"
            >
              <Send size={18} className="mr-2" />
              {isWithdrawing ? 'Processando...' : 'Solicitar Agora'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
