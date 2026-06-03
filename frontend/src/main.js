import "./style.css";

import { initTheme } from "./utils/theme";
import { renderLogin } from "./pages/login";
import { renderDashboard } from "./pages/dashboard";
import { renderProductos } from "./pages/productos";
import { renderClientes } from "./pages/clientes";
import { renderUsuarios } from "./pages/usuarios";
import { renderVentas } from "./pages/ventas";
import { renderCompras } from "./pages/compras";
import { renderInventario } from "./pages/inventario";
import { renderBackups } from "./pages/backups";
import { renderGenericPage } from "./pages/generic";

initTheme();

function requireAuth() {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.hash = "#/login";
    return false;
  }

  return true;
}

function router() {
  const route = window.location.hash || "#/login";

  if (route === "#/login") {
    renderLogin();
    return;
  }

  if (!requireAuth()) {
    return;
  }

  if (route === "#/dashboard") {
    renderDashboard();
    return;
  }

  if (route === "#/productos") {
    renderProductos();
    return;
  }

  if (route === "#/clientes") {
    renderClientes();
    return;
  }

  if (route === "#/usuarios") {
    renderUsuarios();
    return;
  }

  if (route === "#/ventas") {
    renderVentas();
    return;
  }

  if (route === "#/compras") {
    renderCompras();
    return;
  }

  if (route === "#/inventario") {
    renderInventario();
    return;
  }

  if (route === "#/backups") {
    renderBackups();
    return;
  }

  if (route === "#/configuracion") {
    renderGenericPage("Configuración", "Configuración", "Preferencias generales del sistema.", "settings");
    return;
  }

  renderDashboard();
}

window.addEventListener("hashchange", router);
window.addEventListener("load", router);