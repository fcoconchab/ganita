# Ganita · Casos y modo entrevista

Propuesta para el hito 3b (`docs/ROADMAP.md`). Dos partes: **qué matemática piden** en entrevistas de consultoría y finanzas, con la técnica del catálogo que la resuelve más rápido, y **cómo se practica** en paralelo con la ruta libre. Todavía no hay código: esto es la ficha para aprobar.

Leyenda del estado: ✓ ya estaba en el catálogo · ＋ agregada en este hito · ✗ falta (no se agrega aún).

---

## 1. Inventario: la matemática clásica de un caso

Ordenado de la base a lo financiero. Un caso típico usa 4 o 5 de estas filas encadenadas.

### A. Base (lo que se usa en todas las cuentas)

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| Sumar y restar cifras grandes | 564 + 283; 832 − 467 | `sum.izquierda-a-derecha` · `sum.compensacion` · `sum.contar-hacia-arriba` | ✓ |
| Multiplicar 2 × 1 y 2 × 2 cifras | 64 × 42 = 2.688 | `mul.distributiva-de-izquierda-a-derecha` · `mul.compensacion-metodo-de-resta` | ✓ |
| Multiplicar por 5, 25, 9, 11, 15 | 816 × 25 = 20.400 | `mul.x5-x25-x125` · `mul.x9-x99-x999` · `mul.x11-y-x101` · `mul.x15-y-x1-5` | ✓ (lecciones ×5, ×9, ×11 ya construidas) |
| Dividir con decimales | 1.794 ÷ 6 = 299 | `div.division-corta-de-izquierda-a-derecha` · `div.por-factores-y-cancelando` · `div.divisor-terminado-en-5` | ✓ |
| Fracciones ↔ % al vuelo | 1/8 = 12,5%; 1/7 = 14,3% | `fun.reciprocos-1-2-a-1-20` · `div.fraccion-decimal` · `pru.fracciones-decimales-con-multiplos` | ✓ |
| Guardar parciales mientras hablas | "dos mil quinientos sesenta… más ciento veintiocho" | `mem.decir-los-parciales-en-voz-alta` | ✓ |

### B. Ceros y magnitudes

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| Millones × miles sin perder ceros | 3,2 millones × 4.500 = 14.400 millones | `mag.mantisa-y-potencia-por-separado` | ✓ |
| Dividir magnitudes | 18.000 millones ÷ 3,6 millones = 5.000 | `mag.dividir-magnitudes` | ✓ |
| Billion vs billón, MM | US$ 2 billion = US$ 2.000 millones | `mag.escalera-de-nombres` | ✓ |
| Por cliente, por persona | US$ 300 millones ÷ 20 millones = US$ 15 | `mag.per-capita-y-por-unidad` | ✓ |
| Diario → anual, semanal → anual | $2.500 a la semana × 52 = $130.000 | `mag.anualizar` | ＋ |
| Puntos base sobre montos | 25 pb sobre US$ 2.000 millones = US$ 5 millones | `mag.puntos-base-sobre-montos-grandes` | ✓ |

### C. Porcentajes y crecimiento

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| % de un número | 15% de 84 = 12,6 | `fin.bloques-de-10-5-y-1` · `fin.x-de-y-y-de-x` | ✓ |
| Variación % (Δ%, ROI simple) | De 80 a 92 = 15% | `fin.variacion-porcentual` | ＋ |
| Puntos porcentuales vs % | Margen 20% → 25% = +5 pp = +25% | `fin.puntos-porcentuales-vs-porcentaje` | ＋ |
| Dos variaciones seguidas | +20% y −20% = −4% | `fin.cambios-sucesivos-a-b-ab` | ✓ |
| Volver al precio original | Sube 25%: para volver, baja 20% | `fin.subir-y-bajar-no-es-simetrico` | ✓ |
| Años para duplicar | 8%: 72 ÷ 8 = 9 años | `fin.reglas-del-72-114-y-144` | ✓ |
| CAGR desde un múltiplo | ×2 en 5 años ≈ 14,4% (real 14,87%) | `fin.cagr-por-multiplo` | ＋ |
| CAGR desde un retorno total | 14% en 3 años ≈ 4,45% anual | `fin.rentabilidad-anualizada` | ✓ |
| Proyectar n años | 5% por 10 años ≈ 62,75% | `fin.crecimiento-compuesto-binomial` · `est.1-x-1-nx` | ✓ |

