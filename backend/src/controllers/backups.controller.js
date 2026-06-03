const { getConnection, sql } = require("../config/db");

const listarBackups = async (req, res) => {
  try {
    const pool = await getConnection();

    const result = await pool.request().query(`
      SELECT 
        IdBackup,
        FechaBackup,
        TipoBackup,
        BaseDatos,
        RutaArchivo,
        UsuarioResponsable,
        Estado,
        Observacion
      FROM BackupsLog
      ORDER BY FechaBackup DESC
    `);

    res.json({
      ok: true,
      data: result.recordset
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al listar backups",
      error: error.message
    });
  }
};

const registrarBackup = async (req, res) => {
  try {
    const { tipoBackup, rutaArchivo, usuarioResponsable, estado, observacion } = req.body;

    const pool = await getConnection();

    await pool.request()
      .input("TipoBackup", sql.VarChar(50), tipoBackup || "MANUAL")
      .input("RutaArchivo", sql.VarChar(500), rutaArchivo || "")
      .input("UsuarioResponsable", sql.VarChar(150), usuarioResponsable || "Administrador")
      .input("Estado", sql.VarChar(30), estado || "EXITOSO")
      .input("Observacion", sql.VarChar(255), observacion || "")
      .query(`
        INSERT INTO BackupsLog
        (TipoBackup, BaseDatos, RutaArchivo, UsuarioResponsable, Estado, Observacion)
        VALUES
        (@TipoBackup, 'InventarioWeb', @RutaArchivo, @UsuarioResponsable, @Estado, @Observacion)
      `);

    res.status(201).json({
      ok: true,
      message: "Backup registrado correctamente"
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "Error al registrar backup",
      error: error.message
    });
  }
};

module.exports = {
  listarBackups,
  registrarBackup
};