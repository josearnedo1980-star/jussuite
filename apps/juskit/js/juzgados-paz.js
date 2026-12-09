/* ==========================================================================
   JUSKIT — BUSCADOR DE JUZGADOS DE PAZ COMPETENTES (TUCUMÁN)
   ========================================================================== */

(() => {
  "use strict";

  const LIMITE_RESULTADOS = 120;

  /**
   * Normaliza texto: quita tildes, pasa a mayúsculas y unifica abreviaturas frecuentes
   */
  const normalizarTexto = (str) => {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()
      .replace(/[°º]/g, " ")
      .replace(/\bB\s+(?=[A-Z0-9])/g, "BARRIO ")
      .replace(/\bBº\s*/g, "BARRIO ")
      .replace(/\bPJE\.?\s+/g, "PASAJE ")
      .replace(/\bAV\.?\s+/g, "AVENIDA ")
      .replace(/\bSTA\.?\s+/g, "SANTA ")
      .replace(/\bSTO\.?\s+/g, "SANTO ")
      .replace(/\bGRAL\.?\s+/g, "GENERAL ")
      .replace(/\bTTE\.?\s+/g, "TENIENTE ")
      .replace(/\bSUBTTE\.?\s+/g, "SUBTENIENTE ")
      .replace(/[^A-Z0-9\s/.-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  /**
   * Extrae rangos de altura presentes en la descripción de una calle
   * Soporta patrones del padrón: "DEL 0 AL 500", "DEL 600 EN ADELANTE", "HASTA EL 700", "200 A 800"
   */
  const extraerRangoAltura = (textoOriginal) => {
    const t = String(textoOriginal || "")
      .toUpperCase()
      .replace(/\bO(?=\s+AL\b|\s+A\b)/g, "0"); // Corrige OCR "O AL 300" -> "0 AL 300"

    let m = t.match(/\b(?:DEL?\s+)?(\d{1,5})\s+(?:AL?|HASTA(?:\s+EL)?)\s+(\d{1,5})\b/);
    if (m) {
      const min = Number(m[1]);
      const max = Number(m[2]);
      return { min: Math.min(min, max), max: Math.max(min, max) };
    }

    m = t.match(/\b(?:DEL?\s+|DESDE\s+(?:EL\s+)?)?(\d{1,5})\s+(?:EN\s+)?ADELANTE\b/);
    if (m) {
      return { min: Number(m[1]), max: Infinity };
    }

    m = t.match(/\bHASTA\s+(?:EL\s+)?(\d{1,5})\b/);
    if (m) {
      return { min: 0, max: Number(m[1]) };
    }

    return null;
  };

  /**
   * Adapta cada fila del padrón (array [dpto, juzgado, localidad, kms] u objeto)
   */
  const normalizarRegistro = (item) => {
    const dpto = Array.isArray(item) ? item[0] : item.dpto || item.d || "";
    const juzgado = Array.isArray(item) ? item[1] : item.juzgado || item.j || "";
    const localidad = Array.isArray(item) ? item[2] : item.localidad || item.l || "";
    const kmsRaw = Array.isArray(item) ? item[3] : item.kms ?? item.k ?? null;

    const kms =
      kmsRaw === null || kmsRaw === undefined || kmsRaw === ""
        ? null
        : Number(kmsRaw);

    const textoBuscable = normalizarTexto(`${dpto} ${juzgado} ${localidad}`);

    return {
      dpto: String(dpto).trim(),
      juzgado: String(juzgado).trim(),
      localidad: String(localidad).trim(),
      kms: Number.isFinite(kms) ? kms : null,
      rango: extraerRangoAltura(localidad),
      search: textoBuscable
    };
  };

  const escaparHTML = (str) =>
    String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  async function cargarPadron() {
    if (Array.isArray(window.JUZGADOS_PAZ_DATA)) {
      return window.JUZGADOS_PAZ_DATA;
    }

    const resp = await fetch("data/juzgados-paz.json");
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    return await resp.json();
  }

  async function inicializarBuscadorJuzgados() {
    const inputQuery = document.getElementById("jp-query");
    const selectDepto = document.getElementById("jp-depto");
    const inputAltura = document.getElementById("jp-altura");
    const statusEl = document.getElementById("jp-status");
    const listEl = document.getElementById("jp-resultados");
    const btnReset = document.querySelector('[data-reset="juzgados"]');

    if (!inputQuery || !selectDepto || !listEl) return;

    let registros = [];

    try {
      const crudos = await cargarPadron();
      registros = crudos.map(normalizarRegistro);
    } catch (err) {
      statusEl.textContent =
        "No se pudo cargar el padrón (verificá que exista data/juzgados-paz.json o data/juzgados-paz.js).";
      listEl.innerHTML =
        `<div class="jk-jp-empty">Aún no se cargó la base de datos de Juzgados de Paz en <strong>apps/juskit/data/</strong>.</div>`;
      return;
    }

    // Poblar selector de departamentos únicos
    const deptos = Array.from(new Set(registros.map((r) => r.dpto).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, "es")
    );
    deptos.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d;
      opt.textContent = d;
      selectDepto.appendChild(opt);
    });

    const renderizar = () => {
      const qNorm = normalizarTexto(inputQuery.value);
      const deptoSel = selectDepto.value;
      const alturaVal =
        inputAltura && inputAltura.value.trim() !== "" ? Number(inputAltura.value) : null;

      if (!qNorm && !deptoSel) {
        statusEl.textContent = `Padrón activo: ${registros.length.toLocaleString("es-AR")} jurisdicciones cargadas. Escribí una localidad, barrio, calle o ruta para consultar.`;
        listEl.innerHTML =
          `<div class="jk-jp-empty">Ingresá al menos 2 letras de una localidad, barrio o calle (por ejemplo: <em>Alderetes</em>, <em>El Manantial</em>, <em>Raco</em> o <em>Juan B. Justo</em>).</div>`;
        return;
      }

      const tokens = qNorm ? qNorm.split(" ").filter(Boolean) : [];
      const coincidencias = [];

      for (let i = 0; i < registros.length; i++) {
        const reg = registros[i];
        if (deptoSel && reg.dpto !== deptoSel) continue;

        if (tokens.length > 0) {
          let cumpleTodos = true;
          for (let t = 0; t < tokens.length; t++) {
            if (!reg.search.includes(tokens[t])) {
              cumpleTodos = false;
              break;
            }
          }
          if (!cumpleTodos) continue;
        }

        // Evaluar coincidencia con altura ingresada
        let estadoAltura = "sin-rango"; // "coincide" | "fuera" | "sin-rango"
        if (alturaVal !== null && Number.isFinite(alturaVal) && reg.rango) {
          estadoAltura =
            alturaVal >= reg.rango.min && alturaVal <= reg.rango.max ? "coincide" : "fuera";
        }

        coincidencias.push({ reg, estadoAltura });
      }

      // Priorizar filas cuyo rango coincide exactamente con la altura ingresada
      if (alturaVal !== null && Number.isFinite(alturaVal)) {
        coincidencias.sort((a, b) => {
          const peso = { coincide: 0, "sin-rango": 1, fuera: 2 };
          return peso[a.estadoAltura] - peso[b.estadoAltura];
        });
      }

      const total = coincidencias.length;
      if (total === 0) {
        statusEl.textContent = "0 coincidencias encontradas.";
        listEl.innerHTML =
          `<div class="jk-jp-empty">No se encontraron jurisdicciones para esa búsqueda. Probá con otra palabra clave o quitá el filtro de departamento.</div>`;
        return;
      }

      const mostrados = coincidencias.slice(0, LIMITE_RESULTADOS);
      statusEl.textContent =
        total > LIMITE_RESULTADOS
          ? `Mostrando los primeros ${LIMITE_RESULTADOS} de ${total.toLocaleString("es-AR")} resultados. Refiná la búsqueda para acotar.`
          : `${total.toLocaleString("es-AR")} ${total === 1 ? "coincidencia encontrada" : "coincidencias encontradas"}.`;

      listEl.innerHTML = mostrados
        .map(({ reg, estadoAltura }) => {
          const claseExacta = estadoAltura === "coincide" ? " is-exact-range" : "";
          const badgeRango =
            estadoAltura === "coincide"
              ? `<span class="jk-jp-tag" style="background:rgba(34,197,94,0.22);color:#bbf7d0;">✓ Altura comprendida</span>`
              : estadoAltura === "fuera"
                ? `<span class="jk-jp-tag" style="opacity:0.65;">Fuera de altura</span>`
                : "";

          const badgeKms =
            reg.kms !== null
              ? `<span class="jk-jp-kms" title="Distancia al asiento del Juzgado">${reg.kms} km</span>`
              : "";

          return `
            <div class="jk-jp-item${claseExacta}">
              <div class="jk-jp-info">
                <div class="jk-jp-loc">${escaparHTML(reg.localidad)}</div>
                <div class="jk-jp-meta">
                  <span class="jk-jp-tag">Dpto. ${escaparHTML(reg.dpto)}</span>
                  ${badgeRango}
                </div>
              </div>
              <div class="jk-jp-side">
                <span class="jk-jp-juzgado">Juzgado de Paz: ${escaparHTML(reg.juzgado)}</span>
                ${badgeKms}
              </div>
            </div>
          `;
        })
        .join("");
    };

    inputQuery.addEventListener("input", renderizar);
    selectDepto.addEventListener("change", renderizar);
    if (inputAltura) inputAltura.addEventListener("input", renderizar);

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        inputQuery.value = "";
        selectDepto.value = "";
        if (inputAltura) inputAltura.value = "";
        renderizar();
      });
    }

    renderizar();
  }

  document.addEventListener("DOMContentLoaded", inicializarBuscadorJuzgados);
})();