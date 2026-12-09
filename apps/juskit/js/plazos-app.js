/* ==========================================================================
   JUSKIT — NAVEGACIÓN, COPIADO RÁPIDO, PLAZOS PROCESALES,
   PERÍODO DE PRUEBA (LCT) Y APERTURA A PRUEBA (CPCCT TUCUMÁN)
   ========================================================================== */

(() => {
  "use strict";

  const DIAS_SEMANA = [
    "domingo",
    "lunes",
    "martes",
    "miércoles",
    "jueves",
    "viernes",
    "sábado"
  ];

  const MESES = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre"
  ];

  // Feriados nacionales y provinciales fijos (MM-DD)
  const FERIADOS_FIJOS = new Set([
    "01-01", // Año Nuevo
    "03-24", // Día Nacional de la Memoria por la Verdad y la Justicia
    "04-02", // Día del Veterano y de los Caídos en la Guerra de Malvinas
    "05-01", // Día del Trabajador
    "05-25", // Día de la Revolución de Mayo
    "06-17", // Paso a la Inmortalidad del Gral. Martín Miguel de Güemes
    "06-20", // Paso a la Inmortalidad del Gral. Manuel Belgrano
    "07-09", // Día de la Independencia
    "08-17", // Paso a la Inmortalidad del Gral. José de San Martín
    "09-24", // Batalla de Tucumán (Feriado Provincial)
    "10-12", // Día del Respeto a la Diversidad Cultural
    "11-20", // Día de la Soberanía Nacional
    "12-08", // Inmaculada Concepción de María
    "12-25"  // Navidad
  ]);

  // Días no laborables con fines turísticos, asuetos CSJT o suspensiones puntuales (YYYY-MM-DD)
  const DIAS_INHABILES_EXTRA = new Set([
    "2026-12-07" // Día no laborable con fines turísticos (previo al feriado del 8 de diciembre)
  ]);

  // Fechas exactas de feria judicial de invierno fijadas por Acordada de la CSJT (YYYY-MM-DD)
  const FERIA_INVIERNO_FECHAS = new Set([]);

  const CONFIG_APERTURA = {
    ordinario_ofrec: {
      badge: "Ordinario · Ofrecimiento",
      diasSugeridos: 10,
      refLegal: "Art. 445 inc. 2 CPCCT (plazo común de 10 días para ofrecer prueba)",
      nota: "Ref. Art. 445 inc. 2 CPCCT: plazo común de 10 días para ofrecer prueba; ajustá los días si el proveído fija otro término."
    },
    ordinario_apertura: {
      badge: "Ordinario · Prueba",
      diasSugeridos: 15,
      refLegal: "Arts. 320 y 453–457 CPCCT (apertura a prueba / plan de trabajo hasta Segunda Audiencia)",
      nota: "Ref. Arts. 320 y 453–457 CPCCT: hechos conducentes controvertidos (Art. 320) y plan de trabajo/producción de prueba en audiencias (Segunda Audiencia en término no superior a 90 días, Art. 457)."
    },
    sumario: {
      badge: "Sumario",
      diasSugeridos: 10,
      refLegal: "Arts. 469–472 CPCCT (juicio sumario / plazos de prueba y audiencias)",
      nota: "Ref. Arts. 469–472 CPCCT: verificá el plazo de producción o la fecha fijada para la Segunda Audiencia (no mayor a 60 días, Art. 471)."
    },
    ejecutivo_op: {
      badge: "Ejecutivo · Excepciones",
      diasSugeridos: 5,
      refLegal: "Arts. 590, 595 y 597 CPCCT (oposición de excepciones / traslado / plazo común de prueba)",
      nota: "Ref. Arts. 590, 595 y 597 CPCCT: 5 días para oponer excepciones y ofrecer prueba (Art. 590), 5 días de traslado (Art. 595) o plazo común de prueba que fije el juez (Art. 597, sin término extraordinario)."
    },
    monitorio_op: {
      badge: "Monitorio · Oposición",
      diasSugeridos: 10,
      refLegal: "Arts. 536–541 CPCCT (oposición a sentencia monitoria / sustanciación probatoria)",
      nota: "Ref. Arts. 536–541 CPCCT: 10 días para deducir oposición fundada (Art. 536) o días hábiles del trámite de conocimiento que corresponda."
    },
    incidente_liq: {
      badge: "Incidentes / Liquidación",
      diasSugeridos: 15,
      refLegal: "Arts. 236, 621 y 642 CPCCT (plazo probatorio en impugnaciones / incidentes)",
      nota: "Ref. Arts. 236, 621 y 642 CPCCT: 15 días de plazo probatorio cuando se ofrece prueba en impugnación de estimación/daños (Arts. 621 y 642), o término fijado hasta audiencia única de incidentes (Art. 236, no mayor a 20 días)."
    },
    csjt_originaria: {
      badge: "Originaria CSJT",
      diasSugeridos: 30,
      refLegal: "Arts. 439 / 468 CPCCT (período probatorio en causa originaria ante la Corte)",
      nota: "Ref. Arts. 439 / 468 CPCCT: cargá los días hábiles del período probatorio dispuestos en la causa originaria."
    }
  };

  const pad2 = (n) => String(n).padStart(2, "0");

  const claveMesDia = (fecha) =>
    `${pad2(fecha.getMonth() + 1)}-${pad2(fecha.getDate())}`;

  const claveISO = (fecha) =>
    `${fecha.getFullYear()}-${pad2(fecha.getMonth() + 1)}-${pad2(fecha.getDate())}`;

  const formatearCorta = (fecha) =>
    `${pad2(fecha.getDate())}/${pad2(fecha.getMonth() + 1)}/${fecha.getFullYear()}`;

  const parsearFechaLocal = (isoStr) => {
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
    const anioDestino = Math.floor(totalMeses / 12);
    const mesDestino = ((totalMeses % 12) + 12) % 12;
    const ultimoDiaMes = new Date(anioDestino, mesDestino + 1, 0).getDate();
    const diaDestino = Math.min(fecha.getDate(), ultimoDiaMes);
    return new Date(anioDestino, mesDestino, diaDestino, 12, 0, 0);
  };

  const diferenciaDiasCorridos = (fechaDesde, fechaHasta) => {
    const utcDesde = Date.UTC(fechaDesde.getFullYear(), fechaDesde.getMonth(), fechaDesde.getDate());
    const utcHasta = Date.UTC(fechaHasta.getFullYear(), fechaHasta.getMonth(), fechaHasta.getDate());
    return Math.round((utcHasta - utcDesde) / 86400000);
  };

  const formatearFechaLarga = (fecha) => {
    const diaSem = DIAS_SEMANA[fecha.getDay()];
    const dia = fecha.getDate();
    const mes = MESES[fecha.getMonth()];
    const anio = fecha.getFullYear();
    return `${diaSem.charAt(0).toUpperCase() + diaSem.slice(1)} ${dia} de ${mes} de ${anio}`;
  };

  const obtenerFeriadosMoviles = (anio) => {
    const a = anio % 19;
    const b = Math.floor(anio / 100);
    const c = anio % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31);
    const dia = ((h + l - 7 * m + 114) % 31) + 1;

    const pascua = new Date(anio, mes - 1, dia, 12, 0, 0);
    return new Set([
      claveISO(sumarDiasCorridos(pascua, -48)),
      claveISO(sumarDiasCorridos(pascua, -47)),
      claveISO(sumarDiasCorridos(pascua, -3)),
      claveISO(sumarDiasCorridos(pascua, -2))
    ]);
  };

  const cacheMoviles = new Map();

  const esDiaHabilJudicial = (fecha, descontarFeria) => {
    const dow = fecha.getDay();
    if (dow === 0 || dow === 6) return false;

    const iso = claveISO(fecha);
    if (DIAS_INHABILES_EXTRA.has(iso)) return false;

    if (descontarFeria) {
      if (fecha.getMonth() === 0) return false;
      if (FERIA_INVIERNO_FECHAS.has(iso)) return false;
    }

    if (FERIADOS_FIJOS.has(claveMesDia(fecha))) return false;

    const anio = fecha.getFullYear();
    if (!cacheMoviles.has(anio)) {
      cacheMoviles.set(anio, obtenerFeriadosMoviles(anio));
    }
    if (cacheMoviles.get(anio).has(iso)) return false;

    return true;
  };

  const avanzarHabilRegistrandoSaltos = (desdeFecha, descontarFeria, saltosAcumulados) => {
    let cursor = sumarDiasCorridos(desdeFecha, 1);
    while (!esDiaHabilJudicial(cursor, descontarFeria)) {
      if (saltosAcumulados) {
        saltosAcumulados.push(formatearCorta(cursor));
      }
      cursor = sumarDiasCorridos(cursor, 1);
    }
    return cursor;
  };

  const computarPlazoJudicial = (fechaBase, diasHabiles, descontarFeria) => {
    const saltos = [];
    let notifEfectiva = new Date(fechaBase.getTime());
    while (!esDiaHabilJudicial(notifEfectiva, descontarFeria)) {
      saltos.push(formatearCorta(notifEfectiva));
      notifEfectiva = sumarDiasCorridos(notifEfectiva, 1);
    }

    const diaInicio = avanzarHabilRegistrandoSaltos(notifEfectiva, descontarFeria, saltos);
    let diaVencimiento = new Date(diaInicio.getTime());
    for (let i = 1; i < diasHabiles; i++) {
      diaVencimiento = avanzarHabilRegistrandoSaltos(diaVencimiento, descontarFeria, saltos);
    }

    const diaGracia = avanzarHabilRegistrandoSaltos(diaVencimiento, descontarFeria, null);
    return { diaInicio, diaVencimiento, diaGracia, saltos };
  };

  /* ========================================================================
     1. CONTROL DE NAVEGACIÓN LATERAL Y BOTONES DE COPIADO
     ======================================================================== */
  function inicializarTabsYCopiado() {
    const tabs = document.querySelectorAll(".jk-nav-item[data-tab]");
    const paneles = document.querySelectorAll(".jk-panel");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const destino = tab.dataset.tab;

        tabs.forEach((t) => {
          const activo = t === tab;
          t.classList.toggle("active", activo);
          t.setAttribute("aria-selected", activo ? "true" : "false");
        });

        paneles.forEach((panel) => {
          const visible = panel.id === `panel-${destino}`;
          panel.classList.toggle("active", visible);
          panel.classList.toggle("hidden", !visible);
        });
      });
    });

    document.querySelectorAll(".jk-btn-copy[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const target = document.getElementById(btn.dataset.copy);
        if (!target || !target.value.trim()) return;

        const textoOriginal = btn.textContent;
        try {
          await navigator.clipboard.writeText(target.value);
        } catch {
          target.select();
          document.execCommand("copy");
        }

        btn.classList.add("is-copied");
        btn.textContent = "¡Copiado!";
        setTimeout(() => {
          btn.classList.remove("is-copied");
          btn.textContent = textoOriginal;
        }, 1800);
      });
    });
  }

  /* ========================================================================
     2. CALCULADORA DE PLAZOS PROCESALES (CPCCT TUCUMÁN — LEY N.° 9.531)
     ======================================================================== */
  function inicializarPlazos() {
    const inputFecha = document.getElementById("plz-fecha");
    const inputDias = document.getElementById("plz-dias");
    const checkFeria = document.getElementById("plz-feria");
    const pillsDias = document.querySelectorAll(".jk-pill[data-plz-dias]");

    const outInicio = document.getElementById("plz-res-inicio");
    const outVencimiento = document.getElementById("plz-res-vencimiento");
    const outGracia = document.getElementById("plz-res-gracia");
    const outTexto = document.getElementById("plz-texto");
    const btnReset = document.querySelector('[data-reset="plazos"]');

    if (!inputFecha || !inputDias) return;

    const hoyISO = () => claveISO(new Date());

    const sincronizarPills = (diasActual) => {
      pillsDias.forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.plzDias) === diasActual);
      });
    };

    const calcular = () => {
      const fechaNotif = parsearFechaLocal(inputFecha.value);
      const diasHabiles = Math.max(1, parseInt(inputDias.value, 10) || 1);
      const descontarFeria = Boolean(checkFeria && checkFeria.checked);

      if (!fechaNotif) {
        outInicio.textContent = "—";
        outVencimiento.textContent = "—";
        outGracia.textContent = "—";
        outTexto.value = "";
        return;
      }

      const { diaInicio, diaVencimiento, diaGracia, saltos } = computarPlazoJudicial(
        fechaNotif,
        diasHabiles,
        descontarFeria
      );

      outInicio.textContent = formatearFechaLarga(diaInicio);
      outVencimiento.textContent = formatearFechaLarga(diaVencimiento);
      outGracia.textContent = `${formatearFechaLarga(diaGracia)} (2 primeras horas)`;

      const detalleSaltos =
        saltos.length > 0
          ? ` Días inhábiles/feriados descontados en el cómputo: ${saltos.join(", ")}.`
          : "";

      outTexto.value =
        `Notificado el ${formatearFechaLarga(fechaNotif)}, el plazo de ${diasHabiles} ` +
        `${diasHabiles === 1 ? "día hábil" : "días hábiles"} (CPCCT - Ley N.° 9.531) ` +
        `inició su cómputo el ${formatearFechaLarga(diaInicio)}, venciendo el ${formatearFechaLarga(diaVencimiento)} ` +
        `y admitiéndose con cargo extraordinario (dos primeras horas de despacho) hasta el ${formatearFechaLarga(diaGracia)}.` +
        `${detalleSaltos} (Verificar acordadas vigentes de la CSJT sobre asuetos o feria de invierno).`;
    };

    inputFecha.value = hoyISO();

    pillsDias.forEach((btn) => {
      btn.addEventListener("click", () => {
        const valor = Number(btn.dataset.plzDias);
        inputDias.value = valor;
        sincronizarPills(valor);
        calcular();
      });
    });

    inputDias.addEventListener("input", () => {
      sincronizarPills(Number(inputDias.value));
      calcular();
    });

    inputFecha.addEventListener("change", calcular);
    if (checkFeria) checkFeria.addEventListener("change", calcular);

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        inputFecha.value = hoyISO();
        inputDias.value = 5;
        if (checkFeria) checkFeria.checked = true;
        sincronizarPills(5);
        calcular();
      });
    }

    calcular();
  }

  /* ========================================================================
     3. CALCULADORA DE PERÍODO DE PRUEBA (LABORAL — LCT)
     ======================================================================== */
  function inicializarPeriodoPrueba() {
    const inputIngreso = document.getElementById("prb-ingreso");
    const inputMeses = document.getElementById("prb-meses");
    const inputCorte = document.getElementById("prb-corte");
    const pillsMeses = document.querySelectorAll(".jk-pill[data-prb-meses]");

    const badgeEstado = document.getElementById("prb-estado-badge");
    const outFin = document.getElementById("prb-res-fin");
    const outTranscurridos = document.getElementById("prb-res-transcurridos");
    const outRestantes = document.getElementById("prb-res-restantes");
    const outTexto = document.getElementById("prb-texto");
    const btnReset = document.querySelector('[data-reset="prueba"]');

    if (!inputIngreso || !inputMeses || !inputCorte) return;

    const hoyISO = () => claveISO(new Date());

    const sincronizarPills = (mesesActual) => {
      pillsMeses.forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.prbMeses) === mesesActual);
      });
    };

    const calcular = () => {
      const fechaIngreso = parsearFechaLocal(inputIngreso.value);
      const meses = Math.max(1, parseInt(inputMeses.value, 10) || 1);
      const fechaCorte = parsearFechaLocal(inputCorte.value) || parsearFechaLocal(hoyISO());

      if (!fechaIngreso) {
        badgeEstado.textContent = "Pendiente de fecha";
        badgeEstado.classList.remove("is-prorrateo");
        outFin.textContent = "—";
        outTranscurridos.textContent = "—";
        outRestantes.textContent = "—";
        outTexto.value = "";
        return;
      }

      const fechaFin = sumarMesesCalendario(fechaIngreso, meses);
      const transcurridos = Math.max(0, diferenciaDiasCorridos(fechaIngreso, fechaCorte));
      const restantes = diferenciaDiasCorridos(fechaCorte, fechaFin);

      outFin.textContent = formatearFechaLarga(fechaFin);
      outTranscurridos.textContent = `${transcurridos} ${transcurridos === 1 ? "día corrido" : "días corridos"}`;

      let situacionTexto = "";
      if (restantes > 0) {
        badgeEstado.textContent = `Vigente (${restantes} d restantes)`;
        badgeEstado.classList.remove("is-prorrateo");
        outRestantes.textContent = `${restantes} ${restantes === 1 ? "día corrido" : "días corridos"}`;
        situacionTexto = `a la fecha de corte (${formatearCorta(fechaCorte)}) restan ${restantes} días corridos para su vencimiento`;
      } else if (restantes === 0) {
        badgeEstado.textContent = "Vence hoy";
        badgeEstado.classList.add("is-prorrateo");
        outRestantes.textContent = "0 días (último día)";
        situacionTexto = `a la fecha de corte (${formatearCorta(fechaCorte)}) opera su vencimiento hoy`;
      } else {
        const diasVencidos = Math.abs(restantes);
        badgeEstado.textContent = `Vencido hace ${diasVencidos} d`;
        badgeEstado.classList.add("is-prorrateo");
        outRestantes.textContent = `Vencido (${diasVencidos} d)`;
        situacionTexto = `a la fecha de corte (${formatearCorta(fechaCorte)}) el período de prueba venció hace ${diasVencidos} días corridos`;
      }

      outTexto.value =
        `Con fecha de ingreso el ${formatearFechaLarga(fechaIngreso)} y un plazo computado de ` +
        `${meses} ${meses === 1 ? "mes" : "meses"}, el período de prueba finaliza el ${formatearFechaLarga(fechaFin)} ` +
        `(${transcurridos} días corridos transcurridos al corte; ${situacionTexto}). ` +
        `Sujeto a convenio colectivo aplicable, registración desde el inicio y normativa vigente.`;
    };

    inputCorte.value = hoyISO();

    pillsMeses.forEach((btn) => {
      btn.addEventListener("click", () => {
        const valor = Number(btn.dataset.prbMeses);
        inputMeses.value = valor;
        sincronizarPills(valor);
        calcular();
      });
    });

    inputMeses.addEventListener("input", () => {
      sincronizarPills(Number(inputMeses.value));
      calcular();
    });

    inputIngreso.addEventListener("change", calcular);
    inputCorte.addEventListener("change", calcular);

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        inputIngreso.value = "";
        inputMeses.value = 6;
        inputCorte.value = hoyISO();
        sincronizarPills(6);
        calcular();
      });
    }

    calcular();
  }

  /* ========================================================================
     4. CALCULADORA DE APERTURA A PRUEBA / PLAZOS PROBATORIOS (CPCCT)
     ======================================================================== */
  function inicializarAperturaPrueba() {
    const selJuicio = document.getElementById("apr-juicio");
    const notaNorma = document.getElementById("apr-nota-norma");
    const badgeJuicio = document.getElementById("apr-badge-juicio");
    const inpFecha = document.getElementById("apr-fecha");
    const inpDias = document.getElementById("apr-dias");
    const chkFeria = document.getElementById("apr-feria");
    const pillsDias = document.querySelectorAll(".jk-pill[data-apr-dias]");

    const outInicio = document.getElementById("apr-res-inicio");
    const outVencimiento = document.getElementById("apr-res-vencimiento");
    const outGracia = document.getElementById("apr-res-gracia");
    const outTexto = document.getElementById("apr-texto");
    const btnReset = document.querySelector('[data-reset="apertura"]');

    if (!selJuicio || !inpFecha || !inpDias) return;

    const hoyISO = () => claveISO(new Date());

    const sincronizarPills = (diasActual) => {
      pillsDias.forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.aprDias) === Number(diasActual));
      });
    };

    const aplicarTipoJuicio = () => {
      const cfg = CONFIG_APERTURA[selJuicio.value] || CONFIG_APERTURA.ordinario_ofrec;
      if (badgeJuicio) badgeJuicio.textContent = cfg.badge;
      if (notaNorma) notaNorma.textContent = cfg.nota;
      inpDias.value = cfg.diasSugeridos;
      sincronizarPills(cfg.diasSugeridos);
    };

    const calcular = () => {
      const cfg = CONFIG_APERTURA[selJuicio.value] || CONFIG_APERTURA.ordinario_ofrec;
      const fechaBase = parsearFechaLocal(inpFecha.value);
      const diasHabiles = Math.max(1, parseInt(inpDias.value, 10) || 1);
      const descontarFeria = Boolean(chkFeria && chkFeria.checked);

      if (!fechaBase) {
        outInicio.textContent = "—";
        outVencimiento.textContent = "—";
        outGracia.textContent = "—";
        outTexto.value = "";
        return;
      }

      const { diaInicio, diaVencimiento, diaGracia, saltos } = computarPlazoJudicial(
        fechaBase,
        diasHabiles,
        descontarFeria
      );

      outInicio.textContent = formatearFechaLarga(diaInicio);
      outVencimiento.textContent = formatearFechaLarga(diaVencimiento);
      outGracia.textContent = `${formatearFechaLarga(diaGracia)} (2 primeras horas)`;

      const detalleSaltos =
        saltos.length > 0
          ? ` Días inhábiles/feriados descontados: ${saltos.join(", ")}.`
          : "";

      outTexto.value =
        `Notificado el ${formatearFechaLarga(fechaBase)}, el plazo computado de ${diasHabiles} ` +
        `${diasHabiles === 1 ? "día hábil" : "días hábiles"} (${cfg.refLegal}) ` +
        `comenzó a correr el ${formatearFechaLarga(diaInicio)}, operando su vencimiento el ${formatearFechaLarga(diaVencimiento)} ` +
        `y con cargo extraordinario (dos primeras horas) hasta el ${formatearFechaLarga(diaGracia)}.` +
        `${detalleSaltos}`;
    };

    inpFecha.value = hoyISO();
    aplicarTipoJuicio();

    selJuicio.addEventListener("change", () => {
      aplicarTipoJuicio();
      calcular();
    });

    pillsDias.forEach((btn) => {
      btn.addEventListener("click", () => {
        const valor = Number(btn.dataset.aprDias);
        inpDias.value = valor;
        sincronizarPills(valor);
        calcular();
      });
    });

    inpDias.addEventListener("input", () => {
      sincronizarPills(Number(inpDias.value));
      calcular();
    });

    inpFecha.addEventListener("change", calcular);
    if (chkFeria) chkFeria.addEventListener("change", calcular);

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        selJuicio.value = "ordinario_ofrec";
        inpFecha.value = hoyISO();
        if (chkFeria) chkFeria.checked = true;
        aplicarTipoJuicio();
        calcular();
      });
    }

    calcular();
  }

  document.addEventListener("DOMContentLoaded", () => {
    inicializarTabsYCopiado();
    inicializarPlazos();
    inicializarPeriodoPrueba();
    inicializarAperturaPrueba();
  });
})();