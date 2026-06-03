const { getConnection, sql } = require("../config/db");

const listarMovimientos = async (req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool.request().query(`
      SELECT TOP 100
        M.IdMovimiento,
        M.IdProducto,
        M.TipoMovimiento,
        M.Cantidad,
        M.StockAnterior,
        M.StockNuevo,
        M.FechaMovimiento,
        M.Referencia,
        M.Observacion,
        P.Codigo,
        P.Nombre AS Producto,
        U.Nombre AS UsuarioResponsable
      FROM InventarioMovimientos M
      INNER JOIN Productos P ON M.IdProducto = P.IdProducto
      LEFT JOIN Usuarios U ON M.IdUsuario = U.IdUsuario
      ORDER BY M.FechaMovimiento DESC
    `);

    res.json({
      ok: true,
      data: result.recordset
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
    const pool = await getConnection();

    const result = await pool.request().query(`
      SELECT
        ISNULL(SUM(CASE WHEN TipoMovimiento IN ('ENTRADA', 'DEVOLUCION') THEN Cantidad ELSE 0 END), 0) AS TotalEntradas,
        ISNULL(SUM(CASE WHEN TipoMovimiento = 'SALIDA' THEN Cantidad ELSE 0 END), 0) AS TotalSalidas,
        ISNULL(SUM(CASE WHEN TipoMovimiento IN ('ENTRADA', 'DEVOLUCION') THEN Cantidad ELSE 0 END), 0)
        -
        ISNULL(SUM(CASE WHEN TipoMovimiento = 'SALIDA' THEN Cantidad ELSE 0 END), 0) AS FlujoNeto
      FROM InventarioMovimientos
      WHERE MONTH(FechaMovimiento) = MONTH(GETDATE())
        AND YEAR(FechaMovimiento) = YEAR(GETDATE())
    `);

    res.json({
      ok: true,
      data: result.recordset[0]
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
  const pool = await getConnection();
  const transaction = new sql.Transaction(pool);

  try {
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

    await transaction.begin();

    const productoResult = await new sql.Request(transaction)
      .input("IdProducto", sql.Int, idProducto)
      .query(`
        SELECT 
          IdProducto,
          Nombre,
          StockActual
        FROM Productos
        WHERE IdProducto = @IdProducto
          AND Estado = 1
      `);

    if (productoResult.recordset.length === 0) {
      throw new Error("Producto no encontrado o inactivo");
    }

    const producto = productoResult.recordset[0];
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

    await new sql.Request(transaction)
      .input("IdProducto", sql.Int, idProducto)
      .input("StockNuevo", sql.Int, stockNuevo)
      .query(`
        UPDATE Productos
        SET StockActual = @StockNuevo,
            UpdatedAt = GETDATE()
        WHERE IdProducto = @IdProducto
      `);

    await new sql.Request(transaction)
      .input("IdProducto", sql.Int, idProducto)
      .input("TipoMovimiento", sql.VarChar(20), tipoMovimiento)
      .input("Cantidad", sql.Int, cantidad)
      .input("StockAnterior", sql.Int, stockAnterior)
      .input("StockNuevo", sql.Int, stockNuevo)
      .input("Referencia", sql.VarChar(100), "AJUSTE-MANUAL")
      .input("Observacion", sql.VarChar(255), observacion || "Ajuste manual de inventario")
      .query(`
        INSERT INTO InventarioMovimientos
        (IdProducto, TipoMovimiento, Cantidad, StockAnterior, StockNuevo, FechaMovimiento, Referencia, Observacion)
        VALUES
        (@IdProducto, @TipoMovimiento, @Cantidad, @StockAnterior, @StockNuevo, GETDATE(), @Referencia, @Observacion)
      `);

    await transaction.commit();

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
    await transaction.rollback();

    res.status(500).json({
      ok: false,
      message: "Error al registrar ajuste de inventario. Se ejecuto rollback.",
      error: error.message
    });
  }
};

module.exports = {
  listarMovimientos,
  obtenerResumenInventario,
  registrarAjusteInventario
};