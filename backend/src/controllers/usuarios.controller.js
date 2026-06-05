const bcrypt = require("bcryptjs");
const { query } = require("../config/db");

const listarUsuarios = async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        u.idusuario AS "IdUsuario",
        u.nombre AS "Nombre",
        u.usuario AS "Usuario",
        u.correo AS "Correo",
        u.estado AS "Estado",
        r.nombre AS "Rol"
      FROM usuarios u
      INNER JOIN roles r ON u.idrol = r.idrol
      ORDER BY u.idusuario DESC
    `);

    res.json({
      ok: true,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al listar usuarios",
      error: error.message
    });
  }
};

const crearUsuario = async (req, res) => {
  try {
    const { nombre, usuario, correo, password, idRol } = req.body;

    if (!nombre || !usuario || !password) {
      return res.status(400).json({
        ok: false,
        message: "Nombre, usuario y password son obligatorios"
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await query(
      `
      INSERT INTO usuarios
      (idrol, nombre, usuario, correo, passwordhash, estado)
      VALUES
      ($1, $2, $3, $4, $5, true)
      `,
      [
        idRol || 2,
        nombre,
        usuario,
        correo || "",
        passwordHash
      ]
    );

    res.status(201).json({
      ok: true,
      message: "Usuario creado correctamente"
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al crear usuario",
      error: error.message
    });
  }
};

const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, correo, idRol, estado } = req.body;

    await query(
      `
      UPDATE usuarios
      SET 
        idrol = $1,
        nombre = $2,
        correo = $3,
        estado = $4,
        updatedat = CURRENT_TIMESTAMP
      WHERE idusuario = $5
      `,
      [
        idRol || 2,
        nombre,
        correo || "",
        estado === undefined ? true : estado,
        id
      ]
    );

    res.json({
      ok: true,
      message: "Usuario actualizado correctamente"
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al actualizar usuario",
      error: error.message
    });
  }
};

const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    await query(
      `
      UPDATE usuarios
      SET estado = false,
          updatedat = CURRENT_TIMESTAMP
      WHERE idusuario = $1
      `,
      [id]
    );

    res.json({
      ok: true,
      message: "Usuario desactivado correctamente"
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al eliminar usuario",
      error: error.message
    });
  }
};

module.exports = {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
};