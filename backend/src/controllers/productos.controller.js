const { getConnection, sql } = require("../config/db");

const listarProductos = async (req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool.request().query(`
      SELECT 
        P.IdProducto,
        P.Codigo,
        P.Nombre,
        P.Descripcion,
        P.PrecioCompra,
        P.PrecioVenta,
        P.StockActual,
        P.StockMinimo,
        P.Estado,
        C.Nombre AS Categoria
      FROM Productos P
      LEFT JOIN Categorias C ON P.IdCategoria = C.IdCategoria
      ORDER BY P.IdProducto DESC
    `);

    res.json({
      ok: true,
      data: result.recordset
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

        const pool = await getConnection();

        await pool.request()
            .input("Codigo", sql.VarChar(50), codigo)
            .input("Nombre", sql.VarChar(150), nombre)
            .input("Descripcion", sql.VarChar(255), descripcion || "")
            .input("PrecioCompra", sql.Decimal(10, 2), precioCompra)
            .input("PrecioVenta", sql.Decimal(10, 2), precioVenta)
            .input("StockActual", sql.Int, stockActual || 0)
            .input("StockMinimo", sql.Int, stockMinimo || 0)
            .query(`
        INSERT INTO Productos
        (Codigo, Nombre, Descripcion, PrecioCompra, PrecioVenta, StockActual, StockMinimo, Estado)
        VALUES
        (@Codigo, @Nombre, @Descripcion, @PrecioCompra, @PrecioVenta, @StockActual, @StockMinimo, 1)
      `);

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
        const pool = await getConnection();

        const result = await pool.request()
            .input("IdProducto", sql.Int, id)
            .query(`
        SELECT *
        FROM Productos
        WHERE IdProducto = @IdProducto
      `);

        if (result.recordset.length === 0) {
            return res.status(404).json({
                ok: false,
                message: "Producto no encontrado"
            });
        }

        res.json({
            ok: true,
            data: result.recordset[0]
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

        const pool = await getConnection();

        await pool.request()
            .input("IdProducto", sql.Int, id)
            .input("Codigo", sql.VarChar(50), codigo)
            .input("Nombre", sql.VarChar(150), nombre)
            .input("Descripcion", sql.VarChar(255), descripcion || "")
            .input("PrecioCompra", sql.Decimal(10, 2), precioCompra)
            .input("PrecioVenta", sql.Decimal(10, 2), precioVenta)
            .input("StockMinimo", sql.Int, stockMinimo || 0)
            .input("Estado", sql.Bit, estado === undefined ? 1 : estado)
            .query(`
        UPDATE Productos
        SET
          Codigo = @Codigo,
          Nombre = @Nombre,
          Descripcion = @Descripcion,
          PrecioCompra = @PrecioCompra,
          PrecioVenta = @PrecioVenta,
          StockMinimo = @StockMinimo,
          Estado = @Estado
        WHERE IdProducto = @IdProducto
      `);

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
        const pool = await getConnection();

        await pool.request()
            .input("IdProducto", sql.Int, id)
            .query(`
        UPDATE Productos
        SET Estado = 0
        WHERE IdProducto = @IdProducto
      `);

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
