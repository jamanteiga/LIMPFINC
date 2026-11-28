# LIMPFINC — Especificación v2 (consolidada)

PWA para iPhone que planifica y registra la limpieza de fincas rústicas con tractor, minimizando tiempo y combustible.
Fecha: 10/10/2026 · Base: LIMPFINC.txt + revisión conjunta.

---

## 1. Equipo y parámetros por defecto (editables en Ajustes)

| Parámetro | Valor | Notas |
|---|---|---|
| Tractor | New Holland TN95F, 95 CV @ 2000 rpm | |
| Radio de giro mínimo (R) | 4,0 m | Con el apero enganchado |
| Maniobras con marcha atrás | Sí | Habilita giros en K |
| Apero 1 | Desbrozadora de cadenas, trasera centrada, 1700 mm | |
| Distancia iPhone → centro del apero | 2,0 m hacia atrás | Corrección de la posición de corte |
| Velocidad de trabajo | 2,5 km/h (por defecto) | Se sustituye por la media GPS real |
| Consumo | 5 L/h (por defecto) | Calibrable (ver 7) |
| Solape entre pasadas (finca abierta) | 0,10 m | Ancho efectivo = 1,60 m |
| Umbral de desviación | 1,0 m | Ver 6.3 |
| Ancho tractor | 1,7 m | Desfase del linde medido con tractor |
| Longitud tractor + apero | 5,0 m | Cálculo de cabecera necesaria |
| Pendientes | No se consideran | |
| Cobertura de datos | Buena | Mapas online, sin modo offline |

---

## 2. Tipos de finca

1. **Abierta**: sin árboles.
2. **Monte/plantación**: árboles en malla 3500 × 3500 mm (editable).

---

## 3. Definición del linde

### 3.0 Alta de finca

1. Se pide solo el **nombre** de la finca.
2. Si ya existe en la base de datos (sin distinguir mayúsculas, tildes ni espacios), se abre esa finca.
3. Si no existe, se pide el **tipo** (abierta o monte) y la **medición del linde**: a pie o con tractor. También se puede dejar para más tarde.
4. No se usa identificación catastral.

### 3.1 Métodos

- **A pie** (precisión máxima con el iPhone): el recorrido GPS es el linde.
- **Con tractor**: el tractor siempre circula por dentro de la finca, así que el polígono se desplaza **hacia fuera** de forma automática y no hace falta indicar el lado. Desfase: ancho del tractor / 2 + holgura (por defecto 0,85 + 0,50 = 1,35 m).
- **Edición manual**: arrastrar vértices sobre la ortofoto.

**Control de la medición**

- La medición empieza en **Preparado** y no graba nada.
- **▶ Iniciar**: marca en el mapa el punto actual («I») y registra el trazado mientras se avanza.
- **⏸ Pausar**: deja de registrar.
- **▶ Continuar**: el trazado sigue desde el último punto registrado.
- **■ Parar**: cierra el linde y muestra el resultado para guardarlo.
- «Cancelar y descartar» queda como enlace discreto.
- **A pie**: se camina por el borde de la finca; es la medición más precisa y se guarda sin desplazamiento.
- **Con tractor**: se circula por el interior junto al borde; el polígono se desplaza hacia fuera medio ancho del tractor + holgura.
- El modo trabajo usa los mismos botones.

**Indicador GPS**

- Siempre visible en la esquina superior izquierda del mapa: punto **verde = GPS activo** (con la precisión), **rojo = inactivo**, buscando señal, sin permiso o sin https.
- Al tocarlo se abre «Estado del GPS»: coordenadas, precisión, altitud, velocidad, rumbo, número de lecturas, si la conexión es https y el error con instrucciones si falla.
- También se abre desde «📡 GPS» en la pantalla de inicio y desde Ajustes.
- Al volver la app a primer plano, si el GPS se ha quedado parado, se reinicia solo.

### 3.2 Filtrado del recorrido

- Se descartan los puntos cuya precisión sea peor que un umbral (por defecto 8 m).
- Se suaviza el recorrido y se simplifica (Douglas-Peucker, 1,0 m; se fusionan los vértices a menos de 2 m).
- El polígono se cierra automáticamente.

### 3.3 Zonas de exclusión

Se pueden dibujar polígonos que no se recorren: rocas, pozos, zonas que no se pueden pisar.

### 3.4 Precisión con el iPhone 16 (v0.9)

**GPS del iPhone 16**

- Recibe GPS, GLONASS, Galileo, QZSS y BeiDou, en una sola frecuencia (L1).
- La doble frecuencia solo está en el 16 Pro.
- Precisión esperable: 3–5 m a cielo abierto, más bajo arbolado.

**📍 Esquina** (mientras se mide el linde)

- Quieto 20 s en la esquina; la app hace la media ponderada por precisión.
- Precisión declarada: no se da por mejor que la mitad de la precisión media, porque los errores del GPS están correlados.
- Las esquinas sustituyen al vértice cercano (< 10 m) o se insertan en el lado más próximo.
- Entre esquinas, los lados se simplifican con tolerancia de 2 m.
- Si solo hay esquinas (con la grabación en pausa entre ellas), el polígono son las esquinas en orden.

**Filtro de Kalman** (velocidad constante, densidad de aceleración 0,5 m²/s³, R = precisión² / 2)

- En tiempo real: modo trabajo, con rechazo de saltos > 5σ y reinicio tras 3 rechazos seguidos.
- En diferido: suavizado hacia delante y hacia atrás (Rauch-Tung-Striebel) del recorrido del linde.

**Umbral de desvío automático**

- Umbral = máx(umbral mínimo, 1,5 × σ del filtro).
- Lo usan la barra de luces, la voz y las estadísticas.

**Simulación** (finca de 100 × 60 m, error del GPS correlado)

- Área del linde con un error RMS de ≈ 1,5–2,5 %, por recorrido continuo o por esquinas.
- Desvíos falsos: 37 % del recorrido con umbral fijo de 1 m → 7 % con umbral automático.
- Con el GPS del iPhone, la cobertura y el solape a escala de 1,7 m son orientativos.

---

## 4. Cálculos base

- **Coordenadas**: plano local métrico (ENU) centrado en la finca, para todos los cálculos.
- **Área de la finca**: polígono menos las zonas de exclusión.
- **Tiempo estimado**: `t = L_ideal / v + Σ t_giro`.
  - Tiempos de giro por defecto: U = 20 s, Ω = 30 s, K = 40 s.
  - Se recalibran con los registros reales.
- **Combustible estimado**: `C = t × consumo (L/h)`. La banda de ±10 % se muestra mientras no haya calibración.

---

## 5. Planificación de la trayectoria ideal (en azul)

### 5.1 Giros (R = 4 m, separación entre pasadas d)

| Tipo | Cuándo se usa | Exige |
|---|---|---|
| **U** (semicírculo) | d ≥ 2R = 8 m | Cabecera ≈ R + longitud trasera |
| **Ω** (bulbo) | d < 8 m, con cabecera suficiente | Más cabecera |
| **K** (marcha atrás) | d < 8 m, con poca cabecera | Mínima cabecera, más tiempo |

El planificador calcula el coste (tiempo) de cada transición entre pasadas. Después ordena las pasadas para minimizar el coste total: heurística de vecino más próximo + mejora 2-opt.

### 5.2 Finca abierta

1. **Vueltas perimetrales** primero, para dejar espacio de giro. El número de vueltas es `ceil(cabecera necesaria / 1,60 m)`, normalmente 3–4.
2. **Pasadas interiores paralelas**:
   - Se prueba la dirección de 0° a 179°, en pasos de 1°.
   - Se elige la de menor coste total (longitud + giros).
3. **Fincas con entrantes (cóncavas)**: se dividen en celdas (boustrophedon). Cada celda se planifica por separado y después se ordenan las celdas.

### 5.3 Monte/plantación

1. **Malla de árboles**:
   - El usuario marca tres árboles de esquina:
     - **A**: origen.
     - **B**: en la misma fila que A.
     - **C**: en la dirección transversal.
   - Indica el **número de árboles** entre A–B y entre A–C.
   - La app genera la malla, que puede no ser ortogonal, y la recorta con el linde.
   - Se pueden editar árboles individuales: faltas, desplazados.
2. **Calle**:
   - Separación entre filas: 3,5 m.
   - Holgura al tronco: 0,30 m a cada lado.
   - Ancho útil de la calle: 2,90 m.
3. **Dos pasadas por calle con superposición**:
   - Centros de las pasadas a 1,15 m y a 2,35 m de la fila. Separación entre ambas: 1,20 m.
   - Superposición entre las dos pasadas: 0,50 m.
   - Queda sin limpiar una franja de 0,60 m sobre cada fila (≈17 % de la superficie). Es inevitable con la holgura de 0,30 m.
4. **Orden de las pasadas**:
   - Como las pasadas de una misma calle están a 1,20 m (< 8 m), no se encadenan con un giro en U.
   - El planificador alterna calles para conseguir d ≥ 8 m cuando la cabecera lo permite. Si no, usa giros en Ω o en K.
5. **Cabecera disponible**: la distancia del último árbol de cada fila al linde. Se calcula por fila y decide el tipo de giro.

### 5.4 Implementación F2 (finca abierta)

**Cabecera necesaria**

- Fórmula: `offsetApero + √((R + ancho/2)² + voladizo²) + 0,3 m`.
- El voladizo delantero, medido desde el eje trasero, es `long. tractor+apero − offsetApero − 0,5 m`.
- Con los datos actuales sale ≈ 7,8 m, que corresponden a 5 vueltas perimetrales.
- Sin marcha atrás se dimensiona para giros Ω, y la cabecera sube a ≈ 14 m.

