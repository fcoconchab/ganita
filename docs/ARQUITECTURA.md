# Ganita · Arquitectura

Cómo está pensada la app, de lo pedagógico a lo técnico. Si algo del código no calza con este documento, manda este documento (o se actualiza a propósito).

---

## 1. La idea en una frase

**Anki + Duolingo para cálculo mental:** lecciones que enseñan cada técnica y explican por qué funciona, más repaso espaciado para que nada se olvide.

Público: primero Francisco (parte desde cero, con tablas lentas bajo presión). Después, quizás, estudiantes de PAES, GMAT y GRE, y profesionales de finanzas.

---

## 2. El mapa de la app

```
┌──────────────── HOY · sesión diaria armada por la app ────────────────┐
│  calentamiento  →  repasos vencidos  →  algo nuevo  →  desafío        │
└───────────────────────────────────────────────────────────────────────┘
      │                   │                    │                  │
 ┌────▼─────┐      ┌──────▼──────┐      ┌──────▼─────┐     ┌──────▼──────┐
 │ CAMINOS  │      │  ARSENAL    │      │   SHOWS    │     │ MUNDO REAL  │
 │ aprender │      │ automatizar │      │ impresionar│     │  aplicar    │
 └────┬─────┘      └──────┬──────┘      └──────┬─────┘     └──────┬──────┘
      └───────────────────┴──── MAPA ─────────┴───────────────────┘
```

| Pilar | Qué hace | Unidad de contenido | Ejemplo |
|---|---|---|---|
| **Caminos** | Enseña técnicas, una lección a la vez | Lección de 6 pasos | Camino Védico → Nikhilam |
| **Arsenal** | Automatiza hechos para recordarlos en menos de 1,5 s | Hecho (pregunta → respuesta fija) | 7 × 8 = 56 |
| **Shows** | Entrena hazañas para impresionar, con guion. Pestaña propia: cada show con su lección, un ensayo de 5 con reloj (récord) y el modo público | Show (lección + ensayo + modo público, `src/core/shows.ts`) | Raíz cúbica de 6 dígitos |
| **Mundo real** | Aplica todo a situaciones con contexto. Pestaña propia (hito 3): UF y dólar del día, lecciones de plata y la Ronda Chile | Escenario (texto + generador): problema con contexto (`display.lead`) y margen (`tol`) | "Arriendo · 18 UF ¿en pesos?" |
| **Mapa** | Muestra el progreso: lo dominado brilla, lo que se olvida se apaga | Vista del catálogo | Matriz rama × nivel |
| **Hoy** | Arma la sesión diaria, sin que tengas que decidir | Cola de ítems | 12 minutos mezclados |

---

## 3. Modelo de contenido

Todo el contenido son **datos**, no pantallas. Una pantalla de lección sabe mostrar cualquier lección; agregar una técnica nueva es agregar datos.

```
TÉCNICA (catálogo)          "Base cercana (Nikhilam)"  · rama MUL · nivel N3
   │ se enseña con
   ▼
LECCIÓN (6 pasos)           truco → por qué → regla → guiada → práctica → jefe
   │ al aprobar el jefe crea
   ▼
HABILIDAD (skill)           tiene estado de repaso: cuándo toca, qué tan dominada
   │ se practica con
   ▼
GENERADOR                   crea problemas nuevos: 96 × 97, 103 × 108…
```

Los hechos del Arsenal son el caso más simple: no tienen lección ni generador. Cada hecho es su propio ítem de repaso.

| Concepto | Dónde vive | Qué guarda |
|---|---|---|
| Técnica | `src/content/techniques.json` | id, rama, nivel, nombre, ejemplo, escuelas, si es show |
| Hecho | `src/core/facts.ts` | a, b, respuesta, nivel (tier), estrategia de respaldo |
| Lección | `src/content/lessons/*.ts` | pasos, textos, visual del "por qué", generador |
| Problema | `src/core/generators.ts` | a, b, operación (+ − × ÷ ², potencia `^`, raíz `√` con índice), respuesta (con decimales), camino, ayuda; si hace falta, un enunciado propio (`display`: palabras, fracción, unidad) y la tecla de coma |
| Estado de repaso | almacenamiento del teléfono | por ítem: intervalo, facilidad, próxima fecha, historial |

---

## 4. Cómo se aprende: la lección en 6 pasos

| # | Paso | Para qué | Ejemplo con ×11 |
|---|---|---|---|
| 1 | **El truco** | Engancha: muestra el resultado mágico primero | 72 × 11 = 792: el 7 y el 2 se separan y el 9 cae al medio |
| 2 | **Por qué funciona** | Entender hace que no se olvide | 72 × 11 = 720 + 72, sumado en columnas: la cifra del medio es 7 + 2 |
| 3 | **La regla completa** | Cubre los casos difíciles | 85 × 11: 8 + 5 = 13 → se lleva 1 → 935 |
| 4 | **Práctica guiada** | Hacerlo con ayuda visible | Primero la cifra del medio, después el resultado |
| 5 | **Práctica libre** | Sin ayuda, sin tiempo | 8 problemas generados |
| 6 | **Jefe** | Demostrar dominio | 10 problemas con reloj; 9 de 10 para aprobar |

Al aprobar el jefe, la técnica entra al repaso espaciado como **habilidad**: desde ese día aparece mezclada en las sesiones diarias.

---

## 5. Cómo no se olvida: el repaso espaciado

Cada ítem (un hecho o una habilidad) tiene un **intervalo**: los días que faltan para volver a preguntarlo. Si respondes bien, el intervalo crece. Si fallas, vuelve a empezar.

```
Respuesta        Qué pasa con el intervalo         Ejemplo (intervalo actual 6 días)
─────────────    ──────────────────────────────    ─────────────────────────────────
Error            vuelve a 0, repite en la sesión   0 días
Lenta (> 3 s)    × 1,2                             7 días
Bien             × facilidad (≈ 2,5)               15 días
Rápida (< 1,5 s) × facilidad × 1,3                 20 días
```

