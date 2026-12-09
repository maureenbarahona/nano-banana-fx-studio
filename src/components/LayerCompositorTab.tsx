import React, { useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  FileCode2,
  Layers,
  RotateCcw,
  Type,
} from 'lucide-react';

const CANVAS_W = 1344;
const CANVAS_H = 756;

interface LayerState {
  id: 'fondo' | 'bolsa' | 'mascota';
  name: string;
  src: string;
  baseWidth: number;
  baseHeight: number;
  visible: boolean;
  scale: number; // 40 - 150 (%)
  x: number; // offset from canvas center
  y: number; // offset from canvas center
  opacity: number; // 0 - 100 (%)
}

type FontChoice = 'Montserrat' | 'Roboto' | 'Playfair Display' | 'monospace';

interface TextLayerState {
  visible: boolean;
  headline: string;
  subtitle: string;
  color: string;
  font: FontChoice;
  x: number; // 0 - 1344
  y: number; // 0 - 756
  scale: number; // 50 - 150 (%)
  opacity: number; // 0 - 100 (%)
}

const INITIAL_LAYERS: LayerState[] = [
  {
    id: 'fondo',
    name: 'Fondo Limpio (Mesa)',
    src: './assets/fondo-limpio.png',
    baseWidth: CANVAS_W,
    baseHeight: CANVAS_H,
    visible: true,
    scale: 100,
    x: 0,
    y: 0,
    opacity: 100,
  },
  {
    id: 'bolsa',
    name: 'Bolsa Café Copán (RGBA)',
    src: './assets/bolsa-cutout.png',
    baseWidth: 640,
    baseHeight: 640,
    visible: true,
    scale: 94,
    x: -220,
    y: 12,
    opacity: 100,
  },
  {
    id: 'mascota',
    name: 'Mascota Sticker (RGBA)',
    src: './assets/mascota-rgba.png',
    baseWidth: 380,
    baseHeight: 380,
    visible: true,
    scale: 82,
    x: 330,
    y: 115,
    opacity: 100,
  },
];

const INITIAL_TEXT: TextLayerState = {
  visible: true,
  headline: 'CAFÉ COPÁN',
  subtitle: 'COSECHA 2026',
  color: '#F8FAFC',
  font: 'Montserrat',
  x: 990,
  y: 195,
  scale: 100,
  opacity: 100,
};

const FONT_OPTIONS: { value: FontChoice; label: string; cssFamily: string }[] = [
  { value: 'Montserrat', label: 'Montserrat', cssFamily: '"Montserrat", sans-serif' },
  { value: 'Roboto', label: 'Roboto', cssFamily: '"Roboto", sans-serif' },
  {
    value: 'Playfair Display',
    label: 'Playfair Display',
    cssFamily: '"Playfair Display", Georgia, serif',
  },
  { value: 'monospace', label: 'Monospace', cssFamily: 'ui-monospace, SFMono-Regular, monospace' },
];

const TEXT_SWATCHES = ['#F8FAFC', '#0F172A', '#D96B38', '#2B4CFF', '#10B981'];

