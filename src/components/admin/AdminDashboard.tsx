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

  const [email, setEmail] = useState('admin@aeroxlab.in');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('analytics');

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

  const [stockProductId, setStockProductId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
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
      <div className="min-h-screen pt-24 pb-20 bg-[#040B16] px-4 flex items-center justify-center">
        <form
          onSubmit={handleLogin}
          className="bg-[#0B1525] border border-[#F0D58A]/20 max-w-md w-full p-8 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 border border-[#F0D58A]/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#F8FAFC]" />
            </div>
            <div>
              <h1 className="font-sans font-medium text-xl text-[#F8FAFC]">AEROX ADMIN LAB</h1>
              <p className="font-sans text-[11px] text-[#CBD5E1]">
                {isSupabaseConfigured ? 'Supabase Auth Protected' : 'Local Lab Mode'}
              </p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div className="p-3 bg-[#040B16] border border-[#F0D58A]/20 text-xs font-sans text-[#F8FAFC]">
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
              className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#F0D58A]"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#F0D58A]"
            />
          </div>

          {authError && <p className="text-xs text-[#F8FAFC] underline">{authError}</p>}

          <button
            type="submit"
            disabled={authLoading}
            className="rounded-none w-full py-3.5 border border-[#F0D58A] text-[#F8FAFC] hover:opacity-70 font-sans font-medium text-xs tracking-widest uppercase"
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
          description: pDesc || 'Engineered at AEROX LAB.',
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
    <div className="min-h-screen pt-20 pb-20 bg-[#040B16] text-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="font-sans text-xs text-[#CBD5E1] uppercase tracking-widest">
              SIGNED IN AS {userEmail}
            </p>
            <h1 className="font-sans font-medium text-3xl text-[#F8FAFC] mt-1">
              AEROX LAB OPERATIONS
            </h1>
          </div>
          <button
            onClick={signOut}
            className="rounded-none flex items-center gap-2 px-4 py-2 bg-[#0B1525] border border-[#F0D58A]/20 hover:border-[#F0D58A] text-xs font-sans text-[#F8FAFC]"
          >
            <LogOut className="w-4 h-4" />
            <span>SIGN OUT</span>
          </button>
        </div>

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
              className={`rounded-none flex items-center gap-2 px-4 py-2.5 text-xs font-sans border transition-colors ${
                tab === t.id
                  ? 'bg-[#0B1525] text-[#F8FAFC] border-[#F0D58A] border-2 font-medium'
                  : 'bg-[#0B1525] text-[#CBD5E1] border-[#F0D58A]/20 hover:border-[#F0D58A] hover:text-[#F8FAFC]'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {tab === 'analytics' && (
          <div className="space-y-6">
            <div className="tabular-nums grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Sales (INR)', val: formatInr(totalRevenue) },
                { label: 'Total Orders', val: String(orders.length) },
                { label: 'Active Customers', val: String(customers.length) },
                { label: 'Live SKUs', val: String(products.length) },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-[#0B1525] border border-[#F0D58A]/20 p-5">
                  <div className="font-sans text-[11px] text-[#CBD5E1] uppercase">{kpi.label}</div>
                  <div className="font-sans font-medium text-3xl mt-2 text-[#F8FAFC]">
                    {kpi.val}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#0B1525] border border-[#F0D58A]/20 p-6">
              <h3 className="font-sans font-medium text-lg text-[#F8FAFC] mb-4">
                Inventory Health by Product
              </h3>
              <div className="space-y-3">
                {products.map((p) => {
                  const total = getTotalStock(p.sizesStock);
                  return (
                    <div key={p.id} className="flex items-center gap-4">
                      <span className="w-44 text-xs font-sans text-[#F8FAFC] truncate">{p.name}</span>
                      <div className="flex-1 h-2 bg-[#040B16] border border-[#F0D58A]/20 overflow-hidden">
                        <div
                          className="h-full bg-[#F0D58A]"
                          style={{ width: `${Math.min(100, (total / 120) * 100)}%` }}
                        />
                      </div>
                      <span className="font-sans text-xs text-[#CBD5E1] w-20 text-right">
                        {total} pairs
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="font-sans font-medium text-xl text-[#F8FAFC]">
                Storefront Catalog ({products.length})
              </h2>
              <button
                onClick={openNewProduct}
                className="rounded-none flex items-center gap-2 px-4 py-2.5 border border-[#F0D58A] bg-[#0B1525] text-[#F8FAFC] font-sans text-xs font-medium hover:opacity-70"
              >
                <Plus className="w-4 h-4" />
                <span>ADD NEW SHOE</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="bg-[#0B1525] border border-[#F0D58A]/20 p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-sans font-medium text-[#F8FAFC]">{p.name}</h3>
                      {p.isFeatured && (
                        <span className="px-2 py-0.5 border border-[#F0D58A] text-[#F8FAFC] font-sans text-[10px]">
                          FEATURED
                        </span>
                      )}
                    </div>
                    <p className="tabular-nums font-sans text-xs text-[#CBD5E1] mt-0.5">
                      {p.categoryName} • {formatInr(p.priceInr)} • Stock: {getTotalStock(p.sizesStock)} pairs
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => toggleFeatured(p.id)}
                      className={`rounded-none px-3 py-1.5 text-xs font-sans border flex items-center gap-1 ${
                        p.isFeatured
                          ? 'border-[#F0D58A] text-[#F8FAFC] font-medium'
                          : 'border-[#F0D58A]/20 text-[#CBD5E1]'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>{p.isFeatured ? 'FEATURED' : 'FEATURE'}</span>
                    </button>
                    <button
                      onClick={() => setStockProductId(p.id)}
                      className="rounded-none px-3 py-1.5 border border-[#F0D58A]/20 hover:border-[#F0D58A] text-xs font-sans text-[#F8FAFC]"
                    >
                      SIZES / STOCK
                    </button>
                    <button
                      onClick={() => openEditProduct(p)}
                      className="rounded-none p-2 border border-[#F0D58A]/20 hover:border-[#F0D58A] text-[#F8FAFC]"
                      aria-label="Edit product"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="rounded-none p-2 border border-[#F0D58A]/20 hover:border-[#F0D58A] text-[#CBD5E1] hover:text-[#F8FAFC]"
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

        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-[#0B1525] border border-[#F0D58A]/20 p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="font-sans text-sm font-medium text-[#F8FAFC]">{ord.orderNumber}</div>
                  <div className="text-xs text-[#CBD5E1] mt-1">
                    {ord.customerName} ({ord.customerEmail}) • {ord.shippingAddress.city}
                  </div>
                  <div className="tabular-nums font-sans text-xs text-[#F8FAFC] mt-1">
                    {formatInr(ord.totalInr)} • {ord.paymentMethod.toUpperCase()} ({ord.paymentStatus})
                  </div>
                </div>
                <select
                  value={ord.orderStatus}
                  onChange={(e) => updateOrderStatus(ord.id, e.target.value as Order['orderStatus'])}
                  className="rounded-none bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2 text-xs font-sans text-[#F8FAFC]"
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

        {tab === 'customers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customers.map((c) => (
              <div key={c.id} className="bg-[#0B1525] border border-[#F0D58A]/20 p-5 flex justify-between items-center">
                <div>
                  <div className="font-sans font-medium text-[#F8FAFC]">{c.name}</div>
                  <div className="font-sans text-xs text-[#CBD5E1]">{c.email} • {c.phone}</div>
                </div>
                <div className="text-right font-sans">
                  <div className="tabular-nums text-sm font-medium text-[#F8FAFC]">{formatInr(c.totalSpentInr)}</div>
                  <div className="text-[11px] text-[#CBD5E1]">{c.ordersCount} order(s)</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await addCategory({
                  name: catName,
                  slug: catName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  description: catDesc,
                  accentColor: '#0B0B0B',
                });
                setCatName('');
                setCatDesc('');
              }}
              className="lg:col-span-5 bg-[#0B1525] border border-[#F0D58A]/20 p-5 space-y-3 h-fit"
            >
              <h3 className="font-sans font-medium text-[#F8FAFC]">Add New Category</h3>
              <input
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Category Name"
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              />
              <input
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short description"
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              />
              <button
                type="submit"
                className="rounded-none w-full py-2.5 border border-[#F0D58A] text-[#F8FAFC] font-sans text-xs font-medium hover:opacity-70"
              >
                ADD CATEGORY
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {categories.map((c) => (
                <div key={c.id} className="bg-[#0B1525] border border-[#F0D58A]/20 p-4">
                  <div className="font-sans font-medium text-[#F8FAFC]">{c.name}</div>
                  <div className="text-xs text-[#CBD5E1]">{c.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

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
              className="lg:col-span-5 bg-[#0B1525] border border-[#F0D58A]/20 p-5 space-y-3 h-fit"
            >
              <h3 className="font-sans font-medium text-[#F8FAFC]">Create Promo Code</h3>
              <input
                required
                value={discCode}
                onChange={(e) => setDiscCode(e.target.value)}
                placeholder="CODE (e.g. AEROX25)"
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2.5 text-sm font-sans uppercase text-[#F8FAFC]"
              />
              <input
                type="number"
                min={1}
                max={80}
                value={discPercent}
                onChange={(e) => setDiscPercent(Number(e.target.value))}
                placeholder="% Off"
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              />
              <input
                type="number"
                value={discMin}
                onChange={(e) => setDiscMin(Number(e.target.value))}
                placeholder="Min Order (INR)"
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              />
              <button
                type="submit"
                className="rounded-none w-full py-2.5 border border-[#F0D58A] text-[#F8FAFC] font-sans text-xs font-medium hover:opacity-70"
              >
                SAVE PROMO CODE
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {discounts.map((d) => (
                <div key={d.id} className="bg-[#0B1525] border border-[#F0D58A]/20 p-4 flex items-center justify-between">
                  <div>
                    <div className="font-sans font-medium text-[#F8FAFC]">{d.code}</div>
                    <div className="tabular-nums font-sans text-xs text-[#CBD5E1]">
                      {d.percentOff}% OFF • Min {formatInr(d.minOrderInr)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => upsertDiscount({ ...d, active: !d.active })}
                      className={`rounded-none px-3 py-1 text-xs font-sans border ${
                        d.active ? 'border-[#F0D58A] text-[#F8FAFC] font-medium' : 'border-[#F0D58A]/20 text-[#CBD5E1]'
                      }`}
                    >
                      {d.active ? 'ACTIVE' : 'PAUSED'}
                    </button>
                    <button
                      onClick={() => deleteDiscount(d.id)}
                      className="rounded-none p-2 text-[#CBD5E1] hover:text-[#F8FAFC]"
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

      {showProductForm && (
        <div className="fixed inset-0 z-[80] bg-[#02060D]/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-[#0B1525] border border-[#F0D58A]/20 max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-sans font-medium text-xl text-[#F8FAFC]">
              {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Sneaker'}
            </h3>

            <input
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Sneaker Name"
              className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            />
            <input
              value={pSubtitle}
              onChange={(e) => setPSubtitle(e.target.value)}
              placeholder="Subtitle"
              className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={pCatId}
                onChange={(e) => setPCatId(e.target.value)}
                className="rounded-none bg-[#040B16] border border-[#F0D58A]/20 px-3 py-2.5 text-xs font-sans text-[#F8FAFC]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={pSilhouette}
                onChange={(e) => setPSilhouette(e.target.value as ShoeSilhouette)}
                className="rounded-none bg-[#040B16] border border-[#F0D58A]/20 px-3 py-2.5 text-xs font-sans text-[#F8FAFC]"
              >
                <option value="runner">Runner</option>
                <option value="street">Streetwear</option>
                <option value="court">Basketball High</option>
                <option value="minimal">Minimal Knit</option>
                <option value="collab">Collab</option>
              </select>
            </div>
            <input
              type="number"
              required
              value={pPrice}
              onChange={(e) => setPPrice(Number(e.target.value))}
              placeholder="Price in INR (₹)"
              className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            />
            <textarea
              rows={3}
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              placeholder="Description"
              className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            />

            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="p-3 bg-[#040B16] border border-dashed border-[rgba(11,11,11,0.25)] text-center cursor-pointer hover:border-[#F0D58A]">
                <Upload className="w-4 h-4 mx-auto text-[#F8FAFC] mb-1" />
                <span className="text-[11px] font-sans text-[#F8FAFC]">
                  {pImageUrl ? 'Image Uploaded' : 'Upload Image'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'images')}
                />
              </label>

              <label className="p-3 bg-[#040B16] border border-dashed border-[rgba(11,11,11,0.25)] text-center cursor-pointer hover:border-[#F0D58A]">
                <Upload className="w-4 h-4 mx-auto text-[#F8FAFC] mb-1" />
                <span className="text-[11px] font-sans text-[#F8FAFC]">
                  {pModelUrl ? '3D GLB Uploaded' : 'Upload .GLB / .GLTF'}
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
                className="rounded-none flex-1 py-2.5 border border-[#F0D58A]/20 text-[#CBD5E1] font-sans text-xs"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={uploadingAsset}
                className="rounded-none flex-1 py-2.5 border border-[#F0D58A] text-[#F8FAFC] font-sans text-xs font-medium hover:opacity-70"
              >
                {uploadingAsset ? 'UPLOADING...' : 'SAVE TO STOREFRONT'}
              </button>
            </div>
          </form>
        </div>
      )}

      {stockProduct && (
        <div className="fixed inset-0 z-[80] bg-[#02060D]/75 flex items-center justify-center p-4">
          <div className="bg-[#0B1525] border border-[#F0D58A]/20 max-w-md w-full p-6 space-y-4">
            <h3 className="font-sans font-medium text-lg text-[#F8FAFC]">
              UK 3–12 Stock: {stockProduct.name}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {UK_SIZES.map((sz) => (
                <div key={sz} className="flex items-center justify-between bg-[#040B16] p-2.5 border border-[#F0D58A]/20">
                  <span className="font-sans text-xs text-[#F8FAFC]">{sz}</span>
                  <input
                    type="number"
                    min={0}
                    value={stockProduct.sizesStock[sz] || 0}
                    onChange={(e) => updateStock(stockProduct.id, sz, Number(e.target.value))}
                    className="rounded-none w-16 bg-[#0B1525] border border-[#F0D58A]/20 px-2 py-1 text-xs font-sans text-right text-[#F8FAFC]"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={() => setStockProductId(null)}
              className="rounded-none w-full py-2.5 border border-[#F0D58A] text-[#F8FAFC] font-sans text-xs font-medium hover:opacity-70"
            >
              DONE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
