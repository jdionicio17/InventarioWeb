const express = require("express");
const cors = require("cors");

const indexRoutes = require("./routes/index.routes");
const authRoutes = require("./routes/auth.routes");
const productosRoutes = require("./routes/productos.routes");
const clientesRoutes = require("./routes/clientes.routes");
const ventasRoutes = require("./routes/ventas.routes");
const inventarioRoutes = require("./routes/inventario.routes");
const dashboardRoutes = require("./routes/dashboard.routes");

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({
    ok: true,
    message: "Backend InventarioWeb funcionando correctamente",
    endpoints: {
      health: "/api/health",
      database: "/api/db-test",
      productos: "/api/productos",
      clientes: "/api/clientes",
      ventas: "/api/ventas",
      inventario: "/api/inventario/movimientos",
      dashboard: "/api/dashboard/resumen"
    }
  });
});

app.use("/api", indexRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/clientes", clientesRoutes);
app.use("/api/ventas", ventasRoutes);
app.use("/api/inventario", inventarioRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: "Ruta no encontrada"
  });
});

module.exports = app;