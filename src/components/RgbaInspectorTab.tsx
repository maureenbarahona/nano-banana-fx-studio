import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Grid2X2,
  ImagePlus,
  Layers,
  ScanEye,
  Sparkles,
  ZoomIn,
} from 'lucide-react';

interface PresetAsset {
  id: string;
  name: string;
  subtitle: string;
  src: string;
}

const PRESET_ASSETS: PresetAsset[] = [
  {
    id: 'mascota',
    name: 'Mascota Espacial 3D',
    subtitle: 'mascota-rgba.png · Sticker troquelado 1:1',
    src: './assets/mascota-rgba.png',
  },
  {
    id: 'bolsa',
    name: 'Bolsa Café Copán Cutout',
    subtitle: 'bolsa-cutout.png · Recorte de producto 1:1',
    src: './assets/bolsa-cutout.png',
  },
];

type BackdropMode = 'checkerboard' | 'color';

interface SwatchOption {
  id: string;
  label: string;
  mode: BackdropMode;
  hex?: string;
}

const BACKDROPS: SwatchOption[] = [
  { id: 'checker', label: 'Ajedrezado', mode: 'checkerboard' },
  { id: 'dark', label: 'Oscuro', mode: 'color', hex: '#0B0F19' },
  { id: 'light', label: 'Blanco', mode: 'color', hex: '#F8FAFC' },
  { id: 'copper', label: 'Cobre', mode: 'color', hex: '#D96B38' },
  { id: 'emerald', label: 'Esmeralda', mode: 'color', hex: '#10B981' },
];

interface AlphaStats {
  width: number;
  height: number;
  transparentPct: number;
  semiTransparentPct: number;
  opaquePct: number;
  hasAlpha: boolean;
}

