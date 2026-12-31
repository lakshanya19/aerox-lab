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
    if (customizerProductId) setSelectedProductId(customizerProductId);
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
    <section className="min-h-screen pt-20 pb-14 bg-[#040B16] text-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="font-sans text-[11px] text-[#CBD5E1] uppercase tracking-widest">
              AEROX LAB // CUSTOM STUDIO
            </p>
            <h1 className="font-sans font-medium text-2xl sm:text-3xl text-[#F8FAFC] mt-1">
              CUSTOMISE YOUR PAIR
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={product.id}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="rounded-none bg-[#0B1525] border border-[#F0D58A]/20 px-3.5 py-2 text-xs font-sans text-[#F8FAFC] focus:outline-none focus:border-[#F0D58A]"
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
              className="rounded-none flex items-center gap-1.5 px-3 py-2 bg-[#0B1525] border border-[#F0D58A]/20 hover:border-[#F0D58A] text-xs font-sans text-[#F8FAFC]"
            >
              {showCallouts ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showCallouts ? 'HIDE TAGS' : 'SHOW TAGS'}</span>
            </button>

            <button
              onClick={() => setShowLocker((v) => !v)}
              className="rounded-none flex items-center gap-1.5 px-3 py-2 bg-[#0B1525] border border-[#F0D58A]/20 hover:border-[#F0D58A] text-xs font-sans text-[#F8FAFC]"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>LOCKER ({savedDesigns.length})</span>
            </button>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Viewport — transparent cut-out directly on page background */}
          <div className="lg:col-span-8 relative min-h-[480px] sm:min-h-[600px] flex flex-col justify-between">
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
              />
            </div>

            <div className="p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0D58A]/20">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAngle('hero')}
                  className={`rounded-none px-3 py-2 text-[11px] font-sans border transition-colors ${
                    angle === 'hero'
                      ? 'border-[#F0D58A] text-[#F8FAFC] font-medium'
                      : 'border-[#F0D58A]/20 text-[#CBD5E1] hover:text-[#F8FAFC]'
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
                      className={`rounded-none flex flex-col items-center gap-1 p-1.5 border transition-colors min-w-[62px] ${
                        angle === a.id
                          ? 'border-[#F0D58A] bg-[#040B16]'
                          : 'border-[#F0D58A]/20 bg-[#0B1525] hover:border-[#F0D58A]'
                      }`}
                    >
                      <ShoeThumbnail3D
                        config={config}
                        fallbackImage={thumb}
                        angle={a.id as 'side' | 'top' | 'heel' | 'sole'}
                        className="w-12 h-8"
                        contactShadow={false}
                      />
                      <span
                        className={`text-[10px] font-sans ${
                          angle === a.id ? 'text-[#F8FAFC] font-medium' : 'text-[#CBD5E1]'
                        }`}
                      >
                        {a.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="font-sans text-[10px] text-[#CBD5E1] hidden sm:inline">
                CLICK CALLOUTS TO CUSTOMISE
              </span>
            </div>
          </div>

          {/* Right Control Panel */}
          <div className="lg:col-span-4 bg-[#0B1525] border border-[#F0D58A]/20 p-5 flex flex-col justify-between gap-5">
            <div>
              <div className="border-b border-[#F0D58A]/20 pb-3 mb-4">
                <p className="font-sans text-[11px] text-[#CBD5E1] tracking-widest uppercase">
                  AEROX LAB // CUSTOM STUDIO
                </p>
                <p className="font-sans font-medium text-lg text-[#F8FAFC] mt-0.5">
                  {product.name} CUSTOM
                </p>
              </div>

              {/* 01 / MATERIAL */}
              <div className="mb-5">
                <p className="font-sans text-[11px] text-[#CBD5E1] tracking-widest mb-2.5">
                  01 / MATERIAL
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {MATERIALS.map((mat) => {
                    const selected = config.material === mat.id;
                    return (
                      <button
                        key={mat.id}
                        onClick={() => setConfig((c) => ({ ...c, material: mat.id }))}
                        className={`rounded-none p-2.5 border text-left transition-colors ${
                          selected
                            ? 'border-[#F0D58A] border-2 bg-[#040B16]'
                            : 'border-[#F0D58A]/20 bg-[#0B1525] hover:border-[#F0D58A]'
                        }`}
                      >
                        <div className="text-xs font-medium text-[#F8FAFC]">{mat.label}</div>
                        <div className="text-[10px] font-sans text-[#CBD5E1]">{mat.tag}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 02 / COMPONENT COLOR */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2.5">
                  <p className="font-sans text-[11px] text-[#CBD5E1] tracking-widest">
                    02 / COMPONENT COLOR
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-sans text-[#CBD5E1]">ALL:</span>
                    {['#18181D', '#FF5500', '#B6FF00', '#C9CDD4'].map((hex) => (
                      <button
                        key={hex}
                        onClick={() => applyOverallTint(hex)}
                        className="rounded-none w-3.5 h-3.5 border border-[rgba(11,11,11,0.25)]"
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
                      className={`flex items-center justify-between px-2.5 py-1.5 cursor-pointer ${
                        activePart === row.key ? 'bg-[#040B16]' : 'hover:bg-[#040B16]/60'
                      }`}
                    >
                      <span className="font-sans text-[11px] text-[#F8FAFC]">{row.label}</span>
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
                              className={`rounded-none w-5 h-5 transition-transform ${
                                isSelected
                                  ? 'ring-2 ring-[#0B0B0B] ring-offset-1 ring-offset-white'
                                  : 'border border-[#FFFFFF]/25'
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
                <p className="font-sans text-[11px] text-[#CBD5E1] tracking-widest mb-2">
                  03 / SELECT SIZE (UK)
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {UK_SIZES.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`rounded-none py-1.5 text-[11px] font-sans border transition-colors ${
                        selectedSize === sz
                          ? 'border-[#F0D58A] border-2 bg-[#040B16] text-[#F8FAFC] font-medium'
                          : 'border-[#F0D58A]/20 bg-[#0B1525] text-[#F8FAFC] hover:border-[#F0D58A]'
                      }`}
                    >
                      {sz.replace('UK ', '')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-3 border-t border-[#F0D58A]/20">
              <input
                type="text"
                value={designName}
                onChange={(e) => setDesignName(e.target.value)}
                placeholder="Name your design (optional)..."
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleReset}
                  className="rounded-none flex items-center justify-center gap-1.5 py-2.5 border border-[#F0D58A]/20 hover:border-[#F0D58A] text-xs font-sans text-[#F8FAFC]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>RESET</span>
                </button>
                <button
                  onClick={handleSave}
                  className="rounded-none flex items-center justify-center gap-1.5 py-2.5 border border-[#F0D58A]/20 hover:border-[#F0D58A] text-xs font-sans text-[#F8FAFC]"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>SAVE DESIGN</span>
                </button>
              </div>

              {/* Only solid black buy button in studio */}
              <button
                onClick={handleAddCustomToCart}
                className="rounded-none w-full py-3.5 bg-[#FFFFFF] text-[#040B16] hover:opacity-85 font-sans font-medium text-xs tracking-widest uppercase flex items-center justify-center gap-2 transition-opacity"
              >
                <ShoppingCart className="tabular-nums w-4 h-4" />
                <span>ADD TO CART — {formatInr(customPrice)}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Saved Designs Locker */}
        {showLocker && (
          <div className="mt-8 bg-[#0B1525] border border-[#F0D58A]/20 p-6">
            <h3 className="font-sans font-medium text-lg text-[#F8FAFC] mb-4">
              SAVED LAB DESIGNS ({savedDesigns.length})
            </h3>
            {savedDesigns.length === 0 ? (
              <p className="text-sm text-[#CBD5E1]">
                No saved designs yet. Customise your sneaker above and click SAVE DESIGN.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {savedDesigns.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 bg-[#040B16] border border-[#F0D58A]/20 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-sans font-medium text-sm text-[#F8FAFC]">{d.name}</p>
                      <p className="font-sans text-[11px] text-[#CBD5E1] uppercase mt-0.5">
                        {d.config.material}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2">
                        {[d.config.upper, d.config.sole, d.config.sidePanel, d.config.laces].map(
                          (c, idx) => (
                            <span
                              key={idx}
                              className="w-3.5 h-3.5 border border-[#FFFFFF]/25"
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
                          notify(`Loaded "${d.name}" into Studio`, 'info');
                        }}
                        className="rounded-none px-3 py-1.5 border border-[#F0D58A] text-[#F8FAFC] text-xs font-sans font-medium"
                      >
                        LOAD
                      </button>
                      <button
                        onClick={() => deleteDesign(d.id)}
                        className="rounded-none p-1.5 text-[#CBD5E1] hover:text-[#F8FAFC]"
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
