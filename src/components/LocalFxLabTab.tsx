import React, { useEffect, useRef, useState } from 'react';
import {
  Contrast,
  Download,
  ImagePlus,
  Palette,
  RotateCcw,
  Sparkles,
  Sticker,
} from 'lucide-react';

interface DuotonePreset {
  id: string;
  label: string;
  darkHex: string;
  lightHex: string;
}

const DUOTONE_PRESETS: DuotonePreset[] = [
  { id: 'copper', label: 'Cobre Nocturno', darkHex: '#0B0F19', lightHex: '#D96B38' },
  { id: 'cobalt', label: 'Cobalto Neón', darkHex: '#0B0F19', lightHex: '#2B4CFF' },
  { id: 'emerald', label: 'Esmeralda Estudio', darkHex: '#0B0F19', lightHex: '#10B981' },
  { id: 'brand-split', label: 'Cobalto + Cobre', darkHex: '#2B4CFF', lightHex: '#D96B38' },
];

const NEON_COLORS = [
  { label: 'Cobre', hex: '#D96B38' },
  { label: 'Cobalto', hex: '#2B4CFF' },
  { label: 'Esmeralda', hex: '#10B981' },
];

const QUICK_SOURCES = [
  { label: 'Producto Base', src: './assets/producto-base.png' },
  { label: 'Producto Neón', src: './assets/producto-editado-neon.png' },
  { label: 'Bolsa RGBA', src: './assets/bolsa-cutout.png' },
  { label: 'Mascota RGBA', src: './assets/mascota-rgba.png' },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export const LocalFxLabTab: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string>('./assets/producto-base.png');
  const [sourceLabel, setSourceLabel] = useState<string>('producto-base.png');
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [imageHasAlpha, setImageHasAlpha] = useState<boolean>(false);

  // FX States
  const [duotoneEnabled, setDuotoneEnabled] = useState<boolean>(false);
  const [duotonePresetId, setDuotonePresetId] = useState<string>('copper');
  const [duotoneIntensity, setDuotoneIntensity] = useState<number>(85);

  const [neonVignetteEnabled, setNeonVignetteEnabled] = useState<boolean>(true);
  const [neonColor, setNeonColor] = useState<string>('#D96B38');
  const [neonStrength, setNeonStrength] = useState<number>(65);

  const [stickerEnabled, setStickerEnabled] = useState<boolean>(false);
  const [stickerThickness, setStickerThickness] = useState<number>(22);
  const [stickerColor, setStickerColor] = useState<string>('#F8FAFC');

  const [editorialEnabled, setEditorialEnabled] = useState<boolean>(true);
  const [editorialStrength, setEditorialStrength] = useState<number>(55);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load current image and detect whether it has real alpha transparency
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const probe = document.createElement('canvas');
      const pw = Math.min(256, img.naturalWidth);
      const ph = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * pw));
      probe.width = pw;
      probe.height = ph;
      const pctx = probe.getContext('2d', { willReadFrequently: true });
      let hasTransparency = false;
      if (pctx) {
        pctx.drawImage(img, 0, 0, pw, ph);
        const d = pctx.getImageData(0, 0, pw, ph).data;
        for (let i = 3; i < d.length; i += 4) {
          if (d[i] < 245) {
            hasTransparency = true;
            break;
          }
        }
      }
      setImageHasAlpha(hasTransparency);
      setLoadedImage(img);
    };
    img.src = imageSrc;

    return () => {
      cancelled = true;
    };
  }, [imageSrc]);

  // Revoke blob URLs when replaced
  useEffect(() => {
    return () => {
      if (imageSrc.startsWith('blob:')) {
        URL.revokeObjectURL(imageSrc);
      }
    };
  }, [imageSrc]);

  // Real-time Canvas FX Pipeline
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImage) return;

    // Limit live working resolution for snappy real-time 60fps sliders while preserving crisp export quality
    const maxDim = 1440;
    const scale = Math.min(
      1,
      maxDim / Math.max(loadedImage.naturalWidth, loadedImage.naturalHeight)
    );
    const imgW = Math.max(1, Math.round(loadedImage.naturalWidth * scale));
    const imgH = Math.max(1, Math.round(loadedImage.naturalHeight * scale));

    // Step 1: Process pixels (Editorial Contrast + Brand HEX Duotone) on an offscreen source buffer
    const fxCanvas = document.createElement('canvas');
    fxCanvas.width = imgW;
    fxCanvas.height = imgH;
    const fxCtx = fxCanvas.getContext('2d', { willReadFrequently: true });
    if (!fxCtx) return;

    fxCtx.drawImage(loadedImage, 0, 0, imgW, imgH);

    if (editorialEnabled || duotoneEnabled) {
      const imgData = fxCtx.getImageData(0, 0, imgW, imgH);
      const data = imgData.data;

      const contrastAmt = editorialEnabled ? editorialStrength / 100 : 0;
      const duotoneAmt = duotoneEnabled ? duotoneIntensity / 100 : 0;
      const preset =
        DUOTONE_PRESETS.find((p) => p.id === duotonePresetId) ?? DUOTONE_PRESETS[0];
      const [dr, dg, db] = hexToRgb(preset.darkHex);
      const [lr, lg, lb] = hexToRgb(preset.lightHex);

      // Contrast factor (filmic S-curve + warm editorial highlight polish)
      const cFactor = 1 + contrastAmt * 0.55;

      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;

        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        if (contrastAmt > 0) {
          // Subtle S-curve contrast around midpoint with warm editorial lift
          r = (r - 128) * cFactor + 128 + contrastAmt * 7;
          g = (g - 128) * cFactor + 128 + contrastAmt * 2;
          b = (b - 128) * cFactor + 128 - contrastAmt * 5;
        }

        if (duotoneAmt > 0) {
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const curved = Math.pow(Math.max(0, Math.min(1, lum)), 0.92);
          const tr = dr + (lr - dr) * curved;
          const tg = dg + (lg - dg) * curved;
          const tb = db + (lb - db) * curved;

          r = r * (1 - duotoneAmt) + tr * duotoneAmt;
          g = g * (1 - duotoneAmt) + tg * duotoneAmt;
          b = b * (1 - duotoneAmt) + tb * duotoneAmt;
        }

        data[i] = clampByte(r);
        data[i + 1] = clampByte(g);
        data[i + 2] = clampByte(b);
      }

      fxCtx.putImageData(imgData, 0, 0);
    }

    // Step 2: Apply Neon Vignette onto fxCanvas (masked cleanly inside non-transparent image bounds)
    if (neonVignetteEnabled && neonStrength > 0) {
      const [nr, ng, nb] = hexToRgb(neonColor);
      const strength = neonStrength / 100;

      fxCtx.save();
      fxCtx.globalCompositeOperation = 'source-atop';

      // Deep cinematic edge darkening
      const darkGrad = fxCtx.createRadialGradient(
        imgW / 2,
        imgH / 2,
        Math.min(imgW, imgH) * 0.28,
        imgW / 2,
        imgH / 2,
        Math.max(imgW, imgH) * 0.72
      );
      darkGrad.addColorStop(0, 'rgba(11, 15, 25, 0)');
      darkGrad.addColorStop(0.68, `rgba(11, 15, 25, ${(0.25 * strength).toFixed(3)})`);
      darkGrad.addColorStop(1, `rgba(11, 15, 25, ${(0.72 * strength).toFixed(3)})`);
      fxCtx.fillStyle = darkGrad;
      fxCtx.fillRect(0, 0, imgW, imgH);

      // Neon rim tint along the perimeter
      const neonGrad = fxCtx.createRadialGradient(
        imgW / 2,
        imgH / 2,
        Math.min(imgW, imgH) * 0.34,
        imgW / 2,
        imgH / 2,
        Math.max(imgW, imgH) * 0.72
      );
      neonGrad.addColorStop(0, `rgba(${nr}, ${ng}, ${nb}, 0)`);
      neonGrad.addColorStop(0.72, `rgba(${nr}, ${ng}, ${nb}, ${(0.18 * strength).toFixed(3)})`);
      neonGrad.addColorStop(1, `rgba(${nr}, ${ng}, ${nb}, ${(0.62 * strength).toFixed(3)})`);
      fxCtx.globalCompositeOperation = 'screen';
      fxCtx.fillStyle = neonGrad;
      fxCtx.fillRect(0, 0, imgW, imgH);

      // Crisp inner neon rim hairline for opaque photos
      if (!imageHasAlpha) {
        fxCtx.globalCompositeOperation = 'source-over';
        fxCtx.strokeStyle = `rgba(${nr}, ${ng}, ${nb}, ${(0.7 * strength).toFixed(3)})`;
        fxCtx.lineWidth = Math.max(4, Math.round(Math.min(imgW, imgH) * 0.008));
        fxCtx.strokeRect(
          fxCtx.lineWidth / 2,
          fxCtx.lineWidth / 2,
          imgW - fxCtx.lineWidth,
          imgH - fxCtx.lineWidth
        );
      }
      fxCtx.restore();
    }

    // Step 3: Final Render onto Visible Canvas (with optional Die-Cut Sticker Border)
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (stickerEnabled) {
      const borderPx = Math.max(8, Math.round(stickerThickness * (Math.max(imgW, imgH) / 1000)));
      const pad = borderPx * 2 + 28;
      canvas.width = imgW + pad * 2;
      canvas.height = imgH + pad * 2;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (imageHasAlpha) {
        // True contour die-cut outline around RGBA silhouette using radial silhouette stamping
        const silCanvas = document.createElement('canvas');
        silCanvas.width = imgW;
        silCanvas.height = imgH;
        const silCtx = silCanvas.getContext('2d');
        if (silCtx) {
          silCtx.drawImage(fxCanvas, 0, 0);
          silCtx.globalCompositeOperation = 'source-in';
          silCtx.fillStyle = stickerColor;
          silCtx.fillRect(0, 0, imgW, imgH);
        }

        const outlineCanvas = document.createElement('canvas');
        outlineCanvas.width = canvas.width;
        outlineCanvas.height = canvas.height;
        const outCtx = outlineCanvas.getContext('2d');
        if (outCtx) {
          const steps = 28;
          for (let i = 0; i < steps; i++) {
            const angle = (i / steps) * Math.PI * 2;
            const ox = Math.cos(angle) * borderPx;
            const oy = Math.sin(angle) * borderPx;
            outCtx.drawImage(silCanvas, pad + ox, pad + oy);
          }
          outCtx.drawImage(silCanvas, pad, pad);
        }

        // Draw lifted die-cut shadow + border + subject
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 12;
        ctx.drawImage(outlineCanvas, 0, 0);
        ctx.restore();

        ctx.drawImage(fxCanvas, pad, pad);
      } else {
        // Die-cut rounded vinyl sticker frame for opaque photographs
        const cornerR = Math.round(Math.min(imgW, imgH) * 0.065);
        const outerX = pad - borderPx;
        const outerY = pad - borderPx;
        const outerW = imgW + borderPx * 2;
        const outerH = imgH + borderPx * 2;

        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 26;
        ctx.shadowOffsetY = 14;
        drawRoundedRectPath(ctx, outerX, outerY, outerW, outerH, cornerR + borderPx * 0.75);
        ctx.fillStyle = stickerColor;
        ctx.fill();
        ctx.restore();

        // Subtle dashed die-cut contour line
        ctx.save();
        drawRoundedRectPath(
          ctx,
          outerX + 3,
          outerY + 3,
          outerW - 6,
          outerH - 6,
          cornerR + borderPx * 0.7
        );
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        // Clip photo inside rounded interior
        ctx.save();
        drawRoundedRectPath(ctx, pad, pad, imgW, imgH, cornerR);
        ctx.clip();
        ctx.drawImage(fxCanvas, pad, pad);
        ctx.restore();
      }
    } else {
      canvas.width = imgW;
      canvas.height = imgH;
      ctx.clearRect(0, 0, imgW, imgH);
      ctx.drawImage(fxCanvas, 0, 0);
    }
  }, [
    loadedImage,
    imageHasAlpha,
    duotoneEnabled,
    duotonePresetId,
    duotoneIntensity,
    neonVignetteEnabled,
    neonColor,
    neonStrength,
    stickerEnabled,
    stickerThickness,
    stickerColor,
    editorialEnabled,
    editorialStrength,
  ]);

  const handleFile = (file: File | null | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setSourceLabel(file.name);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nano-banana-fx-lab.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  };

  const resetFx = () => {
    setDuotoneEnabled(false);
    setDuotonePresetId('copper');
    setDuotoneIntensity(85);
    setNeonVignetteEnabled(false);
    setNeonColor('#D96B38');
    setNeonStrength(65);
    setStickerEnabled(false);
    setStickerThickness(22);
    setStickerColor('#F8FAFC');
    setEditorialEnabled(false);
    setEditorialStrength(55);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-[Montserrat] text-xl font-bold tracking-tight text-white sm:text-2xl">
            Laboratorio FX Local (100% Canvas en Navegador)
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Arrastra cualquier foto propia o usa los activos del estudio para aplicar efectos en tiempo real y descargar en PNG al instante.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-400/25 bg-[#121826] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:border-[#2B4CFF] hover:text-white sm:flex-none sm:px-4 sm:text-sm cursor-pointer"
          >
            <ImagePlus className="h-4 w-4 shrink-0 text-[#2B4CFF]" />
            <span>Subir foto local</span>
          </button>

          <button
            type="button"
            onClick={resetFx}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-400/20 bg-[#121826] px-3.5 py-2.5 text-xs font-medium text-slate-300 transition hover:border-slate-300/40 hover:text-white sm:flex-none sm:text-sm cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>Limpiar FX</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-semibold text-[#0B0F19] shadow-lg shadow-[#10B981]/25 transition hover:bg-emerald-400 sm:w-auto cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Descargar PNG</span>
          </button>
        </div>
      </div>

      {/* Quick Source Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-400">Fuente rápida:</span>
        {QUICK_SOURCES.map((item) => {
          const active = imageSrc === item.src;
          return (
            <button
              key={item.src}
              type="button"
              onClick={() => {
                setImageSrc(item.src);
                setSourceLabel(item.src.split('/').pop() ?? item.label);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                active
                  ? 'border-[#D96B38] bg-[#D96B38]/15 text-orange-200'
                  : 'border-slate-400/20 bg-[#121826] text-slate-300 hover:border-slate-300/40'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Live Canvas Output + Dropzone */}
        <div className="studio-card flex flex-col rounded-2xl p-3 sm:p-4 xl:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
            <span className="font-medium text-slate-200">
              Archivo activo: <span className="font-mono text-[#D96B38]">{sourceLabel}</span>
            </span>
            <span className="text-slate-400">
              Procesado localmente · Sin subir datos a servidores
            </span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden rounded-xl border p-3 transition sm:min-h-[480px] sm:p-4 ${
              stickerEnabled || imageHasAlpha ? 'checkerboard-bg' : 'bg-[#0B0F19]'
            } ${
              isDragging
                ? 'border-[#10B981] ring-4 ring-[#10B981]/30'
                : 'border-slate-400/20'
            }`}
          >
            <canvas
              ref={canvasRef}
              className="h-auto max-h-[460px] max-w-full rounded-lg object-contain"
            />

            {isDragging && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0B0F19]/80 backdrop-blur-sm">
                <div className="rounded-2xl border-2 border-dashed border-[#10B981] px-8 py-6 text-center">
                  <ImagePlus className="mx-auto h-8 w-8 text-[#10B981]" />
                  <p className="mt-2 font-[Montserrat] text-base font-bold text-white">
                    Suelta tu imagen aquí para aplicar FX en vivo
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FX Rack Controls */}
        <div className="space-y-3.5 xl:col-span-4">
          {/* 1. Duotono HEX de marca */}
          <div className="studio-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#D96B38]" />
                <span className="font-[Montserrat] text-sm font-bold text-white">
                  Duotono HEX de marca
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={duotoneEnabled}
                onClick={() => setDuotoneEnabled((v) => !v)}
                className={`relative h-6 w-11 rounded-full transition cursor-pointer ${
                  duotoneEnabled ? 'bg-[#D96B38]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    duotoneEnabled ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            {duotoneEnabled && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-1.5">
                  {DUOTONE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setDuotonePresetId(preset.id)}
                      className={`flex min-w-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition cursor-pointer ${
                        duotonePresetId === preset.id
                          ? 'border-white bg-white/10 text-white'
                          : 'border-slate-400/15 bg-[#0B0F19] text-slate-300'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-white/25"
                        style={{
                          background: `linear-gradient(135deg, ${preset.darkHex} 45%, ${preset.lightHex} 55%)`,
                        }}
                      />
                      <span className="truncate">{preset.label}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Mezcla Duotono</span>
                    <span className="font-mono text-slate-200">{duotoneIntensity}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={duotoneIntensity}
                    onChange={(e) => setDuotoneIntensity(Number(e.target.value))}
                    className="studio-range w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 2. Viñeta Neón */}
          <div className="studio-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#2B4CFF]" />
                <span className="font-[Montserrat] text-sm font-bold text-white">
                  Viñeta Neón
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={neonVignetteEnabled}
                onClick={() => setNeonVignetteEnabled((v) => !v)}
                className={`relative h-6 w-11 rounded-full transition cursor-pointer ${
                  neonVignetteEnabled ? 'bg-[#2B4CFF]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    neonVignetteEnabled ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            {neonVignetteEnabled && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-2">
                  {NEON_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setNeonColor(c.hex)}
                      className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs transition cursor-pointer ${
                        neonColor === c.hex
                          ? 'border-white bg-white/10 text-white'
                          : 'border-slate-400/15 bg-[#0B0F19] text-slate-300'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Intensidad Neón</span>
                    <span className="font-mono text-slate-200">{neonStrength}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={neonStrength}
                    onChange={(e) => setNeonStrength(Number(e.target.value))}
                    className="studio-range w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Borde Sticker Troquelado */}
          <div className="studio-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sticker className="h-4 w-4 text-[#10B981]" />
                <span className="font-[Montserrat] text-sm font-bold text-white">
                  Borde Sticker Troquelado
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={stickerEnabled}
                onClick={() => setStickerEnabled((v) => !v)}
                className={`relative h-6 w-11 rounded-full transition cursor-pointer ${
                  stickerEnabled ? 'bg-[#10B981]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    stickerEnabled ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            {stickerEnabled && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Color del troquel</span>
                  <div className="flex items-center gap-1.5">
                    {['#F8FAFC', '#D96B38', '#10B981', '#2B4CFF'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setStickerColor(hex)}
                        style={{ backgroundColor: hex }}
                        className={`h-5 w-5 rounded-full border cursor-pointer ${
                          stickerColor === hex
                            ? 'scale-110 border-white ring-2 ring-white/40'
                            : 'border-white/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Grosor del borde</span>
                    <span className="font-mono text-slate-200">{stickerThickness} px</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={44}
                    value={stickerThickness}
                    onChange={(e) => setStickerThickness(Number(e.target.value))}
                    className="studio-range w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Contraste Editorial */}
          <div className="studio-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Contrast className="h-4 w-4 text-amber-300" />
                <span className="font-[Montserrat] text-sm font-bold text-white">
                  Contraste Editorial
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={editorialEnabled}
                onClick={() => setEditorialEnabled((v) => !v)}
                className={`relative h-6 w-11 rounded-full transition cursor-pointer ${
                  editorialEnabled ? 'bg-[#D96B38]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    editorialEnabled ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            {editorialEnabled && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Curva editorial cálida</span>
                  <span className="font-mono text-slate-200">{editorialStrength}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={editorialStrength}
                  onChange={(e) => setEditorialStrength(Number(e.target.value))}
                  className="studio-range w-full"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
