import api from "../api/api";
import { renderLayout } from "../components/layout";

export async function renderUsuarios() {
  const content = `
    <section class="toolbar-panel">
      <div class="filter-grid">
        <div class="input-icon clean">
          <span class="material-symbols-outlined">search</span>
          <input id="buscarUsuario" type="text" placeholder="Buscar por nombre, usuario, correo o rol" />
        </div>

        <button id="nuevoUsuarioBtn" class="primary-button">
          <span class="material-symbols-outlined">person_add</span>
          Nuevo usuario
        </button>
      </div>
    </section>

    <section class="panel table-panel">
      <div class="panel-header">
        <h3>Usuarios internos</h3>
      </div>

      <div id="usuariosContainer" class="table-scroll">
        <div class="loading-state">
          <span class="material-symbols-outlined">hourglass_empty</span>
          <p>Cargando usuarios...</p>
        </div>
      </div>
    </section>
  `;

  renderLayout({
    active: "Usuarios",
    title: "Usuarios",
    subtitle: "Administra los usuarios internos y sus roles.",
    content
  });

  const container = document.querySelector("#usuariosContainer");
  const buscarUsuario = document.querySelector("#buscarUsuario");
  const nuevoUsuarioBtn = document.querySelector("#nuevoUsuarioBtn");

  let usuarios = [];

  function abrirModalUsuario(usuario = null) {
    const esEdicion = Boolean(usuario);

    const modal = document.createElement("div");
    modal.className = "modal-backdrop";

    modal.innerHTML = `
      <div class="modal-card">
        <h3>${esEdicion ? "Editar usuario" : "Nuevo usuario"}</h3>

        <form id="usuarioForm" class="modal-form">
          <label>Nombre</label>
          <input id="usuarioNombre" value="${usuario?.Nombre || ""}" required />

          <label>Usuario</label>
          <input id="usuarioUsuario" value="${usuario?.Usuario || ""}" ${esEdicion ? "disabled" : ""} required />

          <label>Correo</label>
          <input id="usuarioCorreo" type="email" value="${usuario?.Correo || ""}" />

          <label>Rol</label>
          <select id="usuarioRol">
            <option value="1" ${usuario?.Rol === "Administrador" ? "selected" : ""}>Administrador</option>
            <option value="2" ${usuario?.Rol === "Vendedor" ? "selected" : ""}>Vendedor</option>
            <option value="3" ${usuario?.Rol === "Bodega" ? "selected" : ""}>Bodega</option>
          </select>

          ${!esEdicion ? `
            <label>Contraseña</label>
            <input id="usuarioPassword" type="password" value="admin123" required />
          ` : ""}

          <div class="modal-actions">
            <button type="button" id="cerrarUsuarioModal" class="outline-button">Cancelar</button>
            <button type="submit" class="primary-button">${esEdicion ? "Guardar cambios" : "Guardar usuario"}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    document.querySelector("#cerrarUsuarioModal").addEventListener("click", () => {
      modal.remove();
    });

    document.querySelector("#usuarioForm").addEventListener("submit", async (event) => {
      event.preventDefault();

      const payload = {
        nombre: document.querySelector("#usuarioNombre").value.trim(),
        correo: document.querySelector("#usuarioCorreo").value.trim(),
        idRol: Number(document.querySelector("#usuarioRol").value),
        estado: 1
      };

      if (!esEdicion) {
        payload.usuario = document.querySelector("#usuarioUsuario").value.trim();
        payload.password = document.querySelector("#usuarioPassword").value.trim();
      }

      if (esEdicion) {
        await api.put(`/usuarios/${usuario.IdUsuario}`, payload);
      } else {
        await api.post("/usuarios", payload);
      }

      modal.remove();
      renderUsuarios();
    });
  }

  function renderTabla(lista) {
    if (lista.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">group</span>
          <h3>No hay usuarios encontrados</h3>
          <p>Registra un usuario interno para empezar.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <table class="modern-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Usuario</th>
            <th>Correo</th>
            <th>Rol</th>
            <th>Estado</th>
            <th class="right">Acciones</th>
          </tr>
        </thead>

        <tbody>
          ${lista.map((usuario) => `
            <tr>
              <td>
                <div class="product-cell">
                  <div class="mini-icon">
                    <span class="material-symbols-outlined">person</span>
                  </div>
                  <strong>${usuario.Nombre}</strong>
                </div>
              </td>

              <td>${usuario.Usuario}</td>
              <td>${usuario.Correo || "-"}</td>
              <td><span class="category-pill">${usuario.Rol || "Sin rol"}</span></td>

              <td>
                <span class="status-badge ${usuario.Estado ? "success" : "danger"}">
                  <i></i>${usuario.Estado ? "Activo" : "Inactivo"}
                </span>
              </td>

              <td class="right">
                <div class="row-actions">
                  <button data-action="edit" data-id="${usuario.IdUsuario}" title="Editar">
                    <span class="material-symbols-outlined">edit</span>
                  </button>

                  <button data-action="delete" data-id="${usuario.IdUsuario}" class="danger" title="Eliminar">
                    <span class="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;

    container.querySelectorAll("[data-action]").forEach((button) => {
      button.addEventListener("click", async () => {
        const id = Number(button.dataset.id);
        const usuario = usuarios.find((item) => Number(item.IdUsuario) === id);

        if (button.dataset.action === "edit") {
          abrirModalUsuario(usuario);
          return;
        }

        if (button.dataset.action === "delete") {
          const confirmar = confirm("¿Deseas desactivar este usuario?");

          if (!confirmar) return;

          await api.delete(`/usuarios/${id}`);
          renderUsuarios();
        }
      });
    });
  }

  function aplicarFiltro() {
    const texto = buscarUsuario.value.toLowerCase().trim();

    const filtrados = usuarios.filter((usuario) => {
      return (
        String(usuario.Nombre || "").toLowerCase().includes(texto) ||
        String(usuario.Usuario || "").toLowerCase().includes(texto) ||
        String(usuario.Correo || "").toLowerCase().includes(texto) ||
        String(usuario.Rol || "").toLowerCase().includes(texto)
      );
    });

    renderTabla(filtrados);
  }

  try {
    const response = await api.get("/usuarios");
    usuarios = response.data.data || [];

    renderTabla(usuarios);

    buscarUsuario.addEventListener("input", aplicarFiltro);
    nuevoUsuarioBtn.addEventListener("click", () => abrirModalUsuario());
  } catch (error) {
    container.innerHTML = `
      <div class="empty-state error">
        <span class="material-symbols-outlined">error</span>
        <h3>No se pudieron cargar los usuarios</h3>
        <p>Verifica la ruta /api/usuarios en el backend.</p>
      </div>
    `;
  }
}