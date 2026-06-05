const { query } = require("../config/db");

const listarClientes = async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        idcliente AS "IdCliente",
        nombre AS "Nombre",
        nit AS "Nit",
        telefono AS "Telefono",
        correo AS "Correo",
        direccion AS "Direccion",
        estado AS "Estado"
      FROM clientes
      ORDER BY idcliente DESC
    `);

    res.json({
      ok: true,
      data: result.rows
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

    await query(
      `
      INSERT INTO clientes
      (nombre, nit, telefono, correo, direccion, estado)
      VALUES
      ($1, $2, $3, $4, $5, true)
      `,
      [
        nombre,
        nit || "CF",
        telefono || "",
        correo || "",
        direccion || ""
      ]
    );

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

    await query(
      `
      UPDATE clientes
      SET
        nombre = $1,
        nit = $2,
        telefono = $3,
        correo = $4,
        direccion = $5,
        estado = $6,
        updatedat = CURRENT_TIMESTAMP
      WHERE idcliente = $7
      `,
      [
        nombre,
        nit || "CF",
        telefono || "",
        correo || "",
        direccion || "",
        estado === undefined ? true : estado,
        id
      ]
    );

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

    await query(
      `
      UPDATE clientes
      SET estado = false,
          updatedat = CURRENT_TIMESTAMP
      WHERE idcliente = $1
      `,
      [id]
    );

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