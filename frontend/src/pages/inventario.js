import api from "../api/api";
import { renderLayout } from "../components/layout";
import { exportCSV, exportPrintablePDF } from "../utils/export";

function formatDate(value) {
  if (!value) return "Sin fecha";

  return new Date(value).toLocaleString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function badgeTipo(tipo) {
  if (tipo === "SALIDA") {
    return `<span class="badge output">Salida</span>`;
  }

  if (tipo === "AJUSTE") {
    return `<span class="status-badge warning"><i></i>Ajuste</span>`;
  }

  if (tipo === "DEVOLUCION") {
    return `<span class="badge entry">Devolución</span>`;
  }

  return `<span class="badge entry">Entrada</span>`;
}

export async function renderInventario() {
  const content = `
    <section class="toolbar-panel">
      <div class="filter-grid inventory">
        <div class="form-group">
          <label>Buscar</label>
          <input id="buscarMovimiento" type="text" placeholder="Producto, código o referencia" />
        </div>

        <div class="form-group">
          <label>Tipo de movimiento</label>
          <select id="tipoMovimientoFiltro">
            <option value="">Todos</option>
            <option value="ENTRADA">Entrada</option>
            <option value="SALIDA">Salida</option>
            <option value="AJUSTE">Ajuste manual</option>
            <option value="DEVOLUCION">Devolución</option>
          </select>
        </div>

        <div class="form-group">
          <label>Orden</label>
          <select id="ordenMovimientoFiltro">
            <option value="desc">Más recientes</option>
            <option value="asc">Más antiguos</option>
          </select>
        </div>

        <button id="btnAplicarInventario" class="secondary-button end">
          <span class="material-symbols-outlined">filter_alt</span>
          Aplicar filtros
        </button>
      </div>
    </section>

    <section class="panel table-panel">
      <div class="panel-header">
        <div>
          <h3>Historial de movimientos</h3>
          <p>Auditoría de entradas, salidas y ajustes de stock.</p>
        </div>

        <div class="header-actions">
          <button id="exportInventarioPdfBtn" class="outline-button">
            <span class="material-symbols-outlined">picture_as_pdf</span>
            PDF
          </button>

          <button id="exportInventarioCsvBtn" class="outline-button">
            <span class="material-symbols-outlined">table_view</span>
            CSV
          </button>

          <button id="nuevoAjusteBtn" class="primary-button">
            <span class="material-symbols-outlined">add</span>
            Nuevo ajuste
          </button>
        </div>
      </div>

      <div id="movimientosContainer" class="table-scroll">
        <div class="loading-state">
          <span class="material-symbols-outlined">hourglass_empty</span>
          <p>Cargando movimientos...</p>
        </div>
      </div>
    </section>

    <section id="resumenInventario" class="movement-summary"></section>
  `;

  renderLayout({
    active: "Inventario",
    title: "Movimientos de inventario",
    subtitle: "Consulta entradas, salidas, ajustes y auditoría general de stock.",
    content
  });

  const movimientosContainer = document.querySelector("#movimientosContainer");
  const resumenInventario = document.querySelector("#resumenInventario");
  const buscarMovimiento = document.querySelector("#buscarMovimiento");
  const tipoMovimientoFiltro = document.querySelector("#tipoMovimientoFiltro");
  const ordenMovimientoFiltro = document.querySelector("#ordenMovimientoFiltro");

  let movimientos = [];
  let productos = [];

  function renderResumen(resumen) {
    const entradas = Number(resumen.TotalEntradas || 0);
    const salidas = Number(resumen.TotalSalidas || 0);
    const neto = Number(resumen.FlujoNeto || 0);

    resumenInventario.innerHTML = `
      <article>
        <div class="summary-icon primary">
          <span class="material-symbols-outlined">trending_up</span>
        </div>

        <div>
          <p>Entradas del mes</p>
          <h3>+${entradas} unidades</h3>
          <span class="positive">Movimientos de entrada</span>
        </div>
      </article>

      <article>
        <div class="summary-icon danger">
          <span class="material-symbols-outlined">trending_down</span>
        </div>

        <div>
          <p>Salidas del mes</p>
          <h3>-${salidas} unidades</h3>
          <span class="negative">Movimientos de salida</span>
        </div>
      </article>

      <article>
        <div class="summary-icon secondary">
          <span class="material-symbols-outlined">sync_alt</span>
        </div>

        <div>
          <p>Flujo neto</p>
          <h3>${neto >= 0 ? "+" : ""}${neto} unidades</h3>
          <span>${neto >= 0 ? "Inventario saludable" : "Revisar inventario"}</span>
        </div>
      </article>
    `;
  }

  function renderTabla(lista) {
    if (lista.length === 0) {
      movimientosContainer.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">warehouse</span>
          <h3>No hay movimientos registrados</h3>
          <p>Los movimientos aparecerán cuando registres compras, ventas o ajustes.</p>
        </div>
      `;
      return;
    }

    movimientosContainer.innerHTML = `
      <table class="modern-table">
        <thead>
          <tr>
            <th>Movimiento</th>
            <th>Producto</th>
            <th>Tipo</th>
            <th>Cantidad</th>
            <th>Anterior</th>
            <th>Nuevo stock</th>
            <th>Responsable</th>
            <th>Fecha</th>
          </tr>
        </thead>

        <tbody>
          ${lista.map((movimiento) => `
            <tr>
              <td class="code">#MV-${movimiento.IdMovimiento}</td>

              <td>
                <div class="product-cell">
                  <div class="mini-icon">
                    <span class="material-symbols-outlined">inventory_2</span>
                  </div>

                  <div>
                    <strong>${movimiento.Producto || "Producto"}</strong>
                    <small>${movimiento.Codigo || "SIN-COD"}</small>
                  </div>
                </div>
              </td>

              <td>${badgeTipo(movimiento.TipoMovimiento)}</td>

              <td class="${movimiento.TipoMovimiento === "SALIDA" ? "negative" : "positive"}">
                ${movimiento.TipoMovimiento === "SALIDA" ? "-" : "+"}${movimiento.Cantidad}
              </td>

              <td>${movimiento.StockAnterior ?? "-"}</td>
              <td><strong>${movimiento.StockNuevo ?? "-"}</strong></td>

              <td>
                <span class="user-mini">${String(movimiento.UsuarioResponsable || "AD").substring(0, 2).toUpperCase()}</span>
                ${movimiento.UsuarioResponsable || "Sistema"}
              </td>

              <td>${formatDate(movimiento.FechaMovimiento)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="pagination-row">
        <p>Mostrando <strong>${lista.length}</strong> movimientos</p>
      </div>
    `;
  }

  function aplicarFiltros() {
    const texto = buscarMovimiento.value.toLowerCase().trim();
    const tipo = tipoMovimientoFiltro.value;
    const orden = ordenMovimientoFiltro.value;

    let filtrados = movimientos.filter((movimiento) => {
      const producto = String(movimiento.Producto || "").toLowerCase();
      const codigo = String(movimiento.Codigo || "").toLowerCase();
      const referencia = String(movimiento.Referencia || "").toLowerCase();

      const coincideTexto = !texto || producto.includes(texto) || codigo.includes(texto) || referencia.includes(texto);
      const coincideTipo = !tipo || movimiento.TipoMovimiento === tipo;

      return coincideTexto && coincideTipo;
    });

    filtrados = filtrados.sort((a, b) => {
      const fechaA = new Date(a.FechaMovimiento).getTime();
      const fechaB = new Date(b.FechaMovimiento).getTime();

      return orden === "asc" ? fechaA - fechaB : fechaB - fechaA;
    });

    renderTabla(filtrados);
  }

  function abrirModalAjuste() {
    const modal = document.createElement("div");
    modal.className = "modal-backdrop";

    modal.innerHTML = `
      <div class="modal-card">
        <h3>Nuevo ajuste de inventario</h3>

        <form id="ajusteForm" class="modal-form">
          <label>Producto</label>
          <select id="ajusteProducto" required>
            ${productos.map((producto) => `
              <option value="${producto.IdProducto}">
                ${producto.Nombre} - Stock actual: ${producto.StockActual}
              </option>
            `).join("")}
          </select>

          <label>Tipo de ajuste</label>
          <select id="ajusteTipo" required>
            <option value="ENTRADA">Entrada</option>
            <option value="SALIDA">Salida</option>
            <option value="AJUSTE">Ajuste manual</option>
          </select>

          <label>Cantidad</label>
          <input id="ajusteCantidad" type="number" min="1" value="1" required />

          <label>Observación</label>
          <textarea id="ajusteObservacion" placeholder="Motivo del ajuste..."></textarea>

          <div class="modal-actions">
            <button type="button" id="cerrarAjusteModal" class="outline-button">Cancelar</button>
            <button type="submit" class="primary-button">Guardar ajuste</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    document.querySelector("#cerrarAjusteModal").addEventListener("click", () => {
      modal.remove();
    });

    document.querySelector("#ajusteForm").addEventListener("submit", async (event) => {
      event.preventDefault();

      const payload = {
        idProducto: Number(document.querySelector("#ajusteProducto").value),
        tipoMovimiento: document.querySelector("#ajusteTipo").value,
        cantidad: Number(document.querySelector("#ajusteCantidad").value),
        observacion: document.querySelector("#ajusteObservacion").value.trim()
      };

      await api.post("/inventario/ajuste", payload);

      modal.remove();
      await cargarDatos();
    });
  }

  async function cargarDatos() {
    const [movimientosResponse, resumenResponse, productosResponse] = await Promise.all([
      api.get("/inventario/movimientos"),
      api.get("/inventario/resumen"),
      api.get("/productos")
    ]);

    movimientos = movimientosResponse.data.data || [];
    productos = productosResponse.data.data || [];

    renderTabla(movimientos);
    renderResumen(resumenResponse.data.data || {});
  }

  try {
    await cargarDatos();

    buscarMovimiento.addEventListener("input", aplicarFiltros);
    tipoMovimientoFiltro.addEventListener("change", aplicarFiltros);
    ordenMovimientoFiltro.addEventListener("change", aplicarFiltros);
    document.querySelector("#btnAplicarInventario").addEventListener("click", aplicarFiltros);

    document.querySelector("#exportInventarioCsvBtn").addEventListener("click", () => {
      exportCSV("movimientos_inventario.csv", movimientos);
    });

    document.querySelector("#exportInventarioPdfBtn").addEventListener("click", () => {
      exportPrintablePDF("Movimientos de inventario", movimientosContainer.innerHTML);
    });

    document.querySelector("#nuevoAjusteBtn").addEventListener("click", abrirModalAjuste);
  } catch (error) {
    movimientosContainer.innerHTML = `
      <div class="empty-state error">
        <span class="material-symbols-outlined">error</span>
        <h3>No se pudieron cargar los movimientos</h3>
        <p>Verifica que existan las rutas /api/inventario/movimientos, /api/inventario/resumen y /api/inventario/ajuste.</p>
      </div>
    `;

    resumenInventario.innerHTML = "";
  }
}