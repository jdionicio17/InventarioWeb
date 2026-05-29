import api from "../api/api";
import { toggleTheme } from "../utils/theme";

export function renderLogin() {
    const app = document.querySelector("#app");

    app.innerHTML = `
    <main class="login-page">
      <div class="ambient ambient-one"></div>
      <div class="ambient ambient-two"></div>

      <section class="login-wrapper">
        <div class="login-card glass-panel">
          <div class="login-brand">
            <div class="login-icon">
              <span class="material-symbols-outlined filled">inventory_2</span>
            </div>

            <h1>InventarioWeb</h1>
            <p>Control administrativo interno</p>
          </div>

          <form id="loginForm" class="login-form">
            <div class="form-group">
              <label for="usuario">Usuario</label>
              <div class="input-icon">
                <span class="material-symbols-outlined">person</span>
                <input id="usuario" type="text" placeholder="admin" required />
              </div>
            </div>

            <div class="form-group">
              <div class="label-row">
                <label for="password">Contraseña</label>
                <button type="button" class="link-button">¿Olvidaste tu contraseña?</button>
              </div>

              <div class="input-icon">
                <span class="material-symbols-outlined">lock</span>
                <input id="password" type="password" placeholder="admin123" required />
                <button type="button" id="passwordToggle" class="input-action">
                  <span class="material-symbols-outlined">visibility</span>
                </button>
              </div>
            </div>

            <label class="check-row">
              <input type="checkbox" />
              <span>Recordarme en este dispositivo</span>
            </label>

            <button type="submit" class="primary-button full">
              <span>Iniciar sesión</span>
              <span class="material-symbols-outlined">arrow_forward</span>
            </button>

            <p id="loginMessage" class="form-message"></p>
          </form>

          <div class="login-footer">
            <span>Acceso solo para usuarios internos</span>
          </div>
        </div>

        <button id="themeToggleLogin" class="theme-floating">
          <span class="material-symbols-outlined">contrast</span>
        </button>
      </section>

      <section class="login-visual">
        <div class="visual-content">
          <span class="eyebrow">Inventario empresarial</span>
          <h2>Controla ventas, productos, clientes e inventario desde un solo lugar.</h2>
          <p>Una plataforma interna diseñada para operaciones administrativas rápidas, limpias y seguras.</p>
        </div>
      </section>
    </main>
  `;

    document.querySelector("#themeToggleLogin").addEventListener("click", toggleTheme);

    document.querySelector("#passwordToggle").addEventListener("click", () => {
        const input = document.querySelector("#password");
        const icon = document.querySelector("#passwordToggle .material-symbols-outlined");

        if (input.type === "password") {
            input.type = "text";
            icon.textContent = "visibility_off";
        } else {
            input.type = "password";
            icon.textContent = "visibility";
        }
    });

    document.querySelector("#loginForm").addEventListener("submit", async (event) => {
        event.preventDefault();

        const usuario = document.querySelector("#usuario").value.trim();
        const password = document.querySelector("#password").value.trim();
        const message = document.querySelector("#loginMessage");

        message.textContent = "";

        try {
            const response = await api.post("/auth/login", {
                usuario,
                password
            });

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.user));

            window.location.hash = "#/dashboard";
        } catch (error) {
            message.textContent = error.response?.data?.message || "Error al iniciar sesión";
        }
    });
}