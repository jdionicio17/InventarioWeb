import api from "../api/api";
import { renderLayout } from "../components/layout";

function statusBadge(stock) {
    if (stock <= 0) {
        return `<span class="status-badge danger"><i></i>Agotado</span>`;
    }

    if (stock <= 10) {
        return `<span class="status-badge warning"><i></i>Stock bajo</span>`;
    }

    return `<span class="status-badge success"><i></i>Disponible</span>`;
}

export async function renderProductos() {
    const initialContent = `
    <section class="toolbar-panel">
      <div class="filter-grid">
        <div class="input-icon clean">
          <span class="material-symbols-outlined">search</span>
          <input type="text" placeholder="Buscar por nombre o código" />
        </div>

        <select>
          <option>Todas las categorías</option>
          <option>Electrónica</option>
          <option>Computadoras</option>
          <option>Accesorios</option>
        </select>

        <select>
          <option>Todos los estados</option>
          <option>Disponible</option>
          <option>Stock bajo</option>
          <option>Agotado</option>
        </select>

        <button class="secondary-button">
          <span class="material-symbols-outlined">tune</span>
          Filtros
        </button>
      </div>
    </section>

    <section class="panel table-panel">
      <div class="panel-header">
        <h3>Listado de productos</h3>

        <button class="primary-button">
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
        content: initialContent
    });

    const container = document.querySelector("#productosContainer");

    try {
        const response = await api.get("/productos");
        const productos = response.data.data || [];

        if (productos.length === 0) {
            container.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">inventory_2</span>
          <h3>No hay productos registrados</h3>
          <p>Cuando registres productos, aparecerán en esta tabla.</p>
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
          ${productos.map((producto) => `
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
                <span class="category-pill">General</span>
              </td>

              <td>Q${Number(producto.PrecioVenta || 0).toFixed(2)}</td>
              <td>${producto.StockActual ?? 0}</td>
              <td>${statusBadge(Number(producto.StockActual || 0))}</td>

              <td class="right">
                <div class="row-actions">
                  <button title="Ver"><span class="material-symbols-outlined">visibility</span></button>
                  <button title="Editar"><span class="material-symbols-outlined">edit</span></button>
                  <button title="Eliminar" class="danger"><span class="material-symbols-outlined">delete</span></button>
                </div>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="pagination-row">
        <p>Mostrando <strong>${productos.length}</strong> productos registrados</p>

        <div>
          <button disabled><span class="material-symbols-outlined">chevron_left</span></button>
          <button class="active">1</button>
          <button><span class="material-symbols-outlined">chevron_right</span></button>
        </div>
      </div>
    `;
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