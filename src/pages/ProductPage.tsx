import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ShoppingCart, CheckCircle2, Phone, User } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';

export default function ProductPage() {
  const { code } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [formData, setFormData] = useState({ name: '', whatsapp: '' });

  useEffect(() => {
    Promise.all([
      fetch(`/api/public/product/${code}`).then(res => res.json()),
      fetch('/api/admin/settings').then(res => res.json())
    ])
      .then(([productData, settingsData]) => {
        if (productData.error) setError(productData.error);
        else {
          setProduct(productData);
          setSettings(settingsData);
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Erro ao carregar dados');
        setLoading(false);
      });
  }, [code]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/public/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ affiliateCode: code, ...formData }),
    });
    if (res.ok) {
      setIsRegistered(true);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600 font-bold">{error}</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="max-w-4xl mx-auto px-4 pt-12">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="h-64 md:h-auto bg-slate-100">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">Sem Imagem</div>
              )}
            </div>
            <div className="p-8 md:p-12 flex flex-col justify-center">
              <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>
              <p className="text-slate-500 mt-4 leading-relaxed">{product.description}</p>
              
              <div className="mt-8">
                <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Investimento</p>
                <p className="text-4xl font-black text-emerald-600 mt-1">{formatCurrency(product.price)}</p>
              </div>

              {!isRegistered ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10 p-6 bg-slate-50 rounded-2xl border border-slate-200"
                >
                  <h3 className="font-bold text-slate-800 mb-4">Interessado? Deixe seus dados para continuar:</h3>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" required
                        placeholder="Seu nome completo"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" required
                        placeholder="Seu WhatsApp"
                        value={formData.whatsapp}
                        onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <button 
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-colors shadow-lg shadow-emerald-900/20"
                    >
                      Ver Oferta Completa
                    </button>
                  </form>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-10"
                >
                  <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 mb-6 flex items-center text-emerald-700">
                    <CheckCircle2 className="mr-3 flex-shrink-0" size={24} />
                    <p className="font-medium">Dados registrados com sucesso! Clique abaixo para finalizar sua compra.</p>
                  </div>
                  <a 
                    href={product.purchase_url || '#'} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-colors shadow-lg shadow-emerald-900/20 flex items-center justify-center text-xl"
                  >
                    <ShoppingCart className="mr-2" size={24} />
                    Comprar Agora
                  </a>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={24} />
            </div>
            <h4 className="font-bold text-slate-900">{settings?.benefit_1_title || 'Acesso Imediato'}</h4>
            <p className="text-sm text-slate-500 mt-2">{settings?.benefit_1_desc || 'Receba seus dados de acesso logo após a confirmação do pagamento.'}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={24} />
            </div>
            <h4 className="font-bold text-slate-900">{settings?.benefit_2_title || 'Garantia Total'}</h4>
            <p className="text-sm text-slate-500 mt-2">{settings?.benefit_2_desc || '7 dias de garantia incondicional para você testar o produto sem riscos.'}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={24} />
            </div>
            <h4 className="font-bold text-slate-900">{settings?.benefit_3_title || 'Suporte 24/7'}</h4>
            <p className="text-sm text-slate-500 mt-2">{settings?.benefit_3_desc || 'Nossa equipe está pronta para te ajudar em qualquer dúvida ou problema.'}</p>
          </div>
        </div>
        {settings?.footer_text && (
          <div className="mt-12 text-center text-slate-400 text-sm">
            {settings.footer_text}
          </div>
        )}
      </div>
    </div>
  );
}
