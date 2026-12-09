import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Layers,
  ScanEye,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { BeforeAfterTab } from './components/BeforeAfterTab';
import { RgbaInspectorTab } from './components/RgbaInspectorTab';
import { LayerCompositorTab } from './components/LayerCompositorTab';
import { LocalFxLabTab } from './components/LocalFxLabTab';

type TabId = 'compare' | 'rgba' | 'compositor' | 'fxlab';

interface TabConfig {
  id: TabId;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const TABS: TabConfig[] = [
  {
    id: 'compare',
    label: 'Antes / Después',
    shortDesc: 'Comparador interactivo',
    icon: ArrowLeftRight,
    accent: '#D96B38',
  },
  {
    id: 'rgba',
    label: 'Inspector RGBA',
    shortDesc: 'Transparencia nativa',
    icon: ScanEye,
    accent: '#10B981',
  },
  {
    id: 'compositor',
    label: 'Compositor de Capas y SVG',
    shortDesc: 'Capas + Texto vivo',
    icon: Layers,
    accent: '#2B4CFF',
  },
  {
    id: 'fxlab',
    label: 'Laboratorio FX Local',
    shortDesc: 'Efectos Canvas en vivo',
    icon: Wand2,
    accent: '#D96B38',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('compare');

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#0B0F19]/60 text-slate-100">
      {/* Studio Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-400/20 bg-[#0B0F19]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Brand Identity */}
            <div className="flex items-center gap-3.5">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-400/20 bg-[#121826] p-1 shadow-lg shadow-[#D96B38]/10">
                <img
                  src="./assets/mascota-rgba.png"
                  alt="Mascota Nano Banana FX Studio"
                  className="h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-[Montserrat] text-lg font-extrabold tracking-tight text-white sm:text-2xl">
                    Nano Banana FX Studio
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#D96B38]/40 bg-[#D96B38]/15 px-2.5 py-0.5 text-[11px] font-semibold text-orange-200">
                    <Sparkles className="h-3 w-3 text-[#D96B38]" />
                    Local · Sin API Keys
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
                  Creado con Antigravity IDE + Nano Banana 3 (100% sin créditos)
                </p>
              </div>
            </div>

            {/* Brand Palette Pill */}
            <div className="hidden items-center gap-2 rounded-xl border border-slate-400/15 bg-[#121826] px-3 py-2 text-xs text-slate-300 lg:flex">
              <span className="text-slate-400">Paleta Studio:</span>
              <span
                className="h-3.5 w-3.5 rounded-full border border-white/25"
                style={{ backgroundColor: '#D96B38' }}
                title="Cobre #D96B38"
              />
              <span
                className="h-3.5 w-3.5 rounded-full border border-white/25"
                style={{ backgroundColor: '#2B4CFF' }}
                title="Cobalto #2B4CFF"
              />
              <span
                className="h-3.5 w-3.5 rounded-full border border-white/25"
                style={{ backgroundColor: '#10B981' }}
                title="Esmeralda #10B981"
              />
              <span className="ml-1 font-mono text-[11px] text-slate-400">
                7 activos reales
              </span>
            </div>
          </div>

          {/* 4-Tab Navigation */}
          <nav
            aria-label="Módulos de Nano Banana FX Studio"
            className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`group flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all sm:gap-2.5 sm:px-3.5 sm:py-2.5 cursor-pointer ${
                    isActive
                      ? 'border-[#D96B38]/70 bg-[#121826] text-white shadow-lg shadow-[#D96B38]/10'
                      : 'border-slate-400/15 bg-[#121826]/55 text-slate-400 hover:border-slate-400/35 hover:bg-[#121826] hover:text-slate-200'
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                      isActive ? 'text-white' : 'bg-[#0B0F19] text-slate-400 group-hover:text-slate-200'
                    }`}
                    style={
                      isActive
                        ? { backgroundColor: `${tab.accent}28`, color: tab.accent }
                        : undefined
                    }
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-[Montserrat] text-[11px] leading-tight font-bold sm:truncate sm:text-sm">
                      {tab.label}
                    </p>
                    <p className="hidden truncate text-[11px] text-slate-400 md:block">
                      {tab.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {activeTab === 'compare' && <BeforeAfterTab />}
        {activeTab === 'rgba' && <RgbaInspectorTab />}
        {activeTab === 'compositor' && <LayerCompositorTab />}
        {activeTab === 'fxlab' && <LocalFxLabTab />}
      </main>

      {/* Responsible Transparency Footer */}
      <footer className="mt-10 border-t border-slate-400/20 bg-[#121826]/80">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#10B981]/30 bg-[#10B981]/12 text-[#10B981]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="font-[Montserrat] text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Transparencia Responsable · SynthID &amp; C2PA
                </p>
                <p className="max-w-3xl text-xs leading-relaxed text-slate-300">
                  Todas las imágenes generadas y editadas con{' '}
                  <span className="font-semibold text-white">Nano Banana 3</span>{' '}
                  incorporan marcas digitales imperceptibles{' '}
                  <span className="font-semibold text-[#10B981]">SynthID</span> y
                  metadatos de procedencia{' '}
                  <span className="font-semibold text-[#2B4CFF]">
                    Credenciales de Contenido (C2PA)
                  </span>{' '}
                  para garantizar trazabilidad y uso responsable de contenido generado por IA.
                </p>
              </div>
            </div>

            <div className="shrink-0 text-xs text-slate-400 sm:text-right">
              <p className="font-semibold text-slate-200">Nano Banana FX Studio</p>
              <p>100% cliente · React + Vite + Canvas/SVG</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
