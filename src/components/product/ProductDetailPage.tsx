import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Ruler,
  ShoppingBag,
  Sliders,
  Star,
  Check,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { UK_SIZES } from '../../types';
import { formatInr } from '../../utils/format';
import { CameraAngle } from '../3d/SneakerCanvas';
import { RealisticShoeStage } from '../3d/RealisticShoeStage';
import { ProductCard } from '../common/ProductCard';
import { MagneticButton } from '../common/MagneticButton';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    selectedProductId,
    navigate,
    openCustomizerFor,
    addToCart,
    wishlist,
    toggleWishlist,
    notify,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) || products[0];
  const [colorIdx, setColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [angle, setAngle] = useState<CameraAngle>('hero');
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  useEffect(() => {
    setColorIdx(0);
    setSelectedSize(null);
    setSizeError(false);
    setAngle('hero');
  }, [product.id]);

  const activeConfig = product.colorways[colorIdx]?.config || product.defaultConfig;
  const isWishlisted = wishlist.includes(product.id);

  const related = products
    .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.isBestSeller))
    .slice(0, 3);

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      notify('Please select a UK shoe size first', 'error');
      return;
    }
    const stock = product.sizesStock[selectedSize] || 0;
    if (stock <= 0) {
      notify(`${selectedSize} is currently out of stock`, 'error');
      return;
    }
    setSizeError(false);
    addToCart({
      productId: product.id,
      name: product.name,
      priceInr: product.priceInr,
      size: selectedSize,
      quantity: 1,
      config: activeConfig,
      silhouette: product.silhouette,
    });
  };

  return (
    <div className="min-h-screen pt-24 pb-20 lab-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => navigate('showroom')}
          className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO COLLECTION</span>
        </button>

        {/* Main PDP Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive 3D Viewer */}
          <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#0B0B10] overflow-hidden">
            <div className="h-[420px] sm:h-[520px] relative">
              <RealisticShoeStage
                image={product.fallbackImage}
                angleImages={product.angleImages}
                name={product.name}
                config={activeConfig}
                defaultConfig={product.defaultConfig}
                silhouette={product.silhouette}
                angle={angle}
                onAngleChange={setAngle}
                accentColor={activeConfig.sole}
              />
            </div>

            <div className="p-4 border-t border-white/10 bg-black/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(['hero', 'side', 'top', 'heel', 'sole'] as CameraAngle[]).map((a) => (
                  <button
                    key={a}
                    onClick={() => setAngle(a)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono uppercase border ${
                      angle === a
                        ? 'bg-[#FF5500] text-black border-[#FF5500] font-bold'
                        : 'bg-white/5 text-zinc-300 border-white/10'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <button
                onClick={() => openCustomizerFor(product.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#B6FF00]/10 border border-[#B6FF00]/40 text-[#B6FF00] text-xs font-mono hover:bg-[#B6FF00]/20"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>CUSTOMISE IN 3D</span>
              </button>
            </div>
          </div>

          {/* Right: Product Info & Size Validation */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#FF5500] uppercase tracking-widest">
                  {product.categoryName}
                </span>
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-2 rounded-xl border border-white/10 ${
                    isWishlisted ? 'text-[#B6FF00] bg-[#B6FF00]/10' : 'text-zinc-400 bg-white/5'
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#B6FF00]' : ''}`} />
                </button>
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white mt-2">
                {product.name}
              </h1>
              <p className="text-sm text-zinc-400 mt-1">{product.subtitle}</p>

              <div className="flex items-baseline gap-3 mt-4">
                <span className="font-mono font-bold text-2xl text-white">
                  {formatInr(product.priceInr)}
                </span>
                {product.compareAtInr && (
                  <span className="font-mono text-sm text-zinc-500 line-through">
                    {formatInr(product.compareAtInr)}
                  </span>
                )}
                <span className="font-mono text-[11px] text-zinc-400">Inclusive of all taxes</span>
              </div>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed">{product.description}</p>

            {/* Colorway Selection */}
            <div>
              <p className="font-mono text-xs text-zinc-400 uppercase mb-2.5">
                Colourway:{' '}
                <span className="text-white">
                  {product.colorways[colorIdx]?.name || 'Standard Lab Spec'}
                </span>
              </p>
              <div className="flex items-center gap-3">
                {product.colorways.map((cw, idx) => (
                  <button
                    key={idx}
                    onClick={() => setColorIdx(idx)}
                    className={`w-9 h-9 rounded-full border-2 transition-transform ${
                      colorIdx === idx ? 'border-white scale-110' : 'border-white/20'
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${cw.config.upper} 50%, ${cw.config.sole} 50%)`,
                    }}
                    title={cw.name}
                  />
                ))}
              </div>
            </div>

            {/* Size Selection + Validation */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span
                  className={`font-mono text-xs uppercase ${
                    sizeError ? 'text-red-400 font-bold' : 'text-zinc-400'
                  }`}
                >
                  {sizeError ? 'Please select a UK size' : 'Select Size (UK 3 – UK 12)'}
                </span>
                <button
                  onClick={() => setShowSizeGuide(true)}
                  className="inline-flex items-center gap-1 text-xs font-mono text-[#FF5500] hover:underline"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>

              <div
                className={`grid grid-cols-5 gap-2 p-2 rounded-2xl border ${
                  sizeError ? 'border-red-500/70 bg-red-500/5' : 'border-white/10 bg-[#0D0D12]'
                }`}
              >
                {UK_SIZES.map((sz) => {
                  const stock = product.sizesStock[sz] || 0;
                  const disabled = stock <= 0;
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      disabled={disabled}
                      onClick={() => {
                        setSelectedSize(sz);
                        setSizeError(false);
                      }}
                      className={`py-2.5 rounded-xl text-xs font-mono border transition-all relative ${
                        disabled
                          ? 'bg-white/[0.02] text-zinc-600 border-white/5 line-through cursor-not-allowed'
                          : active
                            ? 'bg-white text-black border-white font-bold'
                            : 'bg-white/[0.04] text-zinc-200 border-white/10 hover:border-[#FF5500]'
                      }`}
                    >
                      {sz.replace('UK ', '')}
                    </button>
                  );
                })}
              </div>
              {selectedSize && (
                <p className="font-mono text-[11px] text-[#B6FF00] mt-2 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {selectedSize} ready to dispatch ({product.sizesStock[selectedSize]} pairs in lab)
                  </span>
                </p>
              )}
            </div>

            {/* Add to Cart */}
            <MagneticButton
              onClick={handleAddToCart}
              className="w-full py-4 rounded-xl bg-[#FF5500] hover:bg-[#ff681d] text-black font-grotesk font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(255,85,0,0.35)]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>ADD TO BAG — {formatInr(product.priceInr)}</span>
            </MagneticButton>

            {/* Guarantees */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2.5 text-xs text-zinc-300">
                <Truck className="w-4 h-4 text-[#FF5500] shrink-0" />
                <span>Free express shipping above ₹15,000</span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2.5 text-xs text-zinc-300">
                <ShieldCheck className="w-4 h-4 text-[#B6FF00] shrink-0" />
                <span>Authenticity NFC chip embedded</span>
              </div>
            </div>

            {/* Specifications & Materials */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-widest text-white">
                Technical Specifications
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="border-b border-white/[0.06] pb-2">
                    <div className="font-mono text-[10px] text-zinc-500 uppercase">{k}</div>
                    <div className="text-zinc-200 mt-0.5">{v}</div>
                  </div>
                ))}
              </div>
              <div>
                <div className="font-mono text-[10px] text-zinc-500 uppercase mb-1">
                  Materials Breakdown
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{product.materialsInfo}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-16 pt-12 border-t border-white/10">
          <h2 className="font-display font-bold text-2xl text-white mb-6">
            VERIFIED REVIEWS ({product.reviews.length})
          </h2>
          {product.reviews.length === 0 ? (
            <p className="text-sm text-zinc-400">
              No reviews yet for this silhouette. Be the first to wear-test it.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {product.reviews.map((rev) => (
                <div key={rev.id} className="p-5 rounded-2xl bg-[#0D0D12] border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#FF5500] text-[#FF5500]" />
                      ))}
                    </div>
                    <span className="font-mono text-[10px] text-[#B6FF00]">
                      {rev.size} • {rev.date}
                    </span>
                  </div>
                  <h4 className="font-grotesk font-bold text-white">{rev.title}</h4>
                  <p className="text-sm text-zinc-400 mt-1.5">{rev.comment}</p>
                  <p className="font-mono text-[11px] text-zinc-500 mt-3">{rev.author}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-16 pt-12 border-t border-white/10">
            <h2 className="font-display font-bold text-2xl text-white mb-6">RELATED LAB MODELS</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel-bright rounded-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-white">AEROX UK SIZE GUIDE</h3>
              <button
                onClick={() => setShowSizeGuide(false)}
                className="p-1.5 rounded-lg bg-white/5 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-400 mb-4">
              True-to-size performance fit. For wider feet on Futuristic Running models, consider
              sizing up 1 UK size.
            </p>
            <div className="grid grid-cols-3 text-xs font-mono border border-white/10 rounded-xl overflow-hidden">
              <div className="bg-white/5 p-2.5 text-zinc-300 font-bold">UK</div>
              <div className="bg-white/5 p-2.5 text-zinc-300 font-bold">EU</div>
              <div className="bg-white/5 p-2.5 text-zinc-300 font-bold">CM</div>
              {[
                ['UK 3', '36', '22.5'],
                ['UK 4', '37', '23.3'],
                ['UK 5', '38.5', '24.1'],
                ['UK 6', '40', '25.0'],
                ['UK 7', '41', '25.8'],
                ['UK 8', '42.5', '26.7'],
                ['UK 9', '44', '27.5'],
                ['UK 10', '45', '28.3'],
                ['UK 11', '46', '29.2'],
                ['UK 12', '47.5', '30.0'],
              ].map(([uk, eu, cm]) => (
                <React.Fragment key={uk}>
                  <div className="p-2 border-t border-white/5 text-white">{uk}</div>
                  <div className="p-2 border-t border-white/5 text-zinc-400">{eu}</div>
                  <div className="p-2 border-t border-white/5 text-zinc-400">{cm} cm</div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
