import { toggleTheme } from "../utils/theme";

const navItems = [
    { label: "Dashboard", icon: "dashboard", route: "#/dashboard" },
    { label: "Usuarios", icon: "group", route: "#/usuarios" },
    { label: "Productos", icon: "inventory_2", route: "#/productos" },
    { label: "Clientes", icon: "groups", route: "#/clientes" },
    { label: "Ventas", icon: "payments", route: "#/ventas" },
    { label: "Compras", icon: "shopping_cart", route: "#/compras" },
    { label: "Inventario", icon: "warehouse", route: "#/inventario" },
    { label: "Backups", icon: "backup", route: "#/backups" }
];

export function renderLayout({ active = "Dashboard", title = "", subtitle = "", content = "" }) {
    const app = document.querySelector("#app");
    const user = JSON.parse(localStorage.getItem("user")) || {};

    app.innerHTML = `
    <div class="admin-shell">
      <aside class="sidebar glass-panel">
        <div class="brand-row">
          <div class="brand-mark">
            <span class="material-symbols-outlined filled">inventory_2</span>
          </div>

          <div>
            <h1>InventarioWeb</h1>
            <p>Enterprise Admin</p>
          </div>
        </div>

        <nav class="side-nav">
          ${navItems.map((item) => `
            <a href="${item.route}" class="${item.label === active ? "active" : ""}">
              <span class="material-symbols-outlined ${item.label === active ? "filled" : ""}">${item.icon}</span>
              <span>${item.label}</span>
            </a>
          `).join("")}

          <div class="nav-divider"></div>

          <a href="#/configuracion" class="${active === "Configuración" ? "active" : ""}">
            <span class="material-symbols-outlined">settings</span>
            <span>Configuración</span>
          </a>
        </nav>

        <div class="user-card">
          <div class="avatar">AD</div>
          <div>
            <strong>${user.nombre || "Admin User"}</strong>
            <span>${user.usuario || "admin@inventarioweb.com"}</span>
          </div>
        </div>
      </aside>

      <main class="main-area">
        <header class="topbar glass-panel">
          <div class="mobile-brand">
            <div class="brand-mark small">
              <span class="material-symbols-outlined filled">inventory_2</span>
            </div>
          </div>

          <div class="search-box">
            <span class="material-symbols-outlined">search</span>
            <input type="text" placeholder="Buscar productos, ventas o clientes..." />
            <kbd>Ctrl K</kbd>
          </div>

          <div class="topbar-actions">
            <button class="icon-button" title="Notificaciones">
              <span class="material-symbols-outlined">notifications</span>
            </button>

            <button id="themeToggle" class="icon-button" title="Cambiar tema">
              <span class="material-symbols-outlined">contrast</span>
            </button>

            <button id="logoutBtn" class="logout-button">
              <span>Salir</span>
              <span class="material-symbols-outlined">logout</span>
            </button>
          </div>
        </header>

        <section class="page-content">
          <div class="page-heading">
            <div>
              <h2>${title}</h2>
              <p>${subtitle}</p>
            </div>
          </div>

          ${content}
        </section>
      </main>

      <nav class="mobile-nav glass-panel">
        ${navItems.filter((item) => ["Dashboard", "Productos", "Ventas", "Inventario"].includes(item.label)).map((item) => `
          <a href="${item.route}" class="${item.label === active ? "active" : ""}">
            <span class="material-symbols-outlined ${item.label === active ? "filled" : ""}">${item.icon}</span>
            <small>${item.label}</small>
          </a>
        `).join("")}
      </nav>
    </div>
  `;

    document.querySelector("#themeToggle").addEventListener("click", toggleTheme);

    document.querySelector("#logoutBtn").addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.hash = "#/login";
    });

    window.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            document.querySelector(".search-box input")?.focus();
        }
    }, { once: true });
}