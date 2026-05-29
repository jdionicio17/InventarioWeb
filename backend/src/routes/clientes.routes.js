const { Router } = require("express");
const {
    listarClientes,
    crearCliente
} = require("../controllers/clientes.controller");

const router = Router();

router.get("/", listarClientes);
router.post("/", crearCliente);

module.exports = router;
