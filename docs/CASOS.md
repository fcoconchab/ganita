# Ganita · Casos y modo entrevista

Propuesta para el hito 3b (`docs/ROADMAP.md`). Dos partes: **qué matemática piden** en entrevistas de consultoría y finanzas, con la técnica del catálogo que la resuelve más rápido, y **cómo se practica** en paralelo con la ruta libre. Todavía no hay código: esto es la ficha para aprobar.

Leyenda del estado: ✓ ya estaba en el catálogo · ＋ agregada en este hito · ◆ agregada el 16-12 al cruzar los libros de Francisco (decisión 5) · ✗ falta (no se agrega aún).

Fuentes del cruce del 16-12: Nugmanov (*Business Mental Math*), Lin (*Interview Math*), CaseCoach (*Business Math*, *Key Math Concepts*), Benjamin y Shermer, Bathia (védico) y Abhishek. Los ejemplos son propios o recalculados y verificados con código; no se copia texto de los libros a la app.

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
| Decimales | 5,61 × 3,8 = 561 × 38 = 21.318 → 21,318 | Regla nueva en `mag.mantisa-y-potencia-por-separado`: operar como enteros y correr la coma tantos lugares como decimales hay | ◆ regla |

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
| % alto (sobre 50%) | 80% de 33 millones = 33 − 6,6 = 26,4 millones | Regla nueva en `fin.bloques-de-10-5-y-1`: total menos el complemento | ◆ regla |
| Total desde una parte | 35% son 42 → 42 ÷ 35 × 100 = 120 | `fin.total-desde-porcentaje` | ◆ |
| ¿Cumple una meta de crecimiento? | De 840 a 950 con meta 12%: 12% de 840 = 84 + 16,8 = 100,8 y creció 110 → cumple (real 13,1%) | `fin.umbral-sin-dividir`: armar la meta en pesos y comparar, sin dividir | ◆ |
| Variación % (Δ%, ROI simple) | De 80 a 92 = 15% · de 300 a 335: 3 = 1%, 35 ÷ 3 = 11,7% | `fin.variacion-porcentual` (regla nueva: con base redonda, primero cuánto vale 1%) | ＋ · ◆ regla |
| Puntos porcentuales vs % | Margen 20% → 25% = +5 pp = +25% | `fin.puntos-porcentuales-vs-porcentaje` | ＋ |
| Dos variaciones seguidas | +20% y −20% = −4% | `fin.cambios-sucesivos-a-b-ab` | ✓ |
| Volver al precio original | Sube 25%: para volver, baja 20% | `fin.subir-y-bajar-no-es-simetrico` | ✓ |
| Años para duplicar | 8%: 72 ÷ 8 = 9 años | `fin.reglas-del-72-114-y-144` | ✓ |
| Múltiplo tras n años | 8% por 12 años: 8 × 12 = 96 → ×2,5 (real ×2,52) · 10% por 3 años: 56 × 11 × 11 × 11 ÷ 1.000 = 74,5 | Regla nueva en `fin.reglas-del-72-114-y-144`: tabla r × n (42 → ×1,5 · 72 → ×2 · 96 → ×2,5 · 114 → ×3 · 144 → ×4 · 168 → ×5, para tasas de 6% a 10%); 10% por período = ×11 y correr la coma | ◆ regla |
| CAGR desde un múltiplo | ×2 en 5 años ≈ 14,4% (real 14,87%) | `fin.cagr-por-multiplo` | ＋ |
| CAGR desde un retorno total | 14% en 3 años ≈ 4,45% anual | `fin.rentabilidad-anualizada` | ✓ |
| Proyectar n años | 5% por 10 años ≈ 62,75% (real 62,89%) | `fin.crecimiento-compuesto-binomial` · `est.1-x-1-nx` | ✓ |

### D. Rentabilidad y unit economics

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| Ingresos = precio × volumen; utilidad = ingresos − costos | La base del árbol de rentabilidad | Base (A) + magnitudes (B) | ✓ |
| Margen vs markup | Markup 25% = margen 20% | `fin.margen-vs-markup` | ✓ |
| Margen de una mezcla de productos | 70% al 30% y 30% al 10% = 24% | `fin.promedio-ponderado-por-mezcla` | ＋ |
| Break-even | Fijos $12 millones ÷ $2.000 = 6.000 unidades | `fin.punto-de-equilibrio` | ＋ |
| Payback | $500 millones ÷ $80 millones = 6,25 años | `fin.payback` | ＋ |
| LTV y LTV/CAC | $12.000 ÷ 4% = $300.000; CAC $100.000 → 3x | `fin.ltv-cac` | ＋ |
| Elasticidad y descuentos | E = −1,5: precio +10% → volumen −15%, ingreso × 1,10 × 0,85 = −6,5% · margen 40% y descuento 10% → +33% de volumen para empatar (10 ÷ 30) | `fin.elasticidad`: %ΔQ = E × %ΔP; volumen para empatar = descuento ÷ (margen − descuento); con papel, tabla antes/después | ◆ |
| Estado de resultados y EBITDA | Bruto 1,3 − gastos de administración y ventas 0,5 = EBITDA 0,8, igual que 0,35 + 0,15 + 0,05 + 0,25 | `fin.cascada-eerr`: EBITDA por arriba cuando la depreciación va en línea aparte; va como estructura de mini caso | ◆ |

