const { query } = require("../config/db");

const obtenerResumenDashboard = async (req, res) => {
  try {
    const result = await query(`
      SELECT
        (SELECT COUNT(*)::int FROM productos WHERE estado = true) AS "TotalProductos",
        (SELECT COUNT(*)::int FROM productos WHERE estado = true AND stockactual <= stockminimo) AS "StockBajo",
        (SELECT COUNT(*)::int FROM clientes WHERE estado = true) AS "TotalClientes",
        (
          SELECT COALESCE(SUM(total), 0)::float
          FROM ventas
          WHERE estado = true
            AND fechaventa >= date_trunc('month', CURRENT_DATE)
            AND fechaventa < date_trunc('month', CURRENT_DATE) + interval '1 month'
        ) AS "VentasMes",
        (
          SELECT COALESCE(SUM(stockactual), 0)::int
          FROM productos
          WHERE estado = true
        ) AS "StockDisponible"
    `);

    res.json({
      ok: true,
      data: result.rows[0]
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
    const result = await query(`
      SELECT
        m.idmovimiento AS "IdMovimiento",
        m.tipomovimiento AS "TipoMovimiento",
        m.cantidad AS "Cantidad",
        m.fechamovimiento AS "FechaMovimiento",
        p.nombre AS "Producto",
        p.codigo AS "Codigo"
      FROM inventariomovimientos m
      INNER JOIN productos p ON m.idproducto = p.idproducto
      ORDER BY m.fechamovimiento DESC
      LIMIT 5
    `);

    res.json({
      ok: true,
      data: result.rows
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