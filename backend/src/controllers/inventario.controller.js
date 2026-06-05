const { pool } = require("../config/db");

const listarMovimientos = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        m.idmovimiento AS "IdMovimiento",
        m.idproducto AS "IdProducto",
        m.tipomovimiento AS "TipoMovimiento",
        m.cantidad AS "Cantidad",
        m.stockanterior AS "StockAnterior",
        m.stocknuevo AS "StockNuevo",
        m.fechamovimiento AS "FechaMovimiento",
        m.referencia AS "Referencia",
        m.observacion AS "Observacion",
        p.codigo AS "Codigo",
        p.nombre AS "Producto",
        u.nombre AS "UsuarioResponsable"
      FROM inventariomovimientos m
      INNER JOIN productos p ON m.idproducto = p.idproducto
      LEFT JOIN usuarios u ON m.idusuario = u.idusuario
      ORDER BY m.fechamovimiento DESC
      LIMIT 100
    `);

    res.json({
      ok: true,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al listar movimientos de inventario",
      error: error.message
    });
  }
};

const obtenerResumenInventario = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COALESCE(SUM(CASE WHEN tipomovimiento IN ('ENTRADA', 'DEVOLUCION') THEN cantidad ELSE 0 END), 0)::int AS "TotalEntradas",
        COALESCE(SUM(CASE WHEN tipomovimiento = 'SALIDA' THEN cantidad ELSE 0 END), 0)::int AS "TotalSalidas",
        (
          COALESCE(SUM(CASE WHEN tipomovimiento IN ('ENTRADA', 'DEVOLUCION') THEN cantidad ELSE 0 END), 0)
          -
          COALESCE(SUM(CASE WHEN tipomovimiento = 'SALIDA' THEN cantidad ELSE 0 END), 0)
        )::int AS "FlujoNeto"
      FROM inventariomovimientos
      WHERE fechamovimiento >= date_trunc('month', CURRENT_DATE)
        AND fechamovimiento < date_trunc('month', CURRENT_DATE) + interval '1 month'
    `);

    res.json({
      ok: true,
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al obtener resumen de inventario",
      error: error.message
    });
  }
};

const registrarAjusteInventario = async (req, res) => {
  const {
    idProducto,
    tipoMovimiento,
    cantidad,
    observacion
  } = req.body;

  if (!idProducto || !tipoMovimiento || !cantidad) {
    return res.status(400).json({
      ok: false,
      message: "Producto, tipo de movimiento y cantidad son obligatorios"
    });
  }

  if (!["ENTRADA", "SALIDA", "AJUSTE", "DEVOLUCION"].includes(tipoMovimiento)) {
    return res.status(400).json({
      ok: false,
      message: "Tipo de movimiento no valido"
    });
  }

  if (Number(cantidad) <= 0) {
    return res.status(400).json({
      ok: false,
      message: "La cantidad debe ser mayor a cero"
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const productoResult = await client.query(
      `
      SELECT 
        idproducto AS "IdProducto",
        nombre AS "Nombre",
        stockactual AS "StockActual"
      FROM productos
      WHERE idproducto = $1
        AND estado = true
      FOR UPDATE
      `,
      [idProducto]
    );

    if (productoResult.rows.length === 0) {
      throw new Error("Producto no encontrado o inactivo");
    }

    const producto = productoResult.rows[0];
    const stockAnterior = Number(producto.StockActual);
    let stockNuevo = stockAnterior;

    if (tipoMovimiento === "ENTRADA" || tipoMovimiento === "DEVOLUCION") {
      stockNuevo = stockAnterior + Number(cantidad);
    }

    if (tipoMovimiento === "SALIDA") {
      if (stockAnterior < Number(cantidad)) {
        throw new Error(`Stock insuficiente para ${producto.Nombre}`);
      }

      stockNuevo = stockAnterior - Number(cantidad);
    }

    if (tipoMovimiento === "AJUSTE") {
      stockNuevo = Number(cantidad);
    }

    await client.query(
      `
      UPDATE productos
      SET stockactual = $1,
          updatedat = CURRENT_TIMESTAMP
      WHERE idproducto = $2
      `,
      [stockNuevo, idProducto]
    );

    await client.query(
      `
      INSERT INTO inventariomovimientos
      (idproducto, tipomovimiento, cantidad, stockanterior, stocknuevo, fechamovimiento, referencia, observacion)
      VALUES
      ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, $6, $7)
      `,
      [
        idProducto,
        tipoMovimiento,
        cantidad,
        stockAnterior,
        stockNuevo,
        "AJUSTE-MANUAL",
        observacion || "Ajuste manual de inventario"
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      ok: true,
      message: "Ajuste de inventario registrado correctamente",
      data: {
        idProducto,
        tipoMovimiento,
        stockAnterior,
        stockNuevo
      }
    });
  } catch (error) {
    await client.query("ROLLBACK");

    res.status(500).json({
      ok: false,
      message: "Error al registrar ajuste de inventario. Se ejecutó rollback.",
      error: error.message
    });
  } finally {
    client.release();
  }
};

module.exports = {
  listarMovimientos,
  obtenerResumenInventario,
  registrarAjusteInventario
};