### E. Valoración

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| Múltiplo ↔ rendimiento | P/E 20 = 5% | `fin.p-e-rendimiento` | ✓ |
| EV ↔ patrimonio | EV = 8 × EBITDA 50 = 400; − deuda 120 + caja 20 = patrimonio 300; con 20 acciones, 15 por acción | `fin.puente-ev-patrimonio` | ◆ |
| Valor de un flujo que crece | 100 ÷ (8% − 3%) = 2.000 | `fin.perpetuidad-y-gordon` | ✓ |
| Traer un flujo al presente | $1.000 en 5 años al 10% ≈ 1.000 ÷ 1,61 = $621 | `fin.factores-de-descuento-ancla` | ＋ |
| Tasa mensual ↔ anual; nominal ↔ real | 1% mensual ≈ 12,68% anual | `fin.tasa-mensual-anual` · `fin.rentabilidad-real-fisher` | ✓ |
| VAN con varios flujos, TIR | | | ✗ (se hace con anualidades; queda para después) |

### F. Estimación y market sizing

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| Redondear sin perder precisión | 158 × 371 ≈ 160 × 370 | `est.dos-cifras-significativas` · `est.redondeo-compensado` | ✓ |
| Saber cuánto te equivocaste al redondear | 48 es 50 − 4% y 205 es 200 + 2,5%: 10.000 − 1,5% = 9.850 (exacto 9.840). El % se mide contra el redondo | `est.control-del-error` | ✓ |
| Market sizing por cadena | población → hogares → penetración → frecuencia → precio | `est.problemas-de-fermi` + escenarios (regla nueva: segundo camino por oferta, locales × clientes al día × ticket, para triangular) | ✓ · ◆ regla |
| Chequear que la respuesta tenga sentido | Magnitud y último dígito | `ver.cantidad-de-digitos` · `pru.descartar-alternativas` | ✓ |
| Chequear las unidades | Litros = empleados × (litros ÷ empleado) | `ver.chequeo-de-unidades`: la ecuación con unidades antes de los números; paso fijo de cada mini caso | ◆ |

### G. Probabilidad y operaciones

| Qué piden | Ejemplo | Técnica más rápida | Estado |
|---|---|---|---|
| Probabilidad y valor esperado | 60% de llegar a la final × 50% de ganarla = 30%; × $800 millones = $240 millones esperados | `pru.valor-esperado`: "y" multiplica, "o" suma; valor esperado = probabilidad × monto | ◆ |
| Escalar una proporción | 12 personas hacen 32.000 litros; para 60.000 hacen falta 22,5 → 23 personas, contratar 11 | `pru.regla-de-tres`: pasar por la unidad y escalar; va como escenario de mini caso | ◆ |
| Utilización y eficiencia | 20 de 100 de capacidad = 20% | División con contexto (base A); va como mini caso | ✓ |

**Resumen:** de 48 filas, 26 ya estaban, 10 se agregaron el 15-12, 8 son técnicas nuevas del cruce con los libros el 16-12 (◆; elasticidad era una de las pendientes), 3 se resuelven con una regla nueva dentro de una lección que ya existe (◆ regla) y 1 queda pendiente (VAN de varios flujos y TIR). En total son 5 reglas nuevas: 3 en filas nuevas y 2 dentro de filas que ya estaban.

**Construido (17-12, hito 3b·3):** lecciones de `fin.total-desde-porcentaje`, `fin.umbral-sin-dividir`, `fin.promedio-ponderado-por-mezcla`, `fin.elasticidad` y `pru.valor-esperado`; reglas de puntos vs % y anualizar; Fermi por oferta en el caso de gimnasios; `fin.cascada-eerr` como paso del caso de licitación. **Construido (17-12, hito 3b·4):** lecciones de `fin.payback` con `fin.ltv-cac`, `fin.factores-de-descuento-ancla` y `fin.puente-ev-patrimonio`; regla de rentabilidad anualizada dentro de CAGR (cuadrados y cubos); 3 mini casos más (total 10). Sigue pendiente la fila de VAN de varios flujos y TIR.

