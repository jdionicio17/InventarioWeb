const { Router } = require("express");
const {
  obtenerResumenDashboard,
  obtenerMovimientosRecientes
} = require("../controllers/dashboard.controller");

const router = Router();

router.get("/resumen", obtenerResumenDashboard);
router.get("/movimientos-recientes", obtenerMovimientosRecientes);

module.exports = router;