- La **calificación sale del tiempo**: no tienes que decir "me costó". La app lo mide.
- Los umbrales (1,5 s y 3 s) son para hechos del Arsenal. Cada habilidad tiene su propio tiempo objetivo.
- Un error dentro de la sesión vuelve a aparecer 3 preguntas después (hasta 2 veces).
- **El reintento fija, no mide.** Cuando reaparece, ya viste la respuesta: si aciertas, el ítem vuelve mañana (intervalo 1) y el próximo acierto salta a 3 o 4 días; si fallas, sigue vencido sin castigar dos veces. El reintento no entra al historial, así no infla el rango (`relearn` en `src/core/srs.ts`).
- **Repetir seguido no estira el plazo** (28-12). Acertar antes de que venza solo prueba que se recuerda después de los días que pasaron: el intervalo crece según esos días, nunca más que a tiempo (medio día de margen). Antes, 5 aciertos rápidos en un día daban 193 días. El rango sí cuenta esos aciertos.
- **Tope de 90 días** (`INTERVAL_MAX`): todo se comprueba al menos una vez por trimestre.
- **Corrección de una vez** (`fairSpacing`, en `migrate`): los plazos ya inflados se rehacen desde los intentos guardados y el repaso se adelanta. No cambia historial ni rango. `meta.spacing` marca que ya se hizo; la versión de los datos sigue en 2.
- Es una variante simple de SM-2, el algoritmo de Anki. Si la investigación muestra algo mejor (por ejemplo FSRS), se cambia en un solo archivo: `src/core/srs.ts`.

---

## 6. Cómo se mide el dominio

Cada hecho y cada habilidad tiene un rango. Se calcula con los últimos 3 intentos:

| Rango | Condición | Color en el mapa |
|---|---|---|
| Nuevo | Sin intentos | Gris |
| Aprendiz | Algún error, o más lento que 3 s | Ámbar |
| Fluido | 3 aciertos, mediana bajo 3 s | Verde suave |
| Automático | 3 aciertos, mediana bajo 1,5 s | Verde intenso |
| Máquina | Automático y con un intervalo de 21 días o más | Dorado |

**Repaso atrasado:** si el repaso venció hace más de 2 días, la celda queda solo con el borde del color de su rango (el rango no cambia) y se llena al responder. Mueven el Arsenal la sesión de Hoy, Practicar y Diagnóstico; los otros modos y las lecciones quedan solo en el registro.

Con menos de 3 intentos el rango es **provisorio** (máximo Fluido), para que el diagnóstico ya muestre diferencias. Para desbloquear niveles se exigen los 3 intentos.

Un ítem que ya venció y no se repasa **se apaga** en el mapa: así se ve el olvido antes de que pase.

### Escalera de una técnica (hito D)

Las técnicas (lecciones) se miden con una escalera propia de 5 peldaños, calculada del historial de su habilidad (`s:<lección>`) en `src/core/ladder.ts`. No guarda nada nuevo.

| Peldaño | Condición |
|---|---|
| Aprendida | Jefe aprobado |
| Fijada | Bien en 3 días locales distintos (cuenta el día del jefe). Queda ganada aunque después haya un error |
| Fluida | Últimos 3 intentos sin error y mediana bajo 2× la meta de la lección |
| Automática | Igual, con mediana bajo la meta |
| Máquina | Automática con intervalo de 21 días o más, su ruta elegida bien las últimas 3 veces en Elige la ruta (3b·2) y, si la técnica sale en un mini caso, uno aprobado (3b·1) |

En Aprender cada técnica es un anillo de 5 segmentos. **Lo nuevo, hasta dos a la vez** (23-12; antes, de a uno): Hoy sugiere una técnica nueva mientras haya menos de 2 sin fijar (`FIX_AT_ONCE`); Aprender nunca bloquea. Con menos de la mitad de las tablas del 2 al 9 consolidadas, Tablas del 11 al 19 no se sugiere primero (se apoya en ellas).

### Ruta con meta (23-12)

El orden en que llega lo nuevo lo decide para qué entrenas (`settings.goal`): Día a día (47 técnicas), Entrevista (62), Finanzas (60), Shows (25) o Todo (96). El orden y lo que se abre en el camino son datos (`src/content/rutas.ts`); la lógica es pura (`src/core/ruta.ts`). Después de la ruta siguen las demás, en el orden de siempre. Sin meta elegida, Hoy pregunta y el orden es el de siempre.

| Pieza | Qué hace |
|---|---|
| Tarjeta en Hoy | La pregunta "¿Para qué entrenas?" o, ya elegida: un tramo por técnica del color de su peldaño, las que se están fijando, la que sigue y qué falta para el próximo logro |
| Pantalla de la ruta | Cambiar de meta, semanas que faltan (2,1 días por técnica con práctica diaria, simulado), y la lista con los mini casos, escenas, shows y la Ronda Chile en el punto donde ya tienes todas sus técnicas |
| Fijar | Hasta quedar Fijada, el repaso de una técnica tiene tope de 1 y 3 días (`reviewSkill`): días 0, 1 y 4 para todos. Antes, responder rápido la mandaba a los días 0, 2 y 6 y atrasaba lo nuevo. Los hechos del Arsenal no cambian |

### Lo que ya sabes (28-12)

Diagnóstico corto de la ruta (`src/core/medir.ts`, `src/screens/Medir.tsx`). Toma las 12 siguientes de la ruta que no están aprendidas ni medidas en los últimos 30 días y da un veredicto por técnica: sabida, corta o por aprender (reglas en `docs/ROADMAP.md`, hito Q).

| Pieza | Cómo queda |
|---|---|
| Veredicto | En el registro, clave `dg:<lección>`, modo `diagnostic`: `a` = bien, `b` = preguntas, `ok` = sabida. Bien todas y `ok` falso = lección corta. Las preguntas van en `dg:<lección>:<problema>`. `ganita:v2` no cambia de versión |
| Sabida | `lessons[id]` con `bestBoss: 0` (un jefe aprobado siempre deja 5 o más). Al jugar el jefe pasa a ser una aprendida normal |
| Repaso | La medición es el primero de los 3 días para Fijada. Entran de a 2 por día desde pasado mañana y no ocupan lugar en `FIX_AT_ONCE` |
| Vuelta a la ruta | `recordAnswer`: 2 problemas mal en un repaso, sin estar Fijada, quitan la lección. Su historial queda |
| Lección corta | `LessonPlayer` con `short`: sin guiada ni libre. "Practicar más" y "Prefiero la lección completa" las devuelven |

Se abre desde la tarjeta de la ruta en Hoy (hasta la primera medición) y siempre desde la pantalla de la ruta.

### Ponte al día (28-12)

Volver a medir lo ya aprendido (`src/core/aldia.ts`, `src/screens/AlDia.tsx`): hasta 12 técnicas, 2 preguntas de cada una, partiendo por las que llevan más tiempo sin responderse.

