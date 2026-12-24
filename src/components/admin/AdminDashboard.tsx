import React, { useState } from 'react';
import {
  BarChart3,
  Box,
  Layers,
  LogOut,
  Package,
  Percent,
  Plus,
  Shield,
  Star,
  Trash2,
  Upload,
  Users,
  Edit3,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { isSupabaseConfigured, uploadAssetToSupabase } from '../../lib/supabase';
import { Order, Product, ShoeSilhouette, UK_SIZES } from '../../types';
import { formatInr, generateId, getTotalStock } from '../../utils/format';

type AdminTab = 'analytics' | 'products' | 'orders' | 'customers' | 'categories' | 'discounts';

export const AdminDashboard: React.FC = () => {
  const {
    isAdmin,
    userEmail,
    signInAdmin,
    signOut,
    products,
    categories,
    orders,
    discounts,
    upsertProduct,
    deleteProduct,
    toggleFeatured,
    updateStock,
    addCategory,
    updateOrderStatus,
    upsertDiscount,
    deleteDiscount,
    getCustomers,
    notify,
  } = useStore();

  // Auth form state
  const [email, setEmail] = useState('admin@aeroxlab.in');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('analytics');

  // Product Editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pName, setPName] = useState('');
  const [pSubtitle, setPSubtitle] = useState('');
  const [pCatId, setPCatId] = useState(categories[0]?.id || 'cat-running');
  const [pSilhouette, setPSilhouette] = useState<ShoeSilhouette>('runner');
  const [pPrice, setPPrice] = useState(17999);
  const [pDesc, setPDesc] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pModelUrl, setPModelUrl] = useState('');
  const [uploadingAsset, setUploadingAsset] = useState(false);

  // Stock Modal
  const [stockProductId, setStockProductId] = useState<string | null>(null);

  // Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catAccent, setCatAccent] = useState('#FF5500');

  // Discount Form
  const [discCode, setDiscCode] = useState('');
  const [discPercent, setDiscPercent] = useState(15);
  const [discMin, setDiscMin] = useState(10000);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    const res = await signInAdmin(email, password);
    setAuthLoading(false);
    if (!res.ok) setAuthError(res.error || 'Authentication failed');
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen pt-28 pb-20 lab-grid px-4 flex items-center justify-center">
        <form
          onSubmit={handleLogin}
          className="glass-panel-bright rounded-3xl max-w-md w-full p-8 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF5500]/15 border border-[#FF5500]/40 flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#FF5500]" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-white">AEROX ADMIN LAB</h1>
              <p className="font-mono text-[11px] text-zinc-400">
                {isSupabaseConfigured ? 'Supabase Auth Protected' : 'Local Lab Mode'}
              </p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div className="p-3 rounded-xl bg-[#B6FF00]/10 border border-[#B6FF00]/30 text-xs font-mono text-[#B6FF00]">
              Demo Credentials: admin@aeroxlab.in / aerox2026
            </div>
          )}

          <div className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF5500]"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF5500]"
            />
          </div>

          {authError && <p className="text-xs text-red-400">{authError}</p>}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3.5 rounded-xl bg-[#FF5500] hover:bg-[#ff681d] text-black font-grotesk font-bold text-sm"
          >
            {authLoading ? 'VERIFYING...' : 'ENTER ADMIN LAB'}
          </button>
        </form>
      </div>
    );
  }

  const totalRevenue = orders.reduce((s, o) => s + o.totalInr, 0);
  const customers = getCustomers();
  const stockProduct = products.find((p) => p.id === stockProductId) || null;

  const openNewProduct = () => {
    setEditingProduct(null);
    setPName('');
    setPSubtitle('');
    setPCatId(categories[0]?.id || 'cat-running');
    setPSilhouette('runner');
    setPPrice(17999);
    setPDesc('');
    setPImageUrl('');
    setPModelUrl('');
    setShowProductForm(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setPName(p.name);
    setPSubtitle(p.subtitle);
    setPCatId(p.categoryId);
    setPSilhouette(p.silhouette);
    setPPrice(p.priceInr);
    setPDesc(p.description);
    setPImageUrl(p.fallbackImage || '');
    setPModelUrl(p.modelUrl || '');
    setShowProductForm(true);
  };

  const handleFileUpload = async (file: File, folder: 'images' | 'models') => {
    setUploadingAsset(true);
    const { url, error } = await uploadAssetToSupabase(file, folder);
    setUploadingAsset(false);
    if (error || !url) {
      notify(error || 'Upload failed', 'error');
      return;
    }
    if (folder === 'images') setPImageUrl(url);
    else setPModelUrl(url);
    notify(`Uploaded ${file.name}`);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cat = categories.find((c) => c.id === pCatId);
    const defaultStock = Object.fromEntries(UK_SIZES.map((s) => [s, 10]));

    const product: Product = editingProduct
      ? {
          ...editingProduct,
          name: pName,
          subtitle: pSubtitle,
          categoryId: pCatId,
          categoryName: cat?.name || editingProduct.categoryName,
          silhouette: pSilhouette,
          priceInr: Number(pPrice),
          description: pDesc,
          fallbackImage: pImageUrl || undefined,
          modelUrl: pModelUrl || undefined,
        }
      : {
          id: generateId('prod'),
          slug: pName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: pName.toUpperCase(),
          subtitle: pSubtitle || 'Next-Gen Lab Silhouette',
          categoryId: pCatId,
          categoryName: cat?.name || 'Futuristic Running',
          silhouette: pSilhouette,
          priceInr: Number(pPrice),
          description: pDesc || 'Engineered at AEROX LAB with carbon propulsion.',
          specs: {
            weight: '225 g (UK 8)',
            drop: '8 mm',
            cushion: 'AeroCell N2',
            plate: 'Carbon Fork',
            traction: 'Hex-Grip Rubber',
          },
          materialsInfo: 'Carbon mesh upper, titanium hardware, bio-EVA midsole.',
          defaultConfig: {
            upper: '#18181D',
            sole: '#FF5500',
            laces: '#141418',
            logo: '#C9CDD4',
            heel: '#FF5500',
            sidePanel: '#C9CDD4',
            material: 'carbon-mesh',
          },
          colorways: [
            {
              name: 'Lab Prototype',
              config: {
                upper: '#18181D',
                sole: '#FF5500',
                laces: '#141418',
                logo: '#C9CDD4',
                heel: '#FF5500',
                sidePanel: '#C9CDD4',
                material: 'carbon-mesh',
              },
            },
          ],
          sizesStock: defaultStock,
          isFeatured: false,
          isTrending: true,
          isBestSeller: false,
          isLimitedDrop: false,
          popularity: 80,
          createdAt: new Date().toISOString(),
          fallbackImage: pImageUrl || undefined,
          modelUrl: pModelUrl || undefined,
          reviews: [],
        };

    await upsertProduct(product);
    setShowProductForm(false);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 lab-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest">
              SIGNED IN AS {userEmail}
            </p>
            <h1 className="font-display font-extrabold text-3xl text-white mt-1">
              AEROX LAB OPERATIONS
            </h1>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-300"
          >
            <LogOut className="w-4 h-4" />
            <span>SIGN OUT</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {(
            [
              { id: 'analytics', label: 'SALES & ANALYTICS', icon: BarChart3 },
              { id: 'products', label: 'PRODUCTS & 3D ASSETS', icon: Box },
              { id: 'orders', label: 'ORDERS', icon: Package },
              { id: 'customers', label: 'CUSTOMERS', icon: Users },
              { id: 'categories', label: 'CATEGORIES', icon: Layers },
              { id: 'discounts', label: 'DISCOUNTS', icon: Percent },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono border transition-all ${
                tab === t.id
                  ? 'bg-[#FF5500] text-black border-[#FF5500] font-bold'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:border-white/25'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* TAB: ANALYTICS */}
        {tab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Sales (INR)', val: formatInr(totalRevenue), accent: 'text-[#FF5500]' },
                { label: 'Total Orders', val: String(orders.length), accent: 'text-white' },
                { label: 'Active Customers', val: String(customers.length), accent: 'text-[#B6FF00]' },
                { label: 'Live SKUs', val: String(products.length), accent: 'text-white' },
              ].map((kpi) => (
                <div key={kpi.label} className="glass-panel rounded-2xl p-5">
                  <div className="font-mono text-[11px] text-zinc-400 uppercase">{kpi.label}</div>
                  <div className={`font-display font-extrabold text-3xl mt-2 ${kpi.accent}`}>
                    {kpi.val}
                  </div>
                </div>
              ))}
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-grotesk font-bold text-lg text-white mb-4">
                Inventory Health by Product
              </h3>
              <div className="space-y-3">
                {products.map((p) => {
                  const total = getTotalStock(p.sizesStock);
                  return (
                    <div key={p.id} className="flex items-center gap-4">
                      <span className="w-44 text-xs font-mono text-zinc-300 truncate">{p.name}</span>
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#FF5500] to-[#B6FF00]"
                          style={{ width: `${Math.min(100, (total / 120) * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-zinc-400 w-20 text-right">
                        {total} pairs
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="font-grotesk font-bold text-xl text-white">
                Storefront Catalog ({products.length})
              </h2>
              <button
                onClick={openNewProduct}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B6FF00] text-black font-mono text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>ADD NEW SHOE</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-grotesk font-bold text-white">{p.name}</h3>
                      {p.isFeatured && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FF5500]/20 text-[#FF5500] font-mono text-[10px]">
                          FEATURED
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs text-zinc-400 mt-0.5">
                      {p.categoryName} • {formatInr(p.priceInr)} • Stock: {getTotalStock(p.sizesStock)} pairs
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => toggleFeatured(p.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border flex items-center gap-1 ${
                        p.isFeatured
                          ? 'bg-[#FF5500]/15 border-[#FF5500] text-[#FF5500]'
                          : 'bg-white/5 border-white/10 text-zinc-400'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>{p.isFeatured ? 'FEATURED' : 'FEATURE'}</span>
                    </button>

                    <button
                      onClick={() => setStockProductId(p.id)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-200"
                    >
                      SIZES / STOCK
                    </button>

                    <button
                      onClick={() => openEditProduct(p)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300"
                      aria-label="Edit product"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-400"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="font-mono text-sm font-bold text-white">{ord.orderNumber}</div>
                  <div className="text-xs text-zinc-400 mt-1">
                    {ord.customerName} ({ord.customerEmail}) • {ord.shippingAddress.city}
                  </div>
                  <div className="font-mono text-xs text-[#FF5500] mt-1">
                    {formatInr(ord.totalInr)} • {ord.paymentMethod.toUpperCase()} ({ord.paymentStatus})
                  </div>
                </div>

                <select
                  value={ord.orderStatus}
                  onChange={(e) =>
                    updateOrderStatus(ord.id, e.target.value as Order['orderStatus'])
                  }
                  className="bg-black/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs font-mono text-white"
                  aria-label="Order status"
                >
                  <option value="processing">PROCESSING</option>
                  <option value="crafting">CRAFTING IN LAB</option>
                  <option value="shipped">SHIPPED</option>
                  <option value="delivered">DELIVERED</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {/* TAB: CUSTOMERS */}
        {tab === 'customers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customers.map((c) => (
              <div key={c.id} className="glass-panel rounded-2xl p-5 flex justify-between items-center">
                <div>
                  <div className="font-grotesk font-bold text-white">{c.name}</div>
                  <div className="font-mono text-xs text-zinc-400">{c.email} • {c.phone}</div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-[#B6FF00]">{formatInr(c.totalSpentInr)}</div>
                  <div className="text-[11px] text-zinc-400">{c.ordersCount} order(s)</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {tab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await addCategory({
                  name: catName,
                  slug: catName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  description: catDesc,
                  accentColor: catAccent,
                });
                setCatName('');
                setCatDesc('');
              }}
              className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-3 h-fit"
            >
              <h3 className="font-grotesk font-bold text-white">Add New Category</h3>
              <input
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Category Name (e.g. Trail Cyber)"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <input
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short description"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-zinc-400">Accent:</span>
                <input
                  type="color"
                  value={catAccent}
                  onChange={(e) => setCatAccent(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FF5500] text-black font-mono text-xs font-bold"
              >
                ADD CATEGORY
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {categories.map((c) => (
                <div key={c.id} className="glass-panel rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <div className="font-grotesk font-bold text-white">{c.name}</div>
                    <div className="text-xs text-zinc-400">{c.description}</div>
                  </div>
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: c.accentColor }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: DISCOUNTS */}
        {tab === 'discounts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await upsertDiscount({
                  id: generateId('disc'),
                  code: discCode.toUpperCase(),
                  percentOff: Number(discPercent),
                  minOrderInr: Number(discMin),
                  active: true,
                });
                setDiscCode('');
              }}
              className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-3 h-fit"
            >
              <h3 className="font-grotesk font-bold text-white">Create Promo Code</h3>
              <input
                required
                value={discCode}
                onChange={(e) => setDiscCode(e.target.value)}
                placeholder="CODE (e.g. DIWALI25)"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase text-white"
              />
              <input
                type="number"
                min={1}
                max={80}
                value={discPercent}
                onChange={(e) => setDiscPercent(Number(e.target.value))}
                placeholder="% Off"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="number"
                value={discMin}
                onChange={(e) => setDiscMin(Number(e.target.value))}
                placeholder="Min Order (INR)"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#B6FF00] text-black font-mono text-xs font-bold"
              >
                SAVE PROMO CODE
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {discounts.map((d) => (
                <div key={d.id} className="glass-panel rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <div className="font-mono font-bold text-white">{d.code}</div>
                    <div className="font-mono text-xs text-zinc-400">
                      {d.percentOff}% OFF • Min {formatInr(d.minOrderInr)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => upsertDiscount({ ...d, active: !d.active })}
                      className={`px-3 py-1 rounded-lg text-xs font-mono ${
                        d.active ? 'bg-[#B6FF00]/20 text-[#B6FF00]' : 'bg-white/5 text-zinc-500'
                      }`}
                    >
                      {d.active ? 'ACTIVE' : 'PAUSED'}
                    </button>
                    <button
                      onClick={() => deleteDiscount(d.id)}
                      className="p-2 text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {showProductForm && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="glass-panel-bright rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display font-bold text-xl text-white">
              {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Sneaker'}
            </h3>

            <input
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Sneaker Name (e.g. AEROX PHANTOM X)"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              value={pSubtitle}
              onChange={(e) => setPSubtitle(e.target.value)}
              placeholder="Subtitle"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={pCatId}
                onChange={(e) => setPCatId(e.target.value)}
                className="bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-mono text-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={pSilhouette}
                onChange={(e) => setPSilhouette(e.target.value as ShoeSilhouette)}
                className="bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-mono text-white"
              >
                <option value="runner">Runner 3D</option>
                <option value="street">Streetwear 3D</option>
                <option value="court">Basketball High 3D</option>
                <option value="minimal">Minimal Knit 3D</option>
                <option value="collab">Collab Titanium 3D</option>
              </select>
            </div>
            <input
              type="number"
              required
              value={pPrice}
              onChange={(e) => setPPrice(Number(e.target.value))}
              placeholder="Price in INR (₹)"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={3}
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              placeholder="Description"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />

            {/* Asset Uploads */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="p-3 rounded-xl bg-white/5 border border-dashed border-white/20 text-center cursor-pointer hover:border-[#FF5500]">
                <Upload className="w-4 h-4 mx-auto text-[#FF5500] mb-1" />
                <span className="text-[11px] font-mono text-zinc-300">
                  {pImageUrl ? 'Image Uploaded ✓' : 'Upload Fallback Image'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'images')}
                />
              </label>

              <label className="p-3 rounded-xl bg-white/5 border border-dashed border-white/20 text-center cursor-pointer hover:border-[#B6FF00]">
                <Upload className="w-4 h-4 mx-auto text-[#B6FF00] mb-1" />
                <span className="text-[11px] font-mono text-zinc-300">
                  {pModelUrl ? '3D GLB Uploaded ✓' : 'Upload .GLB / .GLTF'}
                </span>
                <input
                  type="file"
                  accept=".glb,.gltf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'models')}
                />
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 text-zinc-300 font-mono text-xs"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={uploadingAsset}
                className="flex-1 py-2.5 rounded-xl bg-[#FF5500] text-black font-mono text-xs font-bold"
              >
                {uploadingAsset ? 'UPLOADING...' : 'SAVE TO STOREFRONT'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stock Manager Modal */}
      {stockProduct && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel-bright rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display font-bold text-lg text-white">
              UK 3–12 Stock: {stockProduct.name}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {UK_SIZES.map((sz) => (
                <div key={sz} className="flex items-center justify-between bg-black/40 p-2.5 rounded-xl border border-white/10">
                  <span className="font-mono text-xs text-white">{sz}</span>
                  <input
                    type="number"
                    min={0}
                    value={stockProduct.sizesStock[sz] || 0}
                    onChange={(e) => updateStock(stockProduct.id, sz, Number(e.target.value))}
                    className="w-16 bg-black border border-white/15 rounded-lg px-2 py-1 text-xs font-mono text-right text-white"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={() => setStockProductId(null)}
              className="w-full py-2.5 rounded-xl bg-[#FF5500] text-black font-mono text-xs font-bold"
            >
              DONE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
