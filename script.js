// =====================================================
// Tienda El Ahorro - Sistema de Punto de Venta
// =====================================================

// ---------- CONSTANTES (const) ----------
const IVA = 0.21;                    // 21% de IVA
const DESCUENTO_CONTADO = 0.10;      // 10% por pagar al contado
const DESCUENTO_MONTO_ALTO = 0.15;   // 15% por compras grandes
const DESCUENTO_FRECUENTE = 0.05;    // 5% por cliente frecuente
const DESCUENTO_MAXIMO = 0.20;       // los descuentos no pueden pasar el 20%
const MONTO_PARA_DESCUENTO = 50000;  // compras mayores a $50.000

// ---------- VARIABLES (let) ----------
let contadorProductos = 4;           // para saber cuántos productos hay
let subtotal = 0;
let porcentajeDescuento = 0;
let montoDescuento = 0;
let baseImponible = 0;               // subtotal menos descuento
let montoIva = 0;
let totalFinal = 0;
let pagoContado = false;
let clienteFrecuente = false;
let hayError = false;
let mensajeError = "";

// ---------- ARRAYS ----------
// Array de productos (cada producto es un objeto)
let productos = [
    { codigo: "P001", nombre: "Yerba mate 1kg", precio: 4500, stock: 20, categoria: "Almacén" },
    { codigo: "P002", nombre: "Gaseosa 2.25L", precio: 3200, stock: 3, categoria: "Bebidas" },
    { codigo: "P003", nombre: "Lavandina 1L", precio: 1800, stock: 0, categoria: "Limpieza" },
    { codigo: "P004", nombre: "Leche entera 1L", precio: 1500, stock: 30, categoria: "Lácteos" }
];

// Array del carrito (cada item también es un objeto)
let carrito = [];

// Array con los descuentos que se aplicaron en la venta actual
let descuentosAplicados = [];

// ---------- OBJETO ----------
// Objeto con los datos de la última venta (se usa para el ticket)
let ultimaVenta = {};


// =====================================================
// FUNCIONES
// =====================================================