**Geometría**

- Recortes y desplazamientos con Clipper (clipper-lib 6.4.2).
- Vueltas perimetrales en espiral hacia dentro.
- Una vuelta alrededor de cada exclusión, con un margen de 0,30 m.
- Pasadas recortadas contra el interior menos las exclusiones (ampliadas en ancho/2 + margen). Así las fincas cóncavas se resuelven sin dividirlas en celdas.

**Dirección de las pasadas**

- Se prueban los rumbos de 0° a 179° y los paralelos a los 3 lados más largos del linde.
- Las 6 mejores direcciones se optimizan por completo.

**Orden de las pasadas**

- Matriz de costes (tiempo) entre los extremos de las pasadas, en ambos sentidos.
- Solución inicial: vecino más próximo y boustrophedon. Mejora: 2-opt con inversión de sentido.

**Transiciones**

| Tipo | Cuándo | Longitud |
|---|---|---|
| U | d ≥ 2R | πR + (d − 2R) |
| K (marcha atrás) | d < 2R | πR + (2R − d), + 2 cambios de sentido |
| Ω (sin marcha atrás) | d < 2R | R(π + 4θ) |
| Rodeo de exclusión | Pasada partida por una exclusión | Por el anillo de la exclusión |
| Traslado | Resto de casos | Por la cabecera |

**Tiempo**

- Fórmula: `L_trabajo/v + L_giros/v_giro + L_traslado/v_traslado + maniobras`.
- Maniobras: cambios de sentido, inicio de traslado y esquinas de más de 45°.

**Cobertura teórica**

- Unión de las franjas de 1,70 m de todas las pasadas de trabajo.
- Las zonas no alcanzadas se pueden mostrar en naranja.

**Parámetros nuevos**

| Parámetro | Valor |
|---|---|
| Velocidad en giros | 3 km/h |
| Velocidad en traslados | 5 km/h |
| Cambio de sentido | 4 s |
| Maniobra al iniciar traslado | 20 s |
| Esquina | 15 s |
| Margen a exclusiones | 0,30 m |

### 5.5 Implementación F4 (monte)

**Malla de árboles**

- Se marcan los árboles A, B y C tocando en la ortofoto o con el GPS promediado 15 s (ponderado por precisión).
- Se indica cuántos árboles hay en A–B y en A–C.
- La plantación es el paralelogramo A–B–C, recortado por el linde y las exclusiones.
- Opción de usar la separación nominal con la orientación medida.
- Las faltas de árboles se marcan tocando el árbol; no cambian las calles.

**Pasadas**

- Paralelas a las filas (dirección A→B).
- En cada calle, centros a holgura + ancho/2 y a separación − holgura − ancho/2 (1,15 y 2,35 m).
- Fuera de la plantación, pasadas normales hasta la cabecera.

**Cabecera**

- Las vueltas perimetrales se limitan por la distancia libre entre los árboles y el linde.
- Si no cabe la cabecera completa, se avisa.

**Cobertura**

- Se informa de la franja de árboles no accesible (holgura alrededor de cada fila) y de la cobertura alcanzable.

---

## 6. Fase de trabajo

### 6.1 Registro

- **Pantalla siempre encendida** (Wake Lock).
- Botón grande **«Apero en trabajo / levantado»**:
  - Solo se acumula superficie con el apero en trabajo.
  - Las maniobras con marcha atrás se hacen con el apero levantado.
- **Posición de corte** = posición GPS − 2,0 m según el rumbo. El rumbo se calcula a partir de los últimos 3 m del recorrido suavizado.
- **Descartes**:
  - Puntos con velocidad < 0,3 km/h.
  - Puntos con precisión peor que el umbral.

### 6.2 Colores

| Elemento | Color |
|---|---|
| Trayectoria ideal | Azul |
| Trayectoria real | Violeta |
| Tramos desviados | Rojo |
| Área de la finca | Verde claro |
| Área real limpia | Verde oscuro |
| Solape (área pasada ≥ 2 veces) | Amarillo |
| Área pendiente | Sin relleno / gris |

### 6.3 Desviación

Un tramo es rojo si la distancia lateral a la trayectoria ideal supera `max(umbral, precisión GPS del punto)`.

### 6.4 Cobertura (área real limpia)

- Se calcula sobre una **cuadrícula de 0,25 m**.
- Cada posición de corte marca las celdas que cubre el ancho de 1,70 m.
- Cada celda cuenta las veces que se ha pasado, lo que da directamente el área limpia y el solape.

### 6.5 Implementación F3

**Trabajos y sesiones**

- Un trabajo agrupa varias sesiones. Cada pausa cierra una sesión y al reanudar empieza otra.
- Un trabajo puede quedar **abierto** para continuarlo otro día; al continuar, la cobertura se reconstruye a partir de los puntos guardados.
- Se guarda automáticamente cada 20 s.

**Seguimiento**

- Rumbo: dirección de los últimos 3 m de recorrido.
- Posición de corte: posición GPS − 2,0 m según el rumbo.
- Se descartan los saltos del GPS de más de 8 m/s.
- La desviación se mide contra el tramo del plan que toca en ese momento: ventana de −15 m a +60 m a lo largo del plan. Si se supera 6 m, se busca en todo el plan.

**Cobertura**

- Rejilla de 0,25 m (se agranda automáticamente en fincas muy grandes).
- Una celda cuenta una pasada nueva solo si han pasado más de 15 s desde la anterior; así se calcula el solape.

**Pantalla de trabajo**

- Indicadores: km/h, desvío lateral (izquierda/derecha), % limpio, tiempo, litros, η.
- Botón grande «Apero en trabajo / levantado».
- Botones Pausa y Terminar (finalizar, dejar abierto o registrar repostaje).

**Calibración del consumo**

- Al repostar hasta llenar el depósito: L/h = litros / horas de motor registradas desde el último lleno.
- Opción «Usar consumo calibrado»: aplica la media de los últimos 5 repostajes.

### 6.6 Guiado en cabina (v0.8)

**Barra de luces**

- 15 celdas. El centro se enciende en verde si se va sobre la línea.
- Las celdas laterales se encienden según el desvío, a escala ±2 × umbral: verde hasta el umbral, naranja hasta 2×, rojo por encima.
- Texto «◀ Corrige / Corrige ▶ x,x m».
- Información de pasada: «Pasada k de N · fin en X m» o «Vuelta k de M».
- Maniobra siguiente: «Después: giro U / giro K / traslado, lado → pasada».

**Avisos por voz** (síntesis de voz del iPhone, es-ES, sin internet)

- Inicio, pausa y continuación del trabajo.
- Apero en trabajo / levantado.
- Cada pasada o vuelta nueva.
- 10 m antes del fin de pasada, con la maniobra siguiente y su lado.
- Desvío mayor que el umbral mantenido más de 3 s (repite como máximo cada 8 s). Solo cuenta en tramo recto alineado con el plan: no en esquinas, giros ni en los primeros 6 m de la pasada.
- Señal GPS perdida / recuperada.
- Solo se avanza en el plan: los cruces sobre tramos ya hechos (por ejemplo, en la cabecera) no generan avisos.

**Pantalla de trabajo**

- Botones grandes.
- Modo **alto contraste** (☀️) para pleno sol: bordes negros, cifras más grandes, barra de luces más alta.
- La posición se centra en la parte visible del mapa, por encima del panel.
- Voz y contraste se activan o desactivan desde el propio panel o desde Ajustes.

---

## 7. Indicadores

| Indicador | Fórmula |
|---|---|
| Eficiencia de trayectoria | η = L_ideal / L_real |
| Cobertura | Área limpia / área objetivo |
| Solape | Área con ≥ 2 pasadas / área limpia |
| Desviación de área | Área objetivo − área limpia (m² y %) |
| Desviación de trayectoria | % de longitud en rojo, desviación media y máxima |
| Rendimiento | ha/h real y L/ha |

**Calibración del consumo**:
- Al repostar se introducen los litros.
- L/h = litros / horas de trabajo registradas desde el último repostaje.
- Se usa la media de los repostajes.

---

## 8. Filtros de visualización

Capas que se pueden activar o desactivar por separado:
- Linde
- Exclusiones
- Árboles
- Trayectoria ideal
- Trayectoria real
- Desviaciones
- Área de la finca
- Área limpia
- Solape
- Área pendiente

Además:
- **Combinaciones guardables** como filtro personalizado, con nombre.
- **Comparación de sesiones** de una misma finca.

### 8.1 Implementación F5

**Capas**

- Botón 🗂, con 10 capas que se activan o desactivan por separado.
- Selector del trabajo que se muestra.
- Filtros predefinidos: Todo, Plan, Ideal vs real, Cobertura.
- Filtros personalizados con nombre (se guardan y se pueden borrar).

**Menú ⋯ de la finca**

- Capas.
- Histórico de trabajos: ver en el mapa, resumen, continuar, finalizar, eliminar y tabla comparativa.
- Malla de árboles.
- Exportar.
- Repostaje.
- Editar finca.

**Exportación**

| Formato | Contenido |
|---|---|
| DXF R12 | ETRS89 / UTM (huso automático, 29N en Galicia), una capa por elemento |
| KML | Carpetas Finca / Plan / Real |
| GPX | Linde, plan y trabajo con hora y precisión |
| GeoJSON | Linde, exclusiones y plan |
| CSV | Puntos GPS del trabajo |

