const { Router } = require("express");
const {
  listarMovimientos,
  obtenerResumenInventario,
  registrarAjusteInventario
} = require("../controllers/inventario.controller");

const router = Router();

router.get("/movimientos", listarMovimientos);
router.get("/resumen", obtenerResumenInventario);
router.post("/ajuste", registrarAjusteInventario);

module.exports = router;