Prioridad de las 8 técnicas nuevas: **alta** (lección de 6 pasos) `fin.total-desde-porcentaje`, `fin.umbral-sin-dividir`, `fin.elasticidad`, `fin.puente-ev-patrimonio`, `pru.valor-esperado`; **media** (dentro de los mini casos) `fin.cascada-eerr`, `ver.chequeo-de-unidades`, `pru.regla-de-tres`.

---

## 2. Dos rutas en paralelo

**Construido el 23-12 como Ruta con meta** (`docs/ROADMAP.md`, hito R): la pista de Entrevista ordena lo nuevo en Hoy, sin bloqueo y con el mismo repaso. En vez de alternar dos rutas, se elige una y las demás técnicas siguen detrás. No están construidas la fecha ni la mezcla por porcentajes de más abajo.

**Construido el 28-12 el diagnóstico corto como Lo que ya sabes** (hito Q): mide técnica por técnica las 12 que siguen en la ruta, no 2 problemas por bloque, porque un bloque en verde no dice cuál lección saltarse. No hay calentamiento aparte: lo que falla queda en su lugar de la ruta.

**Construido el 25-12 el Simulacro de entrevista** (hito E): cierra la pista con preguntas habladas, una estimación y un mini caso, con reloj y evaluación.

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

Cada mini caso parte con el chequeo de unidades (`ver.chequeo-de-unidades`): la ecuación en palabras y con unidades antes de los números.

**Construido (3b·1, 17-12):** cafetería (4 pasos, meta 1:40), lanzamiento de un producto (3 pasos, 1:15) y compra de una empresa (5 pasos, 2:00, cierra con la grilla MOIC a TIR). Cada paso parte del resultado correcto del anterior. No entra al repaso espaciado como ítem: se guarda en el registro y cuenta para el peldaño Máquina de las técnicas que usa.

### Elige la ruta (agregado el 16-12)

Un árbol por operación, idea de Nugmanov adaptada a las técnicas de Ganita: se baja por las preguntas y la primera que dice sí elige la técnica. Sirve para que 132 técnicas no sean una caja de trucos que no da tiempo de revisar en una reunión.

```
Primero: quitar los ceros finales (vuelven al final)
¿Uno es 5, 25, 9, 11 o 15?                         sí → atajo del 1a            36 × 25 = 3.600 ÷ 4 = 900
  no ↓
¿Los dos cerca de 100, o equidistantes de un redondo?  sí → Nikhilam o dif. de cuadrados   48 × 52 = 2.496
  no ↓
¿Uno termina en 8, 9, 1 o 2?                       sí → compensación            47 × 39 = 1.880 − 47 = 1.833
  no ↓
¿Uno se parte en factores chicos?                  sí → doblar y dividir        28 × 45 = 14 × 90 = 1.260
  no ↓
Distributiva de izquierda a derecha (sirve siempre)                             53 × 17 = 530 + 371 = 901
Al final: último dígito y cantidad de cifras
```

| Operación | Orden de preguntas |
|---|---|
| División | Ceros → ¿entre 5 o 25? (×2 o ×4 y correr la coma) → ¿divisor termina en 5? (doblar ambos) → ¿divisor se parte en factores? → ¿fracción conocida? → por trozos (826 ÷ 7 = 100 + 10 + 8 = 118) |
| Porcentaje | ¿50, 25, 20 o 10%? (÷2, ÷4, ÷5, correr la coma) → ¿sobre 50%? (total menos complemento) → ¿x% de y es más fácil como y% de x? → bloques de 10, 5 y 1% |
| ¿Cumple una meta? | Nunca dividir: umbral en pesos y comparar |

**Práctica:** la app muestra un problema y tres chips con técnicas; primer toque, la ruta; después, el cálculo. Se califican las dos cosas y entran al mismo repaso espaciado.

**Construido (3b·2, 17-12):** tarjeta en Hoy con 10 problemas. Cambio contra la propuesta: la elección y la cuenta se guardan en el registro pero no mueven el repaso espaciado (es práctica, como la Ronda Chile); la elección cuenta para el peldaño Máquina (3 bien seguidas). Los árboles son los de Herramientas (`TREES` de `src/content/learn.ts`), no una carpeta `src/content/routes/`.

### Papel rápido (agregado el 16-12)

