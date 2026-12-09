import React, { useCallback, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Palette,
  Sparkles,
  Wand2,
} from 'lucide-react';

interface ComparisonCase {
  id: 'surgical' | 'hex';
  title: string;
  shortLabel: string;
  beforeSrc: string;
  afterSrc: string;
  beforeCaption: string;
  afterCaption: string;
  aspectClass: string;
  capability: string;
  summary: string;
  highlights: string[];
  swatches?: { label: string; hex: string }[];
  accentColor: string;
}

const CASES: ComparisonCase[] = [
  {
    id: 'surgical',
    title: 'Edición Quirúrgica Multiturno',
    shortLabel: 'Edición Quirúrgica',
    beforeSrc: './assets/producto-base.png',
    afterSrc: './assets/producto-editado-neon.png',
    beforeCaption: 'Original: taza cerámica blanca + luz de mañana',
    afterCaption: 'Editado: vaso negro mate + ventanal lluvioso con bokeh',
    aspectClass: 'aspect-[16/9]',
    capability: 'Preservación estructural + Inpainting contextual multiturno',
    summary:
      'Nano Banana 3 recibe la fotografía base como referencia y reemplaza únicamente la taza de cerámica blanca por un vaso térmico negro mate, transformando el fondo en una cafetería moderna lluviosa con bokeh cálido y reflejos ámbar, mientras mantiene intactos la bolsa kraft «CAFÉ COPÁN», su tipografía, la veta de la madera y cada grano de café.',
    highlights: [
      'Bolsa kraft «CAFÉ COPÁN», pliegues y acentos tipográficos 100% preservados',
      'Reemplazo localizado del objeto secundario sin alterar la perspectiva ni sombras',
      'Coherencia lumínica automática con reflejo ámbar en los bordes del producto',
    ],
    accentColor: '#D96B38',
  },
  {
    id: 'hex',
    title: 'Control Exacto de Color HEX',
    shortLabel: 'Control Color HEX',
    beforeSrc: './assets/badge-marca.png',
    afterSrc: './assets/badge-esmeralda.png',
    beforeCaption: 'Paleta original con acento cobre #D96B38',
    afterCaption: 'Variante con acento verde esmeralda #10B981',
    aspectClass: 'aspect-[4/3]',
    capability: 'Sustitución cromática dirigida por código HEX exacto',
    summary:
      'Partiendo del póster de marca original, Nano Banana 3 sustituye de forma aislada los acentos geométricos naranja cobre (#D96B38) por verde esmeralda (#10B981), respetando con precisión el fondo azul marino (#0F172A), la tarjeta central (#F8FAFC), los detalles azul cobalto (#2B4CFF) y la nitidez tipográfica en español.',
    highlights: [
      'Cambio selectivo de #D96B38 a #10B981 sin contaminar el resto de la paleta',
      'Tipografía «NANO BANANA FX» y «Estudio creativo en vivo» sin deformaciones',
      'Alineación geométrica y márgenes idénticos entre variantes de campaña',
    ],
    swatches: [
      { label: 'Fondo', hex: '#0F172A' },
      { label: 'Tarjeta', hex: '#F8FAFC' },
      { label: 'Cobalto', hex: '#2B4CFF' },
      { label: 'Antes', hex: '#D96B38' },
      { label: 'Después', hex: '#10B981' },
    ],
    accentColor: '#10B981',
  },
];

