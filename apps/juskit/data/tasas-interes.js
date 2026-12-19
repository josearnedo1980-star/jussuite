/* ==========================================================================
   JUSKIT — TABLAS DE TASAS DE INTERÉS POR TRAMOS (EDITABLES / ACTUALIZABLES)
   Cada tramo usa fechas ISO inclusivas ("YYYY-MM-DD") y TNA en porcentaje (%).
   ========================================================================== */

window.JUSKIT_TASAS = {
  activa_bna: {
    label: "Tasa Activa BNA",
    nota: "Tramos configurables de Tasa Nominal Anual (TNA %). Actualizá los tramos según las vigencias oficiales.",
    tnaDefault: 36,
    tramos: [
      { desde: "2024-01-01", hasta: "2024-12-31", tna: 50, etiqueta: "Tramo 2024 (referencia editable)" },
      { desde: "2025-01-01", hasta: "2026-12-31", tna: 36, etiqueta: "Tramo 2025–2026 (referencia editable)" }
    ]
  },
  pasiva_bna: {
    label: "Tasa Pasiva BNA",
    nota: "Tramos configurables de Tasa Pasiva (TNA %). Editá el porcentaje o los tramos según corresponda.",
    tnaDefault: 28,
    tramos: [
      { desde: "2024-01-01", hasta: "2024-12-31", tna: 38, etiqueta: "Tramo 2024 (referencia editable)" },
      { desde: "2025-01-01", hasta: "2026-12-31", tna: 28, etiqueta: "Tramo 2025–2026 (referencia editable)" }
    ]
  },
  pasiva_bcra: {
    label: "Tasa Pasiva BCRA",
    nota: "Tramos configurables de Tasa Pasiva BCRA (TNA %). Ajustá el valor vigente si necesitás otro porcentaje.",
    tnaDefault: 29,
    tramos: [
      { desde: "2024-01-01", hasta: "2024-12-31", tna: 36, etiqueta: "Tramo 2024 (referencia editable)" },
      { desde: "2025-01-01", hasta: "2026-12-31", tna: 29, etiqueta: "Tramo 2025–2026 (referencia editable)" }
    ]
  },
  tim_bcra: {
    label: "TIM BCRA",
    nota: "Tramos configurables de Tasa de Intereses Moratorios (TNA %). Editá el valor de referencia según la causa.",
    tnaDefault: 42,
    tramos: [
      { desde: "2024-01-01", hasta: "2024-12-31", tna: 55, etiqueta: "Tramo 2024 (referencia editable)" },
      { desde: "2025-01-01", hasta: "2026-12-31", tna: 42, etiqueta: "Tramo 2025–2026 (referencia editable)" }
    ]
  },
  manual: {
    label: "Tasa fija / pactada",
    nota: "Ingresá directamente la TNA (%) fija o pactada que corresponda aplicar en el período.",
    tnaDefault: 24,
    tramos: []
  }
};