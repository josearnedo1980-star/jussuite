/* ==========================================================================
   JUSKIT — CADUCIDAD DE INSTANCIA (CPCCT TUCUMÁN) Y
   ACTUALIZACIÓN DE IMPORTES / CALCULADORA DE INTERESES (1991–2026)
   ========================================================================== */

(() => {
  "use strict";

  const MESES_NOMBRE = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];

  const DIAS_NOMBRE = [
    "domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"
  ];

  const FERIA_INVIERNO_FECHAS = new Set([]);

  const pad2 = (n) => String(n).padStart(2, "0");

  const claveISO = (fecha) =>
    `${fecha.getFullYear()}-${pad2(fecha.getMonth() + 1)}-${pad2(fecha.getDate())}`;

  const formatearCorta = (fecha) =>
    `${pad2(fecha.getDate())}/${pad2(fecha.getMonth() + 1)}/${fecha.getFullYear()}`;

  const formatearLarga = (fecha) => {
    const sem = DIAS_NOMBRE[fecha.getDay()];
    return `${sem.charAt(0).toUpperCase() + sem.slice(1)} ${fecha.getDate()} de ${MESES_NOMBRE[fecha.getMonth()]} de ${fecha.getFullYear()}`;
  };

  const parsearFechaISO = (isoStr) => {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return null;
    const [y, m, d] = isoStr.split("-").map(Number);
    return new Date(y, m - 1, d, 12, 0, 0);
  };

  const sumarDiasCorridos = (fecha, dias) => {
    const copia = new Date(fecha.getTime());
    copia.setDate(copia.getDate() + dias);
    return copia;
  };

  const sumarMesesCalendario = (fecha, meses) => {
    const totalMeses = fecha.getFullYear() * 12 + fecha.getMonth() + meses;
    const anio = Math.floor(totalMeses / 12);
    const mes = ((totalMeses % 12) + 12) % 12;
    const ultimoDia = new Date(anio, mes + 1, 0).getDate();
    const dia = Math.min(fecha.getDate(), ultimoDia);
    return new Date(anio, mes, dia, 12, 0, 0);
  };

  const diffDiasCorridos = (desde, hasta) => {
    const utc1 = Date.UTC(desde.getFullYear(), desde.getMonth(), desde.getDate());
    const utc2 = Date.UTC(hasta.getFullYear(), hasta.getMonth(), hasta.getDate());
    return Math.round((utc2 - utc1) / 86400000);
  };

  const esDiaFeriaJudicial = (fecha) => {
    if (fecha.getMonth() === 0) return true;
    if (FERIA_INVIERNO_FECHAS.has(claveISO(fecha))) return true;
    return false;
  };

  const parsearMonto = (valor) => {
    if (typeof valor === "number") return Number.isFinite(valor) ? valor : 0;
    if (!valor) return 0;

    let limpio = String(valor).trim().replace(/\$/g, "").replace(/\s+/g, "");
    if (!limpio) return 0;

    if (limpio.includes(",") && limpio.includes(".")) {
      if (limpio.lastIndexOf(",") > limpio.lastIndexOf(".")) {
        limpio = limpio.replace(/\./g, "").replace(",", ".");
      } else {
        limpio = limpio.replace(/,/g, "");
      }
    } else if (limpio.includes(",")) {
      limpio = limpio.replace(",", ".");
    }

    const num = parseFloat(limpio);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  };

  const formatearMoneda = (n) =>
    "$ " +
    (Number.isFinite(n) ? n : 0).toLocaleString("es-AR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const formatearNumeroSinSigno = (n, decimales = 2) =>
    (Number.isFinite(n) ? n : 0).toLocaleString("es-AR", {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales
    });

  const copiarTextoLimpio = async (texto, btn) => {
    const original = btn.textContent;
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      const aux = document.createElement("textarea");
      aux.value = texto;
      aux.setAttribute("readonly", "");
      aux.style.position = "fixed";
      aux.style.opacity = "0";
      document.body.appendChild(aux);
      aux.select();
      document.execCommand("copy");
      document.body.removeChild(aux);
    }

    btn.classList.add("is-copied");
    btn.textContent = "¡Copiado!";
    setTimeout(() => {
      btn.classList.remove("is-copied");
      btn.textContent = original;
    }, 1600);
  };

  function inicializarCaducidad() {
    const selSupuesto = document.getElementById("cad-supuesto");
    const campoMeses = document.getElementById("cad-meses-campo");
    const inpMeses = document.getElementById("cad-meses");
    const inpUltimoActo = document.getElementById("cad-ultimo-acto");
    const inpCorte = document.getElementById("cad-corte");
    const chkFeria = document.getElementById("cad-descontar-feria");
    const chkImprocedencia = document.getElementById("cad-improcedencia");

    const badgeEstado = document.getElementById("cad-estado-badge");
    const outVenc = document.getElementById("cad-res-vencimiento");
    const outFeria = document.getElementById("cad-res-feria");
    const outEstado = document.getElementById("cad-res-estado");
    const outTexto = document.getElementById("cad-texto");
    const btnReset = document.querySelector('[data-reset="caducidad"]');

    if (!selSupuesto || !inpUltimoActo || !inpCorte) return;

    const hoyISO = () => claveISO(new Date());

    const obtenerMesesPlazo = () => {
      const val = selSupuesto.value;
      if (val === "incidente_3m") return 3;
      if (val === "prescripcion_menor") return Math.max(1, parseInt(inpMeses ? inpMeses.value : 6, 10) || 1);
      return 6;
    };

    const calcular = () => {
      const esPrescripcion = selSupuesto.value === "prescripcion_menor";
      if (campoMeses) campoMeses.classList.toggle("hidden", !esPrescripcion);

      const fechaActo = parsearFechaISO(inpUltimoActo.value);
      const fechaCorte = parsearFechaISO(inpCorte.value) || parsearFechaISO(hoyISO());
      const meses = obtenerMesesPlazo();
      const descontarFeria = Boolean(chkFeria && chkFeria.checked);
      const improcedente = Boolean(chkImprocedencia && chkImprocedencia.checked);

      if (!fechaActo) {
        if (badgeEstado) {
          badgeEstado.textContent = "Pendiente de fecha";
          badgeEstado.classList.remove("is-prorrateo");
        }
        if (outVenc) outVenc.textContent = "—";
        if (outFeria) outFeria.textContent = "—";
        if (outEstado) outEstado.textContent = "—";
        if (outTexto) outTexto.value = "";
        return;
      }

      let vencimiento = sumarMesesCalendario(fechaActo, meses);
      let diasFeriaDescontados = 0;

      if (descontarFeria) {
        let cursor = sumarDiasCorridos(fechaActo, 1);
        while (cursor <= vencimiento) {
          if (esDiaFeriaJudicial(cursor)) diasFeriaDescontados += 1;
          cursor = sumarDiasCorridos(cursor, 1);
        }

        let extraPorFeria = diasFeriaDescontados;
        while (extraPorFeria > 0) {
          vencimiento = sumarDiasCorridos(vencimiento, 1);
          if (!esDiaFeriaJudicial(vencimiento)) {
            extraPorFeria -= 1;
          }
        }
      }

      const diffCorte = diffDiasCorridos(fechaCorte, vencimiento);
      if (outVenc) outVenc.textContent = formatearFechaLarga(vencimiento);
      if (outFeria) {
        outFeria.textContent = descontarFeria
          ? `${diasFeriaDescontados} ${diasFeriaDescontados === 1 ? "día" : "días"}`
          : "No descontados";
      }

      let estadoResumen = "";
      let textoEstado = "";

      if (improcedente) {
        if (badgeEstado) {
          badgeEstado.textContent = "Improcedente (Art. 244)";
          badgeEstado.classList.remove("is-prorrateo");
        }
        estadoResumen = "Improcedente / No opera por causal legal (Art. 244)";
        textoEstado = "concurriendo causal de improcedencia prevista en el Art. 244 CPCCT";
      } else if (diffCorte > 0) {
        if (badgeEstado) {
          badgeEstado.textContent = `Vigente (${diffCorte} d restantes)`;
          badgeEstado.classList.remove("is-prorrateo");
        }
        estadoResumen = `En curso (${diffCorte} días corridos restantes)`;
        textoEstado = `el plazo no ha operado al ${formatearCorta(fechaCorte)} (restan ${diffCorte} días corridos)`;
      } else if (diffCorte === 0) {
        if (badgeEstado) {
          badgeEstado.textContent = "Vence hoy";
          badgeEstado.classList.add("is-prorrateo");
        }
        estadoResumen = "Vence a la fecha de corte";
        textoEstado = `el plazo cumple su término el día de la fecha (${formatearCorta(fechaCorte)})`;
      } else {
        const vencidos = Math.abs(diffCorte);
        if (badgeEstado) {
          badgeEstado.textContent = `Plazo cumplido (+${vencidos} d)`;
          badgeEstado.classList.add("is-prorrateo");
        }
        estadoResumen = `Plazo vencido hace ${vencidos} días corridos`;
        textoEstado = `el plazo de caducidad (Arts. 239–241 CPCCT) se encuentra cumplido al ${formatearCorta(fechaCorte)} (${vencidos} días corridos posteriores al vencimiento)`;
      }

      if (outEstado) outEstado.textContent = estadoResumen;
      if (outTexto) {
        outTexto.value =
          `Último acto/petición impulsiva: ${formatearFechaLarga(fechaActo)}. ` +
          `Plazo computado: ${meses} ${meses === 1 ? "mes" : "meses"} (Art. 240 CPCCT; días inhábiles incluidos y ferias judiciales ${descontarFeria ? "descontadas" : "no descontadas"}, Art. 241). ` +
          `Vencimiento estimado: ${formatearFechaLarga(vencimiento)}. Estado: ${textoEstado}.`;
      }
    };

    inpCorte.value = hoyISO();

    [selSupuesto, inpMeses, inpUltimoActo, inpCorte, chkFeria, chkImprocedencia].forEach((el) => {
      if (!el) return;
      el.addEventListener("change", calcular);
      el.addEventListener("input", calcular);
    });

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        selSupuesto.value = "primera_6m";
        if (inpMeses) inpMeses.value = 6;
        inpUltimoActo.value = "";
        inpCorte.value = hoyISO();
        if (chkFeria) chkFeria.checked = true;
        if (chkImprocedencia) chkImprocedencia.checked = false;
        calcular();
      });
    }

    calcular();
  }

  function inicializarIntereses() {
    const inpCapital = document.getElementById("int-capital");
    const inpTna = document.getElementById("int-tna");
    const inpDesde = document.getElementById("int-desde");
    const inpHasta = document.getElementById("int-hasta");
    const lblDesde = document.getElementById("int-label-desde");
    const lblHasta = document.getElementById("int-label-hasta");
    const radiosProc = document.querySelectorAll('input[name="int-procedimiento"]');
    const hintFormula = document.getElementById("int-formula-hint");

    const badgeDias = document.getElementById("int-dias-badge");
    const outCapital = document.getElementById("int-res-capital");
    const outCoefs = document.getElementById("int-res-coefs");
    const outPorcentaje = document.getElementById("int-res-porcentaje");
    const outInteres = document.getElementById("int-res-interes");
    const outTotal = document.getElementById("int-res-total");
    const outTexto = document.getElementById("int-texto");
    const btnReset = document.querySelector('[data-reset="intereses"]');

    if (!inpCapital || !inpDesde || !inpHasta) return;

    let series = window.JUSKIT_SERIES_HISTORICAS || {};
    let pasivaData = series.pasivaBCRA || null;
    let activaData = series.activaBNA || null;
    let cerData = series.cer || null;
    let fechaFinalDefecto = pasivaData && pasivaData.maxDate ? pasivaData.maxDate : "2026-07-31";

    const lookupDiario = (serieObj, fecha) => {
      if (!serieObj || !Array.isArray(serieObj.valores) || !serieObj.minDate) return null;
      const minD = parsearFechaISO(serieObj.minDate);
      const maxD = parsearFechaISO(serieObj.maxDate);
      if (!minD || !maxD) return null;

      let target = fecha;
      if (target < minD) target = minD;
      if (target > maxD) target = maxD;

      const idx = diffDiasCorridos(minD, target);
      if (idx < 0 || idx >= serieObj.valores.length) return null;
      return serieObj.valores[idx];
    };

    const lookupActivaMensual = (anio, mes) => {
      if (!activaData || !activaData.mensual) return null;
      const clave = `${anio}-${pad2(mes)}`;
      if (Object.prototype.hasOwnProperty.call(activaData.mensual, clave)) {
        return activaData.mensual[clave];
      }
      const keys = Object.keys(activaData.mensual).sort();
      if (keys.length === 0) return null;
      if (clave > keys[keys.length - 1]) return activaData.mensual[keys[keys.length - 1]];
      if (clave < keys[0]) return activaData.mensual[keys[0]];
      return null;
    };

    const calcularActivaPromedioBNA = (fechaInicio, fechaFin) => {
      if (!activaData) return null;
      let cursor = new Date(fechaInicio.getTime());
      let porcentajeTotal = 0;
      let mesesContados = 0;
      let primerCoef = null;
      let ultimoCoef = null;

      while (cursor < fechaFin) {
        const anio = cursor.getFullYear();
        const mes = cursor.getMonth() + 1;
        const diasDelMes = new Date(anio, mes, 0).getDate();
        const finMesSiguiente = new Date(anio, mes, 1, 12, 0, 0);
        const limite = finMesSiguiente < fechaFin ? finMesSiguiente : fechaFin;
        const diasEnMes = Math.max(0, diffDiasCorridos(cursor, limite));

        const coefMes = lookupActivaMensual(anio, mes);
        if (coefMes === null) return null;

        if (primerCoef === null) primerCoef = coefMes;
        ultimoCoef = coefMes;
        mesesContados += 1;
        porcentajeTotal += coefMes * (diasEnMes / diasDelMes);
        cursor = limite;
      }

      return {
        porcentaje: porcentajeTotal,
        detalleCoefs: `Inicio: ${formatearNumeroSinSigno(primerCoef ?? 0, 4)}% · Fin: ${formatearNumeroSinSigno(ultimoCoef ?? 0, 4)}% (${mesesContados} ${mesesContados === 1 ? "mes" : "meses"})`
      };
    };

    const obtenerProcedimiento = () => {
      const checked = document.querySelector('input[name="int-procedimiento"]:checked');
      return checked ? checked.value : "pasiva_bcra";
    };

    const INFO_PROCEDIMIENTOS = {
      pasiva_bcra: {
        nombre: "Tasa Pasiva Banco Central",
        desdeLabel: "Fecha Inicio (Mín. 01/04/1991)",
        hastaLabel: "Fecha Final (Máx. 31/07/2026)",
        formula: "Fórmula: (((Coef. Fecha Final + 100) / (Coef. Fecha Inicio + 100)) - 1) × 100 = Porcentaje de Actualización.",
        usaAnual: false
      },
      sistema_resta: {
        nombre: "Sistema de Resta (Tasa Pasiva BCRA)",
        desdeLabel: "Fecha Inicio (Mín. 01/04/1991)",
        hastaLabel: "Fecha Final (Máx. 31/07/2026)",
        formula: "Fórmula: Coeficiente Fecha Final - Coeficiente Fecha Inicio = Porcentaje de Actualización.",
        usaAnual: false
      },
      procedimiento_mixto: {
        nombre: "Procedimiento Mixto",
        desdeLabel: "Fecha Inicio (Mín. 01/04/1991)",
        hastaLabel: "Fecha Final (Máx. 31/07/2026)",
        formula: "Fórmula Mixta: 01/04/1991 al 06/01/2002 (Sistema de Resta) + 07/01/2002 en adelante (Tasa Pasiva BCRA).",
        usaAnual: false
      },
      activa_bna: {
        nombre: "Tasa Activa Promedio Banco Nación",
        desdeLabel: "Fecha Inicio (Mín. 01/04/1991)",
        hastaLabel: "Fecha Final (Máx. 30/06/2026)",
        formula: "Fórmula BNA: (Coeficiente Mes × Meses / Días Totales) × Días Transcurridos = Porcentaje de Actualización.",
        usaAnual: false
      },
      cer: {
        nombre: "Coeficiente de Estabilización de Referencia (C.E.R.)",
        desdeLabel: "Fecha Inicio (Mín. 02/02/2002)",
        hastaLabel: "Fecha Final (Máx. 15/12/2025 · sin datos 2026)",
        formula: "Fórmula CER: ((CER Fecha Final / CER Fecha Inicio) - 1) × 100 = Porcentaje de Actualización.",
        usaAnual: false
      },
      anualizado: {
        nombre: "Porcentaje de interés anualizado",
        desdeLabel: "Fecha Inicio",
        hastaLabel: "Fecha Final",
        formula: "Fórmula Anualizada: (Días Transcurridos / 365) × Porcentaje Anual = Porcentaje de Actualización.",
        usaAnual: true
      }
    };

    const valoresCopia = {
      "int-capital": 0,
      "int-porcentaje": 0,
      "int-interes": 0,
      "int-total": 0
    };

    const sincronizarUIProcedimiento = () => {
      const proc = obtenerProcedimiento();
      const info = INFO_PROCEDIMIENTOS[proc] || INFO_PROCEDIMIENTOS.pasiva_bcra;
      if (lblDesde) lblDesde.textContent = info.desdeLabel;
      if (lblHasta) lblHasta.textContent = info.hastaLabel;
      if (hintFormula) hintFormula.textContent = info.formula;
      if (inpTna) inpTna.disabled = !info.usaAnual;
    };

    const calcular = () => {
      sincronizarUIProcedimiento();

      const proc = obtenerProcedimiento();
      const info = INFO_PROCEDIMIENTOS[proc] || INFO_PROCEDIMIENTOS.pasiva_bcra;
      const capital = parsearMonto(inpCapital.value);
      const fInicio = parsearFechaISO(inpDesde.value);
      const fFinal = parsearFechaISO(inpHasta.value);
      const tasaAnual = Math.max(0, parseFloat(inpTna ? inpTna.value : 36) || 0);

      valoresCopia["int-capital"] = capital;
      valoresCopia["int-porcentaje"] = 0;
      valoresCopia["int-interes"] = 0;
      valoresCopia["int-total"] = capital;

      const dias = fInicio && fFinal ? Math.max(0, diffDiasCorridos(fInicio, fFinal)) : 0;
      if (badgeDias) badgeDias.textContent = `${dias} ${dias === 1 ? "día" : "días"}`;
      if (outCapital) outCapital.textContent = formatearMoneda(capital);
      if (outPorcentaje) outPorcentaje.textContent = "0,0000 %";
      if (outInteres) outInteres.textContent = formatearMoneda(0);
      if (outTotal) outTotal.textContent = formatearMoneda(capital);
      if (outTexto) outTexto.value = "";

      if (!fInicio || !fFinal) {
        if (outCoefs) outCoefs.textContent = "Seleccioná Fecha Inicio y Fecha Final";
        return;
      }
      if (fFinal < fInicio) {
        if (outCoefs) outCoefs.textContent = "La Fecha Final no puede ser anterior a la Fecha Inicio";
        return;
      }
      if (capital <= 0) {
        if (outCoefs) outCoefs.textContent = "Ingresá un Importe ($) mayor a 0";
        return;
      }

      let pctActualizacion = 0;
      let detalleCoefs = "Serie histórica no cargada";
      let advertenciaRango = "";

      if (proc === "pasiva_bcra") {
        const cIni = lookupDiario(pasivaData, fInicio);
        const cFin = lookupDiario(pasivaData, fFinal);
        if (cIni !== null && cFin !== null) {
          pctActualizacion = (((cFin + 100) / (cIni + 100)) - 1) * 100;
          detalleCoefs = `Coef. Inicio: ${formatearNumeroSinSigno(cIni, 4)} · Coef. Final: ${formatearNumeroSinSigno(cFin, 4)}`;
          if (pasivaData && claveISO(fFinal) > pasivaData.maxDate) {
            advertenciaRango = ` (Nota: serie Pasiva BCRA cargada hasta ${pasivaData.maxDate}).`;
          }
        }
      } else if (proc === "sistema_resta") {
        const cIni = lookupDiario(pasivaData, fInicio);
        const cFin = lookupDiario(pasivaData, fFinal);
        if (cIni !== null && cFin !== null) {
          pctActualizacion = cFin - cIni;
          detalleCoefs = `Coef. Final (${formatearNumeroSinSigno(cFin, 4)}) - Coef. Inicio (${formatearNumeroSinSigno(cIni, 4)})`;
        }
      } else if (proc === "procedimiento_mixto") {
        const corte1 = parsearFechaISO("2002-01-06");
        const corte2 = parsearFechaISO("2002-01-07");
        const cIni = lookupDiario(pasivaData, fInicio);
        const cFin = lookupDiario(pasivaData, fFinal);

        if (cIni !== null && cFin !== null) {
          if (fFinal <= corte1) {
            pctActualizacion = cFin - cIni;
            detalleCoefs = `Tramo 1 (Resta): ${formatearNumeroSinSigno(cFin, 4)} - ${formatearNumeroSinSigno(cIni, 4)}`;
          } else if (fInicio >= corte2) {
            pctActualizacion = (((cFin + 100) / (cIni + 100)) - 1) * 100;
            detalleCoefs = `Tramo 2 (Pasiva): Inicio ${formatearNumeroSinSigno(cIni, 4)} · Final ${formatearNumeroSinSigno(cFin, 4)}`;
          } else {
            const cCorte1 = lookupDiario(pasivaData, corte1);
            const cCorte2 = lookupDiario(pasivaData, corte2);
            const pctTramo1 = cCorte1 - cIni;
            const factorTramo1 = 1 + pctTramo1 / 100;
            const factorTramo2 = (cFin + 100) / (cCorte2 + 100);
            pctActualizacion = (factorTramo1 * factorTramo2 - 1) * 100;
            detalleCoefs = `Tramo 1 (Resta al 06/01/02): ${formatearNumeroSinSigno(pctTramo1, 4)}% · Tramo 2 (Pasiva): Coef. ${formatearNumeroSinSigno(cFin, 4)}`;
          }
        }
      } else if (proc === "activa_bna") {
        const resBNA = calcularActivaPromedioBNA(fInicio, fFinal);
        if (resBNA) {
          pctActualizacion = resBNA.porcentaje;
          detalleCoefs = resBNA.detalleCoefs;
          if (activaData && `${fFinal.getFullYear()}-${pad2(fFinal.getMonth() + 1)}` > activaData.maxMonth) {
            advertenciaRango = ` (Nota: serie Activa BNA cargada hasta ${activaData.maxMonth}).`;
          }
        }
      } else if (proc === "cer") {
        const cIni = lookupDiario(cerData, fInicio);
        const cFin = lookupDiario(cerData, fFinal);
        if (cIni !== null && cFin !== null && cIni > 0) {
          pctActualizacion = ((cFin / cIni) - 1) * 100;
          detalleCoefs = `CER Inicio: ${formatearNumeroSinSigno(cIni, 4)} · CER Final: ${formatearNumeroSinSigno(cFin, 4)}`;
          if (cerData && claveISO(fFinal) > cerData.maxDate) {
            advertenciaRango = ` (Nota: sin datos CER en 2026; último coeficiente al ${cerData.maxDate}).`;
          }
        }
      } else if (proc === "anualizado") {
        pctActualizacion = (dias / 365) * tasaAnual;
        detalleCoefs = `${dias} días / 365 × ${formatearNumeroSinSigno(tasaAnual, 2)}% anual`;
      }

      const intereses = capital * (pctActualizacion / 100);
      const totalActualizado = capital + intereses;

      valoresCopia["int-porcentaje"] = pctActualizacion;
      valoresCopia["int-interes"] = intereses;
      valoresCopia["int-total"] = totalActualizado;

      if (outCoefs) outCoefs.textContent = detalleCoefs;
      if (outPorcentaje) outPorcentaje.textContent = `${formatearNumeroSinSigno(pctActualizacion, 4)} %`;
      if (outInteres) outInteres.textContent = formatearMoneda(intereses);
      if (outTotal) outTotal.textContent = formatearMoneda(totalActualizado);

      if (outTexto) {
        outTexto.value =
          `Importe base: ${formatearMoneda(capital)}. Período: ${formatearCorta(fInicio)} al ${formatearCorta(fFinal)} ` +
          `(${dias} días). Procedimiento: ${info.nombre} (${detalleCoefs}). ` +
          `Porcentaje de actualización: ${formatearNumeroSinSigno(pctActualizacion, 4)}% · ` +
          `Intereses/Actualización: ${formatearMoneda(intereses)} · Total actualizado: ${formatearMoneda(totalActualizado)}.` +
          `${advertenciaRango}`;
      }
    };

    const aplicarSeries = (rawSeries) => {
      series = rawSeries || {};
      pasivaData = series.pasivaBCRA || null;
      activaData = series.activaBNA || null;
      cerData = series.cer || null;
      fechaFinalDefecto = pasivaData && pasivaData.maxDate ? pasivaData.maxDate : "2026-07-31";
      if (!inpHasta.value) {
        inpHasta.value = fechaFinalDefecto;
      }
      calcular();
    };

    if (!inpHasta.value) {
      inpHasta.value = fechaFinalDefecto;
    }

    document.querySelectorAll(".jk-btn-copy[data-copy-int]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const clave = btn.dataset.copyInt;
        const val = valoresCopia[clave] ?? 0;
        const dec = clave === "int-porcentaje" ? 4 : 2;
        copiarTextoLimpio(formatearNumeroSinSigno(val, dec), btn);
      });
    });

    radiosProc.forEach((r) => {
      r.addEventListener("change", calcular);
    });

    [inpCapital, inpTna, inpDesde, inpHasta].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", calcular);
      el.addEventListener("change", calcular);
    });

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        inpCapital.value = "";
        inpDesde.value = "";
        inpHasta.value = fechaFinalDefecto;
        if (inpTna) inpTna.value = 36;
        const defRadio = document.querySelector('input[name="int-procedimiento"][value="pasiva_bcra"]');
        if (defRadio) defRadio.checked = true;
        calcular();
      });
    }

    calcular();

    if (typeof fetch === "function") {
      fetch("data/tasas-interes.json")
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error("HTTP " + res.status))))
        .then((data) => aplicarSeries(data))
        .catch(() => aplicarSeries(series));
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    try { inicializarCaducidad(); } catch (e) { console.error(e); }
    try { inicializarIntereses(); } catch (e) { console.error(e); }
  });
})();