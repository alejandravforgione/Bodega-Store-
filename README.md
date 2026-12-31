# BODEGA STUDIO — Vitrina Comercial Minimalista

Vitrina local limpia en HTML/CSS/JS sin backend ni APIs externas:

- **Cabecera sobria:** marca `BODEGA STUDIO`, filtros cortos (`Todo`, `Figuras 3D`, `Archivos STL`, `Merch`, `Cursos`) y enlace directo a `Info/Pagos`.
- **Banner superior y franja de novedades:** configurables en `data/catalog.json` (y `assets/js/catalog-data.js` para uso por `file://`). La cinta de novedades se oculta automáticamente si está vacía.
- **Control de visibilidad:** la grilla renderiza únicamente ítems con `"activo": true`. Cambiando `"mostrarPendientes": false` se ocultan automáticamente las tarjetas que aún no tengan imagen en `./assets/`.
- **Sección Cursos (Próximamente):** visible en el filtro `Cursos` y como bloque compacto al pie de `Todo`, con enlace directo `"Avísame al abrir"` (configurable a correo o Instagram DM).
- **Modal 360° condicional y compra manual:** los controles 360° aparecen únicamente cuando existen los frames (`frame-01.jpg ... frame-12.jpg`); de lo contrario muestra solo la portada y el flujo de compra manual.
