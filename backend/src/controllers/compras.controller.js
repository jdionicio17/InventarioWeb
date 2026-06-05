const { pool } = require("../config/db");

const listarCompras = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.idcompra AS "IdCompra",
        c.fechacompra AS "FechaCompra",
        c.total AS "Total",
        c.estado AS "Estado",
        c.observaciones AS "Observaciones",
        p.nombre AS "Proveedor"
      FROM compras c
      LEFT JOIN proveedores p ON c.idproveedor = p.idproveedor
      ORDER BY c.idcompra DESC
    `);

    res.json({
      ok: true,
      data: result.rows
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
  const { idProveedor, productos, observaciones } = req.body;

  if (!productos || productos.length === 0) {
    return res.status(400).json({
      ok: false,
      message: "Debe agregar al menos un producto a la compra"
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let totalCompra = 0;

    for (const item of productos) {
      totalCompra += Number(item.precioUnitario) * Number(item.cantidad);
    }

    const compraResult = await client.query(
      `
      INSERT INTO compras
      (idproveedor, fechacompra, total, estado, observaciones)
      VALUES
      ($1, CURRENT_TIMESTAMP, $2, true, $3)
      RETURNING idcompra AS "IdCompra"
      `,
      [
        idProveedor || null,
        totalCompra,
        observaciones || ""
      ]
    );

    const idCompra = compraResult.rows[0].IdCompra;

    for (const item of productos) {
      const cantidad = Number(item.cantidad);
      const precioUnitario = Number(item.precioUnitario);
      const subtotal = precioUnitario * cantidad;

      const stockResult = await client.query(
        `
        SELECT stockactual AS "StockActual"
        FROM productos
        WHERE idproducto = $1
        FOR UPDATE
        `,
        [item.idProducto]
      );

      if (stockResult.rows.length === 0) {
        throw new Error(`Producto no encontrado: ${item.idProducto}`);
      }

      const stockAnterior = Number(stockResult.rows[0].StockActual);
      const stockNuevo = stockAnterior + cantidad;

      await client.query(
        `
        INSERT INTO detallecompras
        (idcompra, idproducto, cantidad, preciounitario, subtotal)
        VALUES
        ($1, $2, $3, $4, $5)
        `,
        [
          idCompra,
          item.idProducto,
          cantidad,
          precioUnitario,
          subtotal
        ]
      );

      await client.query(
        `
        UPDATE productos
        SET stockactual = stockactual + $1,
            updatedat = CURRENT_TIMESTAMP
        WHERE idproducto = $2
        `,
        [cantidad, item.idProducto]
      );

      await client.query(
        `
        INSERT INTO inventariomovimientos
        (idproducto, tipomovimiento, cantidad, stockanterior, stocknuevo, fechamovimiento, referencia, observacion)
        VALUES
        ($1, 'ENTRADA', $2, $3, $4, CURRENT_TIMESTAMP, $5, 'Entrada por compra')
        `,
        [
          item.idProducto,
          cantidad,
          stockAnterior,
          stockNuevo,
          `COMPRA-${idCompra}`
        ]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      ok: true,
      message: "Compra registrada correctamente",
      idCompra,
      total: totalCompra
    });
  } catch (error) {
    await client.query("ROLLBACK");

    res.status(500).json({
      ok: false,
      message: "Error al registrar compra. Se ejecutó rollback.",
      error: error.message
    });
  } finally {
    client.release();
  }
};

module.exports = {
  listarCompras,
  registrarCompra
};