| Veredicto | Cómo sale | Qué pasa |
|---|---|---|
| Firme | 2 bien, mediana bajo 2 veces la meta | Si le tocaba repaso, cuenta como ese repaso. Si no, nada se mueve |
| Oxidada | 1 error de 2, o bien pero lenta | Vuelve a las sesiones, de a 2 por día desde mañana, con intervalo de hasta 3 días |
| Olvidada | 2 errores, o "No sé" a la primera | Igual, y queda en "Para refrescar" con su lección corta hasta aprobar el jefe o salir bien en una sesión |

- **Guardado:** `rm:<lección>` en el registro, con `a` = bien, `b` = preguntas, `ok` = firme. Nunca quita una lección ni historial.
- **Hoy** la ofrece sola con 3 técnicas o un cuarto de las tablas del 2 al 9 atrasadas, y se va al medir o repasar. En **Aprender** está siempre que haya 3 por medir.
- Lo olvidado se refresca antes de sugerir algo nuevo.

**Orden de Hoy (pulido del 21-12):** sesión, tarjeta de la ruta, Más práctica (Guarda y calcula, De oído, Bajo presión, Conversación, Elige la ruta y Mini caso como mosaicos iguales), avance y aviso de respaldo. Hay un solo botón de color: la sesión, y cuando ya está hecha, la técnica que sigue en la ruta. Sin diagnóstico, Hoy muestra solo el diagnóstico y qué viene después. **Aprender:** los tramos se abren y se cierran; parte abierto solo el tramo donde sigues. Cada pestaña recuerda su posición y sus filtros mientras la app está abierta (`src/ui/kept.ts`).

Aprender tiene tres vistas: **Ruta** (las lecciones por tramo), **Herramientas** (¿qué técnica uso?, por operación) y **Mapa** (el catálogo completo de `techniques.json` rama por rama y nivel por nivel, con búsqueda; `src/core/catalog.ts`). En el Mapa, una técnica con lección abre su ficha con el anillo; una que se entrena en el Arsenal lleva al Arsenal; el resto abre una ficha de referencia con su ejemplo. Los textos del catálogo se muestran tal cual, así que usan punto de miles (lo verifica `tests/catalog-map.test.ts`).

**Pizarra que se borra (hito M):** las técnicas largas (distributiva, división corta, decir y soltar) traen parciales (`parts` en el problema). Antes del total se escriben según el peldaño (`pizarraLevel`): Aprendida = quedan a la vista · Fijada = se borran 1 s después · Fluida = no se escriben, solo se ve qué toca · Automática o más = solo el total. En la lección: guiada a la vista, libre se borra, jefe solo el total. Un parcial mal escrito se corrige a la vista pero no cuenta como error: califica el total.

---

## 7. El Arsenal: qué tablas y por qué

La tabla del 12 es una convención escolar sin base cognitiva. El Arsenal llega hasta 19 × 19 y se desbloquea por niveles:

| Nivel | Hechos | Cantidad | Cómo se domina |
|---|---|---|---|
| A1 | 2–9 × 2–9 | 36 | Memoria pura, meta < 1,5 s |
| A2 | 11–19 × 2–9 | 72 | Técnica: 17 × 8 = 80 + 56. Meta < 3 s |
| A3 | 11–19 × 11–19 | 45 | Decenas iguales: 13 × 17 = 200 + 21. Meta < 3 s |
| A4 | Cuadrados 20–30 | 11 | Arriba-abajo. Meta < 3 s |

| P3 | Cubos 2³–9³ | 8 | Para la raíz cúbica. Respaldo: 7 × 7 = 49, 49 × 7 = 280 + 63. Meta < 3 s |
| P5 | Quintas 2⁵–9⁵ | 8 | Para la raíz quinta. Respaldo: cuadrado del cuadrado, × n. Meta < 4 s |

- El 10 y el 1 no se entrenan, porque son triviales.
- **Potencias (P3, P5) van fuera de la cadena A1–A4**: no esperan al A4. Cubos abiertos siempre; quintas con el 80% de los cubos. Entran a la sesión diaria desde que se practica el primero (son opcionales, sirven a los shows). No cuentan para calibrar los umbrales de 1,5 s y 3 s. Se guardan como `f:7^3` y se muestran 7³.
- Un nivel se desbloquea cuando el 80% del anterior está en Fluido o mejor.
- **Un nivel empezado no se vuelve a cerrar** (28-12, `openTiers`): si el anterior baja del 80%, sus repasos siguen en la sesión y solo se detienen los hechos nuevos. Hoy cuenta con `dueKeys`, justo lo que la sesión puede traer.
- 7 × 8 y 8 × 7 son el mismo hecho; la app muestra los dos órdenes al azar.
- Cada hecho tiene una **estrategia de respaldo** que se muestra al fallar: 7 × 9 → "7 × 10 − 7 = 63". La idea es que nunca te quedes en blanco.
- **Ficha de un hecho** (`src/core/respaldo.ts`, `FactSheet`): se abre al tocar una fila de "Para repasar" en el resumen o una celda del Arsenal (ahí muestra además rango, mediana, errores y próximo repaso). Muestra el respaldo dibujado en casillas, los pasos, por qué funciona y una práctica de 6 preguntas (el hecho 3 veces, intercalado con otros del mismo respaldo). Es práctica extra: se registra con claves `pf:…` y no mueve el repaso, el rango ni la calibración.

---

## 8. La sesión diaria

```
1. Repasos vencidos (los más atrasados primero)    hasta 60% de la sesión
2. Hechos nuevos del nivel actual                  máximo 5 por sesión
3. Relleno con los más lentos                      hasta completar
4. Errores de la sesión                            reaparecen 3 preguntas después
```

Largo por defecto: 25 preguntas (unos 5 minutos). Se cambia en Ajustes: 10, 15, 25 o 40. **El largo es un tope** (pulido del 21-12): las técnicas vencidas entran por orden de atraso hasta `skillSlots` (2, 3, 5 o 10 técnicas según el largo), siempre con hechos del Arsenal al medio; lo que no cabe queda para la próxima.

**Técnicas en la sesión (hito D):** cada técnica vencida trae 3 problemas, intercalados para que nunca salgan dos seguidos de la misma, y sin etiqueta: la técnica no se nombra al preguntar. Con cada técnica vencida, su par confundible aprendido que no vence hoy entra con 1 pregunta (máximo 2 por sesión, marcadas `bonus`, no se califican). Al acertar se muestra la ruta más corta (y la distributiva si es más larga); al fallar, los pasos y el botón "Por qué funciona" con la animación de la lección. Pares y árboles viven en `src/content/learn.ts`.