La copia de seguridad JSON incluye fincas, trabajos, repostajes y filtros.

---

## 9. Mapa y datos

- **Fondos** (solo libres):
  - **OpenStreetMap**, por defecto.
  - OpenTopoMap.
  - La ortofoto PNOA se ha retirado (v1.0).
  - La app recuerda el último fondo elegido.
- **Almacenamiento**: IndexedDB.
  - Fincas, sesiones, recorridos, ajustes y repostajes.
  - No se usa localStorage, porque los recorridos son grandes.
- **Exportar**: GPX, KML, DXF y GeoJSON; copia de seguridad en JSON.
- **Importar**: copia de seguridad en JSON.
- **Histórico** de trabajos por finca.

---

## 10. Arquitectura

- PWA en un único HTML autocontenido, más `manifest` y `service worker` (instalable en iPhone).
- Tema claro.
- Leaflet para el mapa.
- Cálculos geométricos propios en plano local.

---

## 11. Fases de desarrollo

| Fase | Contenido |
|---|---|
| F1 | Fincas, medición del linde (a pie, con tractor, manual), exclusiones, área, fondos de mapa, almacenamiento |
| F2 | Planificador de finca abierta (perímetro + pasadas + giros U/Ω/K), estimación de tiempo y combustible |
| F3 | Fase de trabajo: registro, cobertura, desviaciones, indicadores, calibración del consumo |
| F4 | Monte: malla de árboles, planificador de dos pasadas por calle |
| F5 | Filtros personalizados, histórico, exportación e importación |

---

## 12. Limitaciones asumidas

- **Precisión del GPS del iPhone**: 3–5 m en campo abierto y 5–10 m bajo copa. La cobertura y las desviaciones son aproximadas. Entre filas de árboles se conduce de forma visual.
- **Sin Bluetooth en iOS Safari**: no se puede conectar un GNSS RTK externo.
- **El GPS se detiene en segundo plano**: hace falta la pantalla encendida y el iPhone cargando en la cabina.
- **El consumo es una estimación** mientras no se calibre.

## 13. Datos en Supabase y catálogo (v1.0)

### Almacenamiento

- **Supabase** (`wuarkraddnndmgvfnkmm`), con inicio de sesión por email y contraseña de un único usuario.
- RLS: cada fila solo es visible y editable por su propietario (`user_id = auth.uid()`).
- Tablas: `fincas` y `trabajos` (con un campo JSON), `tractores`, `aperos`, `velocidades` y `ajustes`. El script está en `app/supabase_limpfinc.sql`.
- GitHub Pages solo aloja la app; no se puede escribir en él.

### Sincronización

**Local primero:**
- Todo se guarda al instante en el iPhone (IndexedDB).
- Cada cambio se anota en una cola y se sube a Supabase a los ~2,5 s.
- Durante el trabajo, la subida se agrupa cada 90 s.
- Sin conexión, se acumula y se sube al volver la cobertura.

**Bajada:**
- Al abrir la app y al volver a primer plano (como mucho una vez por minuto).
- Se descargan solo los registros con fecha más reciente; gana el último cambio.
- Lo borrado en otro dispositivo se borra también en local.
- Lo creado antes de iniciar sesión (por ejemplo, «A Gándará») se sube automáticamente.

**Indicador en la cabecera:**

| Icono | Significado |
|---|---|
| ☁️✓ | Sincronizado |
| ☁️n | n cambios pendientes de subir |
| ☁️⟳ | Sincronizando |
| ☁️✕ | Sin conexión |
| ☁️⚠️ | Error |

Al tocarlo se abre «Cuenta y sincronización».

### Catálogo

- **Tractores:** modelo, CV, ancho, longitud sin apero, radio de giro, depósito, marcha atrás.
- **Aperos:** nombre, labor, ancho, longitud, enganche, distancia iPhone → apero, desplazamiento lateral, solape, velocidad típica, consumo (L/h), CV necesarios, toma de fuerza.
- Cada uno puede marcarse como predeterminado para fincas nuevas.
- Por defecto: New Holland TN95F y desbrozadora de cadenas de 1,70 m.
- **Velocidades estándar** por labor (desbroce, trituración, siega, grada, arado, cultivador, fresado, otra) × vegetación (ligera, media, densa). Valores orientativos editables.

### Finca

- Cada finca tiene su configuración: tipo, tractor, apero, vegetación y **velocidad de trabajo (3 km/h por defecto)**.
- Se muestra la velocidad estándar de la combinación labor × vegetación, con un botón «usar».
- Al cambiar la configuración, el plan se **recalcula** automáticamente. También desde ⋯ › Recalcular plan.
- Cada trabajo guarda la configuración con la que se hizo, para que el histórico no cambie.
- El consumo calibrado en los repostajes se guarda en el apero de la finca.

### Navegación

- Fincas ilimitadas: «＋ Nueva finca» en la lista, en ⋯ › Nueva finca y en el selector del título (▾).
- «‹ Fincas» ya no se bloquea: si hay una medición o edición a medias, pregunta si descartarla.
- Durante el trabajo pide pulsar Parar.
- **Encuadre automático** al abrir la finca, al guardar el linde y al girar la pantalla. Usa el espacio libre entre la cabecera y el panel inferior, con zoom fraccionario (pasos de 0,25), en iPhone, iPad, tablet o Android.

### v1.0.1 · Gestión de fincas, recálculo y diagnóstico

**Lista de fincas**

- Botón **⋯** en cada finca: Abrir, Editar, Recalcular plan, Copiar, Eliminar.
- Buscador cuando hay más de 4 fincas.
- Aviso de estado de la nube: librería no cargada, sin sesión, error o cambios pendientes.
- Marca «sin subir» en las fincas que aún no están en Supabase.

**Copiar finca**

- Duplica linde, exclusiones, malla, plan y configuración. No copia los trabajos.
- Propone el nombre «(copia)» y comprueba que no esté repetido.

**Recalcular plan** (desde la lista, desde ⋯ de la finca o desde Plan)

- Parámetros: velocidad de trabajo, tractor, apero, solape, velocidad en giros, consumo (L/h), vueltas de cabecera y rumbo de las pasadas.
- Muestra el plan actual y el nuevo, con la diferencia en minutos y litros, rendimiento, pasadas y giros.
- Solape, consumo y velocidad en giros se guardan como ajustes propios de la finca (`config.solape`, `config.consumo`, `config.velGiro`) si difieren de los del apero o los generales.

**🩺 Diagnóstico de Supabase** (☁️ › Cuenta, o tocando ☁️⚠️)

- Comprueba: librería cargada, conexión, sesión, que existan las 6 tablas (con número de filas), escritura de prueba, fincas subidas frente a fincas en el móvil y cola de cambios pendientes.
- Botón «⬆️ Subir todo ahora».

## 14. Comodidad de uso (v1.1)

**1. Recuperación**

- El estado «en marcha» se guarda en el móvil: el trabajo al pulsar Iniciar o Continuar, y la medición del linde cada 5 puntos.
- Si la app se cierra (bloqueo, batería, cierre accidental), al abrirla pregunta «⏯ Hay algo a medias»: Continuar donde lo dejé / Descartar.
- Se ofrece durante 72 h.

**2. Pausa automática**

- Si el tractor está parado más de `autoPausa` s (120 por defecto; 0 la desactiva), se pausa con aviso de voz.
- Se reanuda solo al moverse más de máx(6 m, 1,5 × precisión), en una sesión nueva.

**3. Última finca**

- Tarjeta «▶ Continuar con …» arriba de la lista.

**4. Deshacer** (6 s)

- Disponible al eliminar una finca (con sus trabajos y fotos), una exclusión, un vértice, un trabajo o una foto.

**5. Ferrados**

- La superficie se muestra también en ferrados.
- Ferrado configurable en Ajustes › Unidades (436 m² por defecto, el de Abegondo; varía según la comarca).

**6. Mapa de todas las fincas** («🗺 Ver todas las fincas en el mapa»)

- Color por estado:
  - Verde: limpia (último trabajo cerrado con cobertura ≥ 85 %).
  - Naranja: trabajo en curso.
  - Azul: con plan, sin limpiar.
  - Gris: pendiente.
- Nombre sobre cada finca. Al tocarla: estado, superficie, plan, Tiempo y Abrir.

**9. Tiempo (5 días)** — Open-Meteo, libre, sin clave

- Datos: estado del cielo, temperatura máxima/mínima, lluvia (mm y %), viento y rachas.
- Valoración para desbrozar:

| Valoración | Criterio |
|---|---|
| ❌ Lluvia | ≥ 5 mm o probabilidad ≥ 70 % |
| ⚠️ Viento fuerte | Rachas ≥ 50 km/h o viento ≥ 35 km/h |
| ⚠️ Terreno húmedo | ≥ 15 mm en las 48 h anteriores |
| 🟡 Posible lluvia | ≥ 1 mm o probabilidad ≥ 40 % |
| ✅ Apto | Resto |

- Caché de 1 h por finca.

**13. Notas y fotos por finca**

- Notas de texto libre.
- Fotos tomadas con la cámara, reducidas a 1280 px (JPEG al 72 %), con descripción y posición GPS si hay señal.
- Las fotos aparecen en el mapa (📷).
- Se sincronizan con la tabla `fotos` de Supabase (ver `supabase_limpfinc_v110.sql`). Si la tabla no existe, el resto sigue sincronizando.

## 15. Implementación v1.2.0 — Importar / exportar y acciones visibles

