import React, { useEffect, useState } from 'react';
import {
  RotateCcw,
  Bookmark,
  ShoppingCart,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { ShoeColorConfig, ShoeMaterial, UK_SIZES } from '../../types';
import { formatInr } from '../../utils/format';
import { CameraAngle } from '../3d/SneakerCanvas';
import { RealisticShoeStage } from '../3d/RealisticShoeStage';
import { ShoeThumbnail3D } from '../common/ShoeThumbnail3D';
import { MagneticButton } from '../common/MagneticButton';

const MATERIALS: { id: ShoeMaterial; label: string; tag: string }[] = [
  { id: 'carbon-mesh', label: 'Carbon Mesh', tag: '2x2 Weave' },
  { id: 'matte-leather', label: 'Matte Leather', tag: 'Full Grain' },
  { id: 'engineered-knit', label: 'Knit', tag: '4D Seamless' },
  { id: 'ballistic-nylon', label: 'Ballistic', tag: 'Ripstop' },
];

const SWATCH_COLORS = [
  { hex: '#FF5500', name: 'Electric Orange' },
  { hex: '#C9CDD4', name: 'Metallic Silver' },
  { hex: '#18181D', name: 'Obsidian Black' },
  { hex: '#B6FF00', name: 'Cyber Lime' },
  { hex: '#F4F4F5', name: 'Ghost White' },
  { hex: '#2563EB', name: 'Cobalt Pulse' },
];

type PartKey = 'upper' | 'sole' | 'laces' | 'logo' | 'heel' | 'sidePanel';

const PART_ROWS: { key: PartKey; label: string }[] = [
  { key: 'upper', label: 'UPPER' },
  { key: 'sole', label: 'SOLE' },
  { key: 'laces', label: 'LACES' },
  { key: 'logo', label: 'LOGO' },
  { key: 'heel', label: 'HEEL' },
  { key: 'sidePanel', label: 'SIDE PANEL' },
];

const ANGLES: { id: CameraAngle; label: string }[] = [
  { id: 'side', label: 'SIDE' },
  { id: 'top', label: 'TOP' },
  { id: 'heel', label: 'HEEL' },
  { id: 'sole', label: 'SOLE' },
];

export const CustomizerStudio: React.FC = () => {
  const {
    products,
    customizerProductId,
    addToCart,
    saveDesign,
    savedDesigns,
    deleteDesign,
    notify,
  } = useStore();

  const [selectedProductId, setSelectedProductId] = useState(customizerProductId || products[0]?.id);
  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const [config, setConfig] = useState<ShoeColorConfig>(product.defaultConfig);
  const [angle, setAngle] = useState<CameraAngle>('hero');
  const [activePart, setActivePart] = useState<PartKey | null>('upper');
  const [showCallouts, setShowCallouts] = useState(true);
  const [selectedSize, setSelectedSize] = useState<string>('UK 8');
  const [designName, setDesignName] = useState('');
  const [showLocker, setShowLocker] = useState(false);

  useEffect(() => {
    if (customizerProductId) {
      setSelectedProductId(customizerProductId);
    }
  }, [customizerProductId]);

  useEffect(() => {
    setConfig(product.defaultConfig);
  }, [product.id]);

  const updatePartColor = (part: PartKey, hex: string) => {
    setActivePart(part);
    setConfig((prev) => ({ ...prev, [part]: hex }));
  };

  const applyOverallTint = (hex: string) => {
    setConfig((prev) => ({
      ...prev,
      upper: hex,
      heel: hex,
      sidePanel: hex === '#18181D' ? '#C9CDD4' : hex,
    }));
  };

  const handleReset = () => {
    setConfig(product.defaultConfig);
    setAngle('hero');
    notify('Reset to factory lab spec', 'info');
  };

  const handleSave = () => {
    saveDesign(
      designName || `${product.name} Custom`,
      product.id,
      product.silhouette,
      config
    );
    setDesignName('');
  };

  const customPrice = product.priceInr + 1500;

  const handleAddCustomToCart = () => {
    addToCart({
      productId: product.id,
      name: `${product.name} // CUSTOM`,
      priceInr: customPrice,
      size: selectedSize,
      quantity: 1,
      config,
      silhouette: product.silhouette,
      isCustom: true,
      customLabel: `${config.material.toUpperCase()} BESPOKE`,
    });
  };

  return (
    <section className="min-h-screen pt-20 pb-14 lab-grid relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Studio Telemetry Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#FF5500] uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-[#B6FF00] animate-pulse" />
              <span>360° ORBIT ACTIVE • REAL-TIME 3D PREVIEW</span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white mt-1">
              CUSTOMISE YOUR PAIR
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={product.id}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="bg-[#121218] border border-white/15 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#FF5500]"
              aria-label="Select base sneaker model"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  BASE: {p.name} ({formatInr(p.priceInr)})
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowCallouts((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-300"
            >
              {showCallouts ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showCallouts ? 'HIDE TAGS' : 'SHOW TAGS'}</span>
            </button>

            <button
              onClick={() => setShowLocker((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-[#B6FF00]"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>LOCKER ({savedDesigns.length})</span>
            </button>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 3D Viewport */}
          <div className="lg:col-span-8 relative min-h-[480px] sm:min-h-[600px] rounded-2xl border border-white/10 bg-[#07070A] overflow-hidden flex flex-col justify-between">
            <div className="flex-1 w-full h-[460px] sm:h-[540px]">
              <RealisticShoeStage
                image={product.fallbackImage}
                angleImages={product.angleImages}
                name={product.name}
                config={config}
                defaultConfig={product.defaultConfig}
                silhouette={product.silhouette}
                angle={angle}
                onAngleChange={setAngle}
                showCallouts={showCallouts}
                activePart={activePart}
                onSelectPart={(p) => setActivePart(p as PartKey)}
                accentColor={config.sole}
              />
            </div>

            {/* Bottom Angle Switcher with Real Photo Thumbnails */}
            <div className="p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] bg-black/60 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAngle('hero')}
                  className={`px-3 py-2 rounded-xl text-[11px] font-mono border transition-all ${
                    angle === 'hero'
                      ? 'bg-[#FF5500] text-black border-[#FF5500] font-bold shadow-[0_0_16px_rgba(255,85,0,0.4)]'
                      : 'bg-white/5 text-zinc-300 border-white/10 hover:border-white/30'
                  }`}
                >
                  3/4 HERO
                </button>
                {ANGLES.map((a) => {
                  const thumb =
                    product.angleImages?.[a.id as keyof typeof product.angleImages] ||
                    product.fallbackImage;
                  return (
                    <button
                      key={a.id}
                      onClick={() => setAngle(a.id)}
                      className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all min-w-[62px] ${
                        angle === a.id
                          ? 'border-[#FF5500] bg-[#FF5500]/15 shadow-[0_0_14px_rgba(255,85,0,0.3)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                      }`}
                    >
                      <ShoeThumbnail3D
                        config={config}
                        fallbackImage={thumb}
                        angle={a.id as 'side' | 'top' | 'heel' | 'sole'}
                        className="w-12 h-8 rounded-md"
                      />
                      <span
                        className={`text-[10px] font-mono ${
                          angle === a.id ? 'text-[#FF5500] font-bold' : 'text-zinc-300'
                        }`}
                      >
                        {a.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[10px] text-zinc-500 hidden sm:inline">
                LIVE PIXEL RECOLOR • CLICK CALLOUTS
              </span>
            </div>
          </div>

          {/* Right Control Panel */}
          <div className="lg:col-span-4 glass-panel-bright rounded-2xl p-5 flex flex-col justify-between gap-5">
            <div>
              <div className="border-b border-white/10 pb-3 mb-4">
                <p className="font-mono text-[11px] text-zinc-400 tracking-widest uppercase">
                  AEROX LAB // CUSTOM STUDIO
                </p>
                <p className="font-grotesk font-bold text-lg text-white mt-0.5">
                  {product.name} CUSTOM
                </p>
              </div>

              {/* 01 / MATERIAL */}
              <div className="mb-5">
                <p className="font-mono text-[11px] text-zinc-400 tracking-widest mb-2.5">
                  01 / MATERIAL
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {MATERIALS.map((mat) => {
                    const selected = config.material === mat.id;
                    return (
                      <button
                        key={mat.id}
                        onClick={() => setConfig((c) => ({ ...c, material: mat.id }))}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          selected
                            ? 'border-[#FF5500] bg-[#FF5500]/10'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                        }`}
                      >
                        <div className="text-xs font-medium text-white">{mat.label}</div>
                        <div className="text-[10px] font-mono text-zinc-400">{mat.tag}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 02 / COMPONENT COLOR */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2.5">
                  <p className="font-mono text-[11px] text-zinc-400 tracking-widest">
                    02 / COMPONENT COLOR
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-zinc-500">ALL:</span>
                    {['#18181D', '#FF5500', '#B6FF00', '#C9CDD4'].map((hex) => (
                      <button
                        key={hex}
                        onClick={() => applyOverallTint(hex)}
                        className="w-3.5 h-3.5 rounded-full border border-white/30 hover:scale-125 transition-transform"
                        style={{ backgroundColor: hex }}
                        title="Apply overall shoe colorway"
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {PART_ROWS.map((row) => (
                    <div
                      key={row.key}
                      onClick={() => setActivePart(row.key)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                        activePart === row.key ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="font-mono text-[11px] text-zinc-300">{row.label}</span>
                      <div className="flex items-center gap-2">
                        {SWATCH_COLORS.map((swatch) => {
                          const isSelected = config[row.key].toLowerCase() === swatch.hex.toLowerCase();
                          return (
                            <button
                              key={swatch.hex}
                              onClick={(e) => {
                                e.stopPropagation();
                                updatePartColor(row.key, swatch.hex);
                              }}
                              title={`${row.label}: ${swatch.name}`}
                              className={`w-5 h-5 rounded-full transition-transform ${
                                isSelected
                                  ? 'ring-2 ring-white ring-offset-2 ring-offset-[#14141A] scale-110'
                                  : 'border border-white/20 hover:scale-110'
                              }`}
                              style={{ backgroundColor: swatch.hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SIZE SELECTOR */}
              <div className="mb-4">
                <p className="font-mono text-[11px] text-zinc-400 tracking-widest mb-2">
                  03 / SELECT SIZE (UK)
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {UK_SIZES.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`py-1.5 rounded-lg text-[11px] font-mono border transition-all ${
                        selectedSize === sz
                          ? 'bg-white text-black border-white font-semibold'
                          : 'bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/30'
                      }`}
                    >
                      {sz.replace('UK ', '')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={designName}
                  onChange={(e) => setDesignName(e.target.value)}
                  placeholder="Name your design (optional)..."
                  className="flex-1 bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#FF5500]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleReset}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-200 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>RESET</span>
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-[#B6FF00] transition-colors"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>SAVE DESIGN</span>
                </button>
              </div>

              <MagneticButton
                onClick={handleAddCustomToCart}
                className="w-full py-3.5 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1f] text-black font-grotesk font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(255,85,0,0.35)]"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>ADD TO CART — {formatInr(customPrice)}</span>
              </MagneticButton>
            </div>
          </div>
        </div>

        {/* Saved Designs Locker */}
        {showLocker && (
          <div className="mt-8 glass-panel rounded-2xl p-6">
            <h3 className="font-grotesk font-bold text-lg text-white mb-4">
              SAVED LAB DESIGNS ({savedDesigns.length})
            </h3>
            {savedDesigns.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No saved designs yet. Customise your sneaker above and click SAVE DESIGN.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {savedDesigns.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-grotesk font-semibold text-sm text-white">{d.name}</p>
                      <p className="font-mono text-[11px] text-zinc-400 uppercase mt-0.5">
                        {d.config.material}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2">
                        {[d.config.upper, d.config.sole, d.config.sidePanel, d.config.laces].map(
                          (c, idx) => (
                            <span
                              key={idx}
                              className="w-3.5 h-3.5 rounded-full border border-white/20"
                              style={{ backgroundColor: c }}
                            />
                          )
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setSelectedProductId(d.productId);
                          setConfig(d.config);
                          notify(`Loaded "${d.name}" into 3D Studio`, 'info');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#FF5500] text-black text-xs font-mono font-semibold"
                      >
                        LOAD
                      </button>
                      <button
                        onClick={() => deleteDesign(d.id)}
                        className="p-1.5 rounded-lg bg-white/5 text-zinc-400 hover:text-red-400"
                        aria-label="Delete saved design"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
