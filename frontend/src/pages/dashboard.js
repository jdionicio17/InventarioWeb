import { renderLayout } from "../components/layout";

export function renderDashboard() {
    const content = `
    <section class="stats-grid">
      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon primary">
            <span class="material-symbols-outlined filled">inventory_2</span>
          </div>
          <span class="pill success">+12.5%</span>
        </div>
        <p>Total productos</p>
        <h3>1,248</h3>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon danger">
            <span class="material-symbols-outlined filled">warning</span>
          </div>
          <span class="pill danger">Crítico</span>
        </div>
        <p>Stock bajo</p>
        <h3>14</h3>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon secondary">
            <span class="material-symbols-outlined filled">payments</span>
          </div>
          <span class="pill success">+4.2%</span>
        </div>
        <p>Ventas del mes</p>
        <h3>Q42,910</h3>
      </article>

      <article class="metric-card">
        <div class="metric-top">
          <div class="metric-icon tertiary">
            <span class="material-symbols-outlined filled">groups</span>
          </div>
          <span class="pill neutral">Activo</span>
        </div>
        <p>Clientes</p>
        <h3>856</h3>
      </article>
    </section>

    <section class="dashboard-grid">
      <article class="panel wide">
        <div class="panel-header">
          <h3>Movimientos recientes</h3>
          <a href="#/inventario">Ver todos</a>
        </div>

        <div class="table-scroll">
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
              <tr>
                <td>
                  <div class="product-cell">
                    <div class="mini-icon"><span class="material-symbols-outlined">laptop_mac</span></div>
                    <span>MacBook Pro M2</span>
                  </div>
                </td>
                <td><span class="badge entry">Entrada</span></td>
                <td class="positive">+24</td>
                <td>Hace 2 minutos</td>
              </tr>

              <tr>
                <td>
                  <div class="product-cell">
                    <div class="mini-icon"><span class="material-symbols-outlined">smartphone</span></div>
                    <span>iPhone 15 Pro</span>
                  </div>
                </td>
                <td><span class="badge output">Salida</span></td>
                <td class="negative">-5</td>
                <td>Hace 15 minutos</td>
              </tr>

              <tr>
                <td>
                  <div class="product-cell">
                    <div class="mini-icon"><span class="material-symbols-outlined">headphones</span></div>
                    <span>Audífonos Pro</span>
                  </div>
                </td>
                <td><span class="badge output">Salida</span></td>
                <td class="negative">-2</td>
                <td>Hace 1 hora</td>
              </tr>
            </tbody>
          </table>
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
              Agregar producto
            </a>

            <a href="#/clientes" class="outline-button">
              <span class="material-symbols-outlined">person_add</span>
              Registrar cliente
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
              <strong>85%</strong>
              <span>Saludable</span>
            </div>
          </div>

          <div class="stock-list">
            <div>
              <span><i class="dot primary"></i> Disponible</span>
              <strong>1,060</strong>
            </div>

            <div>
              <span><i class="dot danger"></i> Stock bajo</span>
              <strong>188</strong>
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
}