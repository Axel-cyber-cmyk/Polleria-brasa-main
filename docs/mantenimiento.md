# Mantenimiento, medición y publicación

## Comprobaciones antes de integrar cambios

Ejecuta desde la raíz del proyecto:

```powershell
npm ci
npm test -- --watchAll=false
npm run build
```

`npm ci` instala las versiones del `package-lock.json`. Si cambian dependencias, revisa y guarda el lockfile junto con `package.json`; no sustituyas la instalación reproducible por `npm install` en el servidor.

El flujo de GitHub Actions repite estas comprobaciones al subir cambios o abrir una solicitud de integración. Dependabot revisa semanalmente las dependencias npm y las acciones de GitHub; integra sus propuestas después de que pasen las mismas comprobaciones.

## Rendimiento

- Las páginas de carta, reserva y operaciones, junto con las secciones del panel, se descargan al visitarlas; la portada no carga el código de esas rutas.
- Los filtros de carta, clientes y reservas reutilizan sus resultados mientras sus datos y criterios no cambien.
- Las fotografías de productos se decodifican de forma asíncrona y se cargan al acercarse a la zona visible.
- El banner principal usa un JPEG de 315 kB en lugar del PNG de 2,22 MB; el original se conserva en `assets/originals/`.
- En `npm start`, la consola del navegador muestra Web Vitals. Usa las pestañas **Network** y **Performance** de DevTools para comprobar tiempos y tamaño de recursos con los mismos datos y condiciones de red antes y después de un cambio.

Compara también los archivos generados en `build/static/js`: el código del panel debe permanecer en fragmentos separados del paquete inicial. Guarda las condiciones de comparación (navegador, red y conjunto de datos) al registrar una mejora.

## Publicación y recuperación

1. Exige que pruebas y compilación terminen correctamente en CI.
2. Genera `build/` con `npm run build` y prueba esa salida en un entorno de preparación que tenga la API y la base de datos configuradas.
3. Comprueba las rutas `/`, `/carta`, `/reserva` y `/admin`, además de la consulta de salud de la API y una reserva de prueba.
4. Publica la compilación aprobada y conserva la versión anterior hasta completar la verificación posterior al despliegue.
5. Si falla una comprobación, vuelve a la última compilación aprobada y registra el error antes de reintentar.

La automatización actual valida pruebas y compilación; la publicación final sigue siendo manual porque el proyecto no define un servidor de destino ni credenciales de despliegue. La ruta `/admin` tampoco tiene autenticación en esta entrega, tal como indica el README; no expongas el panel fuera de un entorno local o protegido hasta incorporar control de acceso.