### D. Rentabilidad y unit economics

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| Ingresos = precio × volumen; utilidad = ingresos − costos | La base del árbol de rentabilidad | Base (A) + magnitudes (B) | ✓ |
| Margen vs markup | Markup 25% = margen 20% | `fin.margen-vs-markup` | ✓ |
| Margen de una mezcla de productos | 70% al 30% y 30% al 10% = 24% | `fin.promedio-ponderado-por-mezcla` | ＋ |
| Break-even | Fijos $12 millones ÷ $2.000 = 6.000 unidades | `fin.punto-de-equilibrio` | ＋ |
| Payback | $500 millones ÷ $80 millones = 6,25 años | `fin.payback` | ＋ |
| LTV y LTV/CAC | $12.000 ÷ 4% = $300.000; CAC $100.000 → 3x | `fin.ltv-cac` | ＋ |
| Elasticidad y sensibilidad (si el precio sube x%, cuánto cae el volumen) | | | ✗ |

### E. Valoración

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| Múltiplo ↔ rendimiento | P/E 20 = 5% | `fin.p-e-rendimiento` | ✓ |
| Valor de un flujo que crece | 100 ÷ (8% − 3%) = 2.000 | `fin.perpetuidad-y-gordon` | ✓ |
| Traer un flujo al presente | $1.000 en 5 años al 10% ≈ 1.000 ÷ 1,61 = $621 | `fin.factores-de-descuento-ancla` | ＋ |
| Tasa mensual ↔ anual; nominal ↔ real | 1% mensual ≈ 12,68% anual | `fin.tasa-mensual-anual` · `fin.rentabilidad-real-fisher` | ✓ |
| VAN con varios flujos, TIR | | | ✗ (se hace con anualidades; queda para después) |

### F. Estimación y market sizing

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| Redondear sin perder precisión | 158 × 371 ≈ 160 × 370 | `est.dos-cifras-significativas` · `est.redondeo-compensado` | ✓ |
| Saber cuánto te equivocaste al redondear | 48 × 205 ≈ 10.000 − 1,8% = 9.820 (real 9.840) | `est.control-del-error` | ＋ |
| Market sizing por cadena | población → hogares → penetración → frecuencia → precio | `est.problemas-de-fermi` + escenarios | ✓ |
| Chequear que la respuesta tenga sentido | Magnitud y último dígito | `ver.cantidad-de-digitos` · `pru.descartar-alternativas` | ✓ |

**Resumen:** de 37 filas, 25 ya estaban, 10 se agregan en este hito (7 en la primera parte, 3 en esta) y 2 quedan pendientes (elasticidad, VAN/TIR).

---

## 2. Dos rutas en paralelo

```
                    ┌──────────────── HOY ────────────────┐
                    │ calentamiento → repasos → nueva →    │
                    │ mini caso del día                    │
                    └───────┬──────────────────┬──────────┘
                            │ mezcla           │
              ┌─────────────▼───┐        ┌─────▼──────────────┐
              │ RUTA LIBRE      │        │ MODO ENTREVISTA     │
              │ (Caminos)       │        │ (pista)             │
              │ por niveles,    │        │ sin bloqueo de      │
              │ N1 → N5         │        │ nivel, orden fijo   │
              └─────────┬───────┘        └─────┬──────────────┘
                        └────── mismo repaso espaciado ─┘
```

| | Ruta libre (Caminos) | Modo entrevista |
|---|---|---|
| Para qué | Volverse calculadora humana, sin apuro | Llegar listo a una entrevista o reunión |
| Orden | Por nivel; un nivel se abre con el 80% del anterior | Lista fija de la sección 1, de A a F |
| Bloqueo | Sí | No: cualquier técnica de la pista se puede tomar |
| Bases faltantes | Se resuelven antes de avanzar | Diagnóstico corto las detecta y las mete como calentamiento, sin bloquear |
| Fecha | No | Opcional: con fecha, la app reparte las técnicas que faltan en los días que quedan |
| Formato de práctica | Lecciones y problemas sueltos | Lecciones + mini casos cronometrados en voz alta |
| Repaso | Repaso espaciado | El mismo: una técnica aprendida en cualquier ruta es una sola habilidad |