**Salir a medias (22-12, `src/core/sesion.ts`):** cada respuesta cuenta al instante, así que da lo mismo salir con la X, cerrar la app o que iOS la bote. Los hechos ya se guardaban en cada intento. Las técnicas se califican una vez por ronda: cada respuesta rehace esa única calificación desde el estado que tenían al empezar, con todos los problemas respondidos hasta ahí. Con 1 o 2 de los 3 problemas, vale lo respondido. El día y el contador de respuestas suben de a una; la sesión se cuenta al terminar. Hoy muestra "A medias" y **Seguir** arma solo las preguntas que faltan, con lo que siga vencido. Una vuelta extra que se deja no queda pendiente. El reloj de la pregunta se detiene mientras la app está escondida. El jefe aprobado se guarda al terminar la última pregunta, no al tocar Terminar.

**Rondas con puntaje a medias (22-12, `putRound`):** Bajo presión y Conversación guardan el puntaje de la ronda con cada respuesta; la entrada se reemplaza, así que la ronda queda una sola vez. Las dos se pausan solas al cambiar de app. *Bajo presión:* la X también pausa; el enunciado se esconde, Seguir vuelve con 3, 2, 1 y otra pregunta, y la que quedó en pausa sale después de 2 más (`nextPressure`), para que pausar no sirva de atajo. No se retoma si la app se cierra: vale lo jugado. *Conversación:* al salir se sigue el mismo día en la misma pregunta, con las mismas cifras y lo ya conversado a la vista. En pausa, la persona repite la pregunta al volver y el reloj continúa desde donde iba.

**Mini caso (hito 3b·1):** tipo de contenido `Caso` en `src/core/casos.ts` (cada caso es un generador: enunciado con datos, 3 a 5 pasos encadenados y una conclusión que se elige entre tres). Cada paso es un `Problem` que se responde con Listo (sin auto-envío, para no delatar cuántas cifras lleva) y parte del resultado correcto del anterior. Se califica entero: aprobado = todos los pasos bien y la conclusión correcta; además cuenta el tiempo total contra la meta y los pasos con "dígitos bien, ceros mal". Se guarda en el registro (modo `caso`, clave `c:<caso>` el intento, `c:<caso>:<paso>` cada paso), sin cambio de formato. Hoy ofrece un **Mini caso del día** entre los casos cuya lección está aprendida (primero los no aprobados, rota por día); Aprender los lista al final del tramo 6. Una sola pantalla nueva: `src/screens/CasePlayer.tsx`, que usa el mismo Drill.

**Elige la ruta (hito 3b·2):** tarjeta en Hoy (aparece con 4 o más técnicas aprendidas que tienen ruta), 10 problemas, nunca 2 seguidos de la misma lección. Cada problema sale del generador de una lección aprendida; antes del teclado aparecen 3 chips con técnicas. La correcta es la primera fila del árbol (`TREES` de `src/content/learn.ts`) que calza con el problema y cuya lección está aprendida; los distractores son otras filas aprendidas del mismo árbol que no calzan y, si faltan, sus pares confundibles. Lógica en `src/core/route.ts` (predicados por fila, probados contra todos los generadores). La elección se guarda en el registro (modo `ruta`, clave `r:<lección>`); la cuenta que sigue es práctica (clave `l:<lección>:<id>`, no mueve repasos). Máquina pide las últimas 3 elecciones de la técnica bien.

**Márgenes y decisiones (hito 3b·3):** 5 lecciones del tramo 6 con generadores en `src/core/decidir.ts` (que no importa `generators.ts`, para no crear un ciclo; `generators.ts` los suma a `GENERATORS`) y visuales en `src/content/lessons/visualsDecidir.tsx`. Operación nueva `dec` en `src/content/learn.ts` (árbol "Márgenes y decisiones") y en `src/core/route.ts`. Los mini casos pasan a 7. Las reglas de puntos vs % y anualizar son ramas de los generadores de variación y magnitudes.

**Valorar (hito 3b·4):** 3 lecciones del tramo 6 (operación `fin`, árbol "Crecer y valorar") con generadores en `src/core/valorar.ts` (solo importa tipos de `generators.ts`) y visuales en `src/content/lessons/visualsValorar.tsx`. Traer al presente lleva margen de 2% (`TOL_PV`). La regla de anualizar es una rama del generador de CAGR (`ANNUAL_PAIRS` en `finanzas.ts`), que `route.ts` reconoce como de CAGR. Los mini casos pasan a 10.

**Papel rápido (hito 3b·2):** dos usos. (1) Interruptor "Con papel" en el enunciado de cada mini caso: mismo caso, récord aparte (claves `cp:<caso>` y `cp:<caso>:<paso>`); no cuenta para Máquina. (2) Práctica de 8 cuentas largas desde Aprender (tramo 6): 4 cifras × 2 cifras, columna de 5 números y división de 5 cifras, con metas de 40, 30 y 35 s (`src/core/papel.ts`, modo `papel`, clave `p:<tipo>`). Pantalla `src/screens/PaperIntro.tsx` con el protocolo de 5 pasos y enlace a `public/hoja.html`, la hoja de dos columnas para imprimir. El service worker solo trata como app las rutas que terminan en `/` o `index.html`, para que la hoja no reemplace la página guardada.

**Grandes ligas (hito 5·1):** 4 lecciones con generadores en `src/core/grandes.ts` (solo importa tipos de `generators.ts`) y visuales en `src/content/lessons/visualsGrandes.tsx`. Cuadrados por arriba-abajo (`upDown`: n² = (n − d)(n + d) + d², con el redondo más cercano): 2 cifras a la decena (tramo 4), 3 cifras a la centena y 4 cifras al mil, con la sobra de 3 cifras elevada como en la lección de 3 cifras (tramo 7). Multiplicación cruzada (`crossColumns`): cada diagonal de la grilla de cifras es una columna y el total se lleva de izquierda a derecha; sin `hard` el generador da 3 × 3, el 2 × 2 es solo de la guiada. Los parciales van a la Pizarra que se borra. En Compara rutas, `stack` pone las dos rutas una sobre otra cuando sus pasos son cuentas largas.

**Memoria y fechas (hito 5·2):** 3 lecciones con generadores en `src/core/memoria.ts` y visuales en `visualsMemoria.tsx`. El código fonético lee las palabras como suenan en español (`segments`) y usa 100 palabras fijas (`PEGS`). El día de la semana sale de las fechas ancla de Conway y de «impar suma 11» con el ancla del siglo. Un problema con `keys` se responde con botones (`ChoicePad`): `answer` es la posición de la correcta y el registro no cambia. Esas lecciones no entran a De oído ni a Bajo presión (`KEYED_LESSONS`). El show de fechas (`DATE_SHOW`) tiene su propio modo con público (`DateStage`).

