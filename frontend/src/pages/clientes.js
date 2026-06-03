import api from "../api/api";
import { renderLayout } from "../components/layout";

export async function renderClientes() {
  const content = `
    <section class="toolbar-panel">
      <div class="filter-grid">
        <div class="input-icon clean">
          <span class="material-symbols-outlined">search</span>
          <input id="buscarCliente" type="text" placeholder="Buscar por nombre, NIT, teléfono o correo" />
        </div>

        <button id="nuevoClienteBtn" class="primary-button">
          <span class="material-symbols-outlined">person_add</span>
          Nuevo cliente
        </button>
      </div>
    </section>

    <section class="panel table-panel">
      <div class="panel-header">
        <h3>Listado de clientes</h3>
      </div>

      <div id="clientesContainer" class="table-scroll">
        <div class="loading-state">
          <span class="material-symbols-outlined">hourglass_empty</span>
          <p>Cargando clientes...</p>
        </div>
      </div>
    </section>
  `;

  renderLayout({
    active: "Clientes",
    title: "Clientes",
    subtitle: "Registra, consulta y administra los clientes del sistema.",
    content
  });

  const container = document.querySelector("#clientesContainer");
  const buscarCliente = document.querySelector("#buscarCliente");
  const nuevoClienteBtn = document.querySelector("#nuevoClienteBtn");

  let clientes = [];

  function abrirModalCliente(cliente = null) {
    const esEdicion = Boolean(cliente);

    const modal = document.createElement("div");
    modal.className = "modal-backdrop";

    modal.innerHTML = `
      <div class="modal-card">
        <h3>${esEdicion ? "Editar cliente" : "Nuevo cliente"}</h3>

        <form id="clienteForm" class="modal-form">
          <label>Nombre</label>
          <input id="clienteNombre" value="${cliente?.Nombre || ""}" required />

          <label>NIT</label>
          <input id="clienteNit" value="${cliente?.Nit || "CF"}" />

          <label>Teléfono</label>
          <input id="clienteTelefono" value="${cliente?.Telefono || ""}" />

          <label>Correo</label>
          <input id="clienteCorreo" type="email" value="${cliente?.Correo || ""}" />

          <label>Dirección</label>
          <input id="clienteDireccion" value="${cliente?.Direccion || ""}" />

          <div class="modal-actions">
            <button type="button" id="cerrarClienteModal" class="outline-button">Cancelar</button>
            <button type="submit" class="primary-button">${esEdicion ? "Guardar cambios" : "Guardar cliente"}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    document.querySelector("#cerrarClienteModal").addEventListener("click", () => {
      modal.remove();
    });

    document.querySelector("#clienteForm").addEventListener("submit", async (event) => {
      event.preventDefault();

      const payload = {
        nombre: document.querySelector("#clienteNombre").value.trim(),
        nit: document.querySelector("#clienteNit").value.trim() || "CF",
        telefono: document.querySelector("#clienteTelefono").value.trim(),
        correo: document.querySelector("#clienteCorreo").value.trim(),
        direccion: document.querySelector("#clienteDireccion").value.trim(),
        estado: 1
      };

      if (esEdicion) {
        await api.put(`/clientes/${cliente.IdCliente}`, payload);
      } else {
        await api.post("/clientes", payload);
      }

      modal.remove();
      renderClientes();
    });
  }

  function renderTabla(lista) {
    if (lista.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">groups</span>
          <h3>No hay clientes encontrados</h3>
          <p>Registra un cliente para empezar.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <table class="modern-table">
        <thead>
          <tr>
            <th>Cliente</th>
            <th>NIT</th>
            <th>Teléfono</th>
            <th>Correo</th>
            <th>Dirección</th>
            <th>Estado</th>
            <th class="right">Acciones</th>
          </tr>
        </thead>

        <tbody>
          ${lista.map((cliente) => `
            <tr>
              <td>
                <div class="product-cell">
                  <div class="mini-icon">
                    <span class="material-symbols-outlined">person</span>
                  </div>
                  <strong>${cliente.Nombre}</strong>
                </div>
              </td>

              <td>${cliente.Nit || "CF"}</td>
              <td>${cliente.Telefono || "-"}</td>
              <td>${cliente.Correo || "-"}</td>
              <td>${cliente.Direccion || "-"}</td>

              <td>
                <span class="status-badge ${cliente.Estado ? "success" : "danger"}">
                  <i></i>${cliente.Estado ? "Activo" : "Inactivo"}
                </span>
              </td>

              <td class="right">
                <div class="row-actions">
                  <button data-action="edit" data-id="${cliente.IdCliente}" title="Editar">
                    <span class="material-symbols-outlined">edit</span>
                  </button>

                  <button data-action="delete" data-id="${cliente.IdCliente}" class="danger" title="Eliminar">
                    <span class="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="pagination-row">
        <p>Mostrando <strong>${lista.length}</strong> clientes</p>
      </div>
    `;

    container.querySelectorAll("[data-action]").forEach((button) => {
      button.addEventListener("click", async () => {
        const id = Number(button.dataset.id);
        const cliente = clientes.find((item) => Number(item.IdCliente) === id);

        if (button.dataset.action === "edit") {
          abrirModalCliente(cliente);
          return;
        }

        if (button.dataset.action === "delete") {
          const confirmar = confirm("¿Deseas desactivar este cliente?");

          if (!confirmar) return;

          await api.delete(`/clientes/${id}`);
          renderClientes();
        }
      });
    });
  }

  function aplicarFiltro() {
    const texto = buscarCliente.value.toLowerCase().trim();

    const filtrados = clientes.filter((cliente) => {
      return (
        String(cliente.Nombre || "").toLowerCase().includes(texto) ||
        String(cliente.Nit || "").toLowerCase().includes(texto) ||
        String(cliente.Telefono || "").toLowerCase().includes(texto) ||
        String(cliente.Correo || "").toLowerCase().includes(texto)
      );
    });

    renderTabla(filtrados);
  }

  try {
    const response = await api.get("/clientes");
    clientes = response.data.data || [];

    renderTabla(clientes);

    buscarCliente.addEventListener("input", aplicarFiltro);
    nuevoClienteBtn.addEventListener("click", () => abrirModalCliente());
  } catch (error) {
    container.innerHTML = `
      <div class="empty-state error">
        <span class="material-symbols-outlined">error</span>
        <h3>No se pudieron cargar los clientes</h3>
        <p>Verifica la ruta /api/clientes en el backend.</p>
      </div>
    `;
  }
}