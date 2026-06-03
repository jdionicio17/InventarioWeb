const { Router } = require("express");
const {
  listarCompras,
  registrarCompra
} = require("../controllers/compras.controller");

const router = Router();

router.get("/", listarCompras);
router.post("/", registrarCompra);

module.exports = router;