import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ActivePage,
  CartItem,
  Category,
  CustomerRecord,
  DiscountCode,
  Order,
  Product,
  SavedDesign,
  ShoeColorConfig,
  ShoeSilhouette,
} from '../types';
import { SEED_CATEGORIES, SEED_DISCOUNTS, SEED_ORDERS, SEED_PRODUCTS } from '../data/seedCatalog';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { calculateShippingInr, generateId } from '../utils/format';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface AeroxStore {
  // Navigation
  activePage: ActivePage;
  selectedProductId: string;
  customizerProductId: string;
  cartOpen: boolean;
  wishlistOpen: boolean;
  searchOpen: boolean;
  toasts: ToastMessage[];

  // Catalog & E-Commerce State
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  savedDesigns: SavedDesign[];
  orders: Order[];
  discounts: DiscountCode[];
  appliedCoupon: string | null;
  newsletterEmails: string[];

  // Auth
  userEmail: string | null;
  isAdmin: boolean;

  // Actions
  navigate: (page: ActivePage, productId?: string) => void;
  openCustomizerFor: (productId: string) => void;
  setCartOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  notify: (message: string, type?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;

  // Cart & Wishlist
  addToCart: (item: Omit<CartItem, 'id'>, openDrawer?: boolean) => void;
  updateCartQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  // Customizer
  saveDesign: (name: string, productId: string, silhouette: ShoeSilhouette, config: ShoeColorConfig) => void;
  deleteDesign: (id: string) => void;

  // Checkout & Orders
  createOrder: (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: Order['shippingAddress'];
    paymentMethod: 'razorpay' | 'cod';
    paymentStatus: Order['paymentStatus'];
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  }) => Promise<Order>;

  // Newsletter
  subscribeNewsletter: (email: string) => Promise<{ ok: boolean; message: string }>;

  // Auth & Admin
  signInAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  syncFromSupabase: () => Promise<void>;

  // Admin CRUD
  upsertProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  toggleFeatured: (id: string) => Promise<void>;
  updateStock: (productId: string, size: string, qty: number) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['orderStatus']) => Promise<void>;
  upsertDiscount: (discount: DiscountCode) => Promise<void>;
  deleteDiscount: (id: string) => Promise<void>;

  // Derived helpers
  getCartTotals: () => {
    subtotal: number;
    eurSubtotal: number;
    discount: number;
    shipping: number;
    total: number;
    itemCount: number;
  };
  getCustomers: () => CustomerRecord[];
}

