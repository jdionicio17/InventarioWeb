const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { query } = require("../config/db");

const login = async (req, res) => {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({
                ok: false,
                message: "Usuario y contraseña son obligatorios"
            });
        }

        const result = await query(
            `
      SELECT
        u.idusuario AS "IdUsuario",
        u.idrol AS "IdRol",
        u.nombre AS "Nombre",
        u.usuario AS "Usuario",
        u.correo AS "Correo",
        u.passwordhash AS "PasswordHash",
        u.estado AS "Estado",
        r.nombre AS "Rol"
      FROM usuarios u
      INNER JOIN roles r ON u.idrol = r.idrol
      WHERE LOWER(u.usuario) = LOWER($1)
        AND u.estado = true
      LIMIT 1
      `,
            [usuario]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                ok: false,
                message: "Credenciales incorrectas"
            });
        }

        const user = result.rows[0];

        const passwordValido = await bcrypt.compare(password, user.PasswordHash);

        if (!passwordValido) {
            return res.status(401).json({
                ok: false,
                message: "Credenciales incorrectas"
            });
        }

        await query(
            `
      UPDATE usuarios
      SET ultimologin = CURRENT_TIMESTAMP,
          updatedat = CURRENT_TIMESTAMP
      WHERE idusuario = $1
      `,
            [user.IdUsuario]
        );

        const token = jwt.sign(
            {
                id: user.IdUsuario,
                usuario: user.Usuario,
                rol: user.Rol,
                idRol: user.IdRol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "8h"
            }
        );

        res.json({
            ok: true,
            message: "Login correcto",
            token,
            user: {
                id: user.IdUsuario,
                nombre: user.Nombre,
                usuario: user.Usuario,
                correo: user.Correo,
                rol: user.Rol,
                idRol: user.IdRol
            }
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: "Error al iniciar sesión",
            error: error.message
        });
    }
};

module.exports = {
    login
};