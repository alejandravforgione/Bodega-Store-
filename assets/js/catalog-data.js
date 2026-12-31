/**
 * BODEGA STUDIO — Respaldo Local del Catálogo (Fallback para file:// o sin conexión)
 * Mantiene la misma estructura de columnas que la hoja de Google Sheets CSV.
 */
window.BODEGA_CATALOG_FALLBACK = {
  studio: {
    name: 'BODEGA STUDIO',
    paymentMethods: [
      {
        title: 'Pago Móvil',
        details: [
          'Banco: Banesco (0134) — Demo',
          'Teléfono: 0412-0000000',
          'C.I. / RIF: V-00.000.000'
        ],
        copyValue: '04120000000'
      },
      {
        title: 'Transferencia Bancaria',
        details: [
          'Banco: Banesco Corriente',
          'Titular: Bodega Studio',
          'Cuenta: 0134-0000-00-0000000000'
        ],
        copyValue: '01340000000000000000'
      },
      {
        title: 'Binance Pay (USDT)',
        details: [
          'Pay ID: 000000000 (Demo)',
          'Red: Binance Pay / TRC20',
          'Moneda: USDT'
        ],
        copyValue: '000000000'
      }
    ]
  },
  banner: {
    badge: 'Oferta de lanzamiento',
    title: 'Drop 01 · Figuras 3D & Packs STL',
    subtitle:
      'Piezas terminadas a mano y modelos listos para imprimir con entrega de enlaces privados tras validar pago.',
    ctaLabel: 'Explorar Drop 01',
    ctaTargetItemId: 'figura-01'
  },
  cursos: {
    badge: 'Próximamente',
    title: 'Talleres Bodega Studio',
    description: 'Formación práctica en acabados pintados a mano y flujo de impresión 3D.',
    ctaLabel: 'Avísame al abrir',
    ctaHref: 'mailto:hola@bodegastudio.com?subject=Lista%20de%20espera%20Cursos%20Bodega%20Studio'
  },
  rows: [
    {
      id: 'figura-01',
      titulo: 'Centinela Botánico 01',
      categoria: 'Figuras 3D',
      coleccion: 'Colección 01',
      precio: '145',
      moneda: 'USD',
      material_o_formato: 'Resina 8K pintada a mano + laca mate',
      medidas_o_talla: '18 × 12 × 10 cm',
      stock: '3 en stock',
      estado: 'Disponible',
      incluye_descarga: '',
      imagen_drive_url: './assets/pieza-01/cover.jpg',
      frames360_drive_urls: '',
      activo: 'TRUE',
      notas: 'Escultura de autor impresa en resina 8K, lijada manualmente y pintada por capas con acabado satinado de galería.',
      novedad: 'TRUE',
      novedad_label: 'Modelo nuevo'
    },
    {
      id: 'figura-02',
      titulo: 'Kitsune Urbano — Edición Atelier',
      categoria: 'Figuras 3D',
      coleccion: 'Colección 01',
      precio: '210',
      moneda: 'USD',
      material_o_formato: 'Resina 8K pintada a mano + base mineral',
      medidas_o_talla: '22 × 14 × 13 cm',
      stock: 'Pieza única 1/1',
      estado: 'Últimas unidades',
      incluye_descarga: '',
      imagen_drive_url: './assets/pieza-02/cover.jpg',
      frames360_drive_urls: '',
      activo: 'TRUE',
      notas: 'Edición numerada 1/1 con ensamble magnético, pintura acrílica a pincel fino y certificado firmado.',
      novedad: 'TRUE',
      novedad_label: 'Edición 1/1'
    },
    {
      id: 'stl-01',
      titulo: 'Centinela Botánico — Kit Impresión',
      categoria: 'Archivos STL',
      coleccion: 'Colección 01',
      precio: '24',
      moneda: 'USD',
      material_o_formato: 'STL / OBJ · Escala 1:10 · Resina y FDM',
      medidas_o_talla: 'Escala 1:10',
      stock: 'Entrega digital inmediata tras validación',
      estado: 'Descarga Digital',
      incluye_descarga: 'STL pre-soportados + sin soportes | Base escénica separada | Guía PDF de escala e impresión',
      imagen_drive_url: './assets/stl-01/cover.jpg',
      frames360_drive_urls: '',
      activo: 'TRUE',
      notas: 'Paquete probado en impresoras SLA 8K y FDM con cortes limpios para facilitar el pintado.',
      novedad: 'TRUE',
      novedad_label: 'Pack STL'
    },
    {
      id: 'stl-02',
      titulo: 'Pack Peanas Arquitectónicas (×4)',
      categoria: 'Archivos STL',
      coleccion: 'Colección 01',
      precio: '15',
      moneda: 'USD',
      material_o_formato: 'STL / OBJ · 75 / 100 mm · Resina y FDM',
      medidas_o_talla: '75 mm / 100 mm',
      stock: 'Entrega digital inmediata tras validación',
      estado: 'Descarga Digital',
      incluye_descarga: '4 bases escénicas STL sin soportes | Versión pre-soportada para resina | Archivos OBJ',
      imagen_drive_url: './assets/stl-02/cover.jpg',
      frames360_drive_urls: '',
      activo: 'TRUE',
      notas: 'Conjunto de bases minimalistas diseñadas para elevar figuras de colección.',
      novedad: 'TRUE',
      novedad_label: 'Pack ×4'
    },
    {
      id: 'merch-01',
      titulo: 'Sneaker Intervenido "Archive 01"',
      categoria: 'Merch',
      coleccion: 'Colección 01',
      precio: '180',
      moneda: 'USD',
      material_o_formato: 'Cuero / Lona intervenida a mano + sellador',
      medidas_o_talla: 'Talla 42 EUR (US 9)',
      stock: 'Pieza única 1/1',
      estado: 'Últimas unidades',
      incluye_descarga: '',
      imagen_drive_url: './assets/merch-01/cover.jpg',
      frames360_drive_urls: '',
      activo: 'TRUE',
      notas: 'Calzado intervenido manualmente con pintura flexible para cuero y capa protectora mate.',
      novedad: 'FALSE',
      novedad_label: ''
    },
    {
      id: 'merch-02',
      titulo: 'Franela Boxy Fit "Atelier Grid"',
      categoria: 'Merch',
      coleccion: 'Colección 01',
      precio: '42',
      moneda: 'USD',
      material_o_formato: 'Algodón pesado 280 gsm · Estampa DTF',
      medidas_o_talla: 'Talla L (Corte amplio)',
      stock: '6 en stock',
      estado: 'Disponible',
      incluye_descarga: '',
      imagen_drive_url: './assets/merch-02/cover.jpg',
      frames360_drive_urls: '',
      activo: 'TRUE',
      notas: 'Prenda boxy de alto gramaje con gráfico de colección y etiqueta tejida.',
      novedad: 'FALSE',
      novedad_label: ''
    }
  ]
};

