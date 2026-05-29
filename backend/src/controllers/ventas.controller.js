const { getConnection, sql } = require("../config/db");

const listarVentas = async (req, res) => {
    try {
        const pool = await getConnection();

        const result = await pool.request().query(`
      SELECT 
        V.IdVenta,
        V.FechaVenta,
        V.Total,
        V.Estado,
        C.Nombre AS Cliente
      FROM Ventas V
      INNER JOIN Clientes C ON V.IdCliente = C.IdCliente
      ORDER BY V.IdVenta DESC
    `);

        res.json({
            ok: true,
            data: result.recordset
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
    const pool = await getConnection();
    const transaction = new sql.Transaction(pool);

    try {
        const { idCliente, productos } = req.body;

        if (!idCliente || !productos || productos.length === 0) {
            return res.status(400).json({
                ok: false,
                message: "Debe seleccionar un cliente y al menos un producto"
            });
        }

        await transaction.begin();

        let totalVenta = 0;

        for (const item of productos) {
            const stockResult = await new sql.Request(transaction)
                .input("IdProducto", sql.Int, item.idProducto)
                .query(`
          SELECT Nombre, PrecioVenta, StockActual
          FROM Productos
          WHERE IdProducto = @IdProducto AND Estado = 1
        `);

            if (stockResult.recordset.length === 0) {
                throw new Error(`Producto no encontrado: ${item.idProducto}`);
            }

            const producto = stockResult.recordset[0];

            if (producto.StockActual < item.cantidad) {
                throw new Error(`Stock insuficiente para el producto: ${producto.Nombre}`);
            }

            totalVenta += Number(producto.PrecioVenta) * Number(item.cantidad);
        }

        const ventaResult = await new sql.Request(transaction)
            .input("IdCliente", sql.Int, idCliente)
            .input("Total", sql.Decimal(10, 2), totalVenta)
            .query(`
        INSERT INTO Ventas (IdCliente, FechaVenta, Total, Estado)
        OUTPUT INSERTED.IdVenta
        VALUES (@IdCliente, GETDATE(), @Total, 1)
      `);

        const idVenta = ventaResult.recordset[0].IdVenta;

        for (const item of productos) {
            const productoResult = await new sql.Request(transaction)
                .input("IdProducto", sql.Int, item.idProducto)
                .query(`
          SELECT PrecioVenta
          FROM Productos
          WHERE IdProducto = @IdProducto
        `);

            const precioVenta = productoResult.recordset[0].PrecioVenta;
            const subtotal = Number(precioVenta) * Number(item.cantidad);

            await new sql.Request(transaction)
                .input("IdVenta", sql.Int, idVenta)
                .input("IdProducto", sql.Int, item.idProducto)
                .input("Cantidad", sql.Int, item.cantidad)
                .input("PrecioUnitario", sql.Decimal(10, 2), precioVenta)
                .input("Subtotal", sql.Decimal(10, 2), subtotal)
                .query(`
          INSERT INTO DetalleVentas
          (IdVenta, IdProducto, Cantidad, PrecioUnitario, Subtotal)
          VALUES
          (@IdVenta, @IdProducto, @Cantidad, @PrecioUnitario, @Subtotal)
        `);

            await new sql.Request(transaction)
                .input("IdProducto", sql.Int, item.idProducto)
                .input("Cantidad", sql.Int, item.cantidad)
                .query(`
          UPDATE Productos
          SET StockActual = StockActual - @Cantidad
          WHERE IdProducto = @IdProducto
        `);

            await new sql.Request(transaction)
                .input("IdProducto", sql.Int, item.idProducto)
                .input("TipoMovimiento", sql.VarChar(20), "SALIDA")
                .input("Cantidad", sql.Int, item.cantidad)
                .input("Referencia", sql.VarChar(100), `VENTA-${idVenta}`)
                .query(`
          INSERT INTO InventarioMovimientos
          (IdProducto, TipoMovimiento, Cantidad, FechaMovimiento, Referencia)
          VALUES
          (@IdProducto, @TipoMovimiento, @Cantidad, GETDATE(), @Referencia)
        `);
        }

        await transaction.commit();

        res.status(201).json({
            ok: true,
            message: "Venta registrada correctamente",
            idVenta,
            total: totalVenta
        });
    } catch (error) {
        await transaction.rollback();

        res.status(500).json({
            ok: false,
            message: "Error al registrar venta. Se ejecutÃ³ rollback.",
            error: error.message
        });
    }
};

module.exports = {
    listarVentas,
    registrarVenta
};
