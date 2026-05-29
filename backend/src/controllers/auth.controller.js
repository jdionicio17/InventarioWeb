const jwt = require("jsonwebtoken");

const login = async (req, res) => {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({
                ok: false,
                message: "Usuario y contraseÃ±a son obligatorios"
            });
        }

        // Login temporal para pruebas iniciales.
        // MÃ¡s adelante se conectarÃ¡ con la tabla Usuarios.
        if (usuario !== "admin" || password !== "admin123") {
            return res.status(401).json({
                ok: false,
                message: "Credenciales incorrectas"
            });
        }

        const token = jwt.sign(
            {
                id: 1,
                usuario: "admin",
                rol: "Administrador"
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
                id: 1,
                nombre: "Administrador",
                usuario: "admin",
                rol: "Administrador"
            }
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: "Error al iniciar sesiÃ³n",
            error: error.message
        });
    }
};

module.exports = {
    login
};