// Convierte un número a formato de pesos. Ej: 1500 -> $1.500,00
function formatoPesos(numero) {
    return "$" + numero.toLocaleString("es-AR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Muestra un mensaje en un párrafo (en verde si está ok, en rojo si hay error)
function mostrarMensaje(idElemento, texto, esError) {
    const parrafo = document.getElementById(idElemento);
    parrafo.textContent = texto;
    if (esError) {
        parrafo.className = "mensaje error";
    } else {
        parrafo.className = "mensaje ok";
    }
}

// ---------- PRODUCTOS ----------

// Valida el formulario de producto y lo agrega al array
function agregarProducto() {
    const codigo = document.getElementById("codigo").value.trim();
    const nombre = document.getElementById("nombre").value.trim();
    const precio = parseFloat(document.getElementById("precio").value);
    const stock = parseInt(document.getElementById("stock").value);
    const categoria = document.getElementById("categoria").value;

    // Validaciones (operadores relacionales y lógicos)
    if (codigo === "" || nombre === "") {
        mostrarMensaje("mensaje-producto", "Completá el código y el nombre.", true);
        return;
    }
    if (isNaN(precio) || precio <= 0) {
        mostrarMensaje("mensaje-producto", "El precio tiene que ser mayor a 0.", true);
        return;
    }
    if (isNaN(stock) || stock < 0) {
        mostrarMensaje("mensaje-producto", "El stock no puede ser negativo.", true);
        return;
    }
    if (categoria === "") {
        mostrarMensaje("mensaje-producto", "Elegí una categoría.", true);
        return;
    }

    // Revisar que el código no esté repetido
    let repetido = false;
    for (let i = 0; i < productos.length; i++) {
        if (productos[i].codigo === codigo) {
            repetido = true;
        }
    }
    if (repetido) {
        mostrarMensaje("mensaje-producto", "Ya existe un producto con ese código.", true);
        return;
    }

    // Crear el objeto y guardarlo en el array
    const nuevoProducto = {
        codigo: codigo,
        nombre: nombre,
        precio: precio,
        stock: stock,
        categoria: categoria
    };
    productos.push(nuevoProducto);
    contadorProductos++;

    document.getElementById("form-producto").reset();
    mostrarMensaje("mensaje-producto", "Producto guardado correctamente.", false);
    mostrarProductos();
}

// Dibuja la tabla de productos
function mostrarProductos() {
    const cuerpo = document.getElementById("tabla-productos");
    cuerpo.innerHTML = "";

    productos.forEach(function (producto) {
        // Estado del stock (if - else if - else)
        let estado;
        if (producto.stock === 0) {
            estado = "Sin stock";
        } else if (producto.stock <= 5) {
            estado = "Poco stock";
        } else {
            estado = "Disponible";
        }

        const fila = document.createElement("tr");
        fila.innerHTML =
            "<td>" + producto.codigo + "</td>" +
            "<td>" + producto.nombre + "</td>" +
            "<td>" + formatoPesos(producto.precio) + "</td>" +
            "<td>" + producto.stock + "</td>" +
            "<td>" + producto.categoria + "</td>" +
            "<td>" + estado + "</td>" +
            "<td><button type='button' class='btn-chico' data-accion='agregar' data-codigo='" +
            producto.codigo + "'>Agregar</button></td>";
        cuerpo.appendChild(fila);
    });
}

// ---------- CARRITO ----------

// Busca un producto por su código y lo devuelve (o undefined si no existe)
function buscarProducto(codigo) {
    return productos.find(function (p) {
        return p.codigo === codigo;
    });
}

// Agrega un producto al carrito (o suma 1 si ya estaba)
function agregarAlCarrito(codigo) {
    const producto = buscarProducto(codigo);

    if (producto.stock === 0) {
        mostrarMensaje("mensaje-carrito", "Ese producto no tiene stock.", true);
        return;
    }

    // Ver si ya está en el carrito
    let itemExistente = null;
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].codigo === codigo) {
            itemExistente = carrito[i];
        }
    }

    if (itemExistente !== null) {
        // Controlar que no se pase del stock
        if (itemExistente.cantidad + 1 > producto.stock) {
            mostrarMensaje("mensaje-carrito", "No hay más stock de " + producto.nombre + ".", true);
            return;
        }
        itemExistente.cantidad++;
    } else {
        carrito.push({
            codigo: producto.codigo,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1
        });
    }

    mostrarMensaje("mensaje-carrito", "", false);
    actualizarTodo();
}

// Suma o resta cantidad a un item del carrito
function cambiarCantidad(codigo, cambio) {
    const producto = buscarProducto(codigo);

    carrito.forEach(function (item) {
        if (item.codigo === codigo) {
            const nuevaCantidad = item.cantidad + cambio;
            if (nuevaCantidad > producto.stock) {
                mostrarMensaje("mensaje-carrito", "No hay más stock de " + item.nombre + ".", true);
            } else if (nuevaCantidad >= 1) {
                item.cantidad = nuevaCantidad;
                mostrarMensaje("mensaje-carrito", "", false);
            }
        }
    });

    actualizarTodo();
}

// Saca un producto del carrito
function eliminarDelCarrito(codigo) {
    // filter devuelve un array nuevo sin el producto
    carrito = carrito.filter(function (item) {
        return item.codigo !== codigo;
    });
    actualizarTodo();
}

// Dibuja la tabla del carrito
function mostrarCarrito() {
    const cuerpo = document.getElementById("tabla-carrito");
    cuerpo.innerHTML = "";

    if (carrito.length === 0) {
        cuerpo.innerHTML = "<tr><td colspan='5'>El carrito está vacío.</td></tr>";
        return;
    }

    carrito.forEach(function (item) {
        const fila = document.createElement("tr");
        fila.innerHTML =
            "<td>" + item.nombre + "</td>" +
            "<td>" + formatoPesos(item.precio) + "</td>" +
            "<td>" + item.cantidad + "</td>" +
            "<td>" + formatoPesos(item.precio * item.cantidad) + "</td>" +
            "<td>" +
            "<button type='button' class='btn-chico' data-accion='sumar' data-codigo='" + item.codigo + "'>+</button>" +
            "<button type='button' class='btn-chico' data-accion='restar' data-codigo='" + item.codigo + "'>-</button>" +
            "<button type='button' class='btn-chico btn-eliminar' data-accion='eliminar' data-codigo='" + item.codigo + "'>Quitar</button>" +
            "</td>";
        cuerpo.appendChild(fila);
    });
}