### Cómo se salta el bloqueo sin perder la base

1. **Diagnóstico corto (unos 5 minutos):** 2 problemas por bloque (A a F). Mide aciertos y tiempo.
2. Cada bloque queda en verde (sabe), ámbar (lento) o rojo (falla).
3. Lo rojo de la base (A y B) entra como **calentamiento de 2 a 3 minutos** al inicio de cada sesión, con los hechos y técnicas que faltan. No bloquea: se avanza en la pista igual.
4. La pista empieza por el primer bloque no verde.

### Cómo se arma Hoy con las dos rutas

| Tramo | Sin fecha | Con fecha (menos de 14 días) |
|---|---|---|
| Calentamiento (Arsenal y bases rojas) | 20% | 15% |
| Repasos vencidos (de ambas rutas) | hasta 50% | hasta 35% |
| Técnica nueva | 1 cada 2 o 3 días, alternando rutas | 1 al día, de la pista |
| Mini caso del día | 1 | 2 |

Con fecha, los intervalos del repaso se acortan para que cada técnica de la pista aparezca al menos una vez en la última semana.

### El mini caso

Un mini caso encadena 3 a 5 cálculos de la sección 1. Ejemplo de forma (cifras de ejemplo, no de mercado):

```
Enunciado     Una cadena de cafeterías: 40 locales, 300 cafés al día por local, $2.500 por café.
Paso 1        Ventas diarias = 40 × 300 × 2.500 = $30 millones           (magnitudes)
Paso 2        Anual = 30 millones × 365 ≈ $11.000 millones               (anualizar)
Paso 3        Margen 20% → utilidad ≈ $2.200 millones                     (bloques de %)
Conclusión    "Cada local deja unos $55 millones al año"                  (por unidad)
```

Se califica por tiempo total contra una meta, por errores de magnitud (un cero de más es error aunque los dígitos estén bien) y por decir la conclusión. Entra al repaso como un ítem más.

---

## 3. Lo que cambia en la arquitectura (si se aprueba)

| Pieza | Cambio | Dónde |
|---|---|---|
| Pista | Contenido nuevo: lista ordenada de técnicas + bloques + diagnóstico | `src/content/tracks/entrevista.json` |
| Caso | Contenido nuevo: enunciado + pasos (cada uno con su generador) + conclusión | `src/content/cases/` |
| Hoy | La cola mezcla las dos rutas según la tabla de arriba | `src/core/daily.ts` |
| Repaso | Intervalo máximo según la fecha, si hay | `src/core/srs.ts` |
| Almacenamiento | Guardar pista activa, fecha y resultado del diagnóstico: sube a `ganita:v3` con migración | `src/core/storage.ts` |
| Pantallas | Una sola nueva: la pista (con su diagnóstico). Las lecciones y escenarios usan las pantallas que ya existen | `src/screens/` |

---

## 4. Decisiones (15-12-2026)

Francisco las delegó; quedan así hasta que el uso diga otra cosa.

| # | Tema | Decisión | Por qué |
|---|---|---|---|
| 1 | Orden | El 3b sigue después del 3. El bloque base de casos (división, % y magnitudes) se adelanta al hito 1b | No hay entrevista a la vista, pero si aparece, no se parte de cero ni apurado |
| 2 | Mezcla diaria | Fija, con la tabla de la sección 2. Sin opción en Ajustes; se revisa con datos de uso | Menos decisiones diarias; primero ver si la mezcla funciona |
| 3 | Mini caso | Tipo de contenido nuevo `Caso` (enunciado + pasos con generador + conclusión) | Encadena cálculos y se califica entero, cosa que un escenario suelto no hace |
| 4 | Fecha | Sin entrevista con fecha: el modo con fecha queda diseñado pero no es prioridad | Se construye la pista sin reparto por días; la fecha se suma si aparece una entrevista |
