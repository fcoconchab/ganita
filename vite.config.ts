import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";

// Cada build deja una versión distinta en dist/sw.js (sale de los nombres con hash de los assets).
// Sin esto, sw.js quedaba idéntico entre publicaciones, el iPhone no veía un service worker nuevo
// y la app instalada seguía mostrando la versión anterior hasta cerrarla a mano.
function versionServiceWorker(): Plugin {
  return {
    name: "ganita-sw-version",
    apply: "build",
    closeBundle() {
      const dist = resolve(__dirname, "dist");
      const sw = resolve(dist, "sw.js");
      const assets = resolve(dist, "assets");
      if (!existsSync(sw) || !existsSync(assets)) return;
      const names = readdirSync(assets).sort().join("|");
      const version = createHash("sha256").update(names).digest("hex").slice(0, 10);
      const src = readFileSync(sw, "utf8");
      const out = src.replace(/const CACHE = "ganita-[^"]*";/, `const CACHE = "ganita-${version}";`);
      if (out === src) throw new Error("sw.js: no encontré la línea const CACHE para versionarla");
      writeFileSync(sw, out);
    },
  };
}

// Sello de la versión: va dentro de la app y en version.json, para que Ajustes diga si está abierta la última.
const BUILD = Date.now();
function versionFile(): Plugin {
  return {
    name: "ganita-version-json",
    apply: "build",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ build: BUILD }) });
    },
  };
}

// base relativa: funciona en GitHub Pages (/ganita/) y en local.
export default defineConfig({
  base: "./",
  plugins: [react(), versionServiceWorker(), versionFile()],
  define: { __BUILD__: BUILD },
  // las voces grabadas (src/content/voz)
  assetsInclude: ["**/*.bin"],
  // los tests que recorren todo el rango tardan 2 s solos y más de 5 s en el runner de 2 núcleos de GitHub, en paralelo
  test: { environment: "node", include: ["tests/**/*.test.ts"], testTimeout: 20_000 },
});
