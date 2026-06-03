const bcrypt = require("bcryptjs");
const { getConnection, sql } = require("../config/db");

const listarUsuarios = async (req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool.request().query(`
      SELECT 
        U.IdUsuario,
        U.Nombre,
        U.Usuario,
        U.Correo,
        U.Estado,
        R.Nombre AS Rol
      FROM Usuarios U
      INNER JOIN Roles R ON U.IdRol = R.IdRol
      ORDER BY U.IdUsuario DESC
    `);

    res.json({
      ok: true,
      data: result.recordset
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
    const pool = await getConnection();

    await pool.request()
      .input("IdRol", sql.Int, idRol || 2)
      .input("Nombre", sql.VarChar(150), nombre)
      .input("Usuario", sql.VarChar(80), usuario)
      .input("Correo", sql.VarChar(150), correo || "")
      .input("PasswordHash", sql.VarChar(255), passwordHash)
      .query(`
        INSERT INTO Usuarios
        (IdRol, Nombre, Usuario, Correo, PasswordHash, Estado)
        VALUES
        (@IdRol, @Nombre, @Usuario, @Correo, @PasswordHash, 1)
      `);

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

    const pool = await getConnection();

    await pool.request()
      .input("IdUsuario", sql.Int, id)
      .input("IdRol", sql.Int, idRol || 2)
      .input("Nombre", sql.VarChar(150), nombre)
      .input("Correo", sql.VarChar(150), correo || "")
      .input("Estado", sql.Bit, estado === undefined ? 1 : estado)
      .query(`
        UPDATE Usuarios
        SET 
          IdRol = @IdRol,
          Nombre = @Nombre,
          Correo = @Correo,
          Estado = @Estado,
          UpdatedAt = GETDATE()
        WHERE IdUsuario = @IdUsuario
      `);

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
    const pool = await getConnection();

    await pool.request()
      .input("IdUsuario", sql.Int, id)
      .query(`
        UPDATE Usuarios
        SET Estado = 0, UpdatedAt = GETDATE()
        WHERE IdUsuario = @IdUsuario
      `);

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