**Construido (3b·2, 17-12):** interruptor "Con papel" en los mini casos (récord aparte, no cuenta para Máquina) y una práctica de 8 cuentas largas en Aprender con metas propias (4 × 2 cifras 40 s, columna de 5 números 30 s, división de 5 cifras 35 s), protocolo de 5 pasos y hoja de dos columnas para imprimir (`hoja.html`). No entra en la sesión diaria.

El papel no es trampa: es otra destreza, con su protocolo. Un interruptor "con papel" en los mini casos y en la sesión: la app muestra o dicta, se escribe en papel y se teclea solo el resultado. Problemas más largos (4 × 2 cifras, cadenas de 4 pasos), metas de tiempo propias y registro aparte, para no mezclar estos tiempos con los mentales.

| Usar papel cuando | Protocolo de la hoja (CaseCoach y Benjamin) | Técnicas de papel (ya en el catálogo) |
|---|---|---|
| La cadena tiene más de 3 pasos | 1. Plantear la ecuación en palabras antes de los números | En cruz en una línea, sin parciales: 47 × 36 = 1.692 |
| Hay más de 4 cifras significativas | 2. Hoja en dos columnas: estructura a la izquierda, cuentas a la derecha | Columnas: sumar hacia abajo, verificar hacia arriba |
| Viene de una tabla o exhibit | 3. Unidad arriba de cada columna; ceros al margen, se reponen al final | División por trozos y división corta |
| Hay que guardar un resultado | 4. Una operación por línea; encerrar cada subtotal | Raíz cuadrada cifra a cifra |
| | 5. Chequear magnitud y decir la conclusión | Prueba del 9 sobre la columna |

La app puede ofrecer una hoja de dos columnas para imprimir.

---

## 3. Lo que cambia en la arquitectura (si se aprueba)

| Pieza | Cambio | Dónde |
|---|---|---|
| Pista | Contenido nuevo: lista ordenada de técnicas + bloques + diagnóstico | `src/content/tracks/entrevista.json` |
| Caso | Contenido nuevo: enunciado + pasos (cada uno con su generador) + conclusión. **Construido en el 3b·1** como generadores en `src/core/casos.ts` (con tests), registro modo `caso`, sin cambio de formato | `src/core/casos.ts` |
| Hoy | La cola mezcla las dos rutas según la tabla de arriba | `src/core/daily.ts` |
| Repaso | Intervalo máximo según la fecha, si hay | `src/core/srs.ts` |
| Almacenamiento | Guardar pista activa, fecha y resultado del diagnóstico: sube a `ganita:v3` con migración | `src/core/storage.ts` |
| Pantallas | Una sola nueva: la pista (con su diagnóstico). Las lecciones y escenarios usan las pantallas que ya existen | `src/screens/` |
| Elige la ruta | Contenido nuevo: árboles de ×, ÷ y % como datos; problema con tres chips de técnica antes de calcular. Lógica de qué ruta corresponde, pura y con tests | `src/content/routes/` · `src/core/route.ts` |
| Papel rápido | Bandera `papel` en la sesión y el mini caso; el registro suma el modo `papel` con metas propias (sin cambio de formato si entra como campo opcional) | `src/core/` · registro |

---

## 4. Decisiones (15 y 16-12-2026)

Las 4 primeras las delegó Francisco; la 5 y la 6 las eligió el 16-12 tras el cruce con sus libros. Quedan así hasta que el uso diga otra cosa.

| # | Tema | Decisión | Por qué |
|---|---|---|---|
| 1 | Orden | El 3b sigue después del 3. El bloque base de casos (división, % y magnitudes) se adelanta al hito 1b | No hay entrevista a la vista, pero si aparece, no se parte de cero ni apurado |
| 2 | Mezcla diaria | Fija, con la tabla de la sección 2. Sin opción en Ajustes; se revisa con datos de uso | Menos decisiones diarias; primero ver si la mezcla funciona |
| 3 | Mini caso | Tipo de contenido nuevo `Caso` (enunciado + pasos con generador + conclusión) | Encadena cálculos y se califica entero, cosa que un escenario suelto no hace |
| 4 | Fecha | Sin entrevista con fecha: el modo con fecha queda diseñado pero no es prioridad | Se construye la pista sin reparto por días; la fecha se suma si aparece una entrevista |
| 5 | Cruce con los libros | Entran al 3b las 8 técnicas nuevas (◆), las 5 reglas, Elige la ruta y Papel rápido | Los mini casos ya necesitan papel y elegir técnica; separarlos duplica trabajo |
| 6 | Aviso de ceros | "Dígitos bien, ceros mal" en todas las respuestas, adelantado a las correcciones del hito 0.5 | Es barato y ataca el error más repetido de Francisco (ceros y coma, según su guía de errores) |
