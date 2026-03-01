import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  DollarSign, 
  LogOut, 
  Menu, 
  X, 
  TrendingUp, 
  Link as LinkIcon,
  UserPlus,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminAffiliates from './pages/AdminAffiliates';
import AdminWithdrawals from './pages/AdminWithdrawals';
import AdminLeads from './pages/AdminLeads';
import AdminSettings from './pages/AdminSettings';
import AffiliateDashboard from './pages/AffiliateDashboard';
import AffiliateProducts from './pages/AffiliateProducts';
import AffiliateLeads from './pages/AffiliateLeads';
import ProductPage from './pages/ProductPage';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    fetch('/api/admin/settings')
      .then(res => res.json())
      .then(data => {
        setSettings(data);
        if (data.primary_color) {
          document.documentElement.style.setProperty('--primary-color', data.primary_color);
          // Generate a darker version for hover states (simple approach: use the same color or a hardcoded darker one if needed)
          // For now, we'll just use the same or let CSS handle it if possible.
          // A better way is to use a library or a simple hex manipulation.
          // Let's just set a slightly darker version by reducing brightness if it's hex.
          document.documentElement.style.setProperty('--primary-color-dark', data.primary_color);
        }
      })
      .finally(() => setLoading(false));
  }, []);
  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  if (loading) return <div className="flex items-center justify-center h-screen">Carregando...</div>;

  return (
    <Routes>
      <Route path="/login" element={<Login setUser={setUser} settings={settings} />} />
      <Route path="/register" element={<Register setUser={setUser} settings={settings} />} />
      <Route path="/p/:code" element={<ProductPage />} />
      
      <Route path="/" element={
        user ? (
          user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/affiliate" />
        ) : <Navigate to="/login" />
      } />

      {/* Admin Routes */}
      <Route path="/admin/*" element={
        <ProtectedRoute user={user} role="admin">
          <AdminLayout user={user} onLogout={handleLogout} settings={settings}>
            <Routes>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/products" element={<AdminProducts />} />
              <Route path="/affiliates" element={<AdminAffiliates />} />
              <Route path="/withdrawals" element={<AdminWithdrawals />} />
              <Route path="/leads" element={<AdminLeads />} />
              <Route path="/settings" element={<AdminSettings />} />
            </Routes>
          </AdminLayout>
        </ProtectedRoute>
      } />

      {/* Affiliate Routes */}
      <Route path="/affiliate/*" element={
        <ProtectedRoute user={user} role="affiliate">
          <AffiliateLayout user={user} onLogout={handleLogout} settings={settings}>
            <Routes>
              <Route path="/" element={<AffiliateDashboard user={user} />} />
              <Route path="/products" element={<AffiliateProducts user={user} />} />
              <Route path="/leads" element={<AffiliateLeads user={user} />} />
            </Routes>
          </AffiliateLayout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

function ProtectedRoute({ children, user, role }: { children: React.ReactNode, user: any, role: string }) {
  if (!user) return <Navigate to="/login" />;
  if (user.role !== role) return <Navigate to="/" />;
  return <>{children}</>;
}

function AdminLayout({ children, user, onLogout, settings }: { children: React.ReactNode, user: any, onLogout: () => void, settings: any }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: Package, label: 'Produtos', path: '/admin/products' },
    { icon: Users, label: 'Afiliados', path: '/admin/affiliates' },
    { icon: DollarSign, label: 'Saques', path: '/admin/withdrawals' },
    { icon: UserPlus, label: 'Indicações', path: '/admin/leads' },
    { icon: Settings, label: 'Configurações', path: '/admin/settings' },
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className={`bg-slate-900 text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} flex flex-col`}>
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && <h1 className="text-xl font-bold text-emerald-400">{settings?.logo_text || 'Afiliados VIP'}</h1>}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-slate-800 rounded">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        
        <nav className="flex-1 mt-6 px-4 space-y-2">
          {menuItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path}
              className={`flex items-center p-3 rounded-lg transition-colors ${location.pathname === item.path ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <item.icon size={20} />
              {isSidebarOpen && <span className="ml-3 font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={onLogout} className="flex items-center w-full p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <LogOut size={20} />
            {isSidebarOpen && <span className="ml-3 font-medium">Sair</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-slate-800">
            {menuItems.find(i => i.path === location.pathname)?.label || 'Painel Admin'}
          </h2>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-slate-500">Olá, {user.name}</span>
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              {user.name[0]}
            </div>
          </div>
        </header>
        <div className="p-6">
          <Routes>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/products" element={<AdminProducts />} />
            <Route path="/affiliates" element={<AdminAffiliates />} />
            <Route path="/withdrawals" element={<AdminWithdrawals />} />
            <Route path="/leads" element={<AdminLeads />} />
            <Route path="/settings" element={<AdminSettings />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function AffiliateLayout({ children, user, onLogout, settings }: { children: React.ReactNode, user: any, onLogout: () => void, settings: any }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/affiliate' },
    { icon: Package, label: 'Produtos', path: '/affiliate/products' },
    { icon: UserPlus, label: 'Minhas Indicações', path: '/affiliate/leads' },
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      <aside className={`bg-slate-900 text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} flex flex-col`}>
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && <h1 className="text-xl font-bold text-emerald-400">{settings?.logo_text || 'Afiliados VIP'}</h1>}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-slate-800 rounded">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        
        <nav className="flex-1 mt-6 px-4 space-y-2">
          {menuItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path}
              className={`flex items-center p-3 rounded-lg transition-colors ${location.pathname === item.path ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <item.icon size={20} />
              {isSidebarOpen && <span className="ml-3 font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={onLogout} className="flex items-center w-full p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <LogOut size={20} />
            {isSidebarOpen && <span className="ml-3 font-medium">Sair</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-slate-800">
            {menuItems.find(i => i.path === location.pathname)?.label || 'Painel Afiliado'}
          </h2>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-slate-500">Olá, {user.name}</span>
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              {user.name[0]}
            </div>
          </div>
        </header>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
