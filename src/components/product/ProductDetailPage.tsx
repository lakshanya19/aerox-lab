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
    <div className="min-h-screen pt-20 pb-20 bg-[#040B16] text-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => navigate('showroom')}
          className="rounded-none inline-flex items-center gap-2 text-xs font-sans text-[#CBD5E1] hover:text-[#F8FAFC] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO COLLECTION</span>
        </button>

        {/* Main PDP Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Product Cut-out directly on page background */}
          <div className="lg:col-span-7">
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
              />
            </div>

            <div className="p-4 mt-2 border-t border-[#F0D58A]/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(['hero', 'side', 'top', 'heel', 'sole'] as CameraAngle[]).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAngle(a)}
                    className={`rounded-none px-2.5 py-1 text-[10px] font-sans uppercase border ${
                      angle === a
                        ? 'border-[#F0D58A] text-[#F8FAFC] font-medium'
                        : 'border-[#F0D58A]/20 text-[#CBD5E1] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {a === 'hero' ? '3/4' : a}
                  </button>
                ))}
              </div>
              <button
                onClick={() => openCustomizerFor(product.id)}
                className="rounded-none inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#F0D58A] text-[#F8FAFC] text-xs font-sans hover:opacity-70"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>CUSTOMISE</span>
              </button>
            </div>
          </div>

          {/* Right: Product Info & Size Validation */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-sans text-xs text-[#CBD5E1] uppercase tracking-widest">
                  {product.categoryName}
                </span>
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className="rounded-none p-2 border border-[#F0D58A]/20 bg-[#0B1525] text-[#F8FAFC] hover:border-[#F0D58A]"
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#F0D58A]' : ''}`} />
                </button>
              </div>
              <h1 className="font-sans font-medium text-3xl sm:text-4xl text-[#F8FAFC] mt-2">
                {product.name}
              </h1>
              <p className="text-sm text-[#CBD5E1] mt-1">{product.subtitle}</p>

              <div className="flex items-baseline gap-3 mt-4">
                <span className="tabular-nums font-sans font-medium text-2xl text-[#F8FAFC]">
                  {formatInr(product.priceInr)}
                </span>
                {product.compareAtInr && (
                  <span className="tabular-nums font-sans text-sm text-[#CBD5E1] line-through">
                    {formatInr(product.compareAtInr)}
                  </span>
                )}
                <span className="font-sans text-[11px] text-[#CBD5E1]">Inclusive of all taxes</span>
              </div>
            </div>

            <p className="text-sm text-[#CBD5E1] leading-relaxed">{product.description}</p>

            {/* Colorway Selection */}
            <div>
              <p className="font-sans text-xs text-[#CBD5E1] uppercase mb-2.5">
                Colourway:{' '}
                <span className="text-[#F8FAFC]">
                  {product.colorways[colorIdx]?.name || 'Standard Lab Spec'}
                </span>
              </p>
              <div className="flex items-center gap-2">
                {product.colorways.map((cw, idx) => (
                  <button
                    key={idx}
                    onClick={() => setColorIdx(idx)}
                    className={`rounded-none w-8 h-8 border transition-colors ${
                      colorIdx === idx ? 'border-[#F0D58A] border-2' : 'border-[#F0D58A]/20'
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
                  className={`font-sans text-xs uppercase ${
                    sizeError ? 'text-[#F8FAFC] font-medium underline' : 'text-[#CBD5E1]'
                  }`}
                >
                  {sizeError ? 'Please select a UK size' : 'Select Size (UK 3 – UK 12)'}
                </span>
                <button
                  onClick={() => setShowSizeGuide(true)}
                  className="rounded-none inline-flex items-center gap-1 text-xs font-sans text-[#F8FAFC] hover:opacity-70 underline"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>

              <div
                className={`grid grid-cols-5 gap-2 p-2 border bg-[#0B1525] ${
                  sizeError ? 'border-[#F0D58A]' : 'border-[#F0D58A]/20'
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
                      className={`rounded-none py-2.5 text-xs font-sans border transition-colors ${
                        disabled
                          ? 'bg-transparent text-[#CBD5E1]/60 border-[#F0D58A]/20 line-through cursor-not-allowed'
                          : active
                            ? 'bg-[#0B1525] text-[#F8FAFC] border-[#F0D58A] border-2 font-medium'
                            : 'bg-[#0B1525] text-[#F8FAFC] border-[#F0D58A]/20 hover:border-[#F0D58A]'
                      }`}
                    >
                      {sz.replace('UK ', '')}
                    </button>
                  );
                })}
              </div>
              {selectedSize && (
                <p className="font-sans text-[11px] text-[#F8FAFC] mt-2 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {selectedSize} ready to dispatch ({product.sizesStock[selectedSize]} pairs in lab)
                  </span>
                </p>
              )}
            </div>

            {/* Only solid black buy button on PDP */}
            <button
              onClick={handleAddToCart}
              className="rounded-none w-full py-4 bg-[#FFFFFF] text-[#040B16] hover:opacity-85 font-sans font-medium text-sm tracking-wider uppercase flex items-center justify-center gap-2 transition-opacity"
            >
              <ShoppingBag className="tabular-nums w-4 h-4" />
              <span>ADD TO BAG — {formatInr(product.priceInr)}</span>
            </button>

            {/* Guarantees */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-[#0B1525] border border-[#F0D58A]/20 flex items-center gap-2.5 text-xs text-[#F8FAFC]">
                <Truck className="w-4 h-4 text-[#F8FAFC] shrink-0" />
                <span>Free express shipping above ₹15,000</span>
              </div>
              <div className="p-3 bg-[#0B1525] border border-[#F0D58A]/20 flex items-center gap-2.5 text-xs text-[#F8FAFC]">
                <ShieldCheck className="w-4 h-4 text-[#F8FAFC] shrink-0" />
                <span>Authenticity NFC chip embedded</span>
              </div>
            </div>

            {/* Specifications & Materials */}
            <div className="bg-[#0B1525] border border-[#F0D58A]/20 p-5 space-y-4">
              <h3 className="font-sans text-xs uppercase tracking-widest text-[#F8FAFC]">
                Technical Specifications
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="border-b border-[#F0D58A]/20 pb-2">
                    <div className="font-sans text-[10px] text-[#CBD5E1] uppercase">{k}</div>
                    <div className="text-[#F8FAFC] mt-0.5">{v}</div>
                  </div>
                ))}
              </div>
              <div>
                <div className="font-sans text-[10px] text-[#CBD5E1] uppercase mb-1">
                  Materials Breakdown
                </div>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">{product.materialsInfo}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-16 pt-12 border-t border-[#F0D58A]/20">
          <h2 className="font-sans font-medium text-2xl text-[#F8FAFC] mb-6">
            VERIFIED REVIEWS ({product.reviews.length})
          </h2>
          {product.reviews.length === 0 ? (
            <p className="text-sm text-[#CBD5E1]">
              No reviews yet for this silhouette. Be the first to wear-test it.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {product.reviews.map((rev) => (
                <div key={rev.id} className="p-5 bg-[#0B1525] border border-[#F0D58A]/20">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#F0D58A] text-[#F8FAFC]" />
                      ))}
                    </div>
                    <span className="font-sans text-[10px] text-[#CBD5E1]">
                      {rev.size} • {rev.date}
                    </span>
                  </div>
                  <h4 className="font-sans font-medium text-[#F8FAFC]">{rev.title}</h4>
                  <p className="text-sm text-[#CBD5E1] mt-1.5">{rev.comment}</p>
                  <p className="font-sans text-[11px] text-[#CBD5E1] mt-3">{rev.author}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#F0D58A]/20">
            <h2 className="font-sans font-medium text-2xl text-[#F8FAFC] mb-6">
              RELATED LAB MODELS
            </h2>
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
        <div className="fixed inset-0 z-[80] bg-[#02060D]/75 flex items-center justify-center p-4">
          <div className="bg-[#0B1525] border border-[#F0D58A]/20 max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-sans font-medium text-lg text-[#F8FAFC]">AEROX UK SIZE GUIDE</h3>
              <button
                onClick={() => setShowSizeGuide(false)}
                className="rounded-none p-1.5 border border-[#F0D58A]/20 text-[#F8FAFC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#CBD5E1] mb-4">
              True-to-size performance fit. For wider feet on Futuristic Running models, consider
              sizing up 1 UK size.
            </p>
            <div className="grid grid-cols-3 text-xs font-sans border border-[#F0D58A]/20">
              <div className="bg-[#040B16] p-2.5 text-[#F8FAFC] font-medium">UK</div>
              <div className="bg-[#040B16] p-2.5 text-[#F8FAFC] font-medium">EU</div>
              <div className="bg-[#040B16] p-2.5 text-[#F8FAFC] font-medium">CM</div>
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
                  <div className="p-2 border-t border-[#F0D58A]/20 text-[#F8FAFC]">{uk}</div>
                  <div className="p-2 border-t border-[#F0D58A]/20 text-[#CBD5E1]">{eu}</div>
                  <div className="p-2 border-t border-[#F0D58A]/20 text-[#CBD5E1]">{cm} cm</div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
