import React, { useState, useEffect } from 'react';
import { DollarSign, Users, Package, TrendingUp, BarChart2 } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Carregando estatísticas...</div>;

  const cards = [
    { label: 'Vendas Totais', value: formatCurrency(stats.totalSales), icon: DollarSign, color: 'bg-primary' },
    { label: 'Afiliados', value: stats.totalAffiliates, icon: Users, color: 'bg-blue-500' },
    { label: 'Saques Pendentes', value: stats.pendingWithdrawals, icon: TrendingUp, color: 'bg-orange-500' },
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

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <div className="p-2 bg-primary/10 text-primary rounded-lg mr-3">
              <BarChart2 size={20} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Desempenho Geral (Últimos 7 dias)</h3>
          </div>
        </div>
        
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.performance}>
              <defs>
                <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary-color, #10b981)" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="var(--primary-color, #10b981)" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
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
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  borderRadius: '12px', 
                  border: '1px solid #f1f5f9',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                }}
              />
              <Legend verticalAlign="top" height={36} align="right" iconType="circle" />
              <Area 
                name="Cliques"
                type="monotone" 
                dataKey="clicks" 
                stroke="var(--primary-color, #10b981)" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorClicks)" 
              />
              <Area 
                name="Vendas"
                type="monotone" 
                dataKey="sales" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorSales)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Visão Geral do Sistema</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Configurações Rápidas</h4>
            <div className="grid grid-cols-1 gap-3">
              <button className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors text-left">
                <div>
                  <p className="font-semibold text-slate-800">Taxa de Comissão Padrão</p>
                  <p className="text-sm text-slate-500">Defina a comissão para novos produtos</p>
                </div>
                <span className="text-primary font-bold">10%</span>
              </button>
              <button className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors text-left">
                <div>
                  <p className="font-semibold text-slate-800">Saque Mínimo</p>
                  <p className="text-sm text-slate-500">Valor mínimo para solicitação</p>
                </div>
                <span className="text-primary font-bold">R$ 50,00</span>
              </button>
            </div>
          </div>
          
          <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10">
            <h4 className="font-bold text-primary mb-2">Dica do Administrador</h4>
            <p className="text-primary/80 text-sm leading-relaxed">
              Mantenha seus afiliados engajados oferecendo comissões competitivas e aprovando saques rapidamente. 
              Utilize o relatório de indicações para identificar seus melhores parceiros.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
