window.JT_AUTO_THUMBS = true;

window.renderTutorialThumb = function (item, opts = {}) {
  const {
    basePath = "./",
    showPlay = true,
    showDuration = true,
    compact = false,
    heroPoster = false
  } = opts;

  const rutaImg = (item.imagen || "").trim();
  if (!window.JT_AUTO_THUMBS && rutaImg) {
    return `
      <img src="${basePath}${rutaImg}" alt="${item.titulo || ""}">
      ${showPlay ? '<span class="jt-slide-play">▶</span>' : ""}
      ${showDuration && item.duracion ? `<span class="jt-slide-duration">${item.duracion}</span>` : ""}
    `;
  }

  const areaRaw = (item.area || "SAE").trim();
  const areaKey = areaRaw.toLowerCase();

  // Sube a la raíz jussuite/ desde /apps/justutor/ o /apps/justutor/tutoriales/
  const toRoot = basePath === "../" ? "../../../" : "../../";
  const saeIconPath = `${toRoot}assets/logos/sae.svg`;

  const TEMAS = {
    "sae": {
      cls: "theme-sae",
      icon: `<img src="${saeIconPath}" alt="SAE">`
    },
    "productividad": {
      cls: "theme-prod",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
    },
    "poder judicial": {
      cls: "theme-pj",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>`
    },
    "inclusión": {
      cls: "theme-inc",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="2"/><path d="M5 9c4.5 1.5 9.5 1.5 14 0M12 10v5m0 0-3 5m3-5 3 5"/></svg>`
    },
    "inclusion": {
      cls: "theme-inc",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="2"/><path d="M5 9c4.5 1.5 9.5 1.5 14 0M12 10v5m0 0-3 5m3-5 3 5"/></svg>`
    }
  };

  const tema = TEMAS[areaKey] || TEMAS["sae"];

  if (compact) {
    return `
      <div class="jt-auto-thumb ${tema.cls} is-compact">
        <div class="jt-at-grid"></div>
        <div class="jt-at-icon-only">${tema.icon}</div>
        ${showDuration && item.duracion ? `<span class="jt-slide-duration">${item.duracion}</span>` : ""}
      </div>
    `;
  }

  return `
    <div class="jt-auto-thumb ${tema.cls} ${heroPoster ? "is-poster" : ""}">
      <div class="jt-at-grid"></div>
      <div class="jt-at-glow"></div>

      <div class="jt-at-top">
        <span class="jt-at-area">
          ${tema.icon}
          <span>${areaRaw}</span>
        </span>
        ${showDuration && item.duracion ? `<span class="jt-at-dur">${item.duracion}</span>` : ""}
      </div>

      <div class="jt-at-body">
        <h4 class="jt-at-title">${item.titulo || "Tutorial JusTutor"}</h4>
      </div>

      <div class="jt-at-bottom">
        <span class="jt-at-brand">JUSTUTOR · JUS SUITE</span>
        ${showPlay ? '<span class="jt-at-play-pill">▶ Ver cápsula</span>' : ""}
      </div>
    </div>
  `;
};