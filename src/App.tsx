import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, useParams } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Components
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SplashScreen } from './components/SplashScreen';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';

// Customer Pages
import { Home } from './pages/Home';
import { AboutUs } from './pages/AboutUs';
import { Products } from './pages/Products';
import { ProductDetails } from './pages/ProductDetails';
import { Categories } from './pages/Categories';
import { FAQ } from './pages/FAQ';
import { CustomerCare } from './pages/CustomerCare';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { OrderConfirmation } from './pages/OrderConfirmation';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { TermsConditions } from './pages/TermsConditions';

// Auth Pages
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { AdminLogin } from './pages/auth/AdminLogin';

// User Panel Pages
import { UserProfile } from './pages/user/UserProfile';
import { MyOrders } from './pages/user/MyOrders';
import { OrderDetails } from './pages/user/OrderDetails';
import { AddressManagement } from './pages/user/AddressManagement';
import { AccountSettings } from './pages/user/AccountSettings';

// SaaS Admin Panel Layout & Pages
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminCategories } from './pages/admin/AdminCategories';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminInventory } from './pages/admin/AdminInventory';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminReviews } from './pages/admin/AdminReviews';
import { AdminCoupons } from './pages/admin/AdminCoupons';
import { AdminDelivery } from './pages/admin/AdminDelivery';
import { AdminSupport } from './pages/admin/AdminSupport';
import { AdminFAQs } from './pages/admin/AdminFAQs';
import { AdminNotifications } from './pages/admin/AdminNotifications';
import { AdminAnalytics } from './pages/admin/AdminAnalytics';
import { AdminReports } from './pages/admin/AdminReports';
import { AdminAuditLogs } from './pages/admin/AdminAuditLogs';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminProfile } from './pages/admin/AdminProfile';

import { useAuth } from './context/AuthContext';

const MyOrdersRedirectWithParam: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  return <Navigate to={`/user/orders/${orderId || ''}`} replace />;
};

const CustomerRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-xs text-stone-500 font-sans">
        Verifying customer session...
      </div>
    );
  }

  if (!isAuthenticated) {
    const returnPath = location.pathname + location.search;
    const target = returnPath === '/' ? '/login' : `/login?returnUrl=${encodeURIComponent(returnPath)}`;
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
};

const LayoutWrapper: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isAuthRoute = ['/login', '/register', '/forgot-password'].some(path => 
    location.pathname === path || location.pathname.startsWith(`${path}/`)
  );
  const hideHeaderFooter = isAdminRoute || isAuthRoute;

  return (
    <div className="min-h-screen flex flex-col justify-between font-sans relative">
      {!hideHeaderFooter && <Header />}
      <main className="flex-grow">
        <Routes>
          {/* Public Customer Shopping Experience (Instant Browsing like Haldiram & Bikaji) */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetails />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/cart" element={<Cart />} />

          {/* Checkout & Order Confirmation */}
          <Route path="/checkout" element={<CustomerRoute><Checkout /></CustomerRoute>} />
          <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />

          {/* Public Legal & Info Pages (Accessible from Login footer) */}
          <Route path="/faq" element={<FAQ />} />
          <Route path="/customer-care" element={<CustomerCare />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-conditions" element={<TermsConditions />} />

          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Customer Dashboard Panel (Protected) */}
          <Route path="/user/profile" element={<CustomerRoute><UserProfile /></CustomerRoute>} />
          <Route path="/user/orders" element={<CustomerRoute><MyOrders /></CustomerRoute>} />
          <Route path="/user/orders/:orderId" element={<CustomerRoute><OrderDetails /></CustomerRoute>} />
          <Route path="/user/addresses" element={<CustomerRoute><AddressManagement /></CustomerRoute>} />
          <Route path="/user/settings" element={<CustomerRoute><AccountSettings /></CustomerRoute>} />

          {/* Route Aliases for Seamless Backward Compatibility */}
          <Route path="/profile" element={<Navigate to="/user/profile" replace />} />
          <Route path="/my-orders" element={<Navigate to="/user/orders" replace />} />
          <Route path="/my-orders/:orderId" element={<MyOrdersRedirectWithParam />} />
          <Route path="/addresses" element={<Navigate to="/user/addresses" replace />} />
          <Route path="/settings" element={<Navigate to="/user/settings" replace />} />

          {/* White Minimal SaaS Admin Panel (Protected Layout) */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="delivery" element={<AdminDelivery />} />
            <Route path="support" element={<AdminSupport />} />
            <Route path="faqs" element={<AdminFAQs />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="audit-logs" element={<AdminAuditLogs />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>

          {/* Catch-all Fallback for invalid URLs */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hideHeaderFooter && <Footer />}
      {!isAdminRoute && <WhatsAppFloatingButton />}
    </div>
  );
};

export function App() {
  const [showSplash, setShowSplash] = useState(() => {
    return !sessionStorage.getItem('vr_splash_shown');
  });

  useEffect(() => {
    if (showSplash) {
      const timer = setTimeout(() => {
        setShowSplash(false);
        sessionStorage.setItem('vr_splash_shown', 'true');
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [showSplash]);

  return (
    <AuthProvider>
      <CartProvider>
        {showSplash ? (
          <SplashScreen />
        ) : (
          <Router>
            <LayoutWrapper />
          </Router>
        )}
      </CartProvider>
    </AuthProvider>
  );
}


export default App;
