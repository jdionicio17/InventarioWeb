const { getConnection, sql } = require("../config/db");

const listarClientes = async (req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool.request().query(`
      SELECT 
        IdCliente,
        Nombre,
        Nit,
        Telefono,
        Correo,
        Direccion,
        Estado
      FROM Clientes
      ORDER BY IdCliente DESC
    `);

    res.json({
      ok: true,
      data: result.recordset
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al listar clientes",
      error: error.message
    });
  }
};

const crearCliente = async (req, res) => {
  try {
    const { nombre, nit, telefono, correo, direccion } = req.body;

    if (!nombre) {
      return res.status(400).json({
        ok: false,
        message: "El nombre del cliente es obligatorio"
      });
    }

    const pool = await getConnection();

    await pool.request()
      .input("Nombre", sql.VarChar(150), nombre)
      .input("Nit", sql.VarChar(30), nit || "CF")
      .input("Telefono", sql.VarChar(30), telefono || "")
      .input("Correo", sql.VarChar(120), correo || "")
      .input("Direccion", sql.VarChar(255), direccion || "")
      .query(`
        INSERT INTO Clientes
        (Nombre, Nit, Telefono, Correo, Direccion, Estado)
        VALUES
        (@Nombre, @Nit, @Telefono, @Correo, @Direccion, 1)
      `);

    res.status(201).json({
      ok: true,
      message: "Cliente creado correctamente"
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al crear cliente",
      error: error.message
    });
  }
};

const actualizarCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, nit, telefono, correo, direccion, estado } = req.body;

    const pool = await getConnection();

    await pool.request()
      .input("IdCliente", sql.Int, id)
      .input("Nombre", sql.VarChar(150), nombre)
      .input("Nit", sql.VarChar(30), nit || "CF")
      .input("Telefono", sql.VarChar(30), telefono || "")
      .input("Correo", sql.VarChar(120), correo || "")
      .input("Direccion", sql.VarChar(255), direccion || "")
      .input("Estado", sql.Bit, estado === undefined ? 1 : estado)
      .query(`
        UPDATE Clientes
        SET
          Nombre = @Nombre,
          Nit = @Nit,
          Telefono = @Telefono,
          Correo = @Correo,
          Direccion = @Direccion,
          Estado = @Estado,
          UpdatedAt = GETDATE()
        WHERE IdCliente = @IdCliente
      `);

    res.json({
      ok: true,
      message: "Cliente actualizado correctamente"
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al actualizar cliente",
      error: error.message
    });
  }
};

const eliminarCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getConnection();

    await pool.request()
      .input("IdCliente", sql.Int, id)
      .query(`
        UPDATE Clientes
        SET Estado = 0, UpdatedAt = GETDATE()
        WHERE IdCliente = @IdCliente
      `);

    res.json({
      ok: true,
      message: "Cliente desactivado correctamente"
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al eliminar cliente",
      error: error.message
    });
  }
};

module.exports = {
  listarClientes,
  crearCliente,
  actualizarCliente,
  eliminarCliente
};