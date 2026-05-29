const { Router } = require("express");
const {
    registrarVenta,
    listarVentas
} = require("../controllers/ventas.controller");

const router = Router();

router.get("/", listarVentas);
router.post("/", registrarVenta);

module.exports = router;