- Cada tarjeta de la lista tiene botones directos: ✎ Editar · ⧉ Copiar · 📤 Exportar · 🗑 Eliminar (con deshacer) · ⋯ (resto de opciones).
- Botón **📥 Importar finca** en la parte superior de la lista (también con la lista vacía).
- Formatos admitidos al importar:
  - `.limpfinc.json` de una finca (incluye trabajos y fotos).
  - Copia de seguridad completa de LIMPFINC (`fincas[]`).
  - GeoJSON (FeatureCollection, Feature, Polygon, MultiPolygon, LineString); los huecos pasan a exclusiones; nombre desde `nombre`/`name`.
  - Lista de fincas, objeto `{nombre, coords}` o lista de coordenadas (detecta lat/lon o lon/lat).
- Si el nombre ya existe: Crear copia / Reemplazar / Omitir.
- Tractor y apero inexistentes se sustituyen por los predeterminados.
- Exportar finca: `<nombre>.limpfinc.json`, también desde ⋯ y desde Exportar dentro de la finca.

## 16. Implementación v1.2.1 — SIGPAC, importar desde «Nueva finca», velocidad 3 km/h

- «Nueva finca» ofrece, además de escribir el nombre: 📥 Importar finca desde archivo y 🗺 Desde SIGPAC / referencia catastral.
- Paso de medición y menú Linde: añadidos 🗺 Desde SIGPAC y 📥 Desde archivo (solo el contorno).
- SIGPAC: servicio abierto del FEGA (`sigpac-hubcloud.es/ogcapi/collections/recintos/items`), filtrando por provincia, municipio, agregado, zona, polígono, parcela y recinto.
  - La referencia catastral rústica (14 o 20 caracteres) rellena los campos; se deben revisar en zonas de concentración parcelaria.
  - Se listan los recintos con su uso y su superficie. Viales, edificaciones, agua e improductivo salen desmarcados.
  - Los recintos marcados se unen (Clipper, cierre de rendijas de 5 cm); los huecos pasan a exclusiones. Si no son contiguos, se usa la parte mayor.
  - Se guarda `finca.sigpac` y `linde.metodo = 'sigpac'`. El mapa base sigue siendo OpenStreetMap.
- Migración: una velocidad general, de finca o de apero de desbroce de 2,5 km/h pasa a 3 km/h (y se recalcula el plan). Se aplica al arrancar y tras cada sincronización.

## 17. Implementación v1.2.2 — Señalar la finca en el mapa SIGPAC

- «🗺 Finca desde SIGPAC» tiene primero **👆 Señalar la finca en el mapa SIGPAC**.
  - Abre un mapa a pantalla completa (OpenStreetMap u OpenTopoMap) con las parcelas SIGPAC dibujadas en naranja, a partir de zoom 16 (consulta `bbox`).
  - Se centra en el GPS, en el linde de la finca o en la última vista usada.
  - Al tocar una parcela se selecciona (verde) y al tocarla otra vez se quita; se pueden marcar varias.
  - «Usar selección» descarga las parcelas completas y vuelve a LIMPFINC con la lista de recintos para crear la finca o fijar el linde.
- El uso de cada recinto se obtiene de `recinfo` (el servicio OGC no lo trae).
- `finca.sigpac.parcelas[]` guarda todas las parcelas y sus recintos.
- Comprobado desde jamanteiga.github.io: los servicios SIGPAC permiten la consulta desde la app (CORS correcto).
- Corregido: un aviso GPS sin mapa abierto (desde la lista) daba error.

## 18. Implementación v1.3.0 — Punto inicial y punto final del trabajo

- **Plan › Calcular plan**:
  - **Punto de inicio**: Mi posición, Tocar en mapa o 📌 Anterior.
  - **Punto final**: Libre, = Inicio, Tocar en mapa o 📌 Anterior.
  - **Vueltas perimetrales**: Al principio o Al final.
- Al tocar en el mapa se coloca la marca I o F; se puede corregir tocando de nuevo y se confirma con «Usar este punto».
- Planificador:
  - Al coste de cada secuencia se suma el traslado desde la última pasada hasta el punto final, por la cabecera.
  - El 2-opt incluye ese tramo.
  - Con punto final se prueban también los barridos en los dos sentidos y con las dos paridades.
- Con cabeceras **al final**: primero las pasadas y después las vueltas de dentro hacia fuera; la última vuelta empieza y acaba en el vértice más cercano al punto final.
- El plan guarda `inicio`, `fin` y `hlFinal`; «Recalcular» los conserva.
- Prueba (finca de 1 ha, 5 vueltas): libre 142,5 min; fin en otro lado 143,2 min; fin = inicio 143,7 min; cabeceras al final +1 min.

## 19. Implementación v1.3.1 — Inicio y final en una sola pantalla

- Si inicio o final están en «Tocar en mapa», se abre una sola pantalla «Inicio y final» antes de calcular:
  - Selector 🟢 Inicio / 🔴 Final; tras colocar el inicio pasa solo a colocar el final.
  - Las marcas I y F se pueden arrastrar y aparecen colocadas con los puntos de la vez anterior.
  - «Calcular plan» se activa cuando están todos los puntos necesarios.
- Con inicio = Mi posición y final en el mapa, solo se coloca F (la I se fija por GPS).
- El menú del plan dice «🧭 Cambiar dirección, punto de inicio o final».

## 20. Implementación v1.4.0 — Varias exclusiones indicadas al principio

- Alta de finca: selector «Exclusiones dentro de la finca» (− n +), guardado en `finca.exclObj`. También en «Editar finca» y en el menú de exclusiones (con «Medidas n de N»).
- Guía:
  - Tras medir o dibujar el linde, y tras cada exclusión, aparece «Exclusión k de N» con las opciones Rodear a pie, Dibujar, Más tarde y No hay más.
  - Al completar todas: «✅ Exclusiones completas».
  - También se lanza tras traer el linde de SIGPAC o de archivo.
- Plan: si faltan exclusiones avisa «Faltan exclusiones», con las opciones Medir la siguiente, Calcular igualmente y No hay más.
- El planificador ya admitía varias exclusiones: vuelta alrededor de cada una, rodeos y traslados.

## 21. Implementación v1.5.0 — Malla desde árboles de borde, mapa 3D, cortacésped y precisión

### Malla de árboles desde el borde
- Malla › 🌳 Árboles del borde: se marcan en orden alrededor de la plantación (a pie o en tractor), indicando si cada árbol es 🔴 esquina o 🟡 intermedio. Se marca con GPS promediado (segundos configurables, 10 por defecto) o tocando el mapa.
- Ajuste:
  - Las dos direcciones de las filas salen de un histograma, ponderado por longitud, de los tramos entre árboles consecutivos.
  - Se busca la retícula rígida que mejor encaja: giro ±2,5° y separación de 0,85 a 1,25 × la orientativa. El error se normaliza por el tamaño de celda.
  - Después se hace un ajuste fino por mínimos cuadrados (p = O + i·A + j·B).
  - Se generan todos los nudos dentro del polígono de los árboles de borde, en índices enteros.
- Opción «separaciones exactas»: solo se ajustan giro y origen, lo que da más robustez con GPS ruidoso.
- Se muestran los árboles generados, las separaciones reales, el error medio y los árboles por lado (para comprobar en campo).
- Diámetro de tronco (por defecto 500 mm, editable por finca y en Ajustes): holgura efectiva = diámetro/2 + holgura al tronco.
- Pruebas (polígono de 5 lados, 595 árboles, 16 marcados):
  - Ruido ±0,5 m: exacto.
  - Ruido ±1 m: exacto (error medio por árbol 0,2–0,3 m).
  - Ruido ≥ ±1,5 m: no fiable.

### Mapa 3D del terreno
- Durante el trabajo se guarda un punto [lat, lon, altura, prec. H, prec. V, t] cada 2 s en `sesion.p3d`, separado de la trayectoria.
- MDT por celdas: unas 5 lecturas por celda (1–10 m), media ponderada 1/σ², rechazo de atípicos (MAD), relleno IDW dentro del linde y suavizado 3×3.
- Curvas de nivel por marching squares; equidistancia automática (0,25–5 m) y maestras cada 5.
- Visualización: sobre el mapa (colores hipsométricos y curvas) y visor 3D (three.js r128, MIT) con exageración ×1/×2/×5/×10, puntos GPS opcionales, giro con un dedo y zoom con dos.
- Ajuste de cotas: con un punto de cota conocida (GPS promediado 15 s) o con corrección manual (`finca.cota.offset`).
- Exportación:
  - KML (Google Earth / My Maps / TopoGPS / QGIS)
  - GPX
  - GeoJSON 3D
  - DXF 3D UTM (POINT, 3DFACE TIN, POLYLINE 3D)
  - XYZ UTM
  - CSV de puntos
- Prueba: ruido vertical σ ≈ 1 m → modelo RMS 0,2 m (con error aleatorio; el sesgo del GPS no se elimina promediando).

### Cortacésped y fincas pequeñas
- Labor «Corte de césped» (velocidades 6/5/3,5 km/h).
- Plantillas en el catálogo:
  - Tractores: tractor cortacésped (ancho 1,2 m, R 0,9 m) y cortacésped a pie.
  - Aperos: cortacésped 1,07 m y 0,53 m, y desbrozadora de martillos.
- Exclusión «📍 Punto + radio»: GPS promediado o toque, radio ajustable y círculo de 16 lados; se encadenan muchas seguidas. También aparece en la guía de exclusiones.
- Linde: la tolerancia de simplificación se adapta al tamaño (1 m en fincas grandes, hasta 0,3 m en jardines), igual que la captura de esquinas.
- Prueba: jardín de 30×20 m con 8 obstáculos, cortacésped de 1,07 m → 23 pasadas, 8 rodeos, cobertura 98 %.
- El service worker guarda en caché las librerías de CDN (incluida three.js) para usarlas sin cobertura.

