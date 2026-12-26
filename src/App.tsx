import React, { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './store/useStore';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './components/home/LandingPage';
import { CartDrawer } from './components/cart/CartDrawer';
import { WishlistAndSearchModals } from './components/cart/WishlistAndSearchModals';
import { ToastStack } from './components/common/ToastStack';
import { CustomCursor } from './components/common/CustomCursor';

// Route-level code splitting for fast initial homepage load
const ShowroomPage = lazy(() =>
  import('./components/showroom/ShowroomPage').then((m) => ({ default: m.ShowroomPage }))
);
const CustomizerStudio = lazy(() =>
  import('./components/customizer/CustomizerStudio').then((m) => ({ default: m.CustomizerStudio }))
);
const ProductDetailPage = lazy(() =>
  import('./components/product/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CheckoutPage = lazy(() =>
  import('./components/checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#070709]">
    <div className="w-8 h-8 rounded-full border-2 border-white/15 border-t-[#FF5500] animate-spin" />
  </div>
);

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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Suspense fallback={<PageLoader />}>
              {activePage === 'home' && <LandingPage />}
              {activePage === 'showroom' && <ShowroomPage />}
              {activePage === 'customise' && <CustomizerStudio />}
              {activePage === 'product' && <ProductDetailPage />}
              {activePage === 'checkout' && <CheckoutPage />}
              {activePage === 'admin' && <AdminDashboard />}
            </Suspense>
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
