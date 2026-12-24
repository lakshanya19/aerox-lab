import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './store/useStore';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './components/home/LandingPage';
import { ShowroomPage } from './components/showroom/ShowroomPage';
import { CustomizerStudio } from './components/customizer/CustomizerStudio';
import { ProductDetailPage } from './components/product/ProductDetailPage';
import { CheckoutPage } from './components/checkout/CheckoutPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CartDrawer } from './components/cart/CartDrawer';
import { WishlistAndSearchModals } from './components/cart/WishlistAndSearchModals';
import { ToastStack } from './components/common/ToastStack';
import { CustomCursor } from './components/common/CustomCursor';

export function App() {
  const { activePage, syncFromSupabase } = useStore();

  useEffect(() => {
    syncFromSupabase();
  }, [syncFromSupabase]);

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 flex flex-col">
      <CustomCursor />
      <Navbar />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {activePage === 'home' && <LandingPage />}
            {activePage === 'showroom' && <ShowroomPage />}
            {activePage === 'customise' && <CustomizerStudio />}
            {activePage === 'product' && <ProductDetailPage />}
            {activePage === 'checkout' && <CheckoutPage />}
            {activePage === 'admin' && <AdminDashboard />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
      <CartDrawer />
      <WishlistAndSearchModals />
      <ToastStack />
    </div>
  );
}

export default App;
