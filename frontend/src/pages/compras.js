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

export async function renderCompras() {
  const content = `
    <section class="sales-grid">
      <div class="sales-left">
        <article class="panel">
          <div class="panel-header">
            <div>
              <h3>Información de compra</h3>
              <p>Registra compras para aumentar inventario.</p>
            </div>
          </div>

          <div class="form-grid two">
            <div class="form-group">
              <label>Proveedor</label>
              <select id="proveedorSelect">
                <option value="1">Proveedor General</option>
                <option value="">Sin proveedor específico</option>
              </select>
            </div>

            <div class="form-group">
              <label>Fecha de compra</label>
              <input id="fechaCompra" type="date" />
            </div>
          </div>
        </article>

        <article class="panel">
          <div class="panel-header">
            <div>
              <h3>Agregar productos</h3>
              <p>Busca un producto y agrega cantidad/costo de compra.</p>
            </div>
          </div>

          <div class="input-icon clean big">
            <span class="material-symbols-outlined">barcode_scanner</span>
            <input id="buscarCompraProducto" type="text" placeholder="Buscar producto por nombre o código..." />
            <kbd>F2</kbd>
          </div>

          <div id="productSuggestionsCompra" class="product-suggestions compact"></div>
        </article>

        <article class="panel table-panel">
          <div class="panel-header">
            <h3>Detalle de compra</h3>
          </div>

          <div id="detalleCompraContainer" class="table-scroll"></div>
        </article>

        <article class="panel table-panel">
          <div class="panel-header">
            <div>
              <h3>Compras realizadas</h3>
              <p>Historial de compras registradas en la base de datos.</p>
            </div>

            <div class="header-actions">
              <button id="exportComprasCsvBtn" class="outline-button">
                <span class="material-symbols-outlined">table_view</span>
                CSV
              </button>

              <button id="exportComprasPdfBtn" class="outline-button">
                <span class="material-symbols-outlined">picture_as_pdf</span>
                PDF
              </button>
            </div>
          </div>

          <div class="toolbar-panel inner">
            <div class="input-icon clean">
              <span class="material-symbols-outlined">search</span>
              <input id="buscarCompraHistorial" type="text" placeholder="Buscar compra por proveedor o número" />
            </div>
          </div>

          <div id="comprasHistorialContainer" class="table-scroll"></div>
        </article>
      </div>

      <aside class="sales-summary">
        <article class="panel summary-panel">
          <h3>Resumen de compra</h3>

          <div class="summary-lines">
            <div>
              <span>Subtotal</span>
              <strong id="subtotalCompra">Q0.00</strong>
            </div>

            <div class="total-line">
              <span>Total compra</span>
              <strong id="totalCompra">Q0.00</strong>
            </div>
          </div>

          <button id="registrarCompraBtn" class="primary-button full large" type="button">
            <span class="material-symbols-outlined">check_circle</span>
            Registrar compra
          </button>

          <p id="compraMessage" class="form-message"></p>

          <div class="split-actions">
            <button id="limpiarCompraBtn" class="outline-button" type="button">
              <span class="material-symbols-outlined">drafts</span>
              Limpiar
            </button>

            <button id="cancelarCompraBtn" class="outline-button danger" type="button">
              <span class="material-symbols-outlined">cancel</span>
              Cancelar
            </button>
          </div>
        </article>

        <article class="panel note-panel">
          <div>
            <span class="material-symbols-outlined">sticky_note_2</span>
            <strong>Observación</strong>
          </div>

          <textarea id="observacionCompra" placeholder="Agrega una observación interna para esta compra..."></textarea>
        </article>
      </aside>
    </section>
  `;

  renderLayout({
    active: "Compras",
    title: "Registrar compra",
    subtitle: "Registra abastecimientos y aumenta inventario automáticamente.",
    content
  });

  const proveedorSelect = document.querySelector("#proveedorSelect");
  const fechaCompra = document.querySelector("#fechaCompra");
  const buscarProducto = document.querySelector("#buscarCompraProducto");
  const productSuggestions = document.querySelector("#productSuggestionsCompra");
  const detalleContainer = document.querySelector("#detalleCompraContainer");
  const subtotalCompra = document.querySelector("#subtotalCompra");
  const totalCompra = document.querySelector("#totalCompra");
  const compraMessage = document.querySelector("#compraMessage");
  const observacionCompra = document.querySelector("#observacionCompra");
  const comprasHistorialContainer = document.querySelector("#comprasHistorialContainer");
  const buscarCompraHistorial = document.querySelector("#buscarCompraHistorial");

  let productos = [];
  let compras = [];
  let carrito = [];

  fechaCompra.valueAsDate = new Date();

  function calcularResumen() {
    const subtotal = carrito.reduce((acc, item) => {
      return acc + Number(item.precioUnitario) * Number(item.cantidad);
    }, 0);

    subtotalCompra.textContent = formatoMoneda(subtotal);
    totalCompra.textContent = formatoMoneda(subtotal);
  }

  function renderDetalle() {
    if (carrito.length === 0) {
      detalleContainer.innerHTML = `
        <div class="empty-state small">
          <span class="material-symbols-outlined">shopping_cart</span>
          <h3>No hay productos agregados</h3>
          <p>Busca un producto y agrégalo a la compra.</p>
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
            <th>Costo unitario</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          ${carrito.map((item) => {
            const subtotal = Number(item.precioUnitario) * Number(item.cantidad);

            return `
              <tr>
                <td>
                  <strong>${item.Nombre}</strong>
                  <small>${item.Codigo}</small>
                </td>

                <td>
                  <div class="qty-control">
                    <button type="button" data-action="decrease" data-id="${item.IdProducto}">-</button>
                    <input type="number" min="1" value="${item.cantidad}" data-action="change-qty" data-id="${item.IdProducto}" />
                    <button type="button" data-action="increase" data-id="${item.IdProducto}">+</button>
                  </div>
                </td>

                <td>
                  <input class="table-input" type="number" min="0" step="0.01" value="${item.precioUnitario}" data-action="change-price" data-id="${item.IdProducto}" />
                </td>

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

    detalleContainer.querySelectorAll('input[data-action="change-qty"]').forEach((input) => {
      input.addEventListener("change", () => {
        const id = Number(input.dataset.id);
        const item = carrito.find((producto) => Number(producto.IdProducto) === id);

        if (!item) return;

        item.cantidad = Math.max(1, Number(input.value || 1));
        renderDetalle();
      });
    });

    detalleContainer.querySelectorAll('input[data-action="change-price"]').forEach((input) => {
      input.addEventListener("change", () => {
        const id = Number(input.dataset.id);
        const item = carrito.find((producto) => Number(producto.IdProducto) === id);

        if (!item) return;

        item.precioUnitario = Math.max(0, Number(input.value || 0));
        renderDetalle();
      });
    });
  }

  function agregarProducto(producto) {
    const existente = carrito.find((item) => Number(item.IdProducto) === Number(producto.IdProducto));

    if (existente) {
      existente.cantidad += 1;
    } else {
      carrito.push({
        ...producto,
        cantidad: 1,
        precioUnitario: Number(producto.PrecioCompra || 0)
      });
    }

    compraMessage.textContent = "";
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

    productSuggestions.innerHTML = sugerencias.map((producto) => `
      <div class="suggestion-card compact" data-id="${producto.IdProducto}">
        <div class="mini-icon">
          <span class="material-symbols-outlined">inventory_2</span>
        </div>

        <div>
          <strong>${producto.Nombre}</strong>
          <span>${producto.Codigo} · Stock: ${producto.StockActual} · Costo: ${formatoMoneda(producto.PrecioCompra)}</span>
        </div>

        <span class="material-symbols-outlined add-icon">add_circle</span>
      </div>
    `).join("");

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
      return (
        String(producto.Nombre || "").toLowerCase().includes(texto) ||
        String(producto.Codigo || "").toLowerCase().includes(texto)
      );
    });

    renderSugerencias(filtrados);
  }

  function renderComprasHistorial(lista) {
    if (lista.length === 0) {
      comprasHistorialContainer.innerHTML = `
        <div class="empty-state small">
          <span class="material-symbols-outlined">shopping_cart</span>
          <h3>No hay compras registradas</h3>
          <p>Cuando registres compras, aparecerán aquí.</p>
        </div>
      `;
      return;
    }

    comprasHistorialContainer.innerHTML = `
      <table class="modern-table">
        <thead>
          <tr>
            <th>Compra</th>
            <th>Proveedor</th>
            <th>Fecha</th>
            <th>Total</th>
            <th>Observación</th>
            <th>Estado</th>
          </tr>
        </thead>

        <tbody>
          ${lista.map((compra) => `
            <tr>
              <td class="code">#C-${compra.IdCompra}</td>
              <td>${compra.Proveedor || "Sin proveedor"}</td>
              <td>${formatDate(compra.FechaCompra)}</td>
              <td class="primary-text">${formatoMoneda(compra.Total)}</td>
              <td>${compra.Observaciones || "-"}</td>
              <td>
                <span class="status-badge ${compra.Estado ? "success" : "danger"}">
                  <i></i>${compra.Estado ? "Activa" : "Anulada"}
                </span>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  function filtrarComprasHistorial() {
    const texto = buscarCompraHistorial.value.toLowerCase().trim();

    const filtradas = compras.filter((compra) => {
      return (
        String(compra.Proveedor || "").toLowerCase().includes(texto) ||
        String(compra.IdCompra || "").includes(texto)
      );
    });

    renderComprasHistorial(filtradas);
  }

  async function cargarDatos() {
    const [productosResponse, comprasResponse] = await Promise.all([
      api.get("/productos"),
      api.get("/compras")
    ]);

    productos = productosResponse.data.data || [];
    compras = comprasResponse.data.data || [];

    renderSugerencias(productos);
    renderDetalle();
    renderComprasHistorial(compras);
  }

  try {
    await cargarDatos();

    buscarProducto.addEventListener("input", filtrarProductos);
    buscarCompraHistorial.addEventListener("input", filtrarComprasHistorial);

    document.querySelector("#limpiarCompraBtn").addEventListener("click", () => {
      carrito = [];
      compraMessage.textContent = "";
      renderDetalle();
    });

    document.querySelector("#cancelarCompraBtn").addEventListener("click", () => {
      carrito = [];
      compraMessage.textContent = "";
      renderDetalle();
    });

    document.querySelector("#exportComprasCsvBtn").addEventListener("click", () => {
      exportCSV("compras.csv", compras);
    });

    document.querySelector("#exportComprasPdfBtn").addEventListener("click", () => {
      exportPrintablePDF("Compras realizadas", comprasHistorialContainer.innerHTML);
    });

    document.querySelector("#registrarCompraBtn").addEventListener("click", async () => {
      compraMessage.textContent = "";

      if (carrito.length === 0) {
        compraMessage.textContent = "Agrega al menos un producto.";
        return;
      }

      try {
        const payload = {
          idProveedor: proveedorSelect.value ? Number(proveedorSelect.value) : null,
          observaciones: observacionCompra.value.trim(),
          productos: carrito.map((item) => ({
            idProducto: Number(item.IdProducto),
            cantidad: Number(item.cantidad),
            precioUnitario: Number(item.precioUnitario)
          }))
        };

        const response = await api.post("/compras", payload);

        compraMessage.style.color = "var(--success)";
        compraMessage.textContent = response.data.message || "Compra registrada correctamente.";

        carrito = [];
        observacionCompra.value = "";

        await cargarDatos();
      } catch (error) {
        compraMessage.style.color = "var(--danger)";
        compraMessage.textContent = error.response?.data?.message || "Error al registrar la compra.";
      }
    });
  } catch (error) {
    productSuggestions.innerHTML = `
      <div class="empty-state error">
        <span class="material-symbols-outlined">error</span>
        <h3>No se pudieron cargar los datos</h3>
        <p>Verifica las rutas /api/productos y /api/compras.</p>
      </div>
    `;

    renderDetalle();
  }
}