const { getConnection, sql } = require("../config/db");

const listarCompras = async (req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool.request().query(`
      SELECT 
        C.IdCompra,
        C.FechaCompra,
        C.Total,
        C.Estado,
        C.Observaciones,
        P.Nombre AS Proveedor
      FROM Compras C
      LEFT JOIN Proveedores P ON C.IdProveedor = P.IdProveedor
      ORDER BY C.IdCompra DESC
    `);

    res.json({
      ok: true,
      data: result.recordset
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al listar compras",
      error: error.message
    });
  }
};

const registrarCompra = async (req, res) => {
  const pool = await getConnection();
  const transaction = new sql.Transaction(pool);

  try {
    const { idProveedor, productos, observaciones } = req.body;

    if (!productos || productos.length === 0) {
      return res.status(400).json({
        ok: false,
        message: "Debe agregar al menos un producto a la compra"
      });
    }

    await transaction.begin();

    let totalCompra = 0;

    for (const item of productos) {
      totalCompra += Number(item.precioUnitario) * Number(item.cantidad);
    }

    const compraResult = await new sql.Request(transaction)
      .input("IdProveedor", sql.Int, idProveedor || null)
      .input("Total", sql.Decimal(10, 2), totalCompra)
      .input("Observaciones", sql.VarChar(255), observaciones || "")
      .query(`
        INSERT INTO Compras
        (IdProveedor, FechaCompra, Total, Estado, Observaciones)
        OUTPUT INSERTED.IdCompra
        VALUES
        (@IdProveedor, GETDATE(), @Total, 1, @Observaciones)
      `);

    const idCompra = compraResult.recordset[0].IdCompra;

    for (const item of productos) {
      const subtotal = Number(item.precioUnitario) * Number(item.cantidad);

      const stockResult = await new sql.Request(transaction)
        .input("IdProducto", sql.Int, item.idProducto)
        .query(`
          SELECT StockActual
          FROM Productos
          WHERE IdProducto = @IdProducto
        `);

      const stockAnterior = stockResult.recordset[0]?.StockActual || 0;
      const stockNuevo = stockAnterior + Number(item.cantidad);

      await new sql.Request(transaction)
        .input("IdCompra", sql.Int, idCompra)
        .input("IdProducto", sql.Int, item.idProducto)
        .input("Cantidad", sql.Int, item.cantidad)
        .input("PrecioUnitario", sql.Decimal(10, 2), item.precioUnitario)
        .input("Subtotal", sql.Decimal(10, 2), subtotal)
        .query(`
          INSERT INTO DetalleCompras
          (IdCompra, IdProducto, Cantidad, PrecioUnitario, Subtotal)
          VALUES
          (@IdCompra, @IdProducto, @Cantidad, @PrecioUnitario, @Subtotal)
        `);

      await new sql.Request(transaction)
        .input("IdProducto", sql.Int, item.idProducto)
        .input("Cantidad", sql.Int, item.cantidad)
        .query(`
          UPDATE Productos
          SET StockActual = StockActual + @Cantidad
          WHERE IdProducto = @IdProducto
        `);

      await new sql.Request(transaction)
        .input("IdProducto", sql.Int, item.idProducto)
        .input("Cantidad", sql.Int, item.cantidad)
        .input("StockAnterior", sql.Int, stockAnterior)
        .input("StockNuevo", sql.Int, stockNuevo)
        .input("Referencia", sql.VarChar(100), `COMPRA-${idCompra}`)
        .query(`
          INSERT INTO InventarioMovimientos
          (IdProducto, TipoMovimiento, Cantidad, StockAnterior, StockNuevo, FechaMovimiento, Referencia, Observacion)
          VALUES
          (@IdProducto, 'ENTRADA', @Cantidad, @StockAnterior, @StockNuevo, GETDATE(), @Referencia, 'Entrada por compra')
        `);
    }

    await transaction.commit();

    res.status(201).json({
      ok: true,
      message: "Compra registrada correctamente",
      idCompra,
      total: totalCompra
    });
  } catch (error) {
    await transaction.rollback();

    res.status(500).json({
      ok: false,
      message: "Error al registrar compra. Se ejecuto rollback.",
      error: error.message
    });
  }
};

module.exports = {
  listarCompras,
  registrarCompra
};