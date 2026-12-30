import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { UserChatWidget } from './components/UserChatWidget';
import { ToastContainer } from './components/ui/ToastContainer';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';

const AppContent: React.FC = () => {
  const { route, isAdmin } = useStore();
  const isAdminView = route.name === 'admin' && isAdmin;

  const routeKey =
    route.name === 'category'
      ? `cat-${route.category}`
      : route.name === 'order-success'
      ? `ok-${route.orderId}`
      : route.name === 'profile'
      ? `profile`
      : route.name;

  return (
    <div className="flex min-h-screen flex-col bg-[#E8d8c4] text-[#561c24]">
      {!isAdminView && <Navbar />}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={routeKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
          >
            {route.name === 'home' && <HomePage />}
            {route.name === 'category' && <CategoryPage category={route.category} />}
            {route.name === 'checkout' && <CheckoutPage />}
            {route.name === 'order-success' && (
              <OrderSuccessPage orderId={route.orderId} />
            )}
            {route.name === 'profile' && <ProfilePage initialTab={route.tab} />}
            {route.name === 'admin' && <AdminPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      {!isAdminView && <Footer />}

      {!isAdminView && <CartDrawer />}
      {!isAdminView && <UserChatWidget />}
      <AuthModal />
      <ProductDetailModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <AppContent />
      </StoreProvider>
    </MotionConfig>
  );
}

export default App;
