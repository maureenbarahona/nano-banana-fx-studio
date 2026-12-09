<div align="center">
  <img src="public/assets/mascota-rgba.png" alt="Mascota Nano Banana FX Studio" width="130" />
  <h1>Nano Banana FX Studio</h1>
  <p><strong>Estudio visual interactivo 100% en el navegador</strong> creado con <strong>Antigravity IDE + Nano Banana 3</strong> — sin API keys, sin backend y 100% sin créditos.</p>

  <p>
    <a href="https://TU_USUARIO.github.io/nano-banana-fx-studio/"><strong>🚀 Ver Demo en Vivo</strong></a>
    ·
    <a href="#-las-4-pestañas-interactivas">✨ Funcionalidades</a>
    ·
    <a href="#-activos-generados-con-nano-banana-3">🖼️ Activos</a>
    ·
    <a href="#-ejecución-local">⚡ Ejecución Local</a>
  </p>
</div>

---

## 🌐 Demo en Vivo

👉 **https://TU_USUARIO.github.io/nano-banana-fx-studio/**

> Sustituye `TU_USUARIO` por tu usuario de GitHub una vez actives **Settings → Pages → Source: GitHub Actions**.

---

## 🎯 Acerca del Proyecto

**Nano Banana FX Studio** es una aplicación web interactiva construida con **React, Vite, TypeScript y Tailwind CSS** que integra activos visuales reales generados y editados con **Nano Banana 3** directamente desde **Antigravity IDE**.

Todo el procesamiento visual —comparación antes/después, análisis del canal alfa RGBA, composición multicapa con exportación a PNG/SVG editable y laboratorio de filtros en `<canvas>`— se ejecuta **100% del lado del cliente**, sin claves de API, sin servidores intermedios y sin costo de despliegue.

---

## ✨ Las 4 Pestañas Interactivas

| Pestaña | Qué hace |
| :--- | :--- |
| **1. Antes / Después** | Comparador interactivo con deslizador fluido (mouse, táctil y teclado `←`/`→`) para alternar entre dos demostraciones reales: **Edición Quirúrgica Multiturno** (`producto-base.png` vs `producto-editado-neon.png`) y **Control Exacto de Color HEX** (`badge-marca.png` vs `badge-esmeralda.png`). |
| **2. Inspector RGBA** | Comprueba la transparencia nativa real de `mascota-rgba.png`, `bolsa-cutout.png` o cualquier PNG propio sobre fondo ajedrezado, oscuro (`#0B0F19`), blanco (`#F8FAFC`), cobre (`#D96B38`), esmeralda (`#10B981`) o cualquier HEX libre. Incluye telemetría en vivo de píxeles transparentes/antialias y vista de **Mapa Alfa**. |
| **3. Compositor de Capas y SVG** | Combina de forma independiente `fondo-limpio.png`, `bolsa-cutout.png` y `mascota-rgba.png` (visibilidad, escala `40%–150%`, posición `X/Y` y opacidad) junto a una capa de **texto vivo editable** (Montserrat, Roboto, Playfair Display, monospace y color HEX). Permite restaurar la composición original, descargar **PNG compuesto** (`1344×756`) o exportar un **SVG autocontenido con nodos `<text>` editables** en Figma/Illustrator. |
| **4. Laboratorio FX Local** | Arrastra cualquier foto local (o usa los activos del estudio) y aplica efectos en tiempo real sobre `<canvas>`: **Duotono HEX de marca**, **Viñeta Neón**, **Borde Sticker Troquelado** y **Contraste Editorial**, con descarga en PNG en 1 clic. |

---

## 🖼️ Activos Generados con Nano Banana 3

Todos los recursos se encuentran en [`public/assets/`](public/assets/) y se cargan con rutas relativas (`./assets/...`) compatibles con subrutas de GitHub Pages:

| Vista previa | Archivo | Proporción / Modo | Uso en la app |
| :---: | :--- | :---: | :--- |
| <img src="public/assets/mascota-rgba.png" width="90" alt="Mascota RGBA" /> | `mascota-rgba.png` | `1:1` · PNG **RGBA** | Logotipo, Inspector RGBA y capa de sticker |
| <img src="public/assets/producto-base.png" width="120" alt="Producto Base" /> | `producto-base.png` | `16:9` · PNG RGB | Referencia "Antes" y fuente del Laboratorio FX |
| <img src="public/assets/producto-editado-neon.png" width="120" alt="Producto Editado Neón" /> | `producto-editado-neon.png` | `16:9` · PNG RGB | Edición quirúrgica "Después" (vaso negro mate + bokeh lluvioso) |
| <img src="public/assets/badge-marca.png" width="105" alt="Badge Marca" /> | `badge-marca.png` | `4:3` · PNG RGB | Paleta original con acento cobre `#D96B38` |
| <img src="public/assets/badge-esmeralda.png" width="105" alt="Badge Esmeralda" /> | `badge-esmeralda.png` | `4:3` · PNG RGB | Variante de control HEX exacto en verde esmeralda `#10B981` |
| <img src="public/assets/fondo-limpio.png" width="120" alt="Fondo Limpio" /> | `fondo-limpio.png` | `16:9` · PNG RGB | Capa base reconstruida sin producto para el Compositor |
| <img src="public/assets/bolsa-cutout.png" width="90" alt="Bolsa Cutout RGBA" /> | `bolsa-cutout.png` | `1:1` · PNG **RGBA** | Recorte aislado de "CAFÉ COPÁN" para Inspector RGBA y Compositor |

---

## ⚡ Ejecución Local

Requisitos: **Node.js 20+** y `npm`.

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Compilar versión de producción (verifica TypeScript + genera dist/)
npm run build
```

---

## 🚀 Despliegue Gratuito en GitHub Pages

El repositorio incluye el flujo automático [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. Sube el repositorio a GitHub en la rama `main`.
2. Ve a **Settings → Pages** y en **Build and deployment → Source** selecciona **GitHub Actions**.
3. Cada `push` a `main` (o ejecución manual con **Run workflow**) instalará dependencias (`npm ci`), compilará `dist/`, añadirá `dist/.nojekyll` y publicará la app automáticamente en `https://TU_USUARIO.github.io/nano-banana-fx-studio/`.

---

## 🛡️ Transparencia Responsable (SynthID y C2PA)

Todas las imágenes generadas y editadas con **Nano Banana 3** incorporan marcas de agua digitales imperceptibles **SynthID** y metadatos de procedencia **Credenciales de Contenido (C2PA)** para garantizar trazabilidad y uso responsable de contenido generado con inteligencia artificial.
