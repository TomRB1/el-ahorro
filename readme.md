# Tienda El Ahorro - Sistema de Punto de Venta (POS)

Trabajo práctico: sistema web básico de punto de venta para un comercio familiar de Coronel Brandsen.

**Autor:** Tomás Rebelen
**Materia:** Web Dinamicos
**Institución:** EEST

## Problema

El comercio lleva las ventas en papel, por lo que pierde información, comete errores en los cálculos y no puede generar tickets digitales. Este sistema permite registrar productos, armar ventas, calcular totales y generar el ticket desde el navegador.

## Funcionalidades

- **Registro de productos:** nombre, precio, stock, categoría y código.
- **Carrito de compras:** agregar productos, sumar o restar cantidades, quitar productos y ver el total en tiempo real.
- **Control de stock:** no deja agregar más unidades de las disponibles.
- **Descuentos automáticos** (se suman, con un máximo del 20%):
  - 10% por pago al contado.
  - 15% por compras mayores a $50.000.
  - 5% por ser cliente frecuente.
- **Cálculo de venta:** subtotal, descuento, IVA (21%) y total final.
- **Ticket de venta:** se muestra en pantalla con fecha y hora, y se puede imprimir.
- **Confirmación en PHP:** `procesar.php` recibe los datos, los valida, calcula el IVA y muestra el resumen.

## Tecnologías

- HTML5
- CSS3
- JavaScript (Vanilla)
- PHP

## Archivos

| Archivo | Descripción |
|---|---|
| `index.html` | Estructura de la página (4 secciones, header y footer) |
| `styles.css` | Estilos y diseño responsive |
| `script.js` | Lógica del sistema: carrito, descuentos, validaciones y ticket |
| `procesar.php` | Recibe la venta por POST, valida y muestra la confirmación |

## Cómo ejecutarlo

El HTML, CSS y JS funcionan abriendo `index.html`, pero para que ande el PHP hace falta un servidor local.

1. Instalar [XAMPP](https://www.apachefriends.org).
2. Copiar la carpeta del proyecto en `C:\xampp\htdocs\`.
3. Abrir el XAMPP Control Panel e iniciar **Apache**.
4. Entrar en el navegador a `http://localhost/NOMBRE-DE-LA-CARPETA/index.html`.

## Cómo se usa

1. Cargar productos en el formulario de registro (ya hay 4 de ejemplo).
2. Tocar **Agregar** para pasarlos al carrito.
3. Elegir la forma de pago y si el cliente es frecuente.
4. Escribir el nombre del cliente y tocar **Finalizar venta**.
5. Se muestra el ticket y se abre la confirmación de `procesar.php` en otra pestaña.

## Notas

- Los productos y el carrito se guardan en memoria, así que se reinician al recargar la página.
- GitHub Pages no ejecuta PHP, por lo que la confirmación de `procesar.php` solo funciona en un servidor con PHP (como XAMPP).