// ---------- CALCULOS ----------

// Lee la forma de pago y si es cliente frecuente
function leerOpcionesDeVenta() {
    const formaPago = document.getElementById("pago").value;

    // switch según la forma de pago
    switch (formaPago) {
        case "contado":
            pagoContado = true;
            break;
        case "tarjeta":
            pagoContado = false;
            break;
        case "transferencia":
            pagoContado = false;
            break;
        default:
            pagoContado = false;
    }

    clienteFrecuente = document.getElementById("frecuente").checked;
}

// Calcula subtotal, descuentos, IVA y total
function calcularTotales() {
    leerOpcionesDeVenta();

    // Subtotal con un for
    subtotal = 0;
    for (let i = 0; i < carrito.length; i++) {
        subtotal = subtotal + carrito[i].precio * carrito[i].cantidad;
    }

    // Descuentos (se suman)
    porcentajeDescuento = 0;
    descuentosAplicados = [];

    if (pagoContado) {
        porcentajeDescuento = porcentajeDescuento + DESCUENTO_CONTADO;
        descuentosAplicados.push("Pago al contado (10%)");
    }
    if (subtotal > MONTO_PARA_DESCUENTO) {
        porcentajeDescuento = porcentajeDescuento + DESCUENTO_MONTO_ALTO;
        descuentosAplicados.push("Compra mayor a $50.000 (15%)");
    }
    if (clienteFrecuente) {
        porcentajeDescuento = porcentajeDescuento + DESCUENTO_FRECUENTE;
        descuentosAplicados.push("Cliente frecuente (5%)");
    }

    // El máximo es 20%
    if (porcentajeDescuento > DESCUENTO_MAXIMO) {
        porcentajeDescuento = DESCUENTO_MAXIMO;
        descuentosAplicados.push("Se aplicó el tope máximo de 20%");
    }

    montoDescuento = subtotal * porcentajeDescuento;
    baseImponible = subtotal - montoDescuento;
    montoIva = baseImponible * IVA;
    totalFinal = baseImponible + montoIva;
}

// Muestra los totales en pantalla
function mostrarTotales() {
    document.getElementById("res-subtotal").textContent = formatoPesos(subtotal);
    document.getElementById("res-porcentaje").textContent = Math.round(porcentajeDescuento * 100);
    document.getElementById("res-descuento").textContent = "-" + formatoPesos(montoDescuento);
    document.getElementById("res-iva").textContent = formatoPesos(montoIva);
    document.getElementById("res-total").textContent = formatoPesos(totalFinal);
    document.getElementById("total-rapido").textContent = formatoPesos(totalFinal);

    const detalle = document.getElementById("res-detalle-descuentos");
    if (descuentosAplicados.length > 0) {
        detalle.textContent = "Descuentos: " + descuentosAplicados.join(" + ");
    } else {
        detalle.textContent = "Sin descuentos aplicados.";
    }
}

// Vuelve a dibujar todo (se llama cada vez que cambia algo)
function actualizarTodo() {
    mostrarProductos();
    mostrarCarrito();
    calcularTotales();
    mostrarTotales();
}

// ---------- VENTA Y TICKET ----------

// Revisa que se pueda finalizar la venta
function validarVenta() {
    const cliente = document.getElementById("cliente").value.trim();
    hayError = false;
    mensajeError = "";

    if (carrito.length === 0) {
        hayError = true;
        mensajeError = "El carrito está vacío.";
    } else if (cliente === "") {
        hayError = true;
        mensajeError = "Ingresá el nombre del cliente.";
    } else if (cliente.length < 3) {
        hayError = true;
        mensajeError = "El nombre del cliente es muy corto.";
    }

    return !hayError;
}

