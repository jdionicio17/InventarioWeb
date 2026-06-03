import api from "../api/api";
import { renderLayout } from "../components/layout";
import { exportCSV, exportPrintablePDF } from "../utils/export";

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export async function renderBackups() {
  const content = `
    <section class="toolbar-panel">
      <div class="filter-grid">
        <div class="input-icon clean">
          <span class="material-symbols-outlined">search</span>
          <input id="buscarBackup" type="text" placeholder="Buscar por tipo, estado, usuario o ruta" />
        </div>

        <button id="nuevoBackupBtn" class="primary-button">
          <span class="material-symbols-outlined">backup</span>
          Registrar backup
        </button>
      </div>
    </section>

    <section class="panel table-panel">
      <div class="panel-header">
        <div>
          <h3>Registro de respaldos</h3>
          <p>Historial administrativo de backups realizados.</p>
        </div>

        <div class="header-actions">
          <button id="exportBackupsPdfBtn" class="outline-button">
            <span class="material-symbols-outlined">picture_as_pdf</span>
            PDF
          </button>

          <button id="exportBackupsCsvBtn" class="outline-button">
            <span class="material-symbols-outlined">table_view</span>
            CSV
          </button>
        </div>
      </div>

      <div id="backupsContainer" class="table-scroll">
        <div class="loading-state">
          <span class="material-symbols-outlined">hourglass_empty</span>
          <p>Cargando backups...</p>
        </div>
      </div>
    </section>
  `;

  renderLayout({
    active: "Backups",
    title: "Backups",
    subtitle: "Consulta y registra respaldos administrativos de la base de datos.",
    content
  });

  const container = document.querySelector("#backupsContainer");
  const buscarBackup = document.querySelector("#buscarBackup");
  const nuevoBackupBtn = document.querySelector("#nuevoBackupBtn");

  let backups = [];

  function abrirModalBackup() {
    const modal = document.createElement("div");
    modal.className = "modal-backdrop";

    modal.innerHTML = `
      <div class="modal-card">
        <h3>Registrar backup</h3>

        <form id="backupForm" class="modal-form">
          <label>Tipo de backup</label>
          <select id="backupTipo">
            <option value="MANUAL">Manual</option>
            <option value="COMPLETO">Completo</option>
            <option value="DIFERENCIAL">Diferencial</option>
            <option value="AUTOMATICO">Automático</option>
          </select>

          <label>Ruta del archivo</label>
          <input id="backupRuta" placeholder="C:\\Backups\\InventarioWeb.bak" />

          <label>Usuario responsable</label>
          <input id="backupUsuario" value="Administrador" />

          <label>Estado</label>
          <select id="backupEstado">
            <option value="EXITOSO">Exitoso</option>
            <option value="FALLIDO">Fallido</option>
            <option value="PENDIENTE">Pendiente</option>
          </select>

          <label>Observación</label>
          <textarea id="backupObservacion" placeholder="Observación del respaldo..."></textarea>

          <div class="modal-actions">
            <button type="button" id="cerrarBackupModal" class="outline-button">Cancelar</button>
            <button type="submit" class="primary-button">Guardar registro</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    document.querySelector("#cerrarBackupModal").addEventListener("click", () => {
      modal.remove();
    });

    document.querySelector("#backupForm").addEventListener("submit", async (event) => {
      event.preventDefault();

      const payload = {
        tipoBackup: document.querySelector("#backupTipo").value,
        rutaArchivo: document.querySelector("#backupRuta").value.trim(),
        usuarioResponsable: document.querySelector("#backupUsuario").value.trim(),
        estado: document.querySelector("#backupEstado").value,
        observacion: document.querySelector("#backupObservacion").value.trim()
      };

      await api.post("/backups", payload);

      modal.remove();
      renderBackups();
    });
  }

  function renderTabla(lista) {
    if (lista.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">backup</span>
          <h3>No hay backups registrados</h3>
          <p>Registra un backup para iniciar el historial administrativo.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <table class="modern-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Fecha</th>
            <th>Tipo</th>
            <th>Base de datos</th>
            <th>Ruta</th>
            <th>Usuario</th>
            <th>Estado</th>
            <th>Observación</th>
          </tr>
        </thead>

        <tbody>
          ${lista.map((backup) => `
            <tr>
              <td class="code">#B-${backup.IdBackup}</td>
              <td>${formatDate(backup.FechaBackup)}</td>
              <td><span class="category-pill">${backup.TipoBackup}</span></td>
              <td>${backup.BaseDatos}</td>
              <td>${backup.RutaArchivo || "-"}</td>
              <td>${backup.UsuarioResponsable || "-"}</td>
              <td>
                <span class="status-badge ${backup.Estado === "EXITOSO" ? "success" : backup.Estado === "FALLIDO" ? "danger" : "warning"}">
                  <i></i>${backup.Estado}
                </span>
              </td>
              <td>${backup.Observacion || "-"}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="pagination-row">
        <p>Mostrando <strong>${lista.length}</strong> registros de backup</p>
      </div>
    `;
  }

  function aplicarFiltro() {
    const texto = buscarBackup.value.toLowerCase().trim();

    const filtrados = backups.filter((backup) => {
      return (
        String(backup.TipoBackup || "").toLowerCase().includes(texto) ||
        String(backup.Estado || "").toLowerCase().includes(texto) ||
        String(backup.UsuarioResponsable || "").toLowerCase().includes(texto) ||
        String(backup.RutaArchivo || "").toLowerCase().includes(texto)
      );
    });

    renderTabla(filtrados);
  }

  try {
    const response = await api.get("/backups");
    backups = response.data.data || [];

    renderTabla(backups);

    buscarBackup.addEventListener("input", aplicarFiltro);
    nuevoBackupBtn.addEventListener("click", abrirModalBackup);

    document.querySelector("#exportBackupsCsvBtn").addEventListener("click", () => {
      exportCSV("backups.csv", backups);
    });

    document.querySelector("#exportBackupsPdfBtn").addEventListener("click", () => {
      exportPrintablePDF("Registro de backups", container.innerHTML);
    });
  } catch (error) {
    container.innerHTML = `
      <div class="empty-state error">
        <span class="material-symbols-outlined">error</span>
        <h3>No se pudieron cargar los backups</h3>
        <p>Verifica la ruta /api/backups en el backend.</p>
      </div>
    `;
  }
}