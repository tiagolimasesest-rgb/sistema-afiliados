import React, { useState, useEffect } from 'react';
import { Link as LinkIcon, Copy, Check, ExternalLink } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';

export default function AffiliateProducts({ user }: { user: any }) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const res = await fetch(`/api/affiliate/products/${user.id}`);
    const data = await res.json();
    setProducts(data);
    setLoading(false);
  };

  const handleAffiliate = async (productId: number) => {
    const res = await fetch('/api/affiliate/affiliate-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, productId }),
    });
    if (res.ok) {
      fetchProducts();
    }
  };

  const copyLink = (code: string, id: number) => {
    const link = `${window.location.origin}/p/${code}`;
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) return <div>Carregando produtos...</div>;

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-slate-900">Produtos Disponíveis</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <motion.div 
            key={product.id}
            className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col"
          >
            <div className="h-48 bg-slate-100">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">Sem Imagem</div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h4 className="text-lg font-bold text-slate-900">{product.name}</h4>
              <p className="text-sm text-slate-500 mt-1 line-clamp-2">{product.description}</p>
              
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Preço</p>
                  <p className="font-bold text-slate-900">{formatCurrency(product.price)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Sua Comissão</p>
                  <p className="font-bold text-emerald-600">{product.commission_rate}%</p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                {product.affiliate_code ? (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-400 uppercase">Seu Link de Afiliado</p>
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-600 truncate font-mono">
                        {window.location.origin}/p/{product.affiliate_code}
                      </div>
                      <button 
                        onClick={() => copyLink(product.affiliate_code, product.id)}
                        className={`p-2 rounded-lg transition-colors ${copiedId === product.id ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                      >
                        {copiedId === product.id ? <Check size={18} /> : <Copy size={18} />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => handleAffiliate(product.id)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center"
                  >
                    <LinkIcon size={18} className="mr-2" />
                    Afiliar-se Agora
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
