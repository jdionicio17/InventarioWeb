import { renderLayout } from "../components/layout";

export function renderInventario() {
    const content = `
    <section class="toolbar-panel">
      <div class="filter-grid inventory">
        <div class="form-group">
          <label>Rango de fechas</label>
          <select>
            <option>Últimos 30 días</option>
            <option>Este trimestre</option>
            <option>Últimos 6 meses</option>
          </select>
        </div>

        <div class="form-group">
          <label>Tipo de movimiento</label>
          <select>
            <option>Todos</option>
            <option>Entrada</option>
            <option>Salida</option>
            <option>Ajuste manual</option>
          </select>
        </div>

        <div class="form-group">
          <label>Categoría</label>
          <select>
            <option>Todas las categorías</option>
            <option>Electrónica</option>
            <option>Computadoras</option>
            <option>Accesorios</option>
          </select>
        </div>

        <button class="secondary-button end">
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
          <button class="outline-button">
            <span class="material-symbols-outlined">picture_as_pdf</span>
            PDF
          </button>

          <button class="outline-button">
            <span class="material-symbols-outlined">table_view</span>
            CSV
          </button>

          <button class="primary-button">
            <span class="material-symbols-outlined">add</span>
            Nuevo ajuste
          </button>
        </div>
      </div>

      <div class="table-scroll">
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
            <tr>
              <td class="code">#MV-92841</td>
              <td>
                <div class="product-cell">
                  <div class="mini-icon"><span class="material-symbols-outlined">laptop_mac</span></div>
                  <div>
                    <strong>MacBook Pro 16"</strong>
                    <small>SKU: LAP-MBP-16</small>
                  </div>
                </div>
              </td>
              <td><span class="badge entry">Entrada por compra</span></td>
              <td class="positive">+25</td>
              <td>140</td>
              <td><strong>165</strong></td>
              <td><span class="user-mini">JD</span> Jane Doe</td>
              <td>24/10/2026 · 14:20</td>
            </tr>

            <tr>
              <td class="code">#MV-92839</td>
              <td>
                <div class="product-cell">
                  <div class="mini-icon"><span class="material-symbols-outlined">smartphone</span></div>
                  <div>
                    <strong>iPhone 15 Pro</strong>
                    <small>SKU: PHN-IP15-P</small>
                  </div>
                </div>
              </td>
              <td><span class="badge output">Salida por venta</span></td>
              <td class="negative">-12</td>
              <td>85</td>
              <td><strong>73</strong></td>
              <td><span class="user-mini secondary">MS</span> Mark Smith</td>
              <td>24/10/2026 · 12:45</td>
            </tr>

            <tr>
              <td class="code">#MV-92835</td>
              <td>
                <div class="product-cell">
                  <div class="mini-icon"><span class="material-symbols-outlined">headphones</span></div>
                  <div>
                    <strong>AirPods Max</strong>
                    <small>SKU: AUD-APM-01</small>
                  </div>
                </div>
              </td>
              <td><span class="badge entry">Devolución a stock</span></td>
              <td class="positive">+2</td>
              <td>14</td>
              <td><strong>16</strong></td>
              <td><span class="user-mini">AS</span> Alex Sterling</td>
              <td>24/10/2026 · 09:12</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination-row">
        <p>Mostrando 1 a 10 de 1,248 movimientos</p>

        <div>
          <button disabled><span class="material-symbols-outlined">chevron_left</span></button>
          <button class="active">1</button>
          <button>2</button>
          <button>3</button>
          <button><span class="material-symbols-outlined">chevron_right</span></button>
        </div>
      </div>
    </section>

    <section class="movement-summary">
      <article>
        <div class="summary-icon primary">
          <span class="material-symbols-outlined">trending_up</span>
        </div>

        <div>
          <p>Entradas del mes</p>
          <h3>+1,420 unidades</h3>
          <span class="positive">12.5% de aumento</span>
        </div>
      </article>

      <article>
        <div class="summary-icon danger">
          <span class="material-symbols-outlined">trending_down</span>
        </div>

        <div>
          <p>Salidas del mes</p>
          <h3>-842 unidades</h3>
          <span class="negative">5.2% de disminución</span>
        </div>
      </article>

      <article>
        <div class="summary-icon secondary">
          <span class="material-symbols-outlined">sync_alt</span>
        </div>

        <div>
          <p>Flujo neto</p>
          <h3>+578 unidades</h3>
          <span>Inventario saludable</span>
        </div>
      </article>
    </section>
  `;

    renderLayout({
        active: "Inventario",
        title: "Movimientos de inventario",
        subtitle: "Consulta entradas, salidas, ajustes y auditoría general de stock.",
        content
    });
}