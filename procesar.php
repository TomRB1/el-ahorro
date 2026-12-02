<?php
// procesar.php - Recibe los datos de la venta enviados desde index.html

$iva = 0.21; // IVA del 21%

// Variable para guardar los errores
$errores = "";

// Solo aceptamos datos enviados por POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {

    // Recibimos los datos del formulario
    $cliente = trim($_POST["cliente"]);
    $pago = $_POST["pago"];
    $subtotal = $_POST["subtotal"];
    $porcentajeDescuento = $_POST["porcentaje_descuento"];
    $productos = $_POST["productos"];

    // El checkbox solo llega si fue tildado
    if (isset($_POST["frecuente"])) {
        $frecuente = "Sí";
    } else {
        $frecuente = "No";
    }

    // Validamos los datos
    if ($cliente == "") {
        $errores = "Falta el nombre del cliente.";
    } elseif (!is_numeric($subtotal) || $subtotal <= 0) {
        $errores = "El subtotal no es válido.";
    } elseif (!is_numeric($porcentajeDescuento) || $porcentajeDescuento < 0 || $porcentajeDescuento > 20) {
        $errores = "El porcentaje de descuento no es válido.";
    } elseif ($pago != "contado" && $pago != "tarjeta" && $pago != "transferencia") {
        $errores = "La forma de pago no es válida.";
    }

} else {
    $errores = "No se recibieron datos. Tenés que enviar el formulario desde la página de ventas.";
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmación de venta - Tienda El Ahorro</title>
    <link rel="stylesheet" href="/styles.css">
</head>
<body>

    <header>
        <h1>Tienda El Ahorro</h1>
        <p>Confirmación de venta</p>
    </header>

    <main>
        <section>
            <?php
            if ($errores != "") {
                // Si hubo error lo mostramos
                echo "<h2>Error en la venta</h2>";
                echo "<p class='mensaje error'>" . $errores . "</p>";
            } else {
                // Calculamos el descuento, el IVA y el total
                $montoDescuento = $subtotal * ($porcentajeDescuento / 100);
                $baseImponible = $subtotal - $montoDescuento;
                $montoIva = $baseImponible * $iva;
                $total = $baseImponible + $montoIva;

                // Mensaje de confirmación y resumen
                echo "<h2>¡Venta registrada con éxito!</h2>";
                echo "<p class='mensaje ok'>La venta de " . htmlspecialchars($cliente) . " se registró correctamente.</p>";

                echo "<div class='resumen'>";
                echo "<p>Cliente: " . htmlspecialchars($cliente) . "</p>";
                echo "<p>Cliente frecuente: " . $frecuente . "</p>";
                echo "<p>Forma de pago: " . ucfirst($pago) . "</p>";
                echo "<p>Productos: " . htmlspecialchars($productos) . "</p>";
                echo "<p>Subtotal: $" . number_format($subtotal, 2, ",", ".") . "</p>";
                echo "<p>Descuento (" . $porcentajeDescuento . "%): -$" . number_format($montoDescuento, 2, ",", ".") . "</p>";
                echo "<p>IVA (21%): $" . number_format($montoIva, 2, ",", ".") . "</p>";
                echo "<p class='total-final'>TOTAL: $" . number_format($total, 2, ",", ".") . "</p>";
                echo "</div>";
            }
            ?>
            <br>
            <button type="button" onclick="window.close()">Cerrar esta pestaña</button>
        </section>
    </main>

    <footer>
        <p>Desarrollado por: <strong>Tomas Rebelen 7mo 5ta</strong></p>
    </footer>

</body>
</html>