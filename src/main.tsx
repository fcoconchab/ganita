import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/manrope";
import "./styles/app.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Instalada en el iPhone con la barra de estado translúcida (instalaciones anteriores a este cambio):
// iOS entrega una ventana más baja que la pantalla y deja vacía la franja de abajo (WebKit 313800).
// Ahí la ventana ya termina sobre el indicador de inicio y no hay que sumarle el área segura (ver --safe-b en app.css).
// Se reconoce porque la ventana igual pasa por debajo de la barra de estado (área segura de arriba > 0).
// Con la barra de estado normal la ventana empieza bajo la barra de estado (arriba vale 0) y llega al borde de abajo:
// ahí el área segura de abajo es real y se respeta.
function safeTop(): number {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px)";
  document.body.appendChild(probe);
  const v = parseFloat(getComputedStyle(probe).paddingTop) || 0;
  probe.remove();
  return v;
}
function markShortViewport() {
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  const portrait = window.innerHeight > window.innerWidth;
  const screenH = Math.max(screen.width, screen.height);
  const short = standalone && portrait && screenH - window.innerHeight > 24 && safeTop() > 0;
  document.documentElement.classList.toggle("short-vp", short);
}
markShortViewport();
window.addEventListener("resize", markShortViewport);

// Funciona sin internet una vez instalada.
// En el iPhone la app instalada queda suspendida y no se recarga sola: al volver a ella
// se busca una versión nueva, y cuando el service worker nuevo toma el control, se recarga una vez.
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded) return; // primera instalación: no hace falta recargar
      reloaded = true;
      window.location.reload();
    });
    navigator.serviceWorker.register("./sw.js").then((reg) => {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {});
      });
    }).catch(() => {});
  });
}
