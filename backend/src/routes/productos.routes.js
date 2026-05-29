const { Router } = require("express");
const {
    listarProductos,
    crearProducto,
    obtenerProducto,
    actualizarProducto,
    eliminarProducto
} = require("../controllers/productos.controller");

const router = Router();

router.get("/", listarProductos);
router.post("/", crearProducto);
router.get("/:id", obtenerProducto);
router.put("/:id", actualizarProducto);
router.delete("/:id", eliminarProducto);

module.exports = router;
