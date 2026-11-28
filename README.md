# LIMPFINC 2.9.3

PWA para iPhone que planifica y registra la limpieza de fincas rústicas y arboladas con tractor (New Holland TN95F + desbrozadora de cadenas de 1,7 m), para gastar el menor tiempo y gasóleo posible. Solo software y datos libres (OpenStreetMap, OSRM, Nominatim, SIGPAC, Open-Meteo, Supabase).

**App:** https://jamanteiga.github.io/LIMPFINC/

## Puesta en marcha (una sola vez)

1. **Base de datos (Supabase)** — proyecto `wuarkraddnndmgvfnkmm`:
   Supabase › SQL Editor › New query › pegar todo `supabase_limpfinc.sql` › Run.
   Crea o completa todas las tablas (fincas, trabajos, tractores, aperos, velocidades, ajustes, fotos, planes, errores) con RLS por usuario. Se puede ejecutar más veces sin perder datos. Los `supabase_limpfinc_v*.sql` son las migraciones sueltas, ya incluidas en él.
2. **Publicación (GitHub Pages)**:
   Settings › Pages › Build and deployment › Source: **GitHub Actions**.
   En cada subida a `main` se pasan las pruebas y solo si pasan se publica (Actions › «Pruebas y publicación»).
3. **iPhone**: abrir la dirección de la app en Safari › Compartir (□↑) › «Añadir a pantalla de inicio». Instalada, Safari no borra los datos y funciona sin cobertura.
4. **Primer uso**: iniciar sesión con el usuario de Supabase; al trabajar, permitir ubicación y sensor de movimiento, y fijar el 0° del inclinómetro cada día.

Las versiones nuevas aparecen en la app como «🔄 Nueva versión disponible · Actualizar».

## Desarrollo

- Código en `src/NN-*.js` (scripts clásicos en orden), `css/limpfinc.css`, `index.tpl.html` y `herramientas/sw.tpl.js`.
- `index.html` y `sw.js` se generan; no se editan a mano:
  ```
  python3 herramientas/construir.py
  ```
- Probar en local: `python3 -m http.server 8765` y abrir http://localhost:8765/
- Pruebas automáticas (iPhone simulado, Supabase simulado):
  ```
  cd pruebas && npm install playwright@1.56.0 && npx playwright install chromium && node ejecutar.mjs
  ```
- Librerías en `lib/` (Leaflet, Clipper, supabase-js, jsPDF, three.js, SheetJS), licencias en `lib/licencias/`.
- En la app solo va la clave publicable de Supabase, nunca la `service_role`.

## Documentación

Especificación completa y cambios de cada versión: [docs/LIMPFINC_ESPECIFICACION.md](docs/LIMPFINC_ESPECIFICACION.md).
