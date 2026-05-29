import { renderLayout } from "../components/layout";

export function renderGenericPage(active, title, subtitle, icon = "construction") {
    const content = `
    <section class="panel placeholder-panel">
      <div class="placeholder-icon">
        <span class="material-symbols-outlined">${icon}</span>
      </div>

      <h3>${title}</h3>
      <p>${subtitle}</p>

      <button class="primary-button">
        <span class="material-symbols-outlined">add</span>
        Crear registro
      </button>
    </section>
  `;

    renderLayout({
        active,
        title,
        subtitle,
        content
    });
}