## 22. Implementación v1.6.0 — Arboleda de diseño (árbol ficticio), esquinas redondeadas y patrón editable

- Malla › 🧪 **Diseño teórico (árbol ficticio)**:
  - Datos: separación en fila y entre filas, orientación (paralela al lado más largo o rumbo manual), ángulo entre filas y columnas, distancia mínima al linde, diámetro de tronco y árbol de referencia (automático en la esquina del lado largo, tocando el mapa o el actual).
  - Genera los nudos dentro del linde retranqueado (Clipper) y fuera de las exclusiones.
  - Dibuja los troncos con su diámetro y la referencia como círculo morado discontinuo.
  - Botón «Calcular / Recalcular trayectorias de diseño».
  - `malla.modo = 'diseno'`.
- SIGPAC › «Tipo de finca: Abierta / Arbolada»: si es arbolada, tras crearla se abre directamente el diseño con árbol ficticio. También tras medir o importar el linde de un monte sin malla (guía «Arboleda de la finca»).
- Árboles del borde: ya no se exigen esquinas (bordes redondeados); se marcan los árboles de la curva como intermedios. Prueba con esquinas redondeadas (619 árboles), ruido ±0,6 m: 1 de cada 2 del borde → 611 generados, error 0,06 m; 1 de cada 4 → 601, error 0,12 m.
- Malla › ✎ **Modificar patrón y diámetro**:
  - Diseño: todos los parámetros y la referencia.
  - Borde: separaciones (exactas) y diámetro, reajustando con los árboles marcados.
  - Diseño → «Pasar a malla real» marcando árboles del borde.
- El plan queda «desactualizado» si cambia la arboleda (la clave de geometría incluye la malla).

## 23. Implementación v1.7.0 — SIGPAC + exclusiones / SIGPAC + árboles marcados con GPS

- SIGPAC › resultado de recintos:
  - **Abierta**: selector «Exclusiones dentro de la finca». Al crearla arranca la guía «Exclusión 1 de N» (a pie, punto + radio o dibujo). Los huecos de SIGPAC cuentan como exclusiones.
  - **Arbolada**: «📍 Marcar árboles con GPS» (por defecto) o «🧪 Diseño teórico».
- Malla › 📍 **Varios árboles con GPS + linde** (`malla.modo = 'medidos'`):
  - Se marcan árboles reales en cualquier orden: GPS promediado o toque en el mapa. Los dos primeros, de la misma fila y lo más separados posible.
  - Ajuste (`fitMedidos`): búsqueda de rumbo (paso según la extensión), origen por media circular de las coordenadas fraccionarias y, si no son exactas, separaciones de 0,85 a 1,25 ×. Refinado y mínimos cuadrados con 6 o más árboles. Aviso de ambigüedad.
  - Orientación: árboles 1–2 en la misma fila (rumbo fijado ± tolerancia), paralela a un lado del linde (±3°) o libre.
  - El patrón se extiende a todo el linde retranqueado (distancia mínima configurable) y fuera de las exclusiones. Los árboles marcados se ven en azul.
  - Pruebas (separación exacta, árboles 1–2 en la misma fila):
    - 3 árboles con ruido ±0,5 m → 10/10 correctos (error medio 0,22 m).
    - 5 árboles con ±1 m → 9/10 (0,39 m).
    - 8 árboles con ±1,5 m → 3/10.
    - Con separación desconocida, árboles dispersos y ±1 m: poco fiable → usar separación exacta o árboles del borde.
  - Prueba en la interfaz (SIGPAC, 6 árboles, ±0,6 m): 1031 árboles, error medio 0,40 m frente a la plantación real.
- Malla › ✎ Modificar patrón (modo medidos): separaciones, orientación, distancia, diámetro, y «‹ Marcar más» para añadir árboles.

## 24. Implementación v1.8.0 — Malla autocorregida, incidencias, presupuesto/PDF, mantenimiento, jornada, pendiente, copia y mapa sin cobertura

- **Malla › 🎯 Corregir con el trabajo real** (también desde el resumen de un trabajo):
  - Se usan los puntos del apero trabajando, paralelos a las filas y entre la primera y la última fila.
  - Giro (±2°, paso 0,05°): el que maximiza la concentración circular de la posición transversal módulo la separación entre filas.
  - Desplazamiento: diferencia entre la media circular y el centro de la calle (las pasadas son simétricas en la calle).
  - Se aplica a A/B/C, a los árboles del borde y a los marcados; se guarda el historial en `malla.correcciones`. Se pide fiabilidad ≥ 45 %.
  - Prueba: malla desplazada 0,8 m y girada 0,6° → error transversal 1,37 m → 0,09 m.
- **Incidencias** (botón 📍 en el panel de trabajo): falta árbol (marca la falta), árbol dañado, obstáculo (crea una exclusión de r = 1 m), zona sin limpiar, otra.
  - Se guardan en la posición del apero y aparecen en el mapa, en ⋯ › Incidencias (nota, resolver, eliminar) y en el parte PDF.
- **Presupuesto** (Plan o ⋯ › 💶): a partir del plan, o estimado por superficie si no hay. Gasóleo (€/L), tractor y operario (€/h) y, opcionalmente, €/ferrado.
- **PDF** (jsPDF 2.5.1, MIT, se carga bajo demanda): presupuesto y parte de trabajo, con croquis (linde, exclusiones, árboles, plan o recorrido real, incidencias, norte y escala) y datos. Ajustes › Costes (incluye el titular).
- **Mantenimiento** (Editar finca):
  - Datos: repetir cada N meses, franja contra incendios (31 de mayo; vale lo hecho desde el 1 de octubre anterior) y última limpieza manual.
  - Semáforo en la lista (al día, toca en ≤ 30 días, vencida) y aviso global.
- **🗓 Jornada**:
  - Se seleccionan fincas y se ordenan (exhaustivo hasta 8, 2-opt a partir de ahí) desde mi posición, con vuelta opcional.
  - Traslados con distancia ×1,35 a la velocidad por carretera, consumo de traslado y totales de tiempo, gasóleo y coste.
  - Ruta en el mapa de fincas y botón «siguiente finca» en la lista.
- **Pendiente**: pendiente por celda del MDT (diferencias centrales). En Mapa 3D › ⛰, zonas por encima del umbral (Ajustes › Seguridad, 25 % por defecto). Durante el trabajo, aviso por voz al entrar (con histéresis).
- **Copia de seguridad**: aviso en la lista si no hay copia en los últimos 7 días, con descarga directa.
- **Mapa sin cobertura**: el service worker guarda las teselas vistas de OSM y OpenTopoMap (red primero, máximo ~3000, peticiones CORS).

## 25. Implementación v1.9.0 — Árboles marcados al pasar, SIGPAC desde la posición GPS y velocidades por tipo

- **Marcar árboles al pasar** (Malla › 📍 Varios árboles con GPS, o tras crear una finca arbolada):
  - Botón **🌳 Árbol**: guarda la posición GPS actual desplazada a la **derecha** (o izquierda) del sentido de avance, a 0,90 m por defecto (ajustable de 0,05 en 0,05 m; normalmente 0,8–1,0 m).
  - El sentido de avance sale de las últimas posiciones (≥ 2 m recorridos en ≤ 10 s; se recuerda 60 s). Si no hay rumbo, pide caminar unos pasos.
  - Sigue disponible «parado junto al tronco» (GPS promediado) y tocar en el mapa.
  - Patrón por defecto 3,5 × 3,5 m como separación exacta (editable). Orientación: árboles 1–2 en la misma fila. Se extiende a todo el linde de SIGPAC.
  - Prueba: 33 árboles del perímetro marcados al pasar, GPS ±0,5 m → error por árbol marcado 0,41 m; arboleda generada (1121 árboles) con error medio 0,07 m y máximo 0,11 m.
- **Nueva finca › 📍 Estoy en la finca: elegirla en el mapa SIGPAC**: el mapa SIGPAC se abre centrado en la posición GPS (zoom 18) y resalta en azul discontinuo la parcela donde estás. Se toca, «Usar selección», tipo (abierta → nº de exclusiones; arbolada → marcar árboles) y se crea.
- **Velocidades por defecto**: finca abierta 3,5 km/h y monte/arbolada 2,3 km/h (⚙︎ › Trabajo).
  - Al cambiar el tipo en la ficha se propone la del nuevo tipo si no se había cambiado a mano.
  - Migración única: las fincas con la antigua velocidad general de 3 km/h pasan a la de su tipo y se recalcula el plan.

## 26. Implementación v1.9.1 — Correcciones (giros dentro del linde, arboleda con un botón, velocidades)

- **Giros siempre dentro del linde**: las pasadas terminan a la distancia necesaria para girar, sin salir (apero 2 m + voladizo + radio de giro + media anchura ≈ 7,8 m con el TN95F). Se recorta con `off(linde, −need)`. Prueba: 0 de 1919 puntos del plan fuera del linde. Si los árboles exteriores están más cerca del linde que esa distancia, se avisa.
- **Arboleda**: una sola opción. Menú Arboleda → botón grande **🌳 MARCAR ÁRBOL**: guarda la posición GPS a 1000 mm a la derecha del sentido de avance (distancia ajustable con −/＋ de 50 en 50 mm).
  - Árboles exteriores e interiores, los que se quieran; mínimo 3.
  - Al terminar: patrón (3500 × 3500 mm, editable), diámetro (mm) y «árboles hasta X m del linde» (automático: el árbol marcado más próximo al linde menos 0,4 × separación).
  - La orientación se calcula sola (libre o paralela a los lados del linde, la que mejor encaje).
  - Se generan todos los árboles del linde de SIGPAC.
  - Eliminados del menú: árboles del borde, diseño teórico, A–B–C, faltas y corrección.
