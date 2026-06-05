const { pool } = require("../config/db");

const listarVentas = async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT 
        v.idventa AS "IdVenta",
        v.fechaventa AS "FechaVenta",
        v.total AS "Total",
        v.estado AS "Estado",
        c.nombre AS "Cliente"
      FROM ventas v
      INNER JOIN clientes c ON v.idcliente = c.idcliente
      ORDER BY v.idventa DESC
    `);

        res.json({
            ok: true,
            data: result.rows
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: "Error al listar ventas",
            error: error.message
        });
    }
};

const registrarVenta = async (req, res) => {
    const { idCliente, productos } = req.body;

    if (!idCliente || !productos || productos.length === 0) {
        return res.status(400).json({
            ok: false,
            message: "Debe seleccionar un cliente y al menos un producto"
        });
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        let totalVenta = 0;
        const productosValidados = [];

        for (const item of productos) {
            const stockResult = await client.query(
                `
        SELECT 
          idproducto AS "IdProducto",
          nombre AS "Nombre",
          precioventa AS "PrecioVenta",
          stockactual AS "StockActual"
        FROM productos
        WHERE idproducto = $1
          AND estado = true
        FOR UPDATE
        `,
                [item.idProducto]
            );

            if (stockResult.rows.length === 0) {
                throw new Error(`Producto no encontrado: ${item.idProducto}`);
            }

            const producto = stockResult.rows[0];
            const cantidad = Number(item.cantidad);
            const precioVenta = Number(producto.PrecioVenta);
            const stockActual = Number(producto.StockActual);

            if (stockActual < cantidad) {
                throw new Error(`Stock insuficiente para el producto: ${producto.Nombre}`);
            }

            const subtotal = precioVenta * cantidad;
            totalVenta += subtotal;

            productosValidados.push({
                idProducto: item.idProducto,
                cantidad,
                precioVenta,
                subtotal,
                stockAnterior: stockActual,
                stockNuevo: stockActual - cantidad
            });
        }

        const ventaResult = await client.query(
            `
      INSERT INTO ventas
      (idcliente, fechaventa, total, estado)
      VALUES
      ($1, CURRENT_TIMESTAMP, $2, true)
      RETURNING idventa AS "IdVenta"
      `,
            [idCliente, totalVenta]
        );

        const idVenta = ventaResult.rows[0].IdVenta;

        for (const item of productosValidados) {
            await client.query(
                `
        INSERT INTO detalleventas
        (idventa, idproducto, cantidad, preciounitario, subtotal)
        VALUES
        ($1, $2, $3, $4, $5)
        `,
                [
                    idVenta,
                    item.idProducto,
                    item.cantidad,
                    item.precioVenta,
                    item.subtotal
                ]
            );

            await client.query(
                `
        UPDATE productos
        SET stockactual = stockactual - $1,
            updatedat = CURRENT_TIMESTAMP
        WHERE idproducto = $2
        `,
                [item.cantidad, item.idProducto]
            );

            await client.query(
                `
        INSERT INTO inventariomovimientos
        (idproducto, tipomovimiento, cantidad, stockanterior, stocknuevo, fechamovimiento, referencia, observacion)
        VALUES
        ($1, 'SALIDA', $2, $3, $4, CURRENT_TIMESTAMP, $5, 'Salida por venta')
        `,
                [
                    item.idProducto,
                    item.cantidad,
                    item.stockAnterior,
                    item.stockNuevo,
                    `VENTA-${idVenta}`
                ]
            );
        }

        await client.query("COMMIT");

        res.status(201).json({
            ok: true,
            message: "Venta registrada correctamente",
            idVenta,
            total: totalVenta
        });
    } catch (error) {
        await client.query("ROLLBACK");

        res.status(500).json({
            ok: false,
            message: "Error al registrar venta. Se ejecutó rollback.",
            error: error.message
        });
    } finally {
        client.release();
    }
};

module.exports = {
    listarVentas,
    registrarVenta
};