import api from "../api/api";
import { renderLayout } from "../components/layout";

function formatoMoneda(valor) {
  return `Q${Number(valor || 0).toFixed(2)}`;
}

function badgeTipo(tipo) {
  if (tipo === "SALIDA") {
    return `<span class="badge output">Salida</span>`;
  }

  if (tipo === "AJUSTE") {
    return `<span class="status-badge warning"><i></i>Ajuste</span>`;
  }

  return `<span class="badge entry">Entrada</span>`;
}

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export async function renderDashboard() {
  const content = `
    <section id="statsGrid" class="stats-grid">
      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon primary">
            <span class="material-symbols-outlined filled">inventory_2</span>
          </div>
          <span class="pill neutral">Cargando</span>
        </div>
        <p>Total productos</p>
        <h3>...</h3>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon danger">
            <span class="material-symbols-outlined filled">warning</span>
          </div>
          <span class="pill neutral">Cargando</span>
        </div>
        <p>Stock bajo</p>
        <h3>...</h3>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon secondary">
            <span class="material-symbols-outlined filled">payments</span>
          </div>
          <span class="pill neutral">Cargando</span>
        </div>
        <p>Ventas del mes</p>
        <h3>...</h3>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon tertiary">
            <span class="material-symbols-outlined filled">groups</span>
          </div>
          <span class="pill neutral">Cargando</span>
        </div>
        <p>Clientes</p>
        <h3>...</h3>
      </article>
    </section>

    <section class="dashboard-grid">
      <article class="panel wide">
        <div class="panel-header">
          <h3>Movimientos recientes</h3>
          <a href="#/inventario">Ver todos</a>
        </div>

        <div id="dashboardMovimientos" class="table-scroll">
          <div class="loading-state">
            <span class="material-symbols-outlined">hourglass_empty</span>
            <p>Cargando movimientos...</p>
          </div>
        </div>
      </article>

      <aside class="dashboard-side">
        <article class="panel">
          <h3>Acciones rápidas</h3>

          <div class="quick-actions">
            <a href="#/ventas" class="primary-button">
              <span class="material-symbols-outlined">add_shopping_cart</span>
              Nueva venta
            </a>

            <a href="#/productos" class="secondary-button">
              <span class="material-symbols-outlined">add_box</span>
              Productos
            </a>

            <a href="#/clientes" class="outline-button">
              <span class="material-symbols-outlined">person_add</span>
              Clientes
            </a>

            <a href="#/compras" class="outline-button">
              <span class="material-symbols-outlined">shopping_cart</span>
              Compras
            </a>
          </div>
        </article>

        <article class="panel stock-panel">
          <h3>Estado del inventario</h3>

          <div class="stock-ring">
            <svg viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="58"></circle>
              <circle cx="70" cy="70" r="58" class="progress"></circle>
            </svg>

            <div>
              <strong id="stockPorcentaje">...</strong>
              <span>Saludable</span>
            </div>
          </div>

          <div class="stock-list">
            <div>
              <span><i class="dot primary"></i> Disponible</span>
              <strong id="stockDisponible">...</strong>
            </div>

            <div>
              <span><i class="dot danger"></i> Stock bajo</span>
              <strong id="stockBajoSide">...</strong>
            </div>
          </div>
        </article>
      </aside>
    </section>
  `;

  renderLayout({
    active: "Dashboard",
    title: "Dashboard general",
    subtitle: "Resumen administrativo de ventas, clientes, productos e inventario.",
    content
  });

  const statsGrid = document.querySelector("#statsGrid");
  const movimientosContainer = document.querySelector("#dashboardMovimientos");

  try {
    const [resumenResponse, movimientosResponse] = await Promise.all([
      api.get("/dashboard/resumen"),
      api.get("/dashboard/movimientos-recientes")
    ]);

    const resumen = resumenResponse.data.data || {};
    const movimientos = movimientosResponse.data.data || [];

    const totalProductos = Number(resumen.TotalProductos || 0);
    const stockBajo = Number(resumen.StockBajo || 0);
    const porcentaje = totalProductos > 0 ? Math.round(((totalProductos - stockBajo) / totalProductos) * 100) : 0;

    statsGrid.innerHTML = `
      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon primary">
            <span class="material-symbols-outlined filled">inventory_2</span>
          </div>
          <span class="pill neutral">BD</span>
        </div>
        <p>Total productos</p>
        <h3>${totalProductos}</h3>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon danger">
            <span class="material-symbols-outlined filled">warning</span>
          </div>
          <span class="pill danger">Crítico</span>
        </div>
        <p>Stock bajo</p>
        <h3>${stockBajo}</h3>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon secondary">
            <span class="material-symbols-outlined filled">payments</span>
          </div>
          <span class="pill success">Mes</span>
        </div>
        <p>Ventas del mes</p>
        <h3>${formatoMoneda(resumen.VentasMes)}</h3>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon tertiary">
            <span class="material-symbols-outlined filled">groups</span>
          </div>
          <span class="pill neutral">Activo</span>
        </div>
        <p>Clientes</p>
        <h3>${Number(resumen.TotalClientes || 0)}</h3>
      </article>
    `;

    document.querySelector("#stockPorcentaje").textContent = `${porcentaje}%`;
    document.querySelector("#stockDisponible").textContent = Number(resumen.StockDisponible || 0);
    document.querySelector("#stockBajoSide").textContent = stockBajo;

    if (movimientos.length === 0) {
      movimientosContainer.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">warehouse</span>
          <h3>No hay movimientos recientes</h3>
          <p>Cuando registres ventas, compras o ajustes, aparecerán aquí.</p>
        </div>
      `;
      return;
    }

    movimientosContainer.innerHTML = `
      <table class="modern-table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Tipo</th>
            <th>Cantidad</th>
            <th>Fecha</th>
          </tr>
        </thead>

        <tbody>
          ${movimientos.map((movimiento) => `
            <tr>
              <td>
                <div class="product-cell">
                  <div class="mini-icon">
                    <span class="material-symbols-outlined">inventory_2</span>
                  </div>
                  <div>
                    <strong>${movimiento.Producto}</strong>
                    <small>${movimiento.Codigo || "SIN-COD"}</small>
                  </div>
                </div>
              </td>

              <td>${badgeTipo(movimiento.TipoMovimiento)}</td>

              <td class="${movimiento.TipoMovimiento === "SALIDA" ? "negative" : "positive"}">
                ${movimiento.TipoMovimiento === "SALIDA" ? "-" : "+"}${movimiento.Cantidad}
              </td>

              <td>${formatDate(movimiento.FechaMovimiento)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  } catch (error) {
    statsGrid.innerHTML = `
      <article class="metric-card">
        <p>Error</p>
        <h3>No se pudo cargar</h3>
      </article>
    `;

    movimientosContainer.innerHTML = `
      <div class="empty-state error">
        <span class="material-symbols-outlined">error</span>
        <h3>No se pudo cargar el dashboard</h3>
        <p>Verifica que el backend tenga las rutas /api/dashboard/resumen y /api/dashboard/movimientos-recientes.</p>
      </div>
    `;
  }
}