- **Velocidades por defecto**: finca abierta **3,0 km/h** y monte **2,3 km/h**, aplicadas a todas las fincas existentes (una vez) y recalculando sus planes. Se cambian en ⚙︎ › Trabajo y por finca.

## 27. v1.9.2 — Dos pasadas por calle

- Monte: siempre **dos pasadas por calle**, una arrimada a cada hilera. El borde del apero queda a la holgura (0,30 m) de la corteza: eje de la pasada a radio del tronco + holgura + medio apero de cada hilera.
- Se acepta el solape central. Si la calle es tan ancha que entre las dos pasadas queda franja sin limpiar, se avisa con su anchura. Si la calle es más estrecha que apero + holguras, una pasada centrada (con aviso).
- Prueba (calle de 3,5 m, tronco de 500 mm, apero de 1,70 m): pasadas a 1,40 m y 2,10 m de la hilera, 2 por calle.

## 28. v2.0.0 — Planes y rutas numerados, análisis, zonas sin limpiar en rojo y peligros

- **Planes numerados**: cada plan calculado o recalculado se guarda como **Plan 1, 2, 3…** con fecha y hora, origen (calculado, recalculado, copia o anterior) y nota.
  - Almacén IndexedDB `planes` (versión 5) y tabla Supabase `planes` (`supabase_limpfinc_v200.sql`). `finca.planId` indica el plan activo.
  - ⋯ › 🧭 Planes guardados: usar/activar, detalle, nombre y nota, copiar (nuevo número), modificar (recalcular → nuevo número), eliminar y comparar planes (⭐ el más rápido).
- **Rutas de trabajo numeradas**: **Ruta 1, 2, 3…** con fecha y hora; cada ruta guarda el `planId` con el que se hizo y, al terminar o dejarla abierta, un `planResumen` (se conserva aunque se elimine el plan).
  - ⋯ › 🛤 Rutas de trabajo: ver en el mapa, 🔴 zonas sin limpiar, resumen, analizar, nombre y nota, copiar, parte PDF, continuar/finalizar y eliminar.
- **Análisis de rutas**:
  - Tiempo y gasóleo reales frente a los del plan para la misma superficie (plan × cobertura), con la diferencia en %.
  - Cobertura, m² sin limpiar, η del recorrido, desviación media, solape y **efectividad** = cobertura × min(1, tiempo plan / real) × min(1, η).
  - ⭐ la más efectiva.
- **Zonas sin limpiar en rojo**: celdas del objetivo por las que no pasó la desbrozadora (sin contar el tronco de los árboles).
- **⚠️ Peligros** (botón rojo en el panel de trabajo): piedra grande (r = 1 m), árbol caído / tronco (2 m), obstáculo peligroso (1,5 m).
  - Quedan en la finca (`finca.peligros`) y crean una exclusión, de modo que los planes los esquivan.
  - Aviso por voz a 12 m (cada 60 s como máximo).
  - Se editan (radio, nota) o eliminan en ⋯ › ⚠️ Peligros o tocando el icono.
- Al empezar a trabajar con un plan desactualizado se avisa: la ruta se guarda sin plan.
- Corregido: un aviso GPS sin mapa abierto (desde la lista) daba error.

## 29. v2.1.0 — Exclusiones sin número fijo

- Ya no se pide cuántas exclusiones hay. En el alta, «Editar finca» y SIGPAC (abierta) se pregunta **«¿Hay zonas de exclusión?» No / Sí** (`finca.exclPend`).
- Con «Sí», tras el linde y tras cada exclusión aparece **«Exclusión n»** (a pie, dibujar, punto + radio en serie), con **✅ No hay más exclusiones** para cerrar y «Más tarde».
- ⋯ › Exclusiones: «Medidas: n» y casilla «Quedan exclusiones por medir».
- Plan: si siguen abiertas, «¿Quedan exclusiones?» → Medir la exclusión n+1 / No hay más: calcular / Calcular igualmente.
- Compatibilidad: las fincas con `exclObj` mayor que las medidas se consideran abiertas.

## 30. v2.2.0 — Retomar ruta, repaso de zonas sin limpiar, informe anual y exportar peligros

- **Retomar una ruta a medias** (Trabajar › «Continuar Ruta N desde donde quedó», o Rutas › ▶️):
  - Se reconstruye la cobertura y se busca la pasada más cercana a la última posición de corte; desde ahí, el primer tramo ≥ 3 m sin limpiar en orden del plan (si no hay, el primer tramo pendiente anterior).
  - Marca ↻ naranja y línea discontinua hasta el punto; el panel indica distancia y lado (delante, detrás, izquierda, derecha); voz por tramos de distancia y «Punto de reanudación alcanzado» (radio máx(3 m, precisión ≤ 6 m)).
  - El guiado del plan continúa desde esa pasada. `trab.reanudar` guarda el punto.
- **🧹 Repaso de zonas sin limpiar** (Rutas › ruta, Análisis, ⋯ de la finca):
  - Celdas rojas de la ruta (sin troncos) agrupadas en franjas en el sentido del plan (ancho apero − solape); en monte, dos pasadas por calle arrimadas a cada hilera, como el plan.
  - Se ignoran manchas menores de 0,5 m² (editable). Las pasadas quedan a ancho/2 + 0,35 m del linde y de las exclusiones y no tocan troncos (holgura).
  - Orden: vecino más próximo desde la posición GPS + 2-opt con inversión; traslados rectos o por A* (rejilla 1 m) dentro de la zona libre.
  - Se guarda como Plan N «(repaso de Ruta M)», origen `repaso`, y queda activo; las rutas hechas con un repaso no compiten en el ⭐ del análisis.
  - Prueba: 0 de 891 puntos fuera del linde; monte con 2900 árboles: distancia mínima eje-tronco = radio + holgura + medio apero.
- **📄 Informe anual en PDF** (lista › 📄 Informe anual, o ⋯ de la finca): año a elegir; resumen de todas las fincas (rutas, horas, gasóleo, coste, ha, franja contra incendios) y una página por finca con croquis, superficie, SIGPAC, mantenimiento, franja contra incendios (limpieza entre el 1/10 anterior y el 31/05), peligros, incidencias y tabla de rutas con totales.
- **⚠️ Exportar peligros**: KML (punto + círculo del radio, carpetas por finca) y GPX (waypoints «Danger Area») de una finca o de todas; desde ⋯ › Peligros, Exportar y la lista. Los KML/GPX completos de la finca incluyen también los peligros.

## 31. v2.3.0 — El plan aprende de las rutas reales

- Al terminar o dejar abierta una ruta hecha con un plan guardado, se reproducen las últimas 8 rutas de la finca sobre su plan (`aprenderFinca`):
  - **Velocidad real en zona normal**: velocidad del corte con el apero en trabajo por celdas de 2 m; se excluyen las celdas lentas.
  - **Zonas lentas**: celdas con velocidad < 70 % de la mediana (≥ 3 lecturas y ≥ 2 s); se guarda la relación de velocidad de cada celda.
  - **Giros y traslados**: tiempo real desde la última lectura alineada en una pasada (desvío < 1,5 m y rumbo alineado) hasta la primera en la siguiente pasada del plan, frente al tiempo del plan para los tramos intermedios → factores `fGiro` y `fTras` (mín. 3 giros / 2 traslados; límites ×0,4–×3).
  - Se guarda en `finca.aprende` (se sincroniza con la finca) y, por tractor + apero, en `SB.aprendeG` (giros y traslados para fincas sin rutas).
- **Planes**: `Planner.plan` usa la velocidad real, escala velocidad de giro y cambios de sentido con `fGiro`, y velocidad y maniobra de traslado con `fTras`. Después suma el tiempo extra de las pasadas que cruzan zonas lentas. El plan guarda `aprendido` y se marca con 🧠.
- ⋯ › **🧠 Lo aprendido**: velocidad configurada frente a real, giro medio plan → real, traslados, área lenta; interruptor «Usar lo aprendido», calcular plan nuevo, ver zonas lentas (capa naranja), volver a aprender y olvidar.
- Prueba: ruta simulada con giros a la mitad de velocidad y una franja de 20 m a 1,2 km/h → velocidad normal 2,99 km/h, giros ×2,01 (16 giros medidos), zonas lentas 1120 m², plan de 89 → 117 min (+20 min por zonas lentas).

## 32. v2.4.0 — Máquinas, cortacésped, planes alternativos, gasóleo y margen

