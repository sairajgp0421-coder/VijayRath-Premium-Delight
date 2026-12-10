import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DB } from '../../services/db';
import { NotificationItem } from '../../types';
import { 
  LayoutDashboard, ShoppingCart, ShoppingBag, Layers, Warehouse, Users, 
  Star, Ticket, MapPin, MessageSquare, HelpCircle, Bell, BarChart3, 
  FileSpreadsheet, ShieldCheck, Settings, User, LogOut, ExternalLink, Search, Menu, X, ChevronDown
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, role, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    async function loadNotifs() {
      if (role === 'ADMIN') {
        const notifs = await DB.getNotifications('ADMIN');
        setNotifications(notifs);
      }
    }
    loadNotifs();
    const interval = setInterval(loadNotifs, 10000);
    return () => clearInterval(interval);
  }, [role]);

  // Strict Admin Authorization Guard: Non-admins and customers cannot access admin portal
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs text-slate-500 font-sans">
        Verifying administrative authorization...
      </div>
    );
  }

  if (!user || role !== 'ADMIN') {
    return <Navigate to="/admin/login" replace />;
  }

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition ${
      isActive 
        ? 'bg-slate-900 text-white shadow-xs' 
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { to: '/admin/orders', label: 'Orders & Tracking', icon: ShoppingCart },
    { to: '/admin/products', label: 'Product Catalog', icon: ShoppingBag },
    { to: '/admin/categories', label: 'Categories', icon: Layers },
    { to: '/admin/inventory', label: 'Inventory Control', icon: Warehouse },
    { to: '/admin/customers', label: 'Customer Directory', icon: Users },
    { to: '/admin/reviews', label: 'Review Moderation', icon: Star },
    { to: '/admin/coupons', label: 'Coupons & Discounts', icon: Ticket },
    { to: '/admin/delivery', label: 'Delivery Pincodes', icon: MapPin },
    { to: '/admin/support', label: 'Support Inquiries', icon: MessageSquare },
    { to: '/admin/faqs', label: 'FAQ Management', icon: HelpCircle },
    { to: '/admin/notifications', label: 'Notification Center', icon: Bell },
    { to: '/admin/analytics', label: 'Store Analytics', icon: BarChart3 },
    { to: '/admin/reports', label: 'Reports & Exports', icon: FileSpreadsheet },
    { to: '/admin/audit-logs', label: 'Security Audit Logs', icon: ShieldCheck },
    { to: '/admin/settings', label: 'Business & SEO Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row font-sans">
      {/* MOBILE TOPBAR TOGGLE */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <img src="/admin-logo-cropped.png" alt="Vijayrath" className="h-9 w-auto object-contain" />
          <span className="font-extrabold text-slate-900 text-sm tracking-tight">VIJAYRATH SAAS</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg"
        >
          {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* MOBILE BACKDROP OVERLAY */}
      {mobileSidebarOpen && (
        <div 
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 md:hidden"
        />
      )}

      {/* WHITE MINIMAL SAAS SIDEBAR */}
      <aside
        className={`w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 fixed md:static inset-y-0 left-0 z-40 transition-transform duration-200 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/admin-logo-cropped.png" alt="Vijayrath" className="h-11 w-auto object-contain" />
              <div>
                <h2 className="font-black text-slate-900 text-xs tracking-wider uppercase">VIJAYRATH</h2>
                <span className="text-[10px] text-slate-500 font-medium">SaaS Admin Portal v2.0</span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
            <div className="px-3.5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Core Management
            </div>
            {navItems.slice(0, 9).map((item) => (
              <NavLink key={item.to} to={item.to} onClick={() => setMobileSidebarOpen(false)} className={navClass}>
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}

            <div className="px-3.5 pt-4 pb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              System & Analytics
            </div>
            {navItems.slice(9).map((item) => (
              <NavLink key={item.to} to={item.to} onClick={() => setMobileSidebarOpen(false)} className={navClass}>
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="flex-1 truncate">{item.label}</span>
                {item.to === '/admin/notifications' && unreadCount > 0 && (
                  <span className="bg-slate-900 text-white font-bold text-[10px] px-1.5 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer Link */}
        <div className="p-4 border-t border-slate-100 space-y-2 bg-slate-50/50">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between text-xs text-slate-600 hover:text-slate-900 bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs font-semibold"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              Public Storefront
            </span>
          </Link>
        </div>
      </aside>

      {/* MAIN SAAS CONTENT WINDOW */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* WHITE MINIMAL TOP NAVIGATION */}
        <header className="bg-white border-b border-slate-200 py-3.5 px-6 flex items-center justify-between sticky top-0 z-20 shadow-2xs">
          {/* Left Title / Global Search */}
          <div className="flex items-center gap-4 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search orders, products, customers..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && globalSearch.trim()) {
                    navigate(`/admin/orders?search=${encodeURIComponent(globalSearch.trim())}`);
                  }
                }}
                className="w-full text-xs pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-slate-400 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Right Header Action Icons */}
          <div className="flex items-center gap-4">
            {/* NOTIFICATION BADGE (STATIC ONLY - ABSOLUTELY NO PULSING / ANIMATION) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg relative transition"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 bg-slate-900 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-2 space-y-2">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">Notifications</span>
                    <Link to="/admin/notifications" onClick={() => setShowNotifMenu(false)} className="text-[11px] text-slate-600 font-semibold hover:underline">
                      View All
                    </Link>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">No notifications.</p>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div key={n.id} className="p-2.5 text-xs space-y-1 hover:bg-slate-50 rounded-lg">
                          <p className="font-bold text-slate-900">{n.title}</p>
                          <p className="text-slate-600 text-[11px] leading-tight">{n.message}</p>
                          <span className="text-[10px] text-slate-400 font-mono block pt-1">
                            {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ADMIN PROFILE DROPDOWN */}
            <div className="relative border-l border-slate-200 pl-4">
              <button
                type="button"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2.5 hover:bg-slate-50 p-1.5 rounded-lg text-left transition"
              >
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                  A
                </div>
                <div className="hidden sm:block text-xs">
                  <p className="font-bold text-slate-900 leading-none">{user?.full_name || 'Admin User'}</p>
                  <p className="text-[10px] text-slate-500 font-medium pt-0.5">{user?.email}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-1.5 space-y-1">
                  <Link
                    to="/admin/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                  >
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    Admin Profile
                  </Link>
                  <Link
                    to="/admin/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-500" />
                    Store Settings
                  </Link>
                  <div className="border-t border-slate-100 my-1"></div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT ROUTER RENDER AREA */}
        <div className="p-6 sm:p-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
