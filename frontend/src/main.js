import "./style.css";

import { initTheme } from "./utils/theme";
import { renderLogin } from "./pages/login";
import { renderDashboard } from "./pages/dashboard";
import { renderProductos } from "./pages/productos";
import { renderVentas } from "./pages/ventas";
import { renderInventario } from "./pages/inventario";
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

  if (route === "#/ventas") {
    renderVentas();
    return;
  }

  if (route === "#/inventario") {
    renderInventario();
    return;
  }

  if (route === "#/usuarios") {
    renderGenericPage("Usuarios", "Usuarios", "Gestión de usuarios internos del sistema.", "group");
    return;
  }

  if (route === "#/clientes") {
    renderGenericPage("Clientes", "Clientes", "Registro y administración de clientes.", "groups");
    return;
  }

  if (route === "#/compras") {
    renderGenericPage("Compras", "Compras", "Registro de compras y abastecimiento de inventario.", "shopping_cart");
    return;
  }

  if (route === "#/backups") {
    renderGenericPage("Backups", "Backups", "Registro administrativo de respaldos realizados.", "backup");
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