- **Tipo de máquina** en el catálogo de tractores (`tipo`): 🚜 tractor agrícola, 🛻 tractor cortacésped, 🚶 cortacésped a pie (convencional), ⚙️ motocultor / desbrozadora de operario. Si falta, se deduce de ancho y radio de giro. Columna nueva en Supabase (`supabase_limpfinc_v240.sql`); sin ella, el resto del catálogo se sigue subiendo.
- **Cortacésped convencional** añadido al catálogo (una vez, ids fijos `tr-pie` / `ap-cesped-053`): a pie, ancho 0,6 m, radio de giro 0,4 m; apero de 0,53 m a **2 km/h**, corte 0,6 m por delante del operario, 0,6 L/h.
- Al cambiar de máquina se propone el apero adecuado (a pie → cortacésped convencional) y la velocidad del apero (los de desbroce, la de la finca: abierta 3, monte 2,3 km/h).
- **Recalcular plan**: máquina, apero, **ancho de trabajo** (`config.ancho`, propio de la finca), velocidad, solape, giros, consumo, cabeceras y rumbo. «Guardar y usar» o **«Guardar como plan alternativo»** (no cambia la máquina ni el plan activo). Cada plan guarda su máquina (`params.maq`, `rec.cfg`); «Usar este plan» pasa la finca a esa máquina.
- Comparar planes: máquina, ancho, coste y precio; ⭐ el más barato.
- Lo aprendido (v2.3) solo se aplica con la misma máquina con la que se hicieron las rutas.
- Finca demasiado pequeña para el tractor: el aviso propone el cortacésped.
- **Gasóleo editable** directamente en Presupuesto e Informe anual (y en Ajustes › Costes), con fecha de actualización. Cada ruta guarda los precios del día (`trab.precios`) y su coste se calcula con ellos.
- **Margen sobre el coste: 70 %** (Ajustes › Costes, editable). Precio (sin IVA) = coste × 1,70. Aparece en presupuesto, PDF de presupuesto y parte, informe anual (columnas Coste y Precio) y comparación de planes.

## 33. v2.4.1 — Botón ⚙️ Ajustes en la barra de la finca

- Barra inferior: Linde · Exclusión · Editar · Plan · Trabajar · Datos · **⚙️ Ajustes**.
- ⚙️ Ajustes de la finca:
  - **Máquina de esta finca**: tractor / máquina (con icono de tipo), apero, ancho de trabajo y velocidad. Al cambiar de máquina se propone el apero y la velocidad adecuados (cortacésped a pie → 0,53 m a 2 km/h). «Guardar y calcular plan» guarda la máquina en la finca y abre el plan nuevo para revisarlo y guardarlo.
  - «Probar otra máquina sin cambiar la finca» → recálculo con plan alternativo.
  - Tractores, aperos y cortacéspedes (catálogo); Precios (gasóleo, €/h, margen); Lo aprendido; Ajustes generales (con «‹ finca» para volver al mapa).

## 34. v2.5.0 — Exclusiones a pie, en tractor o por puntos; peligros tocando el mapa

- Menú de exclusiones (botón Exclusión, guía «Exclusión n» tras cada una):
  - **Con GPS, automático**: 🚶 rodear a pie; 🚜 rodear con el tractor por FUERA de la zona. El trazado se desplaza hacia DENTRO medio ancho del tractor + holgura (Clipper, uniones redondeadas; si desaparece, círculo de 0,6 m en el centro). Prueba: obstáculo 10 × 6 m rodeado a 1,35 m → 60 m² exactos.
  - **Marcando puntos**: 📍 vértices con GPS a pie o desde el tractor. Botón «📍 Punto n» con GPS promediado (Ajustes › Segundos de promedio, 10 s por defecto), mínimo 3 y «Terminar» cierra el polígono; desde el tractor se corrige hacia dentro. También ✍️ tocando el mapa y ⭕ punto + radio.
  - Siempre una o más exclusiones: tras guardar una, la guía ofrece la siguiente hasta «No hay más».
- **Peligros tocando el mapa** (menú de exclusiones, ⋯ › ⚠️ Peligros › «👆 Tocando el mapa» y, durante el trabajo, ⚠️ › «👆 Marcarlo tocando el mapa»): se toca el punto y se elige 🪨 piedra grande, 🪵 árbol caído, ⚠️ obstáculo peligroso o **⛔ prohibido pasar** (nuevo, radio 2 m). Se pueden marcar varios seguidos. Se guarda `origen: 'mapa'`.
- En el mapa, los peligros se dibujan como **señales de tráfico**: triángulo de peligro con el tipo dentro y la señal de dirección prohibida para «prohibido pasar». Siguen creando su exclusión, el aviso por voz a 12 m y la exportación KML/GPX.

## 35. v2.6.0 — Traslado desde la base en el presupuesto

- **Base de salida**: Carballal 20, Cabanas, 15318 Abegondo. Situada por defecto en el lugar de Carballal (43,213143, −8,297486, Nominatim/OSM; en aldeas sitúa el lugar, no el número). Se cambia en ⚙️ Ajustes › 🏠 Base de salida o en Presupuesto › 🏠 Base, de tres formas: GPS estando en la base (lo más exacto), buscando la dirección (Nominatim y, si falla, Photon) o tocando el mapa.
- **Distancia por carretera**: OSRM (router.project-osrm.org, libre) desde la base al centro de la finca; se guarda en `finca.traslado` y se recalcula si cambian la base o el linde. Sin red: línea recta × 1,35 («estimado»).
- **Coste de traslado** = km de ida × 2 × viajes × **1,50 €/km** (editable). Viajes = jornadas = ⌈horas / horas por jornada (8)⌉. Entra en el coste y lleva el margen del 70 %.
- Aparece en Presupuesto (con km, minutos, viajes y €/km), PDF de presupuesto, comparación de planes y parte PDF de cada ruta. Cada ruta guarda `precios.km` y `precios.kmIda` del día y cuenta un viaje de ida y vuelta por cada día con sesiones. También entra en el informe anual.
- Comprobado desde jamanteiga.github.io: Nominatim, Photon y OSRM responden (CORS). Carballal → Betanzos: 12,3 km por carretera, 14 min.
- Ajustes › Costes: €/km, horas por jornada y dirección de la base.

## 36. v2.6.1 — Solo software y datos libres

- Decisión del usuario: **sin Google Maps** ni servicios de Google; solo software y datos libres.
- Servicios externos que usa la app: OpenStreetMap y OpenTopoMap (mapas), Nominatim y Photon (direcciones, datos OSM), OSRM (rutas por carretera), SIGPAC/FEGA (parcelas, servicio público), Open-Meteo (tiempo), Supabase (base de datos, software libre). Librerías: Leaflet, Clipper, three.js, jsPDF y supabase-js (licencias libres).
- Eliminados los iconos de Google en los KML (se usa el símbolo por defecto del visor) y las menciones a Google Earth/My Maps en la interfaz.

## 37. v2.7.0 — Mapa de velocidad y paradas; exportar rutas a hoja de cálculo

- **🎨 Velocidad y paradas** (Rutas › ruta):
  - La ruta se colorea por velocidad respecto a la de referencia de la ruta: rojo < 50 %, naranja 50–80 %, verde 80–110 %, azul > 110 %, gris parado. La velocidad sale de los puntos GPS en una ventana de ±2 puntos. Trazo continuo con el apero en trabajo, discontinuo levantado.
  - Paradas: permanecer ≥ 20 s (Ajustes › Trabajo › Parada mínima) dentro de 3 m. Se marcan ⏸ con su duración; al tocarlas, hora y estado del apero.
  - Panel: media en marcha, percentiles p10/p50/p90 con apero, nº de paradas, tiempo parado y las más largas; botón ⏸ para mostrar u ocultar las paradas.
- **📊 Hoja de cálculo** (📄 Informe / 📊 Excel en la lista, o ⋯ › Informe anual y hoja de cálculo): todas las rutas del año, de una finca o de todas.
  - Formatos: **CSV** (separador «;», coma decimal, UTF-8), **ODS** (LibreOffice) y **XLSX**, con SheetJS 0.18.5 (Apache 2.0, se carga bajo demanda).
  - Hoja «Rutas», una fila por ruta: finca, ruta, inicio, fin, estado, plan, máquina, apero, horas, horas con apero, parado, paradas, recorrido, velocidad media, superficie, cobertura, solape, desviación, gasóleo (L, €/L, €), máquina (€/h, €), traslado (km, €), coste total, precio con margen y nota.
  - Hoja «Resumen por finca» con totales.
  - Las fechas van como fecha real en XLSX y como texto en ODS (SheetJS no guarda el formato de fecha en ODS).

## 38. v2.8.0 — Seguridad: inclinómetro antivuelco y aviso de persona caída

- **Inclinómetro** (sensor de movimiento del iPhone, `devicemotion`; en iOS pide permiso al tocar Trabajar). Se activa al empezar a trabajar y se para al terminar.
  - Gravedad filtrada (constante 0,8 s). El montaje se detecta solo (vertical, apaisado o tumbado), suponiendo el móvil recto en su soporte. Avance: pantalla hacia el conductor (−z) o, tumbado, la parte de arriba hacia delante; opción «la pantalla mira hacia delante».
  - 🎯 Calibrar con el tractor parado en llano: fija la gravedad de referencia (`SB.incl.g0`).
  - Lateral (↔, + = lado derecho más bajo) y longitudinal (↕). Chip 📐 en el mapa con los grados; tocarlo abre Seguridad o pide el permiso.
  - **Precaución ≥ 15°** (1,5 s): banda naranja, voz y pitido cada 8 s. **Peligro ≥ 20°** (1 s): banda roja «PELIGRO DE VUELCO n° a la derecha/izquierda», voz cada 4 s y pitidos. Adelante/atrás, 10° más. Umbrales editables.
  - Cada aviso se guarda en la finca (`finca.inclinaciones`, se fusionan los puntos a menos de 5 m con el ángulo máximo) y se dibuja 📐 n° en el mapa (capa «Puntos de inclinación»).
