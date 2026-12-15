# Demo · Panadería Arenas

Demo de propuesta: una plataforma que automatiza facturación, inventario y ERP con agentes de IA.

**Es una demostración.** No es un producto de Panadería Arenas ni está conectada a sus sistemas. Las ventas, clientes, proveedores, cifras y pantallas de los sistemas son simulados. Los nombres de locales, productos y precios se tomaron de su tienda en línea pública.

## Qué muestra

- **Automatización** (pantalla inicial): una venta que se sigue paso a paso. La persona hace dos clics (cobrar y confirmar la factura) y tres agentes de IA hacen el resto en pantalla: emiten la factura, descuentan el inventario y registran la venta en el ERP. Incluye un segundo caso con la factura de un proveedor.
- **Resto de la plataforma** (botón «Ver toda la plataforma»): centro de mando, pedidos, delivery, inventario, facturación, cámaras, área comercial, reportes e integraciones.

## Cómo verla

Abre `index.html` en un navegador. No necesita servidor ni instalación.

## Estructura

- `index.html`: la demo ya construida (usa las imágenes de `img/`).
- `src/`: código fuente (HTML, CSS y JavaScript por partes).
- `img/`: fotografías generadas con IA.
- `build/build.py`: une `src/` en `index.html` y genera una versión de un solo archivo en `dist/`.

```bash
python3 build/build.py
```