**Estimar (hito 6·1):** 4 lecciones del tramo 5 con generadores en `src/core/estimar.ts` (solo importa tipos de `generators.ts`) y visuales en `visualsEstimar.tsx`; operación nueva `est` con su árbol y en Elige la ruta. El error se mide contra el número redondo (`pctOff`): con un redondeo la corrección es exacta y con dos se suman los %. Un problema con `approx` tiene un método que no llega al exacto: los pasos y Compara rutas muestran `approx` como resultado y el exacto aparte. En la guiada y la libre, un acierto con margen espera 1,3 s para leer el exacto.

**Verificar (hito 6·2):** 4 lecciones del tramo 5 con generadores en `src/core/verificar.ts` (solo importa tipos de `generators.ts`) y visuales en `visualsVerificar.tsx`; operación nueva `ver`. Descartar alternativas y "¿Pasa la prueba?" se responden con botones (`keys`). El dígito escondido es la prueba del 9 al revés (`missing`) y tiene show propio (`HIDDEN_SHOW`, modo con público en `HiddenStage`). Las 4 quedan fuera de Elige la ruta, De oído y Bajo presión (`VERIFICAR_LESSONS`).

**Cuentas de todos los días (hito C·1):** 10 lecciones (8 en el tramo 2, ×15 en el 1 y "suman 10" en el 4) con generadores en `src/core/cuentas.ts` (solo importa tipos de `generators.ts`) y visuales en `visualsCuentas.tsx` (estilos con prefijo `ct-`). Las listas y los promedios usan `display` (desde 5 números, en dos filas) y guardan en `a` y `b` dos números que dan la misma respuesta, así sirven en De oído y en el registro.

**Finanzas cortas y estimación (hito C·2):** 9 lecciones (4 en el tramo 3, 2 en el 5 y 3 en el 6) con generadores en `src/core/cortas.ts` y visuales en `visualsCortas.tsx` (estilos con prefijo `fc-`; comparte `Frame`, `Minis`, `Total` y `draw` con `visualsCuentas.tsx`). El teclado no tiene signo menos: en dos cambios seguidos la pregunta ya dice si sube o baja. Las respuestas que no salen redondas llevan margen: medio punto en los %, 0,1 en el P/E y 1% en la raíz, y repetir el número del enunciado nunca pasa.

**Reuniones y vida diaria (hito C·3):** 8 lecciones (1 en el tramo 2, 5 en el 3 y 2 en el 5) con generadores en `src/core/diarias.ts` y visuales en `visualsDiarias.tsx` (estilos con prefijo `md-`; comparte piezas con `visualsCortas.tsx` y `visualsCuentas.tsx`). Comparar fracciones se responde con botones (`keys`): entra a Elige la ruta, pero no a De oído ni a Bajo presión (`DIARIAS_KEYED`). El mercado tiene 10% de margen y Redondear parejo 5%; `approx` es adonde llega el método. Las horas se escriben "13:05" y `palabras.ts` las dice "trece cero cinco".

**Números con forma (hito C·4):** 8 lecciones (2 en el tramo 2, 1 en el 3, 4 en el 4 y 1 en Shows) con generadores en `src/core/forma.ts` y visuales en `visualsForma.tsx` (estilos con prefijo `fm-`). `baseOf`, `isMisma`, `isFactors`, `half` y `whole` dicen si un problema calza y los usa también Elige la ruta. En el árbol de × ganan las formas más específicas; Factorizar va justo antes de la red de seguridad. Divisibilidad se responde con botones y no entra a De oído ni a Bajo presión (`FORMA_KEYED`).

**Anclas y crecimiento (hito C·5):** 7 lecciones (tramos 1, 3, 4, 5, 5 y 6, y UF a dólares en Mundo) con generadores en `src/core/anclas.ts` y visuales en `visualsAnclas.tsx` (estilos con prefijo `an-`). El enunciado puede traer una potencia con la parte `{ pow: [base, exponente] }`, que `palabras.ts` también dice en voz alta. UF a dólares usa `currentRates()`, como el resto de Mundo. Las técnicas del catálogo que se enseñan dentro de otra lección están en `TAUGHT_IN` (`learn.ts`): el Mapa las marca "Incluida" y su ficha lleva a esa lección. Las demás sin lección quedan solo para leer.

**Cuadrado mágico (show S):** lección del grupo Shows con generador en `src/core/magico.ts` (base, recorrido, reparto y revisión de líneas) y visuales en `visualsMagico.tsx`. Un enunciado con `{ board }` muestra la grilla (`MagicGrid`) y la respuesta se escribe dentro de la casilla marcada. El show (`MAGIC_SHOW`) tiene su pantalla (`MagicStage`: ensayo y con público) y el recorrido la suya (`MagicPathStage`). Queda fuera de Elige la ruta, De oído y Bajo presión (`MAGICO_LESSONS`).

**Guarda y calcula (hito M):** tarjeta propia en Hoy, fuera de la sesión. 10 rondas: un número aparece 2 s, se esconde (•.•••) y se opera con él. El nivel (3 a 7 cifras) sale del registro (`src/core/guarda.ts`, modo `guarda`, clave `g:<cifras>`): sube cuando las últimas 10 rondas del nivel tienen 7 o más bien.

---

**Calibración (hito 7):** juego fuera de la sesión diaria. Banco en `src/content/datos.ts` (valor, año, fuente y enlace), lógica en `src/core/calibra.ts` (escala, elección de datos, binomial) y pantalla en `Calibra.tsx`. Registra con modo `calibra` y clave `cal:<dato>` (a = piso, b = techo, answer = dato); no toca el repaso.

**Simulacro de entrevista (hito E):** tres partes seguidas con la misma persona (`HOSTS`, según la voz elegida): 6 cuentas habladas (`spokenRound`), una estimación (`EstDef`, `src/content/estimaciones.ts`) y un mini caso (`pickCase`). La lógica está en `src/core/simulacro.ts` y las pantallas en `src/screens/Simulacro.tsx`; reutiliza `Drill` (modo `simulacro`: sin corrección paso a paso), las piezas de `CasePlayer` y el juicio de Conversación. Reglas: (1) una técnica no aprendida nunca resta: cuenta solo si sale bien y si no queda en `spared`; (2) el ritmo mira solo las respuestas buenas, y con menos de la mitad buena no llega a Firme; (3) el total de cada estimación es un dato del banco de Calibración con su fuente, los supuestos no; (4) nada mueve el repaso espaciado. Se guarda por partes terminadas y se retoma el mismo día.

