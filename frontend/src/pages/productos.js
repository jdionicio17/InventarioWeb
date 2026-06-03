import api from "../api/api";
import { renderLayout } from "../components/layout";

function statusBadge(stock, minimo) {
  if (stock <= 0) {
    return `<span class="status-badge danger"><i></i>Agotado</span>`;
  }

  if (stock <= minimo) {
    return `<span class="status-badge warning"><i></i>Stock bajo</span>`;
  }

  return `<span class="status-badge success"><i></i>Disponible</span>`;
}

function formatoMoneda(valor) {
  return `Q${Number(valor || 0).toFixed(2)}`;
}

export async function renderProductos() {
  const content = `
    <section class="toolbar-panel">
      <div class="filter-grid">
        <div class="input-icon clean">
          <span class="material-symbols-outlined">search</span>
          <input id="buscarProducto" type="text" placeholder="Buscar por nombre o código" />
        </div>

        <select id="filtroCategoria">
          <option value="">Todas las categorías</option>
        </select>

        <select id="filtroEstado">
          <option value="">Todos los estados</option>
          <option value="disponible">Disponible</option>
          <option value="bajo">Stock bajo</option>
          <option value="agotado">Agotado</option>
        </select>

        <button id="btnFiltrarProductos" class="secondary-button">
          <span class="material-symbols-outlined">tune</span>
          Filtros
        </button>
      </div>
    </section>

    <section class="panel table-panel">
      <div class="panel-header">
        <h3>Listado de productos</h3>

        <button id="nuevoProductoBtn" class="primary-button">
          <span class="material-symbols-outlined">add</span>
          Nuevo producto
        </button>
      </div>

      <div id="productosContainer" class="table-scroll">
        <div class="loading-state">
          <span class="material-symbols-outlined">hourglass_empty</span>
          <p>Cargando productos...</p>
        </div>
      </div>
    </section>
  `;

  renderLayout({
    active: "Productos",
    title: "Productos",
    subtitle: "Administra el catálogo de productos, precios y niveles de stock.",
    content
  });

  const container = document.querySelector("#productosContainer");
  const filtroCategoria = document.querySelector("#filtroCategoria");
  const filtroEstado = document.querySelector("#filtroEstado");
  const buscarProducto = document.querySelector("#buscarProducto");
  const nuevoProductoBtn = document.querySelector("#nuevoProductoBtn");

  let productos = [];

  function abrirModalProducto(producto = null) {
    const esEdicion = Boolean(producto);

    const modal = document.createElement("div");
    modal.className = "modal-backdrop";

    modal.innerHTML = `
      <div class="modal-card">
        <h3>${esEdicion ? "Editar producto" : "Nuevo producto"}</h3>

        <form id="productoForm" class="modal-form">
          <label>Código</label>
          <input id="productoCodigo" value="${producto?.Codigo || ""}" required />

          <label>Nombre</label>
          <input id="productoNombre" value="${producto?.Nombre || ""}" required />

          <label>Descripción</label>
          <input id="productoDescripcion" value="${producto?.Descripcion || ""}" />

          <label>Precio compra</label>
          <input id="productoPrecioCompra" type="number" min="0" step="0.01" value="${producto?.PrecioCompra || 0}" required />

          <label>Precio venta</label>
          <input id="productoPrecioVenta" type="number" min="0" step="0.01" value="${producto?.PrecioVenta || 0}" required />

          <label>Stock actual</label>
          <input id="productoStockActual" type="number" min="0" value="${producto?.StockActual || 0}" ${esEdicion ? "disabled" : ""} required />

          <label>Stock mínimo</label>
          <input id="productoStockMinimo" type="number" min="0" value="${producto?.StockMinimo || 0}" required />

          <div class="modal-actions">
            <button type="button" id="cerrarProductoModal" class="outline-button">Cancelar</button>
            <button type="submit" class="primary-button">${esEdicion ? "Guardar cambios" : "Guardar producto"}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    document.querySelector("#cerrarProductoModal").addEventListener("click", () => {
      modal.remove();
    });

    document.querySelector("#productoForm").addEventListener("submit", async (event) => {
      event.preventDefault();

      const payload = {
        codigo: document.querySelector("#productoCodigo").value.trim(),
        nombre: document.querySelector("#productoNombre").value.trim(),
        descripcion: document.querySelector("#productoDescripcion").value.trim(),
        precioCompra: Number(document.querySelector("#productoPrecioCompra").value),
        precioVenta: Number(document.querySelector("#productoPrecioVenta").value),
        stockMinimo: Number(document.querySelector("#productoStockMinimo").value),
        estado: 1
      };

      if (!esEdicion) {
        payload.stockActual = Number(document.querySelector("#productoStockActual").value);
      }

      if (esEdicion) {
        await api.put(`/productos/${producto.IdProducto}`, payload);
      } else {
        await api.post("/productos", payload);
      }

      modal.remove();
      renderProductos();
    });
  }

  function renderTabla(lista) {
    if (lista.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">inventory_2</span>
          <h3>No hay productos registrados</h3>
          <p>No se encontraron productos con los filtros aplicados.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <table class="modern-table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Precio venta</th>
            <th>Stock</th>
            <th>Estado</th>
            <th class="right">Acciones</th>
          </tr>
        </thead>

        <tbody>
          ${lista.map((producto) => {
            const stock = Number(producto.StockActual || 0);
            const minimo = Number(producto.StockMinimo || 0);

            return `
              <tr>
                <td class="code">${producto.Codigo || "SIN-COD"}</td>

                <td>
                  <div class="product-cell">
                    <div class="product-thumb">
                      <span class="material-symbols-outlined">inventory_2</span>
                    </div>

                    <div>
                      <strong>${producto.Nombre || "Producto sin nombre"}</strong>
                      <small>${producto.Descripcion || "Sin descripción"}</small>
                    </div>
                  </div>
                </td>

                <td>
                  <span class="category-pill">${producto.Categoria || "Sin categoría"}</span>
                </td>

                <td>${formatoMoneda(producto.PrecioVenta)}</td>
                <td>${stock}</td>
                <td>${statusBadge(stock, minimo)}</td>

                <td class="right">
                  <div class="row-actions">
                    <button data-action="edit" data-id="${producto.IdProducto}" title="Editar">
                      <span class="material-symbols-outlined">edit</span>
                    </button>

                    <button data-action="delete" data-id="${producto.IdProducto}" class="danger" title="Eliminar">
                      <span class="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>

      <div class="pagination-row">
        <p>Mostrando <strong>${lista.length}</strong> productos registrados</p>
      </div>
    `;

    container.querySelectorAll("[data-action]").forEach((button) => {
      button.addEventListener("click", async () => {
        const id = Number(button.dataset.id);
        const producto = productos.find((item) => Number(item.IdProducto) === id);

        if (button.dataset.action === "edit") {
          abrirModalProducto(producto);
          return;
        }

        if (button.dataset.action === "delete") {
          const confirmar = confirm("¿Deseas desactivar este producto?");

          if (!confirmar) return;

          await api.delete(`/productos/${id}`);
          renderProductos();
        }
      });
    });
  }

  function aplicarFiltros() {
    const texto = buscarProducto.value.toLowerCase().trim();
    const categoria = filtroCategoria.value;
    const estado = filtroEstado.value;

    const filtrados = productos.filter((producto) => {
      const nombre = String(producto.Nombre || "").toLowerCase();
      const codigo = String(producto.Codigo || "").toLowerCase();
      const categoriaProducto = String(producto.Categoria || "");

      const stock = Number(producto.StockActual || 0);
      const minimo = Number(producto.StockMinimo || 0);

      const coincideTexto = !texto || nombre.includes(texto) || codigo.includes(texto);
      const coincideCategoria = !categoria || categoriaProducto === categoria;

      let coincideEstado = true;

      if (estado === "agotado") {
        coincideEstado = stock <= 0;
      }

      if (estado === "bajo") {
        coincideEstado = stock > 0 && stock <= minimo;
      }

      if (estado === "disponible") {
        coincideEstado = stock > minimo;
      }

      return coincideTexto && coincideCategoria && coincideEstado;
    });

    renderTabla(filtrados);
  }

  try {
    const response = await api.get("/productos");
    productos = response.data.data || [];

    const categorias = [...new Set(productos.map((p) => p.Categoria).filter(Boolean))];

    filtroCategoria.innerHTML = `
      <option value="">Todas las categorías</option>
      ${categorias.map((categoria) => `<option value="${categoria}">${categoria}</option>`).join("")}
    `;

    renderTabla(productos);

    buscarProducto.addEventListener("input", aplicarFiltros);
    filtroCategoria.addEventListener("change", aplicarFiltros);
    filtroEstado.addEventListener("change", aplicarFiltros);
    document.querySelector("#btnFiltrarProductos").addEventListener("click", aplicarFiltros);
    nuevoProductoBtn.addEventListener("click", () => abrirModalProducto());
  } catch (error) {
    container.innerHTML = `
      <div class="empty-state error">
        <span class="material-symbols-outlined">error</span>
        <h3>No se pudieron cargar los productos</h3>
        <p>Verifica que el backend esté activo y que las tablas existan en SQL Server.</p>
      </div>
    `;
  }
} 