// Arma el ticket y lo muestra en pantalla
function generarTicket() {
    const ahora = new Date();
    const fecha = ahora.toLocaleDateString("es-AR");
    const hora = ahora.toLocaleTimeString("es-AR");

    // Guardamos los datos de la venta en un objeto
    ultimaVenta = {
        cliente: document.getElementById("cliente").value.trim(),
        fecha: fecha,
        hora: hora,
        subtotal: subtotal,
        descuento: montoDescuento,
        iva: montoIva,
        total: totalFinal
    };

    let filasProductos = "";
    carrito.forEach(function (item) {
        filasProductos +=
            "<tr><td>" + item.cantidad + " x " + item.nombre + "</td>" +
            "<td>" + formatoPesos(item.precio * item.cantidad) + "</td></tr>";
    });

    const ticket = document.getElementById("ticket");
    ticket.innerHTML =
        "<h3>TIENDA EL AHORRO</h3>" +
        "<p style='text-align:center'>Coronel Brandsen</p><hr>" +
        "<p>Fecha: " + ultimaVenta.fecha + " - Hora: " + ultimaVenta.hora + "</p>" +
        "<p>Cliente: " + ultimaVenta.cliente + "</p><hr>" +
        "<table>" + filasProductos + "</table><hr>" +
        "<p>Subtotal: " + formatoPesos(ultimaVenta.subtotal) + "</p>" +
        "<p>Descuento: -" + formatoPesos(ultimaVenta.descuento) + "</p>" +
        "<p>IVA (21%): " + formatoPesos(ultimaVenta.iva) + "</p>" +
        "<p><strong>TOTAL: " + formatoPesos(ultimaVenta.total) + "</strong></p><hr>" +
        "<p style='text-align:center'>¡Gracias por su compra!</p>";
}

// Resta del stock lo que se vendió
function descontarStock() {
    carrito.forEach(function (item) {
        const producto = buscarProducto(item.codigo);
        producto.stock = producto.stock - item.cantidad;
    });
}

// Pasa los datos al formulario oculto para mandarlos al PHP
function llenarCamposOcultos() {
    let detalle = "";
    for (let i = 0; i < carrito.length; i++) {
        detalle += carrito[i].cantidad + "x " + carrito[i].nombre;
        if (i < carrito.length - 1) {
            detalle += ", ";
        }
    }
    document.getElementById("campo-subtotal").value = subtotal;
    document.getElementById("campo-descuento").value = porcentajeDescuento * 100;
    document.getElementById("campo-productos").value = detalle;
}

// Se ejecuta al enviar el formulario de venta
function finalizarVenta(evento) {
    if (!validarVenta()) {
        evento.preventDefault(); // frena el envío al PHP
        mostrarMensaje("mensaje-venta", mensajeError, true);
        return;
    }

    calcularTotales();
    llenarCamposOcultos();
    generarTicket();
    descontarStock();

    mostrarMensaje("mensaje-venta", "Venta finalizada. Revisá el ticket abajo.", false);

    // Vaciamos el carrito (el formulario igual se envía al PHP)
    carrito = [];
    actualizarTodo();
    document.getElementById("seccion-ticket").scrollIntoView();
}

// =====================================================
// EVENT LISTENERS
// =====================================================

// Guardar producto
document.getElementById("form-producto").addEventListener("submit", function (evento) {
    evento.preventDefault();
    agregarProducto();
});

// Botones de la tabla de productos (Agregar)
document.getElementById("tabla-productos").addEventListener("click", function (evento) {
    const boton = evento.target;
    if (boton.dataset.accion === "agregar") {
        agregarAlCarrito(boton.dataset.codigo);
    }
});

// Botones de la tabla del carrito (+, -, Quitar)
document.getElementById("tabla-carrito").addEventListener("click", function (evento) {
    const boton = evento.target;
    const codigo = boton.dataset.codigo;

    switch (boton.dataset.accion) {
        case "sumar":
            cambiarCantidad(codigo, 1);
            break;
        case "restar":
            cambiarCantidad(codigo, -1);
            break;
        case "eliminar":
            eliminarDelCarrito(codigo);
            break;
    }
});

// Vaciar carrito
document.getElementById("btn-vaciar").addEventListener("click", function () {
    carrito = [];
    actualizarTodo();
});

// Si cambia la forma de pago o el cliente frecuente, se recalcula
document.getElementById("pago").addEventListener("change", actualizarTodo);
document.getElementById("frecuente").addEventListener("change", actualizarTodo);

// Finalizar venta (validación antes de enviar)
document.getElementById("form-venta").addEventListener("submit", finalizarVenta);

// Imprimir ticket
document.getElementById("btn-imprimir").addEventListener("click", function () {
    window.print();
});

// Al cargar la página se dibuja todo por primera vez
actualizarTodo();