export const useStore = create<AeroxStore>()(
  persist(
    (set, get) => ({
      activePage: 'home',
      selectedProductId: SEED_PRODUCTS[0].id,
      customizerProductId: SEED_PRODUCTS[0].id,
      cartOpen: false,
      wishlistOpen: false,
      searchOpen: false,
      toasts: [],

      categories: SEED_CATEGORIES,
      products: SEED_PRODUCTS,
      cart: [],
      wishlist: ['prod-nx700', 'prod-obsidian-x'],
      savedDesigns: [],
      orders: SEED_ORDERS,
      discounts: SEED_DISCOUNTS,
      appliedCoupon: null,
      newsletterEmails: [],

      userEmail: null,
      isAdmin: false,

      navigate: (page, productId) => {
        set((state) => ({
          activePage: page,
          selectedProductId: productId || state.selectedProductId,
          searchOpen: false,
        }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },

      openCustomizerFor: (productId) => {
        set({ activePage: 'customise', customizerProductId: productId });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },

      setCartOpen: (open) => set({ cartOpen: open }),
      setWishlistOpen: (open) => set({ wishlistOpen: open }),
      setSearchOpen: (open) => set({ searchOpen: open }),

      notify: (message, type = 'success') => {
        const id = generateId('toast');
        set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 3600);
      },

      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      addToCart: (item, openDrawer = true) => {
        const configKey = JSON.stringify(item.config);
        const existing = get().cart.find(
          (c) =>
            c.productId === item.productId &&
            c.size === item.size &&
            JSON.stringify(c.config) === configKey
        );

        if (existing) {
          set((s) => ({
            cart: s.cart.map((c) =>
              c.id === existing.id ? { ...c, quantity: c.quantity + item.quantity } : c
            ),
            cartOpen: openDrawer ? true : s.cartOpen,
          }));
        } else {
          set((s) => ({
            cart: [...s.cart, { ...item, id: generateId('ci') }],
            cartOpen: openDrawer ? true : s.cartOpen,
          }));
        }
        if (openDrawer) {
          get().notify(`Added ${item.name} (${item.size}) to bag`);
        }
      },

      updateCartQty: (id, qty) => {
        if (qty <= 0) {
          get().removeFromCart(id);
          return;
        }
        set((s) => ({
          cart: s.cart.map((c) => (c.id === id ? { ...c, quantity: qty } : c)),
        }));
      },

      removeFromCart: (id) =>
        set((s) => ({ cart: s.cart.filter((c) => c.id !== id) })),

      clearCart: () => set({ cart: [], appliedCoupon: null }),

      toggleWishlist: (productId) => {
        const exists = get().wishlist.includes(productId);
        set((s) => ({
          wishlist: exists
            ? s.wishlist.filter((id) => id !== productId)
            : [...s.wishlist, productId],
        }));
        get().notify(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
      },

      applyCoupon: (code) => {
        const clean = code.trim().toUpperCase();
        const found = get().discounts.find((d) => d.code.toUpperCase() === clean && d.active);
        if (!found) {
          return { ok: false, message: 'Invalid or expired promo code.' };
        }
        const subtotal = get().cart.reduce((s, i) => s + i.priceInr * i.quantity, 0);
        if (subtotal < found.minOrderInr) {
          return {
            ok: false,
            message: `Minimum order ₹${found.minOrderInr.toLocaleString('en-IN')} required for ${found.code}.`,
          };
        }
        set({ appliedCoupon: found.code });
        return { ok: true, message: `${found.code} applied (${found.percentOff}% OFF)` };
      },

      removeCoupon: () => set({ appliedCoupon: null }),

      saveDesign: (name, productId, silhouette, config) => {
        const design: SavedDesign = {
          id: generateId('dsn'),
          name: name.trim() || 'Custom Lab Spec',
          productId,
          silhouette,
          config,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ savedDesigns: [design, ...s.savedDesigns] }));
        get().notify(`Design "${design.name}" saved to Lab Locker`);
      },

      deleteDesign: (id) =>
        set((s) => ({ savedDesigns: s.savedDesigns.filter((d) => d.id !== id) })),

      createOrder: async (payload) => {
        const totals = get().getCartTotals();
        const order: Order = {
          id: generateId('ord'),
          orderNumber: `AX-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          customerName: payload.customerName,
          customerEmail: payload.customerEmail,
          customerPhone: payload.customerPhone,
          shippingAddress: payload.shippingAddress,
          items: [...get().cart],
          subtotalInr: totals.subtotal,
          discountInr: totals.discount,
          shippingInr: totals.shipping,
          totalInr: totals.total,
          couponCode: get().appliedCoupon || undefined,
          paymentMethod: payload.paymentMethod,
          paymentStatus: payload.paymentStatus,
          razorpayOrderId: payload.razorpayOrderId,
          razorpayPaymentId: payload.razorpayPaymentId,
          orderStatus: 'processing',
          createdAt: new Date().toISOString(),
        };

        // Decrement stock locally
        set((s) => {
          const nextProducts = s.products.map((p) => {
            const orderedForProduct = order.items.filter((i) => i.productId === p.id);
            if (!orderedForProduct.length) return p;
            const nextStock = { ...p.sizesStock };
            for (const item of orderedForProduct) {
              nextStock[item.size] = Math.max(0, (nextStock[item.size] || 0) - item.quantity);
            }
            return { ...p, sizesStock: nextStock };
          });
          return {
            orders: [order, ...s.orders],
            products: nextProducts,
            cart: [],
            appliedCoupon: null,
          };
        });

        if (supabase) {
          await supabase.from('orders').insert({
            id: order.id,
            order_number: order.orderNumber,
            customer_name: order.customerName,
            customer_email: order.customerEmail,
            customer_phone: order.customerPhone,
            shipping_address: order.shippingAddress,
            items: order.items,
            subtotal_inr: order.subtotalInr,
            discount_inr: order.discountInr,
            shipping_inr: order.shippingInr,
            total_inr: order.totalInr,
            coupon_code: order.couponCode,
            payment_method: order.paymentMethod,
            payment_status: order.paymentStatus,
            razorpay_order_id: order.razorpayOrderId,
            razorpay_payment_id: order.razorpayPaymentId,
            order_status: order.orderStatus,
          });
        }

        return order;
      },

      subscribeNewsletter: async (email) => {
        const clean = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
          return { ok: false, message: 'Enter a valid email address.' };
        }
        if (get().newsletterEmails.includes(clean)) {
          return { ok: true, message: 'You are already on the AEROX Lab drop list.' };
        }
        set((s) => ({ newsletterEmails: [...s.newsletterEmails, clean] }));
        if (supabase) {
          await supabase.from('newsletter_subscribers').insert({ email: clean });
        }
        return { ok: true, message: 'Welcome to AEROX LAB. Early drop access unlocked.' };
      },

      signInAdmin: async (email, password) => {
        if (isSupabaseConfigured && supabase) {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) return { ok: false, error: error.message };
          const role = data.user?.app_metadata?.role;
          if (role !== 'admin') {
            await supabase.auth.signOut();
            return { ok: false, error: 'Account does not have admin role in app_metadata.' };
          }
          set({ userEmail: data.user?.email || email, isAdmin: true });
          return { ok: true };
        }

        // Local sandboxed mode when Supabase env vars are not configured
        if (email.trim().toLowerCase() === 'admin@aeroxlab.in' && password === 'aerox2026') {
          set({ userEmail: 'admin@aeroxlab.in', isAdmin: true });
          return { ok: true };
        }
        return {
          ok: false,
          error: 'Invalid credentials. Demo admin: admin@aeroxlab.in / aerox2026',
        };
      },

      signOut: async () => {
        if (supabase) await supabase.auth.signOut();
        set({ userEmail: null, isAdmin: false });
      },

      syncFromSupabase: async () => {
        if (!supabase) return;
        const [{ data: cats }, { data: prods }, { data: discs }] = await Promise.all([
          supabase.from('categories').select('*'),
          supabase.from('products').select('*'),
          supabase.from('discount_codes').select('*'),
        ]);
        if (cats && cats.length) {
          set({
            categories: cats.map((c: Record<string, unknown>) => ({
              id: String(c.id),
              name: String(c.name),
              slug: String(c.slug),
              description: String(c.description || ''),
              accentColor: String(c.accent_color || '#FF5500'),
            })),
          });
        }
        if (prods && prods.length) {
          set({
            products: prods.map((p: Record<string, unknown>) => ({
              id: String(p.id),
              slug: String(p.slug),
              name: String(p.name),
              subtitle: String(p.subtitle || ''),
              categoryId: String(p.category_id || ''),
              categoryName: String(p.category_name || ''),
              silhouette: (p.silhouette as ShoeSilhouette) || 'runner',
              priceInr: Number(p.price_inr),
              compareAtInr: p.compare_at_inr ? Number(p.compare_at_inr) : undefined,
              description: String(p.description || ''),
              specs: (p.specs as Product['specs']) || SEED_PRODUCTS[0].specs,
              materialsInfo: String(p.materials_info || ''),
              defaultConfig: (p.default_config as ShoeColorConfig) || SEED_PRODUCTS[0].defaultConfig,
              colorways: (p.colorways as Product['colorways']) || [],
              sizesStock: (p.sizes_stock as Record<string, number>) || {},
              isFeatured: Boolean(p.is_featured),
              isTrending: Boolean(p.is_trending),
              isBestSeller: Boolean(p.is_best_seller),
              isLimitedDrop: Boolean(p.is_limited_drop),
              dropEndsAt: p.drop_ends_at ? String(p.drop_ends_at) : undefined,
              popularity: Number(p.popularity || 50),
              createdAt: String(p.created_at || new Date().toISOString()),
              fallbackImage: p.fallback_image ? String(p.fallback_image) : undefined,
              modelUrl: p.model_url ? String(p.model_url) : undefined,
              reviews: (p.reviews as Product['reviews']) || [],
            })),
          });
        }
        if (discs && discs.length) {
          set({
            discounts: discs.map((d: Record<string, unknown>) => ({
              id: String(d.id),
              code: String(d.code),
              percentOff: Number(d.percent_off),
              minOrderInr: Number(d.min_order_inr),
              active: Boolean(d.active),
            })),
          });
        }
      },

      upsertProduct: async (product) => {
        set((s) => {
          const exists = s.products.some((p) => p.id === product.id);
          return {
            products: exists
              ? s.products.map((p) => (p.id === product.id ? product : p))
              : [product, ...s.products],
          };
        });
        if (supabase) {
          await supabase.from('products').upsert({
            id: product.id,
            slug: product.slug,
            name: product.name,
            subtitle: product.subtitle,
            category_id: product.categoryId,
            category_name: product.categoryName,
            silhouette: product.silhouette,
            price_inr: product.priceInr,
            compare_at_inr: product.compareAtInr,
            description: product.description,
            specs: product.specs,
            materials_info: product.materialsInfo,
            default_config: product.defaultConfig,
            colorways: product.colorways,
            sizes_stock: product.sizesStock,
            is_featured: product.isFeatured,
            is_trending: product.isTrending,
            is_best_seller: product.isBestSeller,
            is_limited_drop: product.isLimitedDrop,
            drop_ends_at: product.dropEndsAt,
            popularity: product.popularity,
            fallback_image: product.fallbackImage,
            model_url: product.modelUrl,
            reviews: product.reviews,
          });
        }
        get().notify(`Saved ${product.name} to live catalog`);
      },

      deleteProduct: async (id) => {
        set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
        if (supabase) await supabase.from('products').delete().eq('id', id);
        get().notify('Product removed from catalog', 'info');
      },

      toggleFeatured: async (id) => {
        const target = get().products.find((p) => p.id === id);
        if (!target) return;
        const nextVal = !target.isFeatured;
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? { ...p, isFeatured: nextVal } : p)),
        }));
        if (supabase) await supabase.from('products').update({ is_featured: nextVal }).eq('id', id);
      },

      updateStock: async (productId, size, qty) => {
        const cleanQty = Math.max(0, qty);
        set((s) => ({
          products: s.products.map((p) =>
            p.id === productId
              ? { ...p, sizesStock: { ...p.sizesStock, [size]: cleanQty } }
              : p
          ),
        }));
        const updated = get().products.find((p) => p.id === productId);
        if (supabase && updated) {
          await supabase.from('products').update({ sizes_stock: updated.sizesStock }).eq('id', productId);
        }
      },

      addCategory: async (category) => {
        const newCat: Category = { ...category, id: generateId('cat') };
        set((s) => ({ categories: [...s.categories, newCat] }));
        if (supabase) {
          await supabase.from('categories').insert({
            id: newCat.id,
            name: newCat.name,
            slug: newCat.slug,
            description: newCat.description,
            accent_color: newCat.accentColor,
          });
        }
        get().notify(`Category "${newCat.name}" added`);
      },

      updateOrderStatus: async (orderId, status) => {
        set((s) => ({
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, orderStatus: status } : o)),
        }));
        if (supabase) {
          await supabase.from('orders').update({ order_status: status }).eq('id', orderId);
        }
        get().notify(`Order status updated to ${status}`);
      },

      upsertDiscount: async (discount) => {
        set((s) => {
          const exists = s.discounts.some((d) => d.id === discount.id);
          return {
            discounts: exists
              ? s.discounts.map((d) => (d.id === discount.id ? discount : d))
              : [discount, ...s.discounts],
          };
        });
        if (supabase) {
          await supabase.from('discount_codes').upsert({
            id: discount.id,
            code: discount.code.toUpperCase(),
            percent_off: discount.percentOff,
            min_order_inr: discount.minOrderInr,
            active: discount.active,
          });
        }
        get().notify(`Promo code ${discount.code.toUpperCase()} saved`);
      },

      deleteDiscount: async (id) => {
        set((s) => ({ discounts: s.discounts.filter((d) => d.id !== id) }));
        if (supabase) await supabase.from('discount_codes').delete().eq('id', id);
      },

      getCartTotals: () => {
        const { cart, appliedCoupon, discounts } = get();
        const subtotal = cart
          .filter((item) => item.currency !== 'EUR')
          .reduce((sum, item) => sum + item.priceInr * item.quantity, 0);
        const eurSubtotal = cart
          .filter((item) => item.currency === 'EUR')
          .reduce((sum, item) => sum + item.priceInr * item.quantity, 0);
        const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        let discount = 0;
        if (appliedCoupon) {
          const d = discounts.find(
            (x) => x.code.toUpperCase() === appliedCoupon.toUpperCase() && x.active
          );
          if (d && subtotal >= d.minOrderInr) {
            discount = Math.round((subtotal * d.percentOff) / 100);
          }
        }
        const afterDiscount = Math.max(0, subtotal - discount);
        const shipping = subtotal > 0 ? calculateShippingInr(afterDiscount) : 0;
        return {
          subtotal,
          eurSubtotal,
          discount,
          shipping,
          total: afterDiscount + shipping,
          itemCount,
        };
      },

      getCustomers: () => {
        const map = new Map<string, CustomerRecord>();
        for (const ord of get().orders) {
          const key = ord.customerEmail.toLowerCase();
          const existing = map.get(key);
          if (existing) {
            existing.ordersCount += 1;
            existing.totalSpentInr += ord.totalInr;
            if (ord.createdAt > existing.lastOrderAt) existing.lastOrderAt = ord.createdAt;
          } else {
            map.set(key, {
              id: key,
              name: ord.customerName,
              email: ord.customerEmail,
              phone: ord.customerPhone,
              ordersCount: 1,
              totalSpentInr: ord.totalInr,
              lastOrderAt: ord.createdAt,
            });
          }
        }
        return Array.from(map.values());
      },
    }),
    {
      name: 'aerox-lab-store-v3',
      partialize: (state) => ({
        categories: state.categories,
        products: state.products,
        cart: state.cart,
        wishlist: state.wishlist,
        savedDesigns: state.savedDesigns,
        orders: state.orders,
        discounts: state.discounts,
        appliedCoupon: state.appliedCoupon,
        newsletterEmails: state.newsletterEmails,
        userEmail: state.userEmail,
        isAdmin: state.isAdmin,
      }),
    }
  )
);
