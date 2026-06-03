import api from "../api/api";
import { renderLayout } from "../components/layout";
import { exportCSV, exportPrintablePDF } from "../utils/export";

function formatoMoneda(valor) {
  return `Q${Number(valor || 0).toFixed(2)}`;
}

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

export async function renderVentas() {
  const content = `
    <section class="sales-grid">
      <div class="sales-left">
        <article class="panel">
          <div class="panel-header">
            <div>
              <h3>Información del cliente</h3>
              <p>Selecciona el cliente asociado a esta venta.</p>
            </div>
          </div>

          <div class="form-grid two">
            <div class="form-group">
              <label>Cliente</label>
              <select id="clienteSelect">
                <option value="">Cargando clientes...</option>
              </select>
            </div>

            <div class="form-group">
              <label>Fecha de venta</label>
              <input id="fechaVenta" type="date" />
            </div>
          </div>
        </article>

        <article class="panel">
          <div class="panel-header">
            <div>
              <h3>Agregar productos</h3>
              <p>Busca por nombre o código. El espacio es más compacto.</p>
            </div>
          </div>

          <div class="input-icon clean big">
            <span class="material-symbols-outlined">barcode_scanner</span>
            <input id="buscarVentaProducto" type="text" placeholder="Buscar producto por nombre o código..." />
            <kbd>F2</kbd>
          </div>

          <div id="productSuggestions" class="product-suggestions compact"></div>
        </article>

        <article class="panel table-panel">
          <div class="panel-header">
            <h3>Detalle de venta</h3>
          </div>

          <div id="detalleVentaContainer" class="table-scroll"></div>
        </article>

        <article class="panel table-panel">
          <div class="panel-header">
            <div>
              <h3>Ventas realizadas</h3>
              <p>Historial de ventas registradas en la base de datos.</p>
            </div>

            <div class="header-actions">
              <button id="exportVentasCsvBtn" class="outline-button">
                <span class="material-symbols-outlined">table_view</span>
                CSV
              </button>

              <button id="exportVentasPdfBtn" class="outline-button">
                <span class="material-symbols-outlined">picture_as_pdf</span>
                PDF
              </button>
            </div>
          </div>

          <div class="toolbar-panel inner">
            <div class="input-icon clean">
              <span class="material-symbols-outlined">search</span>
              <input id="buscarVentaHistorial" type="text" placeholder="Buscar venta por cliente o estado" />
            </div>
          </div>

          <div id="ventasHistorialContainer" class="table-scroll"></div>
        </article>
      </div>

      <aside class="sales-summary">
        <article class="panel summary-panel">
          <h3>Resumen de venta</h3>

          <div class="summary-lines">
            <div>
              <span>Subtotal</span>
              <strong id="subtotalVenta">Q0.00</strong>
            </div>

            <div>
              <span>Impuesto</span>
              <strong id="impuestoVenta">Q0.00</strong>
            </div>

            <div class="form-group">
              <label>Descuento</label>
              <div class="inline-input">
                <input id="descuentoVenta" type="number" min="0" value="0" placeholder="Monto" />
                <button id="aplicarDescuento" type="button">Aplicar</button>
              </div>
            </div>

            <div class="total-line">
              <span>Total a pagar</span>
              <strong id="totalVenta">Q0.00</strong>
            </div>
          </div>

          <button id="completarVentaBtn" class="primary-button full large" type="button">
            <span class="material-symbols-outlined">check_circle</span>
            Completar venta
          </button>

          <p id="ventaMessage" class="form-message"></p>

          <div class="split-actions">
            <button id="limpiarVentaBtn" class="outline-button" type="button">
              <span class="material-symbols-outlined">drafts</span>
              Limpiar
            </button>

            <button id="cancelarVentaBtn" class="outline-button danger" type="button">
              <span class="material-symbols-outlined">cancel</span>
              Cancelar
            </button>
          </div>

          <div class="payment-methods">
            <button class="active" type="button">
              <span class="material-symbols-outlined">payments</span>
              Efectivo
            </button>

            <button type="button">
              <span class="material-symbols-outlined">credit_card</span>
              Tarjeta
            </button>

            <button type="button">
              <span class="material-symbols-outlined">account_balance_wallet</span>
              Crédito
            </button>
          </div>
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

  const clienteSelect = document.querySelector("#clienteSelect");
  const fechaVenta = document.querySelector("#fechaVenta");
  const buscarProducto = document.querySelector("#buscarVentaProducto");
  const productSuggestions = document.querySelector("#productSuggestions");
  const detalleContainer = document.querySelector("#detalleVentaContainer");
  const subtotalVenta = document.querySelector("#subtotalVenta");
  const impuestoVenta = document.querySelector("#impuestoVenta");
  const totalVenta = document.querySelector("#totalVenta");
  const descuentoVenta = document.querySelector("#descuentoVenta");
  const ventaMessage = document.querySelector("#ventaMessage");
  const ventasHistorialContainer = document.querySelector("#ventasHistorialContainer");
  const buscarVentaHistorial = document.querySelector("#buscarVentaHistorial");

  let productos = [];
  let clientes = [];
  let ventas = [];
  let carrito = [];

  fechaVenta.valueAsDate = new Date();

  function calcularResumen() {
    const subtotal = carrito.reduce((acc, item) => {
      return acc + Number(item.PrecioVenta) * Number(item.cantidad);
    }, 0);

    const impuesto = 0;
    const descuento = Number(descuentoVenta.value || 0);
    const total = Math.max(subtotal + impuesto - descuento, 0);

    subtotalVenta.textContent = formatoMoneda(subtotal);
    impuestoVenta.textContent = formatoMoneda(impuesto);
    totalVenta.textContent = formatoMoneda(total);
  }

  function renderDetalle() {
    if (carrito.length === 0) {
      detalleContainer.innerHTML = `
        <div class="empty-state small">
          <span class="material-symbols-outlined">shopping_cart_checkout</span>
          <h3>No hay productos agregados</h3>
          <p>Busca un producto y agrégalo a la venta.</p>
        </div>
      `;

      calcularResumen();
      return;
    }

    detalleContainer.innerHTML = `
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
          ${carrito.map((item) => {
            const subtotal = Number(item.PrecioVenta) * Number(item.cantidad);
            const stockInsuficiente = Number(item.cantidad) > Number(item.StockActual);

            return `
              <tr class="${stockInsuficiente ? "warning-row" : ""}">
                <td>
                  <strong>${item.Nombre}</strong>
                  <small>${item.Codigo}</small>
                  ${stockInsuficiente ? `
                    <span class="line-warning">
                      <span class="material-symbols-outlined">warning</span>
                      Stock insuficiente. Disponible: ${item.StockActual}
                    </span>
                  ` : ""}
                </td>

                <td>
                  <div class="qty-control ${stockInsuficiente ? "danger" : ""}">
                    <button type="button" data-action="decrease" data-id="${item.IdProducto}">-</button>
                    <input type="number" min="1" value="${item.cantidad}" data-action="change" data-id="${item.IdProducto}" />
                    <button type="button" data-action="increase" data-id="${item.IdProducto}">+</button>
                  </div>
                </td>

                <td>${formatoMoneda(item.PrecioVenta)}</td>
                <td class="primary-text">${formatoMoneda(subtotal)}</td>

                <td class="right">
                  <button class="table-icon danger" type="button" data-action="remove" data-id="${item.IdProducto}">
                    <span class="material-symbols-outlined">delete</span>
                  </button>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    `;

    calcularResumen();

    detalleContainer.querySelectorAll("[data-action]").forEach((element) => {
      element.addEventListener("click", () => {
        const action = element.dataset.action;
        const id = Number(element.dataset.id);
        const item = carrito.find((producto) => Number(producto.IdProducto) === id);

        if (!item) return;

        if (action === "increase") {
          item.cantidad += 1;
        }

        if (action === "decrease") {
          item.cantidad = Math.max(1, item.cantidad - 1);
        }

        if (action === "remove") {
          carrito = carrito.filter((producto) => Number(producto.IdProducto) !== id);
        }

        renderDetalle();
      });
    });

    detalleContainer.querySelectorAll('input[data-action="change"]').forEach((input) => {
      input.addEventListener("change", () => {
        const id = Number(input.dataset.id);
        const item = carrito.find((producto) => Number(producto.IdProducto) === id);

        if (!item) return;

        item.cantidad = Math.max(1, Number(input.value || 1));
        renderDetalle();
      });
    });
  }

  function agregarProducto(producto) {
    if (Number(producto.StockActual || 0) <= 0) {
      ventaMessage.textContent = "No puedes agregar un producto agotado.";
      return;
    }

    const existente = carrito.find((item) => Number(item.IdProducto) === Number(producto.IdProducto));

    if (existente) {
      existente.cantidad += 1;
    } else {
      carrito.push({
        ...producto,
        cantidad: 1
      });
    }

    ventaMessage.textContent = "";
    renderDetalle();
  }

  function renderSugerencias(lista) {
    const sugerencias = lista.slice(0, 8);

    if (sugerencias.length === 0) {
      productSuggestions.innerHTML = `
        <div class="empty-state small">
          <span class="material-symbols-outlined">search_off</span>
          <h3>No hay productos</h3>
          <p>Prueba con otro nombre o código.</p>
        </div>
      `;
      return;
    }

    productSuggestions.innerHTML = sugerencias.map((producto) => {
      const agotado = Number(producto.StockActual || 0) <= 0;

      return `
        <div class="suggestion-card compact ${agotado ? "disabled" : ""}" data-id="${producto.IdProducto}">
          <div class="mini-icon">
            <span class="material-symbols-outlined">inventory_2</span>
          </div>

          <div>
            <strong>${producto.Nombre}</strong>
            <span>${producto.Codigo} · Stock: ${producto.StockActual} · ${formatoMoneda(producto.PrecioVenta)}</span>
          </div>

          <span class="material-symbols-outlined ${agotado ? "danger-text" : "add-icon"}">
            ${agotado ? "error" : "add_circle"}
          </span>
        </div>
      `;
    }).join("");

    productSuggestions.querySelectorAll(".suggestion-card").forEach((card) => {
      card.addEventListener("click", () => {
        const producto = productos.find((item) => Number(item.IdProducto) === Number(card.dataset.id));

        if (producto) {
          agregarProducto(producto);
        }
      });
    });
  }

  function filtrarProductos() {
    const texto = buscarProducto.value.toLowerCase().trim();

    const filtrados = productos.filter((producto) => {
      const nombre = String(producto.Nombre || "").toLowerCase();
      const codigo = String(producto.Codigo || "").toLowerCase();

      return nombre.includes(texto) || codigo.includes(texto);
    });

    renderSugerencias(filtrados);
  }

  function renderVentasHistorial(lista) {
    if (lista.length === 0) {
      ventasHistorialContainer.innerHTML = `
        <div class="empty-state small">
          <span class="material-symbols-outlined">receipt_long</span>
          <h3>No hay ventas registradas</h3>
          <p>Cuando completes ventas, aparecerán aquí.</p>
        </div>
      `;
      return;
    }

    ventasHistorialContainer.innerHTML = `
      <table class="modern-table">
        <thead>
          <tr>
            <th>Venta</th>
            <th>Cliente</th>
            <th>Fecha</th>
            <th>Total</th>
            <th>Estado</th>
          </tr>
        </thead>

        <tbody>
          ${lista.map((venta) => `
            <tr>
              <td class="code">#V-${venta.IdVenta}</td>
              <td>${venta.Cliente || "Cliente"}</td>
              <td>${formatDate(venta.FechaVenta)}</td>
              <td class="primary-text">${formatoMoneda(venta.Total)}</td>
              <td>
                <span class="status-badge ${venta.Estado ? "success" : "danger"}">
                  <i></i>${venta.Estado ? "Activa" : "Anulada"}
                </span>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  function filtrarVentasHistorial() {
    const texto = buscarVentaHistorial.value.toLowerCase().trim();

    const filtradas = ventas.filter((venta) => {
      return (
        String(venta.Cliente || "").toLowerCase().includes(texto) ||
        String(venta.IdVenta || "").includes(texto)
      );
    });

    renderVentasHistorial(filtradas);
  }

  async function cargarDatos() {
    const [clientesResponse, productosResponse, ventasResponse] = await Promise.all([
      api.get("/clientes"),
      api.get("/productos"),
      api.get("/ventas")
    ]);

    clientes = clientesResponse.data.data || [];
    productos = productosResponse.data.data || [];
    ventas = ventasResponse.data.data || [];

    clienteSelect.innerHTML = clientes.map((cliente) => `
      <option value="${cliente.IdCliente}">${cliente.Nombre} - ${cliente.Nit || "CF"}</option>
    `).join("");

    renderSugerencias(productos);
    renderDetalle();
    renderVentasHistorial(ventas);
  }

  try {
    await cargarDatos();

    buscarProducto.addEventListener("input", filtrarProductos);
    descuentoVenta.addEventListener("input", calcularResumen);
    buscarVentaHistorial.addEventListener("input", filtrarVentasHistorial);

    document.querySelector("#aplicarDescuento").addEventListener("click", calcularResumen);

    document.querySelector("#limpiarVentaBtn").addEventListener("click", () => {
      carrito = [];
      descuentoVenta.value = 0;
      ventaMessage.textContent = "";
      renderDetalle();
    });

    document.querySelector("#cancelarVentaBtn").addEventListener("click", () => {
      carrito = [];
      descuentoVenta.value = 0;
      ventaMessage.textContent = "";
      renderDetalle();
    });

    document.querySelector("#exportVentasCsvBtn").addEventListener("click", () => {
      exportCSV("ventas.csv", ventas);
    });

    document.querySelector("#exportVentasPdfBtn").addEventListener("click", () => {
      exportPrintablePDF("Ventas realizadas", ventasHistorialContainer.innerHTML);
    });

    document.querySelector("#completarVentaBtn").addEventListener("click", async () => {
      ventaMessage.textContent = "";

      if (!clienteSelect.value) {
        ventaMessage.textContent = "Selecciona un cliente.";
        return;
      }

      if (carrito.length === 0) {
        ventaMessage.textContent = "Agrega al menos un producto.";
        return;
      }

      const hayStockInsuficiente = carrito.some((item) => Number(item.cantidad) > Number(item.StockActual));

      if (hayStockInsuficiente) {
        ventaMessage.textContent = "Hay productos con stock insuficiente.";
        return;
      }

      try {
        const payload = {
          idCliente: Number(clienteSelect.value),
          productos: carrito.map((item) => ({
            idProducto: Number(item.IdProducto),
            cantidad: Number(item.cantidad)
          }))
        };

        const response = await api.post("/ventas", payload);

        ventaMessage.style.color = "var(--success)";
        ventaMessage.textContent = response.data.message || "Venta registrada correctamente.";

        carrito = [];
        descuentoVenta.value = 0;

        await cargarDatos();
      } catch (error) {
        ventaMessage.style.color = "var(--danger)";
        ventaMessage.textContent = error.response?.data?.message || "Error al registrar la venta.";
      }
    });
  } catch (error) {
    productSuggestions.innerHTML = `
      <div class="empty-state error">
        <span class="material-symbols-outlined">error</span>
        <h3>No se pudieron cargar los datos</h3>
        <p>Verifica que clientes, productos y ventas existan en la base de datos.</p>
      </div>
    `;

    renderDetalle();
  }
}