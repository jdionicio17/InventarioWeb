const express = require("express");
const cors = require("cors");

const indexRoutes = require("./routes/index.routes");
const authRoutes = require("./routes/auth.routes");
const productosRoutes = require("./routes/productos.routes");
const clientesRoutes = require("./routes/clientes.routes");
const ventasRoutes = require("./routes/ventas.routes");
const usuariosRoutes = require("./routes/usuarios.routes");
const comprasRoutes = require("./routes/compras.routes");
const inventarioRoutes = require("./routes/inventario.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const backupsRoutes = require("./routes/backups.routes");

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

app.use("/api", indexRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/clientes", clientesRoutes);
app.use("/api/ventas", ventasRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/compras", comprasRoutes);
app.use("/api/inventario", inventarioRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/backups", backupsRoutes);

app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: "Ruta no encontrada"
  });
});

module.exports = app;