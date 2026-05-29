const { Router } = require("express");
const { getConnection } = require("../config/db");

const router = Router();

router.get("/health", async (req, res) => {
    res.json({
        ok: true,
        message: "API InventarioWeb funcionando correctamente"
    });
});

router.get("/db-test", async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request().query("SELECT GETDATE() AS fechaServidor");

        res.json({
            ok: true,
            message: "ConexiÃ³n a SQL Server correcta",
            data: result.recordset[0]
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: "Error al conectar con SQL Server",
            error: error.message
        });
    }
});

module.exports = router;