- **Aviso de persona caída**: vuelco (≥ 40° durante 2 s), golpe (aceleración ≥ 3 g) o inmóvil trabajando (10 min sin moverse 8 m; la pausa manual no cuenta) → pantalla roja «¿ESTÁS BIEN?» con cuenta atrás de 60 s, pitidos y voz.
  - Sin respuesta (o «🆘 Necesito ayuda ya»): sirena y voz cada 15 s. Botones: SMS al contacto con el texto ya escrito (finca, hora, coordenadas, precisión y enlace a OpenStreetMap), llamar al contacto, llamar al 112 y compartir posición.
  - El SMS no se puede enviar solo desde una app web: hay que pulsar «Enviar». Con la pantalla bloqueada o la app cerrada no vigila.
  - Registro en `finca.alarmas` (tipo, hora, posición, respuesta).
- ⚙️ Ajustes › 📐 Seguridad: activar, calibrar, umbrales, contacto de emergencia (nombre y teléfono), minutos inmóvil, segundos para responder, golpe (g), vuelco (°), probar el aviso (10 s), lista de puntos de inclinación y avisos.

## 39. v2.9.0 — Mejoras técnicas: módulos, librerías propias, segundo plano, actualización, datos y pruebas

- **Código en módulos**: `index.html` (solo la página) + `css/limpfinc.css` + 28 ficheros `src/NN-*.js` (scripts clásicos cargados en orden con `?v=VERSIÓN`). `herramientas/construir.py` monta `index.html` y `sw.js` a partir de `index.tpl.html`, `src/` y `herramientas/sw.tpl.js`; no se editan a mano.
- **Librerías en el repositorio** (`lib/`, copias sin modificar con licencias en `lib/licencias`): Leaflet 1.9.4, clipper-lib 6.4.2, supabase-js 2.58.0, jsPDF 2.5.1, three.js r128 y SheetJS 0.18.5. Ya no se depende de CDN.
- **Service worker nuevo**: guarda toda la app (48 ficheros) al instalarse y la sirve desde caché, así que arranca sin cobertura (mapa, PDF, hoja de cálculo y cálculo del plan incluidos). Las teselas siguen yendo por red primero, con copia de hasta unas 3000.
- **🔄 Aviso de versión nueva**: el service worker nuevo espera; aparece arriba «Nueva versión X disponible · Actualizar» y con un toque se aplica y recarga. Durante el trabajo o una medición solo avisa («al terminar el trabajo»). Se busca versión al abrir, al volver a la app y cada 30 min. El paso desde ≤ 2.8.0 se hace solo una vez.
- **Cálculo del plan en segundo plano** (`trabajador-plan.js`, Web Worker con Clipper, geometría y planificador): barra de progreso; si falla, calcula en primer plano. Lo aprendido se aplica antes y después (`aprPost`). Prueba con 5 ha: mismo plan, pausa máxima de pantalla 26 ms frente a 684 ms.
- **Rutas comprimidas**: puntos GPS y 3D por diferencias en base 36 (`z1:`), sin pérdidas a la precisión guardada, en IndexedDB y en Supabase; en memoria y en la copia JSON, sin comprimir. Unas 4 veces menos espacio. Prueba aleatoria de 120 000 puntos: idéntica.
- **Datos del móvil** (⚙︎ › Datos del móvil, versión y registro de errores): pide almacenamiento persistente y muestra si está protegido, el espacio usado y si la app está instalada. Aviso en la lista para instalarla en la pantalla de inicio (Safari borra los datos de webs no abiertas en 7 días).
- **🐞 Registro de errores**: errores y promesas fallidas (últimos 100) con versión, vista, finca y si se estaba trabajando. Se ven, se comparten o copian y se vacían; con sesión iniciada se suben a la tabla `errores` de Supabase (`supabase_limpfinc_v290.sql`).
- **Pruebas automáticas** (`pruebas/`, Playwright con iPhone simulado y Supabase simulado): 6 pruebas (planes, rutas y sincronización; retomar, repaso e informe; exclusiones y peligros; velocidad y hoja; seguridad; segundo plano, compresión y errores). `node pruebas/ejecutar.mjs`.
- **GitHub Actions** (`.github/workflows/pruebas.yml`): en cada subida a `main` pasa las pruebas y publica en GitHub Pages solo si pasan. Requiere Settings › Pages › Source: «GitHub Actions».

## 40. v2.9.1 — Inclinómetro solo lateral con 0° fijado cada día

- El inclinómetro mide y avisa solo la **inclinación lateral** (precaución 15°, peligro 20°). Adelante/atrás solo cuenta para detectar un vuelco en el aviso de caída.
- **🎯 Fijar 0° aquí**: con el móvil en su soporte, en su posición normal de trabajo, y el tractor en llano. La gravedad se promedia 1,5 s, tras 0,8 s de asentamiento, y se guarda como referencia (`SB.incl.g0`, `g0Fecha`).
- Se pide al empezar el **primer trabajo de cada día** (hoja «Inclinómetro lateral» con la lectura en directo). El chip 📐 del mapa queda en naranja con «fijar 0°» mientras no se haya fijado hoy; tocándolo se vuelve a fijar cuando se quiera.
- El chip pasa debajo del indicador de GPS (antes quedaba bajo el botón de capas y no se podía tocar).
- Prueba: móvil inclinado 4° en el soporte → tras fijar, 0°; a 17° y 23° reales se avisa respecto a esa posición.

## 41. v2.9.2 — Inclinómetros lateral y longitudinal a la vez

- Indicador doble y compacto (66 px de ancho) en la esquina izquierda, bajo el GPS, siempre visible al trabajar:
  - **Lateral**: tractor visto por detrás que se inclina con el ángulo, y «7° der/izq».
  - **Longitudinal**: barra vertical con zonas verde, naranja y roja, marca que sube (▲ morro arriba) o baja (▼ morro abajo), tractor visto de lado que gira, y «12° ▼».
  - Cada bloque se pone naranja o rojo según su umbral. Tocándolo se abre «📐 Inclinómetros» (los dos valores en directo y 🎯 Fijar 0°).
- Avisos longitudinales propios: **precaución 20°, peligro 30°** (editables). Banda «PENDIENTE PELIGROSA n° morro arriba/abajo», voz y pitidos. Prioridad: vuelco lateral > pendiente peligrosa > precaución lateral > precaución longitudinal. La banda de aviso empieza a la derecha del indicador para no taparlo.
- El sentido del sensor (gravedad o reacción) se deduce del 0° fijado (móvil vertical derecho o tumbado boca arriba); si no, por plataforma. Hay opción «Invertir longitudinal» por si el soporte va al revés.
- Los puntos de aviso longitudinal también quedan marcados 📐 en el mapa (p. ej. «32° morro arriba»).
- Prueba nueva `pruebas/07-inclinometros.mjs`.

## 42. v2.9.3 — Exportar el plan teórico y el plan de trabajo

- **Nombre del fichero**: `NombreFinca_plan_AAAA-MM-DD_HH-MM` (fecha y hora del cálculo del plan). Para el plan de trabajo, el recorrido real, el nombre lleva `_trabajo` al final, con la fecha y hora del inicio de la ruta (`NombreFinca_plan_AAAA-MM-DD_HH-MM_trabajo`). Los nombres de fichero van sin tildes ni eñes, porque algunos navegadores y AutoCAD fallan con ellas (A Gándará → `A_Gandara`); esto se aplica también a las demás exportaciones.
- **Formatos**: GPX, KML, DXF (ETRS89/UTM, capas), GeoJSON y CSV.
  - Teórico: GeoJSON con linde, exclusiones y cada tramo del plan (orden, tipo trabajo/giro/marcha atrás/traslado, longitud), más tiempo, litros, pasadas, rumbo, ancho y velocidad. CSV: `orden;tipo;punto;lat;lon;distancia_acumulada_m`.
  - De trabajo: GPX con hora, KML y DXF con el plan de referencia de la ruta, GeoJSON con los tramos reales y el resumen (horas, superficie, cobertura, litros), y CSV de puntos GPS (`sesion;fecha_hora;lat;lon;precision_m;apero`).
- **Dónde**:
  - Plan › 📤 Exportar plan teórico (plan activo).
  - ⋯ › 🧭 Planes guardados › Plan N › 📤 Exportar este plan.
  - ⋯ › 🛤 Rutas de trabajo › Ruta N › 📤 Exportar plan de trabajo.
  - ⋯ › Exportar › 🧭 Plan teórico / 🛤 Plan de trabajo (la ruta seleccionada o la última).
- Prueba nueva `pruebas/08-exportar-planes.mjs`, que revisa los 10 ficheros y sus nombres. En las pruebas 05 y 07 se simula el permiso del sensor de movimiento, que el Chromium reciente pide igual que el iPhone.

## 43. v2.9.4 — Exportar durante el trabajo

- Durante el trabajo el menú ⋯ estaba bloqueado y no se podía exportar la ruta en curso. Ahora hay un botón **📤 Exportar** en el panel de trabajo (junto a Peligro e Incidencia), y ⋯ de la cabecera abre lo mismo mientras se trabaja.
  - 🛤 **Plan de trabajo en curso**: se guarda antes y se exporta con todos los puntos registrados hasta ese momento (GPX, KML, DXF, GeoJSON, CSV), con el nombre `NombreFinca_plan_AAAA-MM-DD_HH-MM_trabajo`.
  - 🧭 **Plan teórico**: el plan activo.
  - El registro no se detiene mientras se exporta.
- Del repositorio se han quitado los ficheros de otra app (Test Celador SERGAS): `preguntas-*.js`, `app.js`, `LEEME.txt`, `js/` y `Fincas/`.