export const BeforeAfterTab: React.FC = () => {
  const [activeCaseId, setActiveCaseId] = useState<'surgical' | 'hex'>('surgical');
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const currentCase = CASES.find((c) => c.id === activeCaseId) ?? CASES[0];

  const updateFromClientX = useCallback((clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, raw));
    setSliderPos(Math.round(clamped * 10) / 10);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSliderPos((p) => Math.max(0, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSliderPos((p) => Math.min(100, p + 5));
    }
  };

  return (
    <div className="space-y-6">
      {/* Case Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[Montserrat] text-xl font-bold tracking-tight text-white sm:text-2xl">
            Comparador Antes / Después
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Arrastra el deslizador horizontal o toca cualquier punto de la imagen para inspeccionar el cambio exacto.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CASES.map((item) => {
            const selected = item.id === activeCaseId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveCaseId(item.id);
                  setSliderPos(50);
                }}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-all sm:w-auto sm:px-4 sm:text-sm cursor-pointer ${
                  selected
                    ? 'bg-[#D96B38] text-white shadow-lg shadow-[#D96B38]/25'
                    : 'bg-[#121826] text-slate-300 border border-slate-400/20 hover:border-slate-300/40 hover:text-white'
                }`}
              >
                {item.id === 'surgical' ? (
                  <Wand2 className="h-4 w-4" />
                ) : (
                  <Palette className="h-4 w-4" />
                )}
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Interactive Comparator Stage */}
        <div className="studio-card rounded-2xl p-3 sm:p-4 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: currentCase.accentColor }}
              />
              <span>{currentCase.title}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {[20, 50, 80].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSliderPos(preset)}
                  className={`rounded-md px-2 py-1 text-xs font-mono transition cursor-pointer ${
                    Math.abs(sliderPos - preset) < 1
                      ? 'bg-slate-700 text-white'
                      : 'bg-slate-800/70 text-slate-400 hover:bg-slate-700/80 hover:text-slate-200'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <div
              ref={stageRef}
              role="slider"
              tabIndex={0}
              aria-label="Comparador interactivo antes y después"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(sliderPos)}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`relative w-full overflow-hidden rounded-xl border border-slate-400/20 bg-[#0B0F19] select-none touch-none cursor-ew-resize ${
                currentCase.id === 'hex' ? 'max-w-[740px]' : ''
              } ${currentCase.aspectClass}`}
            >
              {/* AFTER image (full base layer on the right side) */}
              <img
                src={currentCase.afterSrc}
                alt={`Después — ${currentCase.title}`}
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />

              {/* BEFORE image (clipped cleanly from the right so left side shows Antes) */}
              <img
                src={currentCase.beforeSrc}
                alt={`Antes — ${currentCase.title}`}
                draggable={false}
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />

              {/* Floating Labels */}
              <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0F19]/80 px-3 py-1 text-xs font-semibold tracking-wide text-slate-100 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                Antes
              </div>
              <div className="pointer-events-none absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-full border border-[#D96B38]/40 bg-[#0B0F19]/80 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: currentCase.accentColor }}
                />
                Después
              </div>

              {/* Divider Line & Handle */}
              <div
                style={{ left: `${sliderPos}%` }}
                className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
              >
                <div className="h-full w-0.5 bg-white/90 shadow-[0_0_12px_rgba(255,255,255,0.75)]" />
                <div
                  className={`absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0B0F19]/90 text-white shadow-xl backdrop-blur-md transition-transform ${
                    isDragging ? 'scale-110 ring-4 ring-[#D96B38]/40' : ''
                  }`}
                >
                  <ArrowLeftRight className="h-5 w-5 text-[#D96B38]" />
                </div>
              </div>
            </div>
          </div>

          {/* Captions Bar */}
          <div className="mt-3 grid grid-cols-1 gap-2 px-1 text-xs text-slate-400 sm:grid-cols-2">
            <div className="rounded-lg bg-[#0B0F19]/70 px-3 py-2 border border-slate-400/10">
              <span className="font-semibold text-slate-200">Antes: </span>
              {currentCase.beforeCaption}
            </div>
            <div className="rounded-lg bg-[#0B0F19]/70 px-3 py-2 border border-slate-400/10">
              <span className="font-semibold text-[#D96B38]">Después: </span>
              {currentCase.afterCaption}
            </div>
          </div>
        </div>

        {/* Capability Description Card */}
        <aside className="studio-card rounded-2xl p-5 lg:col-span-4 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2B4CFF]/40 bg-[#2B4CFF]/15 px-3 py-1 text-xs font-semibold text-blue-200">
            <Sparkles className="h-3.5 w-3.5 text-[#2B4CFF]" />
            <span>Capacidad Nano Banana 3</span>
          </div>

          <div>
            <h3 className="font-[Montserrat] text-lg font-bold text-white">
              {currentCase.capability}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              {currentCase.summary}
            </p>
          </div>

          <div className="space-y-2.5 border-t border-slate-400/15 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Detalles verificables
            </p>
            <ul className="space-y-2.5">
              {currentCase.highlights.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {currentCase.swatches && (
            <div className="space-y-2.5 border-t border-slate-400/15 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Paleta HEX controlada
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                {currentCase.swatches.map((swatch) => (
                  <div
                    key={swatch.hex + swatch.label}
                    className="flex items-center gap-2 rounded-lg border border-slate-400/15 bg-[#0B0F19]/80 px-2.5 py-2"
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded-md border border-white/20"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[11px] text-slate-400">{swatch.label}</p>
                      <p className="font-mono text-xs font-semibold text-slate-100">{swatch.hex}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-400/15 bg-[#0B0F19]/75 p-3.5 text-xs text-slate-400">
            <span className="font-semibold text-slate-200">Posición actual:</span>{' '}
            <span className="font-mono text-[#D96B38]">{Math.round(sliderPos)}%</span> Antes /{' '}
            <span className="font-mono text-[#10B981]">{Math.round(100 - sliderPos)}%</span> Después.
            También puedes usar las flechas <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">←</kbd>{' '}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">→</kbd> del teclado.
          </div>
        </aside>
      </div>
    </div>
  );
};