function getCssFontFamily(font: FontChoice): string {
  return FONT_OPTIONS.find((f) => f.value === font)?.cssFamily ?? 'sans-serif';
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function fetchAsDataUri(src: string): Promise<string> {
  const response = await fetch(src);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const LayerCompositorTab: React.FC = () => {
  const [layers, setLayers] = useState<LayerState[]>(INITIAL_LAYERS);
  const [selectedLayerId, setSelectedLayerId] = useState<LayerState['id']>('bolsa');
  const [textLayer, setTextLayer] = useState<TextLayerState>(INITIAL_TEXT);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const selectedLayer =
    layers.find((l) => l.id === selectedLayerId) ?? layers[0];

  const updateLayer = (
    id: LayerState['id'],
    patch: Partial<LayerState>
  ) => {
    setLayers((prev) =>
      prev.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer))
    );
  };

  const resetAll = () => {
    setLayers(INITIAL_LAYERS.map((layer) => ({ ...layer })));
    setSelectedLayerId('bolsa');
    setTextLayer({ ...INITIAL_TEXT });
    setExportStatus('Composición original restaurada.');
    setTimeout(() => setExportStatus(null), 2500);
  };

  const handleExportPng = async () => {
    try {
      setIsExporting(true);
      setExportStatus('Renderizando PNG compuesto a 1344×756...');
      const canvas = document.createElement('canvas');
      canvas.width = CANVAS_W;
      canvas.height = CANVAS_H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Base studio dark backdrop in case fondo layer is hidden
      ctx.fillStyle = '#0B0F19';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      for (const layer of layers) {
        if (!layer.visible || layer.opacity <= 0) continue;
        const img = await loadImage(layer.src);
        const w = layer.baseWidth * (layer.scale / 100);
        const h = layer.baseHeight * (layer.scale / 100);
        const drawX = CANVAS_W / 2 + layer.x - w / 2;
        const drawY = CANVAS_H / 2 + layer.y - h / 2;

        ctx.save();
        ctx.globalAlpha = layer.opacity / 100;
        ctx.drawImage(img, drawX, drawY, w, h);
        ctx.restore();
      }

      if (textLayer.visible && textLayer.opacity > 0) {
        const fontFamily = getCssFontFamily(textLayer.font);
        const headlineSize = Math.round(68 * (textLayer.scale / 100));
        const subtitleSize = Math.round(28 * (textLayer.scale / 100));
        const gap = Math.round(46 * (textLayer.scale / 100));

        ctx.save();
        ctx.globalAlpha = textLayer.opacity / 100;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = textLayer.color;
        ctx.shadowColor = 'rgba(11, 15, 25, 0.55)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 4;

        if (textLayer.headline.trim()) {
          ctx.font = `800 ${headlineSize}px ${fontFamily}`;
          ctx.fillText(textLayer.headline, textLayer.x, textLayer.y);
        }

        if (textLayer.subtitle.trim()) {
          ctx.font = `600 ${subtitleSize}px ${fontFamily}`;
          ctx.globalAlpha = (textLayer.opacity / 100) * 0.9;
          ctx.fillText(textLayer.subtitle, textLayer.x, textLayer.y + gap);
        }
        ctx.restore();
      }

      await new Promise<void>((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) {
            triggerDownload(blob, 'nano-banana-fx-composicion.png');
          }
          resolve();
        }, 'image/png');
      });

      setExportStatus('PNG compuesto descargado correctamente.');
    } catch {
      setExportStatus('Error al exportar PNG.');
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportStatus(null), 3500);
    }
  };

  const handleExportSvg = async () => {
    try {
      setIsExporting(true);
      setExportStatus('Empaquetando capas embebidas y texto SVG editable...');

      const imageElements: string[] = [];
      for (const layer of layers) {
        if (!layer.visible || layer.opacity <= 0) continue;
        const dataUri = await fetchAsDataUri(layer.src);
        const w = (layer.baseWidth * (layer.scale / 100)).toFixed(2);
        const h = (layer.baseHeight * (layer.scale / 100)).toFixed(2);
        const drawX = (CANVAS_W / 2 + layer.x - Number(w) / 2).toFixed(2);
        const drawY = (CANVAS_H / 2 + layer.y - Number(h) / 2).toFixed(2);
        const opacity = (layer.opacity / 100).toFixed(2);

        imageElements.push(
          `  <g id="layer-${layer.id}" opacity="${opacity}">\n    <image href="${dataUri}" x="${drawX}" y="${drawY}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" />\n  </g>`
        );
      }

      let textGroup = '';
      if (textLayer.visible && textLayer.opacity > 0) {
        const headlineSize = Math.round(68 * (textLayer.scale / 100));
        const subtitleSize = Math.round(28 * (textLayer.scale / 100));
        const gap = Math.round(46 * (textLayer.scale / 100));
        const fontFamily = getCssFontFamily(textLayer.font).replace(/"/g, "'");
        const opacity = (textLayer.opacity / 100).toFixed(2);

        textGroup = `  <g id="layer-texto-editable" opacity="${opacity}" filter="url(#text-shadow)">
    <text x="${textLayer.x}" y="${textLayer.y}" text-anchor="middle" fill="${textLayer.color}" font-family="${fontFamily}" font-size="${headlineSize}" font-weight="800" letter-spacing="1.5">${escapeXml(textLayer.headline)}</text>
    <text x="${textLayer.x}" y="${textLayer.y + gap}" text-anchor="middle" fill="${textLayer.color}" fill-opacity="0.9" font-family="${fontFamily}" font-size="${subtitleSize}" font-weight="600" letter-spacing="4">${escapeXml(textLayer.subtitle)}</text>
  </g>`;
      }

      const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" width="${CANVAS_W}" height="${CANVAS_H}">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@600;800&amp;family=Playfair+Display:wght@600;700&amp;family=Roboto:wght@500;700&amp;display=swap');
    </style>
    <filter id="text-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0B0F19" flood-opacity="0.55" />
    </filter>
  </defs>
  <rect width="${CANVAS_W}" height="${CANVAS_H}" fill="#0B0F19" />
${imageElements.join('\n')}
${textGroup}
</svg>`;

      const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
      triggerDownload(blob, 'nano-banana-fx-editable.svg');
      setExportStatus('SVG autocontenido con texto editable descargado.');
    } catch {
      setExportStatus('Error al exportar SVG.');
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportStatus(null), 3500);
    }
  };

  const headlineSize = Math.round(68 * (textLayer.scale / 100));
  const subtitleSize = Math.round(28 * (textLayer.scale / 100));
  const subtitleGap = Math.round(46 * (textLayer.scale / 100));

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-[Montserrat] text-xl font-bold tracking-tight text-white sm:text-2xl">
            Compositor de Capas y SVG Editable
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Compón en vivo las capas descompuestas de Nano Banana 3 con tipografía real y expórtalas como PNG o SVG editable para Figma e Illustrator.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-400/25 bg-[#121826] px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-[#D96B38]/60 hover:text-white sm:w-auto cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 shrink-0 text-[#D96B38]" />
            <span>Restaurar composición original</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleExportPng}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D96B38] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#D96B38]/25 transition hover:bg-[#c55d2c] disabled:opacity-60 sm:w-auto cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Descargar PNG compuesto</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleExportSvg}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2B4CFF] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#2B4CFF]/25 transition hover:bg-[#1f3ee6] disabled:opacity-60 sm:w-auto cursor-pointer"
          >
            <FileCode2 className="h-4 w-4 shrink-0" />
            <span>Exportar SVG con texto editable</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <div className="rounded-xl border border-[#10B981]/35 bg-[#10B981]/12 px-4 py-2.5 text-sm font-medium text-emerald-200">
          {exportStatus}
        </div>
      )}

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Live Interactive SVG Stage */}
        <div className="studio-card rounded-2xl p-3 sm:p-4 xl:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-400">
            <span className="font-medium text-slate-200">
              Lienzo compuesto en tiempo real · 16:9 ({CANVAS_W}×{CANVAS_H})
            </span>
            <span className="font-mono text-[#10B981]">
              {layers.filter((l) => l.visible).length + (textLayer.visible ? 1 : 0)} / 4 capas activas
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-400/20 bg-[#0B0F19] shadow-2xl">
            <svg
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
              className="block h-auto w-full select-none"
              role="img"
              aria-label="Lienzo compositor de capas y texto editable"
            >
              <defs>
                <filter
                  id="live-text-shadow"
                  x="-20%"
                  y="-20%"
                  width="140%"
                  height="140%"
                >
                  <feDropShadow
                    dx="0"
                    dy="4"
                    stdDeviation="6"
                    floodColor="#0B0F19"
                    floodOpacity="0.55"
                  />
                </filter>
              </defs>

              <rect width={CANVAS_W} height={CANVAS_H} fill="#0B0F19" />

              {layers.map((layer) => {
                if (!layer.visible) return null;
                const w = layer.baseWidth * (layer.scale / 100);
                const h = layer.baseHeight * (layer.scale / 100);
                const drawX = CANVAS_W / 2 + layer.x - w / 2;
                const drawY = CANVAS_H / 2 + layer.y - h / 2;

                return (
                  <image
                    key={layer.id}
                    href={layer.src}
                    x={drawX}
                    y={drawY}
                    width={w}
                    height={h}
                    opacity={layer.opacity / 100}
                    preserveAspectRatio="xMidYMid meet"
                  />
                );
              })}

              {textLayer.visible && (
                <g
                  opacity={textLayer.opacity / 100}
                  filter="url(#live-text-shadow)"
                >
                  <text
                    x={textLayer.x}
                    y={textLayer.y}
                    textAnchor="middle"
                    fill={textLayer.color}
                    style={{
                      fontFamily: getCssFontFamily(textLayer.font),
                      fontSize: `${headlineSize}px`,
                      fontWeight: 800,
                      letterSpacing: '1.5px',
                    }}
                  >
                    {textLayer.headline}
                  </text>
                  <text
                    x={textLayer.x}
                    y={textLayer.y + subtitleGap}
                    textAnchor="middle"
                    fill={textLayer.color}
                    fillOpacity={0.9}
                    style={{
                      fontFamily: getCssFontFamily(textLayer.font),
                      fontSize: `${subtitleSize}px`,
                      fontWeight: 600,
                      letterSpacing: '4px',
                    }}
                  >
                    {textLayer.subtitle}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Right Controls Panel */}
        <div className="space-y-4 xl:col-span-4">
          {/* Image Layers Stack & Inspector */}
          <div className="studio-card rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#D96B38]" />
                <h3 className="font-[Montserrat] text-sm font-bold text-white">
                  Capas de Imagen
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">Selecciona una capa</span>
            </div>

            {/* Layer Selector List */}
            <div className="space-y-2">
              {layers.map((layer) => {
                const isSelected = layer.id === selectedLayerId;
                return (
                  <div
                    key={layer.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                      isSelected
                        ? 'border-[#D96B38] bg-[#D96B38]/12'
                        : 'border-slate-400/15 bg-[#0B0F19]/65 hover:border-slate-400/35'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedLayerId(layer.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                    >
                      <img
                        src={layer.src}
                        alt={layer.name}
                        className="checkerboard-bg h-8 w-8 rounded-md border border-slate-400/20 object-contain p-0.5"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">
                          {layer.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {layer.scale}% · Opacidad {layer.opacity}%
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(layer.id, { visible: !layer.visible })
                      }
                      aria-label={
                        layer.visible
                          ? `Ocultar ${layer.name}`
                          : `Mostrar ${layer.name}`
                      }
                      className={`rounded-lg p-1.5 transition cursor-pointer ${
                        layer.visible
                          ? 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                          : 'bg-slate-900 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {layer.visible ? (
                        <Eye className="h-4 w-4 text-[#10B981]" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Active Layer Sliders */}
            <div className="space-y-3 border-t border-slate-400/15 pt-3.5">
              <p className="text-xs font-semibold text-slate-300">
                Ajustes de: <span className="text-[#D96B38]">{selectedLayer.name}</span>
              </p>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Escala</span>
                  <span className="font-mono text-slate-200">{selectedLayer.scale}%</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={150}
                  value={selectedLayer.scale}
                  onChange={(e) =>
                    updateLayer(selectedLayer.id, { scale: Number(e.target.value) })
                  }
                  className="studio-range w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Posición X</span>
                    <span className="font-mono text-slate-200">{selectedLayer.x}</span>
                  </div>
                  <input
                    type="range"
                    min={-520}
                    max={520}
                    value={selectedLayer.x}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { x: Number(e.target.value) })
                    }
                    className="studio-range w-full min-w-0"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Posición Y</span>
                    <span className="font-mono text-slate-200">{selectedLayer.y}</span>
                  </div>
                  <input
                    type="range"
                    min={-320}
                    max={320}
                    value={selectedLayer.y}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { y: Number(e.target.value) })
                    }
                    className="studio-range w-full min-w-0"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Opacidad</span>
                  <span className="font-mono text-slate-200">{selectedLayer.opacity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={selectedLayer.opacity}
                  onChange={(e) =>
                    updateLayer(selectedLayer.id, { opacity: Number(e.target.value) })
                  }
                  className="studio-range w-full"
                />
              </div>
            </div>
          </div>

          {/* Live Editable Text Layer */}
          <div className="studio-card rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Type className="h-4 w-4 text-[#2B4CFF]" />
                <h3 className="font-[Montserrat] text-sm font-bold text-white">
                  Capa de Texto Vivo (SVG)
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  setTextLayer((prev) => ({ ...prev, visible: !prev.visible }))
                }
                aria-label="Mostrar u ocultar texto vivo"
                className="rounded-lg bg-[#0B0F19] p-1.5 border border-slate-400/20 cursor-pointer"
              >
                {textLayer.visible ? (
                  <Eye className="h-4 w-4 text-[#10B981]" />
                ) : (
                  <EyeOff className="h-4 w-4 text-slate-500" />
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
              <label className="block space-y-1">
                <span className="text-xs text-slate-400">Titular</span>
                <input
                  type="text"
                  value={textLayer.headline}
                  onChange={(e) =>
                    setTextLayer((prev) => ({ ...prev, headline: e.target.value }))
                  }
                  placeholder="CAFÉ COPÁN"
                  className="w-full rounded-xl border border-slate-400/20 bg-[#0B0F19] px-3 py-2 text-sm text-white outline-none focus:border-[#D96B38]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-slate-400">Subtítulo</span>
                <input
                  type="text"
                  value={textLayer.subtitle}
                  onChange={(e) =>
                    setTextLayer((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                  placeholder="COSECHA 2026"
                  className="w-full rounded-xl border border-slate-400/20 bg-[#0B0F19] px-3 py-2 text-sm text-white outline-none focus:border-[#D96B38]"
                />
              </label>
            </div>

            {/* Font & Color */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs text-slate-400">Tipografía</span>
                <select
                  value={textLayer.font}
                  onChange={(e) =>
                    setTextLayer((prev) => ({
                      ...prev,
                      font: e.target.value as FontChoice,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-400/20 bg-[#0B0F19] px-3 py-2 text-xs text-white outline-none focus:border-[#2B4CFF]"
                >
                  {FONT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="space-y-1">
                <span className="text-xs text-slate-400">Color HEX</span>
                <div className="flex items-center justify-between rounded-xl border border-slate-400/20 bg-[#0B0F19] px-2.5 py-1.5">
                  <span className="font-mono text-xs text-slate-200">
                    {textLayer.color.toUpperCase()}
                  </span>
                  <input
                    type="color"
                    value={textLayer.color}
                    onChange={(e) =>
                      setTextLayer((prev) => ({ ...prev, color: e.target.value }))
                    }
                    className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {TEXT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  title={hex}
                  onClick={() => setTextLayer((prev) => ({ ...prev, color: hex }))}
                  style={{ backgroundColor: hex }}
                  className={`h-6 w-6 rounded-md border transition cursor-pointer ${
                    textLayer.color.toLowerCase() === hex.toLowerCase()
                      ? 'scale-110 border-white ring-2 ring-white/40'
                      : 'border-white/20 hover:scale-105'
                  }`}
                />
              ))}
            </div>

            {/* Position & Size of Text */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="min-w-0 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">X</span>
                  <span className="font-mono text-slate-300">{textLayer.x}</span>
                </div>
                <input
                  type="range"
                  min={140}
                  max={1200}
                  value={textLayer.x}
                  onChange={(e) =>
                    setTextLayer((prev) => ({ ...prev, x: Number(e.target.value) }))
                  }
                  className="studio-range w-full min-w-0"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Y</span>
                  <span className="font-mono text-slate-300">{textLayer.y}</span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={680}
                  value={textLayer.y}
                  onChange={(e) =>
                    setTextLayer((prev) => ({ ...prev, y: Number(e.target.value) }))
                  }
                  className="studio-range w-full min-w-0"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Tam.</span>
                  <span className="font-mono text-slate-300">{textLayer.scale}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={150}
                  value={textLayer.scale}
                  onChange={(e) =>
                    setTextLayer((prev) => ({ ...prev, scale: Number(e.target.value) }))
                  }
                  className="studio-range w-full min-w-0"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
