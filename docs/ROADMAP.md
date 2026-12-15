# Ganita · Hoja de ruta

Cómo se construye, en qué orden y cuándo algo está "listo". Se actualiza al cerrar cada hito.

---

## Cómo trabajamos (cada funcionalidad pasa por esto)

```
1. FICHA      → 2. CONSTRUIR → 3. VERIFICAR       → 4. PUBLICAR → 5. USAR 3 DÍAS → 6. AJUSTAR
qué, por qué,    código +       tests, capturas      push a main    en tu iPhone,     y recién ahí
cómo se sabe     tests          iPhone, cuentas      (Pages)        anotas lo que      el siguiente
que está listo                  verificadas                         molesta
(Francisco aprueba)                                                 (Francisco)
```

Regla: **no se empieza un hito sin cerrar el anterior.** "Perfecto" no se diseña de una vez: sale de usarlo todos los días y corregir.

## Definición de "listo"

| Para | Listo cuando |
|---|---|
| Una lección | 6 pasos completos · generador con test · cada ejemplo verificado con código · animación del "por qué" · probada en iPhone, oscuro y claro |
| Un hecho o regla | Su estrategia de respaldo tiene test y termina en el resultado correcto |
| Un hito | Todo lo anterior + Francisco lo usó 3 días sin bloqueos |

---

## Hitos

| # | Hito | Contenido | Estado |
|---|---|---|---|
| 0 | **Fase 0 en tu iPhone** | Arsenal, diagnóstico, repaso espaciado, lección ×11 | Publicado · falta validar en iPhone |
| 0.5 | **Cimientos** | Respaldo del progreso (exportar/importar), ajustes (largo de sesión, sonido, tema), registro de tiempos, correcciones de tu prueba | Publicado · respaldo, ajustes, tiempos y pulido visual del juego; faltan tus correcciones del iPhone y 3 días de uso |
| 1a | **Victorias rápidas** | ×5 · ×25 · ×125 · ×9 · ×99 · cuadrados terminados en 5 | Publicado · 3 lecciones; falta probarlas en iPhone y 3 días de uso (en paralelo con el cierre del 0.5) |
| 1b | **Métodos generales** | Compensación · complemento · distributiva de izquierda a derecha · **base de casos:** división corta y por factores, fracción ↔ %, bloques de %, variación %, ceros y magnitudes (adelantado del 3b) | Pendiente |
| 2 | **Primeros shows** | Raíz cúbica de 6 dígitos · raíz quinta · cubos 1-10 al Arsenal · modo público | Pendiente |
| 1c | **Védico I** | Base cercana (Nikhilam) · diferencia de cuadrados · bloques de % | Pendiente |
| 3 | **Mundo real · Chile** | UF y dólar del día · IVA · propinas · rentabilidades | Pendiente |
| 3b | **Casos y matemática financiera** | Ceros y magnitudes · estimación con control de error · market sizing por cadena · márgenes, mezcla y break-even · crecimiento (Δ%, pp, CAGR, regla del 72) · payback · mini casos cronometrados | Pendiente · ficha abajo |
| 4 | **Modos** | Oído (la app dicta) · presión · conversación | Pendiente |
| 5 | **Avanzado** | Cuadrados 3-4 dígitos · 3×3 · código fonético · calendario | Pendiente |

### Ficha del hito 3b · Casos y matemática financiera

Inventario completo de la matemática de entrevistas (37 filas con su técnica) y diseño del **modo entrevista** en paralelo con la ruta libre: `docs/CASOS.md`.

**Qué:** la cuenta de una entrevista de consultoría (case math) y de una reunión de finanzas: rápida, en voz alta y con la magnitud correcta.
**Por qué después del 3:** reutiliza sus bases (%, tasas, rentabilidades, escenarios con contexto) y el mismo tipo de contenido (escenario = texto + generador).

| Bloque | Técnicas del catálogo | Estado en catálogo |
|---|---|---|
| Ceros y magnitudes (base, se adelanta al 1b) | `mag.escalera-de-nombres` · `mag.mantisa-y-potencia-por-separado` · `mag.dividir-magnitudes` · `mag.per-capita-y-por-unidad` · `mag.puntos-base-sobre-montos-grandes` · **`mag.anualizar`** | 1 nueva |
| Estimación con control de error | `est.dos-cifras-significativas` · `est.redondeo-compensado` · **`est.control-del-error`** | 1 nueva |
| Market sizing por cadena | `est.problemas-de-fermi` (población → hogares → penetración → frecuencia → precio) | Existía; la cadena va como escenario |
| Márgenes, mezcla y unit economics | `fin.margen-vs-markup` · **`fin.promedio-ponderado-por-mezcla`** · **`fin.punto-de-equilibrio`** · **`fin.ltv-cac`** | 3 nuevas |
| Crecimiento | **`fin.variacion-porcentual`** · **`fin.puntos-porcentuales-vs-porcentaje`** · `fin.cambios-sucesivos-a-b-ab` · `fin.subir-y-bajar-no-es-simetrico` · `fin.reglas-del-72-114-y-144` · **`fin.cagr-por-multiplo`** · `fin.rentabilidad-anualizada` | 3 nuevas |
| Inversión y valoración | **`fin.payback`** · **`fin.factores-de-descuento-ancla`** · `fin.perpetuidad-y-gordon` · `fin.p-e-rendimiento` | 2 nuevas |
| Mini casos cronometrados | Enunciado → cuenta en voz alta → conclusión ("y eso significa que…") | Formato nuevo, ver decisión abierta |

**Listo cuando:** cada técnica nueva tiene lección de 6 pasos o entra como escenario con generador y test · 10 mini casos con solución verificada por código · Francisco resuelve un mini caso de 4 pasos en menos de 2 minutos sin errores de magnitud · 3 días de uso.

**Modo entrevista:** pista sin bloqueo de niveles, con diagnóstico corto que mete las bases faltantes como calentamiento, fecha opcional, y Hoy que mezcla las dos rutas a diario; todo al mismo repaso espaciado. Detalle en `docs/CASOS.md`.

**Decisiones (15-12-2026, ver `docs/CASOS.md` sección 4):** el bloque base (división, % y magnitudes) se adelanta al 1b; mezcla diaria fija, sin Ajustes, revisada con datos de uso; el mini caso es un tipo nuevo `Caso`; sin fecha de entrevista, el modo con fecha queda diseñado pero no es prioridad.

**Datos de mercado:** las anclas (población, hogares, precios) se buscan antes de usarlas o se marcan como ejemplo. Población de Chile, Censo 2024: 18.480.432 personas (INE, 27-03-2025).

Los shows van antes del Védico I a propósito: con poco esfuerzo dan el primer "eres una máquina", y eso sostiene la práctica diaria de lo difícil.

La investigación (`docs/INVESTIGACION_PROMPT.md`) puede reordenar los hitos 1c en adelante.

---

## Riesgos conocidos

| Riesgo | Mitigación | Confianza |
|---|---|---|
| iOS borra datos de sitios web sin uso por 7 días | No aplica a apps agregadas a inicio; además hay respaldo en Ajustes y un aviso en Hoy si pasan 14 días sin respaldar | Media-alta |
| Umbrales de tiempo (1,5 s / 3 s) mal calibrados para ti | Registro de tiempos activo desde el hito 0.5; se revisan con 14 días y 300 respuestas (Ajustes → Tus tiempos) | Media |
| Demasiadas lecciones nuevas a la vez | Máximo 1 técnica nueva cada 2-3 días; el Arsenal es diario | Alta |