**La boleta (hito B):** práctica de sumar varios montos, fuera de la sesión diaria. Lógica en `src/core/boleta.ts` y pantalla en `src/screens/Boleta.tsx` (estilos `bo-`, papel con tokens `--paper…`). Reglas: (1) dos formas, a la vista (`v`) y de a un monto (`u`), cada una con su nivel, que sale del registro (modo `boleta`, clave `b:<forma>:<montos>`, a = montos, answer = total); (2) los montos de una boleta no se repiten, así una diferencia igual a una línea apunta a una sola; (3) `shortcut` elige la ruta: subir a redondo si la mitad o más está casi redonda, parejas si alcanzan (solo a la vista), si no lo grande primero; (4) `clue` lee la diferencia y lo dice como pista, no como certeza. Un lugar nuevo es una entrada más en `BOLETA_SCENES`, con 10 líneas o más.

**Tu cuenta (hito T):** entrada en Hoy ("Más práctica") y en Herramientas. Escribes una cuenta de dos números (+ − × ÷ % ²) y `resolver` (`src/core/tucuenta.ts`) devuelve el resultado, las rutas de la más corta a la más larga y, si cuesta, una aproximación con su error. Reglas: (1) la cuenta se hace sin ceros ni coma y al final vuelven; las sumas de montos redondos, en miles o millones; (2) cada ruta es una lección y usa los pasos que esa lección ya enseña; (3) el esfuerzo cuenta operaciones de una cifra (con reservas y préstamos) más las cifras que hay que guardar mientras se calcula otra cosa: es un conteo, no segundos; (4) desde 24 puntos la app aconseja estimar primero. El porqué viaja como datos (`Pic`: área, franjas, corte, mordida, saltos, barra, cadena) y se dibuja en `src/ui/CuentaPic.tsx`. No registra respuestas ni toca el repaso. **Una lección nueva de cálculo se suma acá con su ruta en `tucuenta.ts`.**

## 9. Fases

| Fase | Contenido | Estado |
|---|---|---|
| **0 · Arsenal** | Diagnóstico, repaso espaciado de hechos, mapa del Arsenal, sesión diaria, primera lección (×11) | **En construcción** |
| 1 · Núcleo | Unas 10 lecciones del nivel N2 (compensación, complemento, distributiva, ×5, ×9, cuadrados en 5, %) | Pendiente |
| 2 · Mundo real | Escenarios: Chile (UF, IVA, dólar del día), finanzas, entrevistas; después, casos y matemática financiera con un modo entrevista que no se bloquea por niveles (propuesta en `docs/CASOS.md`, hito 3b) | Chile construido (hito 3) |
| 3 · Shows | Raíces de potencias perfectas (hito 2: cúbica y quinta, con modo público), calendario, 1/7, dígito escondido | Raíces construidas |
| 4 · Modos | Modo oído (la app dicta), modo presión, modo conversación | Oído y presión construidos (hito 4·1); conversación en el 4·2 |
| 5 · Avanzado | N3 a N5, código fonético, 3 × 3 | Cuadrados de 2, 3 y 4 cifras y 3 × 3 cruzada publicados (hito 5·1); código fonético, fechas y el show de fechas publicados (hito 5·2) |
| 6 · Estimar y verificar | Dos cifras, control del error, cotas; pruebas del 9 y del 11, dígito escondido | Estimar publicado (hito 6·1); verificar y el show del dígito escondido construidos (hito 6·2) |

---

## 10. Arquitectura técnica

### Stack

| Pieza | Elección | Por qué |
|---|---|---|
| Tipo de app | PWA (app web instalable) | Se instala en el iPhone desde Safari, funciona sin internet, no necesita App Store |
| Interfaz | React 19 + TypeScript | Componentes reutilizables y tipos que evitan errores |
| Build | Vite | Rápido y simple |
| Tests | Vitest | Toda la lógica (repaso, generadores, estrategias) se prueba con código |
| Datos | `localStorage` del teléfono | Simple, sin servidor. Si se publica, se agrega sincronización |
| Publicación | GitHub Pages, con GitHub Actions | Gratis; cada push a `main` publica la versión nueva |
| Fuentes | Fraunces (números y títulos), Manrope (texto) | Empaquetadas en la app, funcionan sin internet |

### Carpetas

```
ganita/
├── CLAUDE.md                 instrucciones para Claude al trabajar en el repo
├── README.md
├── docs/
│   ├── ARQUITECTURA.md       este documento
│   ├── INSTRUCCIONES_PROYECTO.md
│   ├── INVESTIGACION_PROMPT.md
│   └── atlas.html            el mapa de técnicas para escritorio (en la app, Aprender → Mapa)
├── public/                   íconos, manifest, service worker
├── src/
│   ├── core/                 lógica pura, sin interfaz (con tests)
│   │   ├── srs.ts            repaso espaciado
│   │   ├── mastery.ts        rangos de dominio
│   │   ├── facts.ts          hechos del Arsenal y estrategias de respaldo
│   │   ├── session.ts        arma la sesión diaria
│   │   ├── sesion.ts         guarda cada respuesta al instante; sesión a medias y puntaje de rondas
│   │   ├── shows.ts          shows: definición, número del público y récords del ensayo
│   │   ├── chile.ts          generadores de Mundo real (IVA, propina, UF, dólar, tasas)
│   │   ├── indicadores.ts    UF y dólar del día: leer, guardar, anclas y estado
│   │   ├── finanzas.ts       generadores de regla del 72, CAGR, MOIC a TIR y punto de equilibrio
│   │   ├── decidir.ts        generadores de márgenes y decisiones: total desde %, meta, mezcla, elasticidad, valor esperado
│   │   ├── valorar.ts        generadores de valorar: payback y LTV/CAC, traer al presente, de EV a patrimonio
│   │   ├── casos.ts          mini casos: generadores, calificación, caso del día
│   │   ├── ladder.ts         escalera de una técnica, fijar y ritmo de lo nuevo
│   │   ├── ruta.ts           ruta con meta: orden de lo nuevo y lo que se abre en el camino
│   │   ├── route.ts          Elige la ruta: qué técnica corresponde a cada problema
│   │   ├── papel.ts          Papel rápido: cuentas largas, metas y protocolo
│   │   ├── palabras.ts       números y enunciados en palabras, en español de Chile (De oído)
│   │   ├── oido.ts           De oído: la ronda, Guarda de oído y oír contra leer
│   │   ├── presion.ts        Bajo presión: barra, vidas, elección de preguntas y récord
│   │   ├── conversa.ts       Conversación: 8 escenas de 3 preguntas, juicio aproximado y reacción
│   │   ├── grandes.ts        Grandes ligas: cuadrados de 2, 3 y 4 cifras (arriba-abajo) y multiplicación cruzada
│   │   ├── memoria.ts        Código fonético (100 palabras) y día de la semana de cualquier fecha (Doomsday)
│   │   ├── estimar.ts        Estimar: dos cifras, corregir el redondeo, dividir por casi redondo y cotas
│   │   ├── calibra.ts        Calibración: escala de ceros, rangos y veredictos
│   │   ├── verificar.ts      Verificar: alternativas, pruebas del 9 y del 11 y el dígito escondido
│   │   ├── magico.ts         Cuadrado mágico de 4 × 4: recorrido, reparto y revisión de líneas
│   │   ├── simulacro.ts      Simulacro de entrevista: armado, estimación, evaluación y guardado
│   │   ├── tucuenta.ts       Tu cuenta: rutas para una cuenta cualquiera, esfuerzo y teclado
│   │   ├── storage.ts        guarda, carga y migra el progreso
│   │   ├── backup.ts         exportar, importar y fusionar respaldos
│   │   └── timing.ts         análisis del registro de tiempos
│   ├── content/
│   │   ├── techniques.json   catálogo completo de técnicas
│   │   └── lessons/          una lección por archivo
│   ├── ui/                   piezas visuales (teclado, tarjeta de problema, grilla, voz)
│   ├── screens/              pantallas (Hoy, Arsenal, Aprender, Shows, Mundo, modo público, Lección, Sesión, Mini caso, Papel rápido, De oído, Bajo presión, Simulacro, Tu cuenta, Ajustes, Tiempos)
│   └── styles/               tokens de diseño y estilos
└── tests/                    pruebas de la lógica
```

