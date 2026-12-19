# Gym

App web instalable (PWA) para apuntar entrenos en el gimnasio: rutinas, series con peso y repeticiones, cronómetro de descanso integrado, peso corporal y dieta.

- Se usa en https://jons11.github.io/gym/ y se instala en Android desde Chrome con "Instalar aplicación".
- Funciona sin conexión.
- Los datos se guardan solo en el navegador de cada móvil (IndexedDB). Este repositorio contiene únicamente el código: nunca datos personales.
- Copia de seguridad: Ajustes → Hacer copia ahora (archivo .json que se puede guardar en Google Drive) y Ajustes → Restaurar una copia.

Al cambiar cualquier archivo, sube la versión de la caché en `sw.js` (`gym-vN`) y `VERSION` en `app.js`, para que el móvil reciba la actualización (sola, o con Ajustes → Buscar actualización).

Fuentes: Barlow Condensed e Inter, con licencia SIL Open Font License (ver `fonts/`).
