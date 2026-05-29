import { renderLayout } from "../components/layout";

export function renderVentas() {
    const content = `
    <section class="sales-grid">
      <div class="sales-left">
        <article class="panel">
          <div class="panel-header">
            <div>
              <h3>Información del cliente</h3>
              <p>Selecciona el cliente asociado a esta venta.</p>
            </div>

            <button class="outline-button">
              <span class="material-symbols-outlined">add_circle</span>
              Nuevo cliente
            </button>
          </div>

          <div class="form-grid two">
            <div class="form-group">
              <label>Cliente</label>
              <select>
                <option>Consumidor final</option>
                <option>TechNova Solutions</option>
                <option>Global Retail Partners</option>
              </select>
            </div>

            <div class="form-group">
              <label>Fecha de venta</label>
              <input type="date" />
            </div>
          </div>
        </article>

        <article class="panel">
          <div class="panel-header">
            <div>
              <h3>Agregar productos</h3>
              <p>Busca por nombre, código o lector de barras.</p>
            </div>
          </div>

          <div class="input-icon clean big">
            <span class="material-symbols-outlined">barcode_scanner</span>
            <input type="text" placeholder="Buscar producto por nombre, SKU o código..." />
            <kbd>F2</kbd>
          </div>

          <div class="product-suggestions">
            <div class="suggestion-card">
              <div class="mini-icon"><span class="material-symbols-outlined">laptop_mac</span></div>
              <div>
                <strong>MacBook Pro M2 - 14"</strong>
                <span>SKU: MB-14-M2-01 · Stock: 12</span>
              </div>
              <span class="material-symbols-outlined add-icon">add_circle</span>
            </div>

            <div class="suggestion-card disabled">
              <div class="mini-icon"><span class="material-symbols-outlined">smartphone</span></div>
              <div>
                <strong>iPhone 15 Pro Max</strong>
                <span>Agotado</span>
              </div>
              <span class="material-symbols-outlined danger-text">error</span>
            </div>
          </div>
        </article>

        <article class="panel table-panel">
          <div class="panel-header">
            <h3>Detalle de venta</h3>
          </div>

          <div class="table-scroll">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td>
                    <strong>Dell XPS 13 Laptop</strong>
                    <small>DELL-XPS-13-9310</small>
                  </td>

                  <td>
                    <div class="qty-control">
                      <button>-</button>
                      <input type="number" value="1" />
                      <button>+</button>
                    </div>
                  </td>

                  <td>Q1,299.00</td>
                  <td class="primary-text">Q1,299.00</td>

                  <td class="right">
                    <button class="table-icon danger">
                      <span class="material-symbols-outlined">delete</span>
                    </button>
                  </td>
                </tr>

                <tr class="warning-row">
                  <td>
                    <strong>Sony WH-1000XM5</strong>
                    <small>SONY-XM5-BLK</small>
                    <span class="line-warning">
                      <span class="material-symbols-outlined">warning</span>
                      Solo hay 2 unidades disponibles
                    </span>
                  </td>

                  <td>
                    <div class="qty-control danger">
                      <button>-</button>
                      <input type="number" value="5" />
                      <button>+</button>
                    </div>
                  </td>

                  <td>Q349.00</td>
                  <td class="primary-text">Q1,745.00</td>

                  <td class="right">
                    <button class="table-icon danger">
                      <span class="material-symbols-outlined">delete</span>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
      </div>

      <aside class="sales-summary">
        <article class="panel summary-panel">
          <h3>Resumen de venta</h3>

          <div class="summary-lines">
            <div>
              <span>Subtotal</span>
              <strong>Q3,044.00</strong>
            </div>

            <div>
              <span>Impuesto</span>
              <strong>Q243.52</strong>
            </div>

            <div class="form-group">
              <label>Descuento</label>
              <div class="inline-input">
                <input type="text" placeholder="Código o monto" />
                <button>Aplicar</button>
              </div>
            </div>

            <div class="total-line">
              <span>Total a pagar</span>
              <strong>Q3,287.52</strong>
            </div>
          </div>

          <button class="primary-button full large">
            <span class="material-symbols-outlined">check_circle</span>
            Completar venta
          </button>

          <div class="split-actions">
            <button class="outline-button">
              <span class="material-symbols-outlined">drafts</span>
              Borrador
            </button>

            <button class="outline-button danger">
              <span class="material-symbols-outlined">cancel</span>
              Cancelar
            </button>
          </div>

          <div class="payment-methods">
            <button class="active">
              <span class="material-symbols-outlined">payments</span>
              Efectivo
            </button>

            <button>
              <span class="material-symbols-outlined">credit_card</span>
              Tarjeta
            </button>

            <button>
              <span class="material-symbols-outlined">account_balance_wallet</span>
              Crédito
            </button>
          </div>
        </article>

        <article class="panel note-panel">
          <div>
            <span class="material-symbols-outlined">sticky_note_2</span>
            <strong>Nota interna</strong>
          </div>

          <textarea placeholder="Agrega una nota privada para esta venta..."></textarea>
        </article>
      </aside>
    </section>
  `;

    renderLayout({
        active: "Ventas",
        title: "Registrar venta",
        subtitle: "Crea una venta, agrega productos y descuenta inventario automáticamente.",
        content
    });
}