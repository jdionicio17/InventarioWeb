const { query } = require("../config/db");

const listarBackups = async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        idbackup AS "IdBackup",
        fechabackup AS "FechaBackup",
        tipobackup AS "TipoBackup",
        basedatos AS "BaseDatos",
        rutaarchivo AS "RutaArchivo",
        usuarioresponsable AS "UsuarioResponsable",
        estado AS "Estado",
        observacion AS "Observacion"
      FROM backupslog
      ORDER BY fechabackup DESC
    `);

    res.json({
      ok: true,
      data: result.rows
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
    const {
      tipoBackup,
      rutaArchivo,
      usuarioResponsable,
      estado,
      observacion
    } = req.body;

    await query(
      `
      INSERT INTO backupslog
      (tipobackup, basedatos, rutaarchivo, usuarioresponsable, estado, observacion)
      VALUES
      ($1, 'InventarioWeb', $2, $3, $4, $5)
      `,
      [
        tipoBackup || "MANUAL",
        rutaArchivo || "",
        usuarioResponsable || "Administrador",
        estado || "EXITOSO",
        observacion || ""
      ]
    );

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