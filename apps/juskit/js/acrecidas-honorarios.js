/* ==========================================================================
   JUSKIT — ACRECIDAS Y APORTES + ÓRDENES DE PAGO POR HONORARIOS
   ========================================================================== */

(() => {
  "use strict";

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

  const formatearMoneda = (num) =>
    "$ " +
    (Number.isFinite(num) ? num : 0).toLocaleString("es-AR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  // Copia únicamente el número formateado sin el signo "$" para evitar duplicarlo en el SAE
  const formatearNumeroSinSigno = (num) =>
    (Number.isFinite(num) ? num : 0).toLocaleString("es-AR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const copiarAlPortapapeles = async (texto, btn) => {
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

  /* ========================================================================
     1. ACRECIDAS, APORTES E IVA (CAPITAL O MÚLTIPLES REGULACIONES)
     ======================================================================== */
  function inicializarAcrecidas() {
    const radiosTipo = document.querySelectorAll('input[name="acr-base-tipo"]');
    const radiosIva = document.querySelectorAll('input[name="acr-iva"]');
    const grupoCapital = document.getElementById("acr-capital-group");
    const grupoHonorarios = document.getElementById("acr-honorarios-group");
    const listaRegulaciones = document.getElementById("acr-honorarios-list");
    const btnAddReg = document.getElementById("acr-btn-add-reg");

    const badgeBase = document.getElementById("acr-base-badge");
    const inpCapital = document.getElementById("acr-capital");
    const inpExtra = document.getElementById("acr-extra");
    const inpPct = document.getElementById("acr-porcentaje");
    const inpAportesPct = document.getElementById("acr-aportes-pct");
    const pillsPct = document.querySelectorAll(".jk-pill[data-acr-pct]");

    const rowAportes = document.getElementById("acr-row-aportes");
    const rowIva = document.getElementById("acr-row-iva");
    const rowAccesorios = document.getElementById("acr-row-accesorios");

    const outBaseLabel = document.getElementById("acr-res-base-label");
    const outBase = document.getElementById("acr-res-base");
    const outApPctLabel = document.getElementById("acr-res-ap-pct-label");
    const outAportes = document.getElementById("acr-res-aportes");
    const outPctLabel = document.getElementById("acr-res-pct-label");
    const outAcrecidas = document.getElementById("acr-res-acrecidas");
    const outIva = document.getElementById("acr-res-iva");
    const outAccLabel = document.getElementById("acr-res-acc-label");
    const outAccesorios = document.getElementById("acr-res-accesorios");
    const outTotalLabel = document.getElementById("acr-res-total-label");
    const outTotal = document.getElementById("acr-res-total");
    const btnReset = document.querySelector('[data-reset="acrecidas"]');

    if (!inpCapital || !inpPct) return;

    const sugerenciasEtapa = [
      "Principal / 1.ª Instancia",
      "Apelación / Cámara",
      "Incidente",
      "Ejecución de sentencia"
    ];

    const valoresNumericos = {
      "acr-base": 0,
      "acr-aportes": 0,
      "acr-acrecidas": 0,
      "acr-iva": 0,
      "acr-accesorios": 0,
      "acr-total": 0
    };

    const obtenerTipoBase = () => {
      const checked = document.querySelector('input[name="acr-base-tipo"]:checked');
      return checked ? checked.value : "capital";
    };

    const esResponsableInscripto = () => {
      const checked = document.querySelector('input[name="acr-iva"]:checked');
      return checked && checked.value === "ri";
    };

    const sumarRegulaciones = () => {
      if (!listaRegulaciones) return 0;
      let suma = 0;
      listaRegulaciones.querySelectorAll(".acr-reg-monto").forEach((inp) => {
        suma += parsearMonto(inp.value);
      });
      return suma;
    };

    const actualizarBotonesQuitar = () => {
      if (!listaRegulaciones) return;
      const filas = listaRegulaciones.querySelectorAll(".acr-reg-row");
      filas.forEach((fila, idx) => {
        const btnRemove = fila.querySelector(".jk-btn-remove-reg");
        if (btnRemove) {
          btnRemove.classList.toggle("is-hidden", filas.length === 1 && idx === 0);
        }
      });
    };

    const crearFilaRegulacion = (conceptoDefault = "") => {
      const fila = document.createElement("div");
      fila.className = "acr-reg-row";

      const inpConcepto = document.createElement("input");
      inpConcepto.type = "text";
      inpConcepto.className = "acr-reg-concepto";
      inpConcepto.setAttribute("list", "acr-reg-sugerencias");
      inpConcepto.placeholder = "Etapa o incidente";
      inpConcepto.value = conceptoDefault;

      const inpMonto = document.createElement("input");
      inpMonto.type = "text";
      inpMonto.className = "acr-reg-monto";
      inpMonto.setAttribute("inputmode", "decimal");
      inpMonto.placeholder = "0,00";
      inpMonto.autocomplete = "off";

      const btnRemove = document.createElement("button");
      btnRemove.type = "button";
      btnRemove.className = "jk-btn-remove-reg";
      btnRemove.title = "Quitar regulación";
      btnRemove.setAttribute("aria-label", "Quitar regulación");
      btnRemove.textContent = "×";

      inpMonto.addEventListener("input", calcular);
      btnRemove.addEventListener("click", () => {
        fila.remove();
        actualizarBotonesQuitar();
        calcular();
      });

      fila.appendChild(inpConcepto);
      fila.appendChild(inpMonto);
      fila.appendChild(btnRemove);
      return fila;
    };

    const sincronizarVisibilidad = (esHonorarios, esRI) => {
      if (grupoCapital) grupoCapital.classList.toggle("hidden", esHonorarios);
      if (grupoHonorarios) grupoHonorarios.classList.toggle("hidden", !esHonorarios);

      if (badgeBase) {
        if (!esHonorarios) {
          badgeBase.textContent = "Base: Capital";
        } else {
          badgeBase.textContent = esRI ? "Honorarios · Resp. Inscripto" : "Honorarios · Monotributo";
        }
      }

      if (outBaseLabel) {
        outBaseLabel.textContent = esHonorarios
          ? "Honorarios regulados totales"
          : "Base de cálculo";
      }

      if (rowAportes) rowAportes.classList.toggle("hidden", !esHonorarios);
      if (rowIva) rowIva.classList.toggle("hidden", !(esHonorarios && esRI));
      if (rowAccesorios) rowAccesorios.classList.toggle("hidden", !esHonorarios);

      if (outAccLabel) {
        outAccLabel.textContent = esRI
          ? "Total accesorios (Aportes + Acrecidas + IVA)"
          : "Total accesorios (Aportes + Acrecidas)";
      }

      if (outTotalLabel) {
        if (!esHonorarios) {
          outTotalLabel.textContent = "Total (Base + Acrecidas)";
        } else {
          outTotalLabel.textContent = esRI
            ? "Total general (Honorarios + Aportes + Acrecidas + IVA)"
            : "Total general (Honorarios + Aportes + Acrecidas)";
        }
      }
    };

    const sincronizarPills = (pctActual) => {
      pillsPct.forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.acrPct) === Number(pctActual));
      });
    };

    const calcular = () => {
      const esHonorarios = obtenerTipoBase() === "honorarios";
      const esRI = esHonorarios && esResponsableInscripto();
      sincronizarVisibilidad(esHonorarios, esRI);

      const base = esHonorarios
        ? sumarRegulaciones()
        : parsearMonto(inpCapital.value) + parsearMonto(inpExtra ? inpExtra.value : 0);

      const pctAportes = Math.max(0, parseFloat(inpAportesPct ? inpAportesPct.value : 10) || 0);
      const pctAcrecidas = Math.max(0, parseFloat(inpPct.value) || 0);

      const aportes = esHonorarios ? base * (pctAportes / 100) : 0;
      const acrecidas = base * (pctAcrecidas / 100);
      const iva = esRI ? base * 0.21 : 0;
      const accesorios = aportes + acrecidas + iva;
      const total = base + accesorios;

      valoresNumericos["acr-base"] = base;
      valoresNumericos["acr-aportes"] = aportes;
      valoresNumericos["acr-acrecidas"] = acrecidas;
      valoresNumericos["acr-iva"] = iva;
      valoresNumericos["acr-accesorios"] = accesorios;
      valoresNumericos["acr-total"] = total;

      outBase.textContent = formatearMoneda(base);
      if (outApPctLabel) outApPctLabel.textContent = String(pctAportes);
      if (outAportes) outAportes.textContent = formatearMoneda(aportes);
      if (outPctLabel) outPctLabel.textContent = String(pctAcrecidas);
      outAcrecidas.textContent = formatearMoneda(acrecidas);
      if (outIva) outIva.textContent = formatearMoneda(iva);
      if (outAccesorios) outAccesorios.textContent = formatearMoneda(accesorios);
      outTotal.textContent = formatearMoneda(total);
    };

    if (listaRegulaciones) {
      listaRegulaciones.querySelectorAll(".acr-reg-monto").forEach((inp) => {
        inp.addEventListener("input", calcular);
      });
    }

    if (btnAddReg && listaRegulaciones) {
      btnAddReg.addEventListener("click", () => {
        const cantActual = listaRegulaciones.querySelectorAll(".acr-reg-row").length;
        const etiqueta = sugerenciasEtapa[cantActual] || `Regulación ${cantActual + 1}`;
        const nuevaFila = crearFilaRegulacion(etiqueta);
        listaRegulaciones.appendChild(nuevaFila);
        actualizarBotonesQuitar();
        const inputMonto = nuevaFila.querySelector(".acr-reg-monto");
        if (inputMonto) inputMonto.focus();
      });
    }

    document.querySelectorAll(".jk-btn-copy[data-copy-num]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const clave = btn.dataset.copyNum;
        const valor = valoresNumericos[clave] ?? 0;
        copiarAlPortapapeles(formatearNumeroSinSigno(valor), btn);
      });
    });

    radiosTipo.forEach((radio) => {
      radio.addEventListener("change", calcular);
    });

    radiosIva.forEach((radio) => {
      radio.addEventListener("change", calcular);
    });

    pillsPct.forEach((btn) => {
      btn.addEventListener("click", () => {
        const valor = Number(btn.dataset.acrPct);
        inpPct.value = valor;
        sincronizarPills(valor);
        calcular();
      });
    });

    [inpCapital, inpExtra, inpPct, inpAportesPct].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", () => {
        if (el === inpPct) sincronizarPills(inpPct.value);
        calcular();
      });
    });

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        const radioCapital = document.querySelector('input[name="acr-base-tipo"][value="capital"]');
        if (radioCapital) radioCapital.checked = true;

        const radioMono = document.querySelector('input[name="acr-iva"][value="mono"]');
        if (radioMono) radioMono.checked = true;

        inpCapital.value = "";
        if (inpExtra) inpExtra.value = "";
        inpPct.value = 30;
        if (inpAportesPct) inpAportesPct.value = 10;

        if (listaRegulaciones) {
          listaRegulaciones.innerHTML = "";
          listaRegulaciones.appendChild(crearFilaRegulacion("Principal / 1.ª Instancia"));
          actualizarBotonesQuitar();
        }

        sincronizarPills(30);
        calcular();
      });
    }

    actualizarBotonesQuitar();
    calcular();
  }

  /* ========================================================================
     2. ÓRDENES DE PAGO POR HONORARIOS (LEY 6059 + IVA + PRORRATEO)
     ======================================================================== */
  function inicializarHonorarios() {
    const inpFondo = document.getElementById("hon-fondo");
    const inpApelacion = document.getElementById("hon-apelacion");
    const inpBanco = document.getElementById("hon-banco");
    const inpProfesional = document.getElementById("hon-profesional");
    const radiosIva = document.querySelectorAll('input[name="hon-iva"]');

    const badgeModo = document.getElementById("hon-modo-badge");
    const outRegulado = document.getElementById("hon-res-regulado");
    const outNeto = document.getElementById("hon-res-neto");
    const outTransferir = document.getElementById("hon-res-transferir");
    const outCaja = document.getElementById("hon-res-caja");
    const outIva = document.getElementById("hon-res-iva");
    const outTotal = document.getElementById("hon-res-total");
    const rowSaldo = document.getElementById("hon-row-saldo");
    const outSaldo = document.getElementById("hon-res-saldo");
    const outTexto = document.getElementById("hon-texto");
    const btnReset = document.querySelector('[data-reset="honorarios"]');

    if (!inpFondo || !inpApelacion) return;

    const esResponsableInscripto = () => {
      const checked = document.querySelector('input[name="hon-iva"]:checked');
      return checked && checked.value === "ri";
    };

    const calcular = () => {
      const fondo = parsearMonto(inpFondo.value);
      const apelacion = parsearMonto(inpApelacion.value);
      const regulado = fondo + apelacion;
      const tieneBanco = inpBanco && inpBanco.value.trim() !== "";
      const saldoBanco = tieneBanco ? parsearMonto(inpBanco.value) : Infinity;
      const esRI = esResponsableInscripto();

      const coefTotal = esRI ? 1.31 : 1.1;
      const totalNecesario = regulado * coefTotal;

      if (regulado <= 0) {
        badgeModo.textContent = "Pago Total (100%)";
        badgeModo.classList.remove("is-prorrateo");
        outRegulado.textContent = "$ 0,00";
        outNeto.textContent = "$ 0,00";
        outTransferir.textContent = "$ 0,00";
        outCaja.textContent = "$ 0,00";
        outIva.textContent = "$ 0,00";
        outTotal.textContent = "$ 0,00";
        if (rowSaldo) rowSaldo.classList.add("hidden");
        if (outTexto) outTexto.value = "";
        return;
      }

      let esProrrateo = false;
      let baseImputada = regulado;
      let totalOrden = totalNecesario;

      if (tieneBanco && saldoBanco < totalNecesario) {
        esProrrateo = true;
        baseImputada = saldoBanco / coefTotal;
        totalOrden = saldoBanco;
      }

      const transferir = baseImputada * 0.92;
      const caja = baseImputada * 0.18;
      const iva = esRI ? baseImputada * 0.21 : 0;
      const saldoPendiente = Math.max(0, regulado - baseImputada);

      if (esProrrateo) {
        badgeModo.textContent = "Prorrateo por Saldo Bancario";
        badgeModo.classList.add("is-prorrateo");
      } else {
        badgeModo.textContent = "Pago Total (100%)";
        badgeModo.classList.remove("is-prorrateo");
      }

      outRegulado.textContent = formatearMoneda(regulado);
      outNeto.textContent = formatearMoneda(baseImputada);
      outTransferir.textContent = formatearMoneda(transferir);
      outCaja.textContent = formatearMoneda(caja);
      outIva.textContent = formatearMoneda(iva);
      outTotal.textContent = formatearMoneda(totalOrden);

      if (rowSaldo && outSaldo) {
        if (esProrrateo && saldoPendiente > 0.009) {
          rowSaldo.classList.remove("hidden");
          outSaldo.textContent = formatearMoneda(saldoPendiente);
        } else {
          rowSaldo.classList.add("hidden");
        }
      }

      if (outTexto) {
        const profNombre = inpProfesional && inpProfesional.value.trim()
          ? inpProfesional.value.trim()
          : "el/la profesional interviniente";
        const condFiscal = esRI ? "Responsable Inscripto" : "Monotributista";
        const detalleProrrateo = esProrrateo
          ? ` (libramiento prorrateado por saldo disponible en cuenta judicial; saldo de honorarios pendiente: ${formatearMoneda(saldoPendiente)})`
          : "";

        outTexto.value =
          `Líbrese orden de pago por la suma total de ${formatearMoneda(totalOrden)} a favor de ${profNombre} ` +
          `(${condFiscal})${detalleProrrateo}, imputando ${formatearMoneda(transferir)} en concepto de honorarios ` +
          `(92% neto), ${formatearMoneda(caja)} con destino a la Caja de Previsión y Seguridad Social de Abogados ` +
          `y Procuradores de Tucumán (Ley N.° 6059 - 18%)` +
          (esRI ? ` y ${formatearMoneda(iva)} en concepto de IVA (21%).` : `.`);
      }
    };

    [inpFondo, inpApelacion, inpBanco, inpProfesional].forEach((el) => {
      if (el) el.addEventListener("input", calcular);
    });

    radiosIva.forEach((radio) => {
      radio.addEventListener("change", calcular);
    });

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        inpFondo.value = "";
        inpApelacion.value = "";
        if (inpBanco) inpBanco.value = "";
        if (inpProfesional) inpProfesional.value = "";
        const mono = document.querySelector('input[name="hon-iva"][value="mono"]');
        if (mono) mono.checked = true;
        calcular();
      });
    }

    calcular();
  }

  document.addEventListener("DOMContentLoaded", () => {
    inicializarAcrecidas();
    inicializarHonorarios();
  });
})();