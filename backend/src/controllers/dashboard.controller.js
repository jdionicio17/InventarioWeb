const { getConnection } = require("../config/db");

const obtenerResumenDashboard = async (req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool.request().query(`
      SELECT
        (SELECT COUNT(*) FROM Productos WHERE Estado = 1) AS TotalProductos,
        (SELECT COUNT(*) FROM Productos WHERE Estado = 1 AND StockActual <= StockMinimo) AS StockBajo,
        (SELECT COUNT(*) FROM Clientes WHERE Estado = 1) AS TotalClientes,
        (
          SELECT ISNULL(SUM(Total), 0)
          FROM Ventas
          WHERE Estado = 1
            AND MONTH(FechaVenta) = MONTH(GETDATE())
            AND YEAR(FechaVenta) = YEAR(GETDATE())
        ) AS VentasMes,
        (
          SELECT ISNULL(SUM(StockActual), 0)
          FROM Productos
          WHERE Estado = 1
        ) AS StockDisponible
    `);

    res.json({
      ok: true,
      data: result.recordset[0]
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al obtener resumen del dashboard",
      error: error.message
    });
  }
};

const obtenerMovimientosRecientes = async (req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool.request().query(`
      SELECT TOP 5
        M.IdMovimiento,
        M.TipoMovimiento,
        M.Cantidad,
        M.FechaMovimiento,
        P.Nombre AS Producto,
        P.Codigo
      FROM InventarioMovimientos M
      INNER JOIN Productos P ON M.IdProducto = P.IdProducto
      ORDER BY M.FechaMovimiento DESC
    `);

    res.json({
      ok: true,
      data: result.recordset
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al obtener movimientos recientes",
      error: error.message
    });
  }
};

module.exports = {
  obtenerResumenDashboard,
  obtenerMovimientosRecientes
};