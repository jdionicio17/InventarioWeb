const { Router } = require("express");
const { query } = require("../config/db");

const router = Router();

router.get("/health", async (req, res) => {
  res.json({
    ok: true,
    message: "API InventarioWeb funcionando correctamente"
  });
});

router.get("/db-test", async (req, res) => {
  try {
    const result = await query(`
      SELECT CURRENT_TIMESTAMP AS "fechaServidor"
    `);

    res.json({
      ok: true,
      message: "Conexión a PostgreSQL correcta",
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al conectar con PostgreSQL",
      error: error.message
    });
  }
});

module.exports = router;