Regla: **`core/` no conoce React**. Así la lógica se prueba sola y se podría reutilizar en una app nativa.

### Datos guardados

Un solo objeto versionado en `localStorage` (`ganita:v2`). La clave `ganita:v1` de la Fase 0 se lee al migrar y nunca se borra: queda como copia.

```
{
  version: 2,
  items:    { "f:7x8": { interval, ease, due, reps, lapses, history: [{ok, ms, at}] }, ... },   // últimos 12 intentos
  lessons:  { "x11": { completedAt, bestBoss } },
  stats:    { days: ["2026-10-20", ...], sessions, answers },
  settings: { sessionLength, sound, theme: "sistema" | "oscuro" | "claro", goal? },   // goal = ruta elegida: diario, entrevista, finanzas, shows o todo
  log:      [{ at, key, a, b, ms, ok, mode, answer?, retry?, skip? }, ...],                   // registro de tiempos, máx. 20.000; mode "show" = ensayo de un show; "caso" = mini caso; "ruta" = elección de técnica; "papel" = cuenta con papel; "oido" = De oído; "presion" = Bajo presión; "conversa" = Conversación; "simulacro" = Simulacro de entrevista (`sm:o:…` cada hablada, `sm:e:<dato>` la estimación, `sm` el total)
  meta:     { createdAt, lastBackupAt }
}
```

| Pieza | Archivo | Regla |
|---|---|---|
| Migración | `src/core/storage.ts` | Acepta cualquier versión anterior; descarta solo lo mal formado. La v1 recupera sus tiempos del historial como registro `previo` |
| Respaldo | `src/core/backup.ts` | Exportar = archivo `.json` con el progreso completo. Importar **fusiona**: une intentos, registro, lecciones y días sin duplicar; el estado de repaso de cada ítem sale del lado con el intento más reciente; los ajustes del teléfono se mantienen (la ruta del respaldo solo entra si el teléfono no tiene una). Importar dos veces el mismo archivo no cambia nada |
| Deshacer | `ganita:antes-de-importar` | Copia tomada justo antes de importar. Solo se ofrece si no se practicó después (si no, se perderían esas respuestas) |
| Sesión a medias | `ganita:sesion-a-medias` | Día, cómo salió cada pregunta y el total. Solo para que Hoy diga dónde quedaste: no es parte del progreso ni del respaldo, y si se pierde no se pierde nada |
| Conversación a medias | `ganita:conversacion-a-medias` | Escenas con sus cifras y lo respondido, para seguir hoy en la misma pregunta. Tampoco es parte del progreso: el puntaje ya está en el registro |
| Simulacro a medias | `ganita:simulacro-a-medias` | Plan del simulacro y las partes terminadas, solo para el mismo día. Tampoco es parte del progreso |
| Registro de tiempos | `src/core/timing.ts` | Cada respuesta con su modo. Para calibrar cuentan solo primeros intentos de hechos (sin reintentos, sin "No sé", sin `previo`). Se revisan los umbrales con 14 días y 300 respuestas. Exporta planilla `.csv` separada por punto y coma |

---

## 11. Diseño

- **Los números mandan.** Números grandes en Fraunces, con mucho espacio y nada más en pantalla mientras calculas.
- **Cuentas de ábaco.** Cada pregunta de la sesión es una cuenta en la fila de arriba: vacía, verde (bien), azafrán (rápida) o coral (error). La misma fila aparece en el resumen y en Hoy: la sesión se ve como una tira.
- **Respuesta que se siente.** Acierto: la cifra crece un instante y muestra su tiempo. Rápida: azafrán con un anillo que se abre. Error: tiembla y el camino aparece línea por línea. Cada 5 seguidas, una pequeña celebración.
- **Sonido de marimba.** Tonos sintetizados (sin archivos). Los aciertos seguidos suben por una escala pentatónica: la racha se escucha.
- **Teclado propio**, grande y al alcance del pulgar, con teclas que se hunden y un clic seco. Vibración: Android con `navigator.vibrate`; iPhone con iOS 18 o más mediante el interruptor nativo de Safari (confianza media, se valida en el teléfono).
- **Las técnicas se ven en movimiento**: cifras que se separan, columnas que se suman.
- **Tema**: tinta azul profunda con acento azafrán, más un tema claro. Por defecto sigue al teléfono ("Sistema"); en Ajustes se fija oscuro o claro.
- **Cero culpa**: racha con días libres permitidos, sin notificaciones agresivas.

---

### Mundo real · Chile (hito 3)

```
mindicador.cl ──► valores del día ──► ganita:indicadores ──► currentRates() ──► generadores de UF y dólar
 (al abrir y        UF + dólar           (aparte del           (si no hay red:
  al volver otro    + 30 días del        progreso, sin          último guardado;
  día)              dólar                migración)             si nunca: 16-12-2026)
```

