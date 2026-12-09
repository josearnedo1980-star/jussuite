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
     1. ACRECIDAS Y APORTES DEL DEMANDADO (CAPITAL U HONORARIOS REGULADOS)
     ======================================================================== */
  function inicializarAcrecidas() {
    const radiosTipo = document.querySelectorAll('input[name="acr-base-tipo"]');
    const labelMonto = document.getElementById("acr-label-monto");
    const badgeBase = document.getElementById("acr-base-badge");
    const inpCapital = document.getElementById("acr-capital");
    const inpExtra = document.getElementById("acr-extra");
    const inpPct = document.getElementById("acr-porcentaje");
    const inpAportesPct = document.getElementById("acr-aportes-pct");
    const pillsPct = document.querySelectorAll(".jk-pill[data-acr-pct]");

    const campoAportes = document.getElementById("acr-aportes-campo");
    const rowAportes = document.getElementById("acr-row-aportes");
    const rowAcrAp = document.getElementById("acr-row-acr-ap");

    const outBase = document.getElementById("acr-res-base");
    const outPctLabel = document.getElementById("acr-res-pct-label");
    const outAcrecidas = document.getElementById("acr-res-acrecidas");
    const outApPctLabel = document.getElementById("acr-res-ap-pct-label");
    const outAportes = document.getElementById("acr-res-aportes");
    const outAcrAp = document.getElementById("acr-res-acr-ap");
    const outTotalLabel = document.getElementById("acr-res-total-label");
    const outTotal = document.getElementById("acr-res-total");
    const btnReset = document.querySelector('[data-reset="acrecidas"]');

    if (!inpCapital || !inpPct) return;

    const valoresNumericos = {
      "acr-base": 0,
      "acr-acrecidas": 0,
      "acr-aportes": 0,
      "acr-acr-ap": 0,
      "acr-total": 0
    };

    const obtenerTipoBase = () => {
      const checked = document.querySelector('input[name="acr-base-tipo"]:checked');
      return checked ? checked.value : "capital";
    };

    const sincronizarEtiquetasBase = (tipo) => {
      const esHonorarios = tipo === "honorarios";
      if (labelMonto) {
        labelMonto.textContent = esHonorarios ? "Honorarios regulados ($)" : "Monto del capital ($)";
      }
      if (badgeBase) {
        badgeBase.textContent = esHonorarios ? "Base: Honorarios" : "Base: Capital";
      }
      if (campoAportes) campoAportes.classList.toggle("hidden", !esHonorarios);
      if (rowAportes) rowAportes.classList.toggle("hidden", !esHonorarios);
      if (rowAcrAp) rowAcrAp.classList.toggle("hidden", !esHonorarios);
      if (outTotalLabel) {
        outTotalLabel.textContent = esHonorarios
          ? "Total (Base + Acrecidas + Aportes)"
          : "Total (Base + Acrecidas)";
      }
    };

    const sincronizarPills = (pctActual) => {
      pillsPct.forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.acrPct) === Number(pctActual));
      });
    };

    const calcular = () => {
      const tipo = obtenerTipoBase();
      const esHonorarios = tipo === "honorarios";
      sincronizarEtiquetasBase(tipo);

      const montoPrincipal = parsearMonto(inpCapital.value);
      const extra = parsearMonto(inpExtra ? inpExtra.value : 0);
      const pct = Math.max(0, parseFloat(inpPct.value) || 0);
      const pctAportes = Math.max(0, parseFloat(inpAportesPct ? inpAportesPct.value : 10) || 0);

      const base = montoPrincipal + extra;
      const acrecidas = base * (pct / 100);
      const aportes = esHonorarios ? base * (pctAportes / 100) : 0;
      const acrecidasYAportes = acrecidas + aportes;
      const total = base + acrecidasYAportes;

      valoresNumericos["acr-base"] = base;
      valoresNumericos["acr-acrecidas"] = acrecidas;
      valoresNumericos["acr-aportes"] = aportes;
      valoresNumericos["acr-acr-ap"] = acrecidasYAportes;
      valoresNumericos["acr-total"] = total;

      outBase.textContent = formatearMoneda(base);
      if (outPctLabel) outPctLabel.textContent = String(pct);
      outAcrecidas.textContent = formatearMoneda(acrecidas);
      if (outApPctLabel) outApPctLabel.textContent = String(pctAportes);
      if (outAportes) outAportes.textContent = formatearMoneda(aportes);
      if (outAcrAp) outAcrAp.textContent = formatearMoneda(acrecidasYAportes);
      outTotal.textContent = formatearMoneda(total);
    };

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
        inpCapital.value = "";
        if (inpExtra) inpExtra.value = "";
        inpPct.value = 30;
        if (inpAportesPct) inpAportesPct.value = 10;
        sincronizarPills(30);
        calcular();
      });
    }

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