export const RgbaInspectorTab: React.FC = () => {
  const [selectedAssetId, setSelectedAssetId] = useState<string>('mascota');
  const [customAsset, setCustomAsset] = useState<PresetAsset | null>(null);
  const [backdropMode, setBackdropMode] = useState<BackdropMode>('checkerboard');
  const [backdropHex, setBackdropHex] = useState<string>('#2B4CFF');
  const [zoom, setZoom] = useState<number>(100);
  const [showDropShadow, setShowDropShadow] = useState<boolean>(false);
  const [showAlphaMask, setShowAlphaMask] = useState<boolean>(false);
  const [stats, setStats] = useState<AlphaStats | null>(null);
  const [alphaMaskUrl, setAlphaMaskUrl] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allAssets = customAsset ? [...PRESET_ASSETS, customAsset] : PRESET_ASSETS;
  const activeAsset =
    allAssets.find((asset) => asset.id === selectedAssetId) ?? PRESET_ASSETS[0];

  // Clean up object URL on unmount or custom asset replacement
  useEffect(() => {
    return () => {
      if (customAsset?.src.startsWith('blob:')) {
        URL.revokeObjectURL(customAsset.src);
      }
    };
  }, [customAsset]);

  // Analyze real RGBA pixel data on an offscreen canvas whenever activeAsset changes
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;

      // Downsample slightly only for mask preview/speed if gigantic, keep full accuracy up to 1024px
      const sampleScale = Math.min(1, 1024 / Math.max(w, h));
      const sw = Math.max(1, Math.round(w * sampleScale));
      const sh = Math.max(1, Math.round(h * sampleScale));

      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.clearRect(0, 0, sw, sh);
      ctx.drawImage(img, 0, 0, sw, sh);
      const imageData = ctx.getImageData(0, 0, sw, sh);
      const data = imageData.data;

      let transparent = 0;
      let opaque = 0;
      let semi = 0;
      const total = sw * sh;

      // Also build grayscale alpha mask visualization
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = sw;
      maskCanvas.height = sh;
      const maskCtx = maskCanvas.getContext('2d');
      const maskData = maskCtx ? maskCtx.createImageData(sw, sh) : null;

      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a === 0) transparent++;
        else if (a === 255) opaque++;
        else semi++;

        if (maskData) {
          maskData.data[i] = a;
          maskData.data[i + 1] = a;
          maskData.data[i + 2] = a;
          maskData.data[i + 3] = 255;
        }
      }

      if (maskCtx && maskData) {
        maskCtx.putImageData(maskData, 0, 0);
        setAlphaMaskUrl(maskCanvas.toDataURL('image/png'));
      }

      setStats({
        width: w,
        height: h,
        transparentPct: Math.round((transparent / total) * 1000) / 10,
        semiTransparentPct: Math.round((semi / total) * 1000) / 10,
        opaquePct: Math.round((opaque / total) * 1000) / 10,
        hasAlpha: transparent > 0 || semi > 0,
      });
    };
    img.src = activeAsset.src;

    return () => {
      cancelled = true;
    };
  }, [activeAsset.src]);

  const handleFileUpload = (file: File | null | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    const uploaded: PresetAsset = {
      id: 'custom-upload',
      name: file.name,
      subtitle: `${(file.size / 1024).toFixed(1)} KB · Archivo local`,
      src: url,
    };
    setCustomAsset(uploaded);
    setSelectedAssetId(uploaded.id);
    setShowAlphaMask(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    handleFileUpload(e.dataTransfer.files?.[0]);
  };

  const activeHexDisplay =
    backdropMode === 'checkerboard' ? 'CHECKER' : backdropHex.toUpperCase();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[Montserrat] text-xl font-bold tracking-tight text-white sm:text-2xl">
            Inspector de Transparencia Nativa (PNG RGBA)
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Prueba los recortes con canal alfa sobre cualquier fondo sólido, patrón ajedrezado o color HEX personalizado.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/webp,image/*"
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#10B981]/40 bg-[#10B981]/15 px-4 py-2.5 text-sm font-medium text-emerald-200 transition hover:bg-[#10B981]/25 cursor-pointer"
          >
            <ImagePlus className="h-4 w-4 text-[#10B981]" />
            <span>Subir PNG propio</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-4 lg:col-span-4">
          {/* Asset Selector */}
          <div className="studio-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                1. Activo RGBA a inspeccionar
              </p>
              <Layers className="h-4 w-4 text-slate-500" />
            </div>

            <div className="space-y-2">
              {allAssets.map((asset) => {
                const active = asset.id === activeAsset.id;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setSelectedAssetId(asset.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#D96B38] bg-[#D96B38]/12'
                        : 'border-slate-400/15 bg-[#0B0F19]/60 hover:border-slate-400/35'
                    }`}
                  >
                    <div className="checkerboard-bg flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-400/20 p-1">
                      <img
                        src={asset.src}
                        alt={asset.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {asset.name}
                      </p>
                      <p className="truncate text-xs text-slate-400">{asset.subtitle}</p>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-[#D96B38]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Backdrop Controls */}
          <div className="studio-card rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                2. Fondo del lienzo
              </p>
              <span className="rounded-md bg-[#0B0F19] px-2 py-0.5 font-mono text-xs text-slate-300 border border-slate-400/20">
                {activeHexDisplay}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
              {BACKDROPS.map((bg) => {
                const isSelected =
                  bg.mode === 'checkerboard'
                    ? backdropMode === 'checkerboard'
                    : backdropMode === 'color' &&
                      backdropHex.toLowerCase() === bg.hex?.toLowerCase();

                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => {
                      setBackdropMode(bg.mode);
                      if (bg.hex) setBackdropHex(bg.hex);
                    }}
                    className={`flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-medium transition sm:gap-2.5 sm:px-3 cursor-pointer ${
                      isSelected
                        ? 'border-white bg-white/10 text-white'
                        : 'border-slate-400/15 bg-[#0B0F19]/60 text-slate-300 hover:border-slate-400/40'
                    }`}
                  >
                    {bg.mode === 'checkerboard' ? (
                      <span className="checkerboard-bg h-5 w-5 shrink-0 rounded-md border border-slate-400/40" />
                    ) : (
                      <span
                        className="h-5 w-5 shrink-0 rounded-md border border-white/25"
                        style={{ backgroundColor: bg.hex }}
                      />
                    )}
                    <span className="truncate">{bg.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom HEX Color Picker */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-400/20 bg-[#0B0F19]/80 px-3 py-2.5">
              <label
                htmlFor="rgba-custom-color"
                className="text-xs font-medium text-slate-300"
              >
                Color HEX personalizado
              </label>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-slate-300">
                  {backdropHex.toUpperCase()}
                </span>
                <input
                  id="rgba-custom-color"
                  type="color"
                  value={backdropHex}
                  onChange={(e) => {
                    setBackdropMode('color');
                    setBackdropHex(e.target.value);
                  }}
                  className="h-8 w-10 cursor-pointer rounded-lg border border-slate-400/30 bg-transparent p-0.5"
                />
              </div>
            </div>
          </div>

          {/* Real-time Alpha Telemetry */}
          <div className="studio-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Telemetría del canal Alfa
              </p>
              <ScanEye className="h-4 w-4 text-[#10B981]" />
            </div>

            {stats ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Estado RGBA</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      stats.hasAlpha
                        ? 'bg-[#10B981]/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {stats.hasAlpha ? 'Alfa transparente real ✓' : 'Sin píxeles transparentes'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="min-w-0 rounded-xl bg-[#0B0F19]/80 p-2 border border-slate-400/15">
                    <p className="font-mono text-sm font-bold text-[#10B981]">
                      {stats.transparentPct}%
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-slate-400 sm:text-[11px]">
                      Transparente
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-[#0B0F19]/80 p-2 border border-slate-400/15">
                    <p className="font-mono text-sm font-bold text-[#2B4CFF]">
                      {stats.semiTransparentPct}%
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-slate-400 sm:text-[11px]">
                      Antialias
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-[#0B0F19]/80 p-2 border border-slate-400/15">
                    <p className="font-mono text-sm font-bold text-slate-100">
                      {stats.opaquePct}%
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-slate-400 sm:text-[11px]">
                      Opaco
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-400">
                  Resolución nativa:{' '}
                  <span className="font-mono text-slate-200">
                    {stats.width} × {stats.height} px
                  </span>
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Analizando píxeles RGBA...</p>
            )}
          </div>
        </div>

        {/* Right Interactive Stage */}
        <div className="studio-card flex flex-col rounded-2xl p-4 lg:col-span-8">
          {/* Toolbar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Grid2X2 className="h-4 w-4 text-[#D96B38]" />
              <span className="font-semibold text-white">{activeAsset.name}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <ZoomIn className="h-3.5 w-3.5 text-slate-400" />
                <input
                  type="range"
                  min={50}
                  max={160}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="studio-range w-24"
                />
                <span className="w-10 font-mono text-right text-slate-200">{zoom}%</span>
              </label>

              <button
                type="button"
                onClick={() => setShowDropShadow((v) => !v)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  showDropShadow
                    ? 'border-[#D96B38] bg-[#D96B38]/20 text-orange-200'
                    : 'border-slate-400/20 bg-[#0B0F19] text-slate-300 hover:border-slate-300/40'
                }`}
              >
                Sombra UI
              </button>

              <button
                type="button"
                onClick={() => setShowAlphaMask((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  showAlphaMask
                    ? 'border-[#2B4CFF] bg-[#2B4CFF]/25 text-blue-200'
                    : 'border-slate-400/20 bg-[#0B0F19] text-slate-300 hover:border-slate-300/40'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Mapa Alfa</span>
              </button>
            </div>
          </div>

          {/* Canvas Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={handleDrop}
            style={
              showAlphaMask
                ? { backgroundColor: '#000000' }
                : backdropMode === 'color'
                  ? { backgroundColor: backdropHex }
                  : undefined
            }
            className={`relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden rounded-xl border p-4 transition-all sm:min-h-[480px] ${
              !showAlphaMask && backdropMode === 'checkerboard' ? 'checkerboard-bg' : ''
            } ${
              isDraggingFile
                ? 'border-[#10B981] ring-4 ring-[#10B981]/30'
                : 'border-slate-400/20'
            }`}
          >
            <img
              src={showAlphaMask && alphaMaskUrl ? alphaMaskUrl : activeAsset.src}
              alt={activeAsset.name}
              style={{
                transform: `scale(${zoom / 100})`,
                filter:
                  showDropShadow && !showAlphaMask
                    ? 'drop-shadow(0 20px 30px rgba(0, 0, 0, 0.55))'
                    : 'none',
              }}
              className="max-h-[420px] max-w-[85%] object-contain transition-transform duration-150 select-none"
            />

            {isDraggingFile && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0B0F19]/80 backdrop-blur-sm">
                <div className="rounded-2xl border-2 border-dashed border-[#10B981] px-8 py-6 text-center">
                  <ImagePlus className="mx-auto h-8 w-8 text-[#10B981]" />
                  <p className="mt-2 font-[Montserrat] text-base font-bold text-white">
                    Suelta tu PNG aquí para inspeccionar su canal alfa
                  </p>
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute right-3 bottom-3 left-3 rounded-lg border border-white/10 bg-[#0B0F19]/80 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur-md sm:right-auto">
              {showAlphaMask
                ? 'Visualizando máscara alfa pura (blanco = opaco, negro = transparente)'
                : 'Arrastra y suelta cualquier PNG sobre el lienzo para inspeccionarlo'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
