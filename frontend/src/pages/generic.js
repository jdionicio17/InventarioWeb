import { renderLayout } from "../components/layout";

export function renderGenericPage(active, title, subtitle, icon = "construction") {
  const content = `
    <section class="panel placeholder-panel">
      <div class="placeholder-icon">
        <span class="material-symbols-outlined">${icon}</span>
      </div>

      <h3>${title}</h3>
      <p>${subtitle}</p>

      <a href="#/dashboard" class="primary-button">
        <span class="material-symbols-outlined">dashboard</span>
        Volver al dashboard
      </a>
    </section>
  `;

  renderLayout({
    active,
    title,
    subtitle,
    content
  });
}