| Pieza | Dónde | Regla |
|---|---|---|
| Valores del día | `src/core/indicadores.ts`, `src/ui/rates.ts` | Se bajan al abrir la app y al volver otro día (8 s de espera). Fuera de rango (UF 35.000 a 50.000, dólar 700 a 1.300) se descartan. Anclas del día: UF a la centena (41.600 = 40.000 + 1.600) y dólar a múltiplo de 5 (1.025 = 1.000 + 2,5%) |
| Respuesta aproximada | `tol` del problema, `withinTol` en `src/core/generators.ts` | Plata ± 1% (propina también acepta redondear a la centena), sacar IVA ± 0,5%, tasas ± 0,1 punto. Con margen no se corrige al llegar al largo: aparece la tecla **Listo** (teclado de 4 columnas con 000) y al responder se ve el exacto y la distancia |
| Contexto | `display.lead` | "Arriendo", "Cena para 6": se muestra sobre el enunciado |
| Lecciones | `src/core/chile.ts`, `src/content/lessons/{iva,siniva,propina,uf,dolar,tasa,real}.ts` | Tramo aparte (`MUNDO = 8`), como los shows. Árbol **Plata** en Herramientas |
| Ronda Chile | Pestaña Mundo | 8 escenarios de las lecciones de plata aprendidas, nunca dos seguidos de la misma. Es práctica (claves `l:`): no mueve los repasos |

### Modos (hito 4): De oído, Bajo presión y Conversación

```
Hoy · tarjeta Modos ──► De oído ──► voz y velocidad ──► Ronda de oído (10)     ──► Drill con `ear`
                    │                               └─► Guarda de oído (nivel go:N)
                    ├─► Bajo presión ──► Tablas o Todo ──► 3 · 2 · 1 ──► barra + 3 vidas ──► final con récord
                    └─► Conversación ──► 3 escenas ──► persona habla ──► respondes ──► reacción + pregunta siguiente
```

| Pieza | Dónde | Regla |
|---|---|---|
| Números en palabras | `src/core/palabras.ts` | Enteros hasta 999 billones, decimales con "coma", "un"/"veintiún" delante de mil, millones y monedas, fracciones (tres octavos), raíces, monedas y %. `phraseOf` arma contexto, enunciado y pregunta; "multiplicado por" delante de "cien(to)". Test: todo el rango vuelve a su número y ningún generador ni hecho deja cifras ni signos |
| Voz | `src/ui/voz.ts`, `src/ui/vozpropia.ts`, `src/core/piezas.ts`, `src/core/audio.ts` | Voz propia (Dora o Alex) grabada en 804 piezas por voz: `piezas.ts` corta la frase ("trescientos", "por ciento", "pesos más iva"), se unen y se tocan como WAV en un `<audio>`, que en iOS suena con el teléfono en silencio. Un archivo de 5 MB por voz (`src/content/voz/`), bajado una vez a su propia caché (`ganita-voz`). Grabación y regrabación: `scripts/voz/README.md`; `tests/voz.test.ts` falla si una lección dice algo que no está grabado. "Del iPhone" sigue disponible y es el respaldo si no se pudo bajar; en silencio no suena. Velocidad 0,9, 1 o 1,15. Si la frase no suena, avisa y muestra el problema escrito. Preferencias en `ganita:voz` (`who`), aparte del progreso |
| De oído en el Drill | `ear` en la pregunta, modo `oido` | Mientras habla, teclado en pausa y ondas; el reloj parte al terminar la primera vez. "Otra vez" repite sin parar el reloj. El enunciado aparece al responder ("Lo que escuchaste"); en Guarda de oído (`showDisplay`) la cifra queda escondida y se ve la operación. Sin voz en el navegador, se muestra escrito |
| Ronda de oído | `src/core/oido.ts` | 10: hasta 5 técnicas aprendidas (nunca dos seguidas de la misma) intercaladas con tablas de los niveles abiertos. Claves `o:<hecho o lección>`; Guarda de oído `go:<cifras>` |
| Bajo presión | `src/core/presion.ts`, `src/screens/Pressure.tsx` | Barra = meta × factor; factor parte en 2, × 0,93 por acierto (piso 0,7), × 1,1 por vida perdida (techo 2,5). 3 vidas. No repite las últimas 6. Claves `pr:<pregunta>`; la ronda queda como `pr:tablas` o `pr:todo` con a = aciertos y b = mejor racha |

| Conversación | `src/core/conversa.ts`, `src/screens/Talk.tsx` | 8 escenas (`SCENES`), 3 preguntas cada una; cada una parte del resultado correcto de la anterior. `judge`: exacta (±0,5%), cerca (dentro del margen), ceros o mal; en la unidad pedida o la cifra entera (`scale`). La persona reacciona con la respuesta a 3 cifras significativas y la dice junto con la pregunta siguiente. Ronda: 3 escenas, primero las que no salieron la vez anterior. Claves `cv:<escena>:<n>` y la ronda `cv` (a = bien, b = a tiempo bajo 10 s, answer = total) |

Los modos son práctica: claves propias que no empiezan con `f:` ni `s:`, así no mueven repasos ni entran a la calibración de tiempos.

### Modo público (hito 2)

```
intro (al que hace el show)  →  pick (al espectador)  →  power (a todos)          →  reveal
"Pásale el teléfono"            elige 10–99 o al azar    su número desaparece;        su número gigante, la
                                                          la potencia cifra por cifra; potencia y tu tiempo;
                                                          el reloj parte al terminar   "Cómo lo hice" opcional
```

El cuadrado mágico cambia el medio: intro, número del público, llenar la grilla (en pantalla o en papel) y revelación con las líneas que se encienden.

La pantalla queda encendida durante el show (Wake Lock, si el navegador lo permite). Los shows en vivo no se guardan; los ensayos sí (modo `show`).

## 12. Decisiones abiertas

| Decisión | Opciones | Cuándo decidir |
|---|---|---|
| Nombre final | Ganita (nombre de trabajo) u otro | Antes de publicar |
| Algoritmo de repaso | SM-2 simple (actual) o FSRS | Después de la investigación |
| Sincronización | Solo en el teléfono, o cuenta + nube | Si se publica |
| Voz | ~~Síntesis del navegador o grabaciones~~ Cambiada el 22-12: grabaciones propias unidas por piezas, porque la síntesis del teléfono no suena en silencio (ver Modos) | Hecho |
