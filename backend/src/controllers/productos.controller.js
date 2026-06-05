const { query } = require("../config/db");

const listarProductos = async (req, res) => {
    try {
        const result = await query(`
      SELECT 
        p.idproducto AS "IdProducto",
        p.codigo AS "Codigo",
        p.nombre AS "Nombre",
        p.descripcion AS "Descripcion",
        p.preciocompra AS "PrecioCompra",
        p.precioventa AS "PrecioVenta",
        p.stockactual AS "StockActual",
        p.stockminimo AS "StockMinimo",
        p.estado AS "Estado",
        c.nombre AS "Categoria"
      FROM productos p
      LEFT JOIN categorias c ON p.idcategoria = c.idcategoria
      ORDER BY p.idproducto DESC
    `);

        res.json({
            ok: true,
            data: result.rows
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: "Error al listar productos",
            error: error.message
        });
    }
};

const crearProducto = async (req, res) => {
    try {
        const {
            codigo,
            nombre,
            descripcion,
            precioCompra,
            precioVenta,
            stockActual,
            stockMinimo
        } = req.body;

        if (!codigo || !nombre) {
            return res.status(400).json({
                ok: false,
                message: "Código y nombre son obligatorios"
            });
        }

        await query(
            `
      INSERT INTO productos
      (codigo, nombre, descripcion, preciocompra, precioventa, stockactual, stockminimo, estado)
      VALUES
      ($1, $2, $3, $4, $5, $6, $7, true)
      `,
            [
                codigo,
                nombre,
                descripcion || "",
                precioCompra || 0,
                precioVenta || 0,
                stockActual || 0,
                stockMinimo || 0
            ]
        );

        res.status(201).json({
            ok: true,
            message: "Producto creado correctamente"
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: "Error al crear producto",
            error: error.message
        });
    }
};

const obtenerProducto = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await query(
            `
      SELECT
        idproducto AS "IdProducto",
        idcategoria AS "IdCategoria",
        codigo AS "Codigo",
        nombre AS "Nombre",
        descripcion AS "Descripcion",
        preciocompra AS "PrecioCompra",
        precioventa AS "PrecioVenta",
        stockactual AS "StockActual",
        stockminimo AS "StockMinimo",
        estado AS "Estado",
        createdat AS "CreatedAt",
        updatedat AS "UpdatedAt"
      FROM productos
      WHERE idproducto = $1
      `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                ok: false,
                message: "Producto no encontrado"
            });
        }

        res.json({
            ok: true,
            data: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: "Error al obtener producto",
            error: error.message
        });
    }
};

const actualizarProducto = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            codigo,
            nombre,
            descripcion,
            precioCompra,
            precioVenta,
            stockMinimo,
            estado
        } = req.body;

        await query(
            `
      UPDATE productos
      SET
        codigo = $1,
        nombre = $2,
        descripcion = $3,
        preciocompra = $4,
        precioventa = $5,
        stockminimo = $6,
        estado = $7,
        updatedat = CURRENT_TIMESTAMP
      WHERE idproducto = $8
      `,
            [
                codigo,
                nombre,
                descripcion || "",
                precioCompra || 0,
                precioVenta || 0,
                stockMinimo || 0,
                estado === undefined ? true : estado,
                id
            ]
        );

        res.json({
            ok: true,
            message: "Producto actualizado correctamente"
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: "Error al actualizar producto",
            error: error.message
        });
    }
};

const eliminarProducto = async (req, res) => {
    try {
        const { id } = req.params;

        await query(
            `
      UPDATE productos
      SET estado = false,
          updatedat = CURRENT_TIMESTAMP
      WHERE idproducto = $1
      `,
            [id]
        );

        res.json({
            ok: true,
            message: "Producto desactivado correctamente"
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: "Error al eliminar producto",
            error: error.message
        });
    }
};

module.exports = {
    listarProductos,
    crearProducto,
    obtenerProducto,
    actualizarProducto,
    eliminarProducto
};