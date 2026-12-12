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

  const normalizarTexto = (txt) =>
    String(txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  const obtenerFechaHoyLarga = () => {
    const meses = [
      "enero", "febrero", "marzo", "abril", "mayo", "junio",
      "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
    ];
    const hoy = new Date();
    return `${hoy.getDate()} de ${meses[hoy.getMonth()]} de ${hoy.getFullYear()}`;
  };

  const copiarAlPortapapeles = async (texto, btn) => {
    if (!btn) return;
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

  const copiarDecretoFormateadoSAE = async (textoPlano, btn) => {
    if (!btn || !textoPlano || !textoPlano.trim()) return;
    const original = btn.textContent;

    const escaparHtml = (str) =>
      str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    const parrafosHtml = textoPlano
      .split(/\n+/)
      .map((linea) => linea.trim())
      .filter(Boolean)
      .map(
        (linea) =>
          `<p style="margin:0 0 8pt 0; font-family:Arial, sans-serif; font-size:12pt; line-height:1.5; text-align:justify; color:#000000;">${escaparHtml(linea)}</p>`
      )
      .join("");

    const htmlCompleto =
      `<!DOCTYPE html><html><head><meta charset="utf-8"></head>` +
      `<body style="font-family:Arial, sans-serif; font-size:12pt; text-align:justify;">${parrafosHtml}</body></html>`;

    let copiado = false;
    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      try {
        const item = new ClipboardItem({
          "text/html": new Blob([htmlCompleto], { type: "text/html" }),
          "text/plain": new Blob([textoPlano], { type: "text/plain" })
        });
        await navigator.clipboard.write([item]);
        copiado = true;
      } catch {
        copiado = false;
      }
    }

    if (!copiado) {
      const contenedor = document.createElement("div");
      contenedor.contentEditable = "true";
      contenedor.style.position = "fixed";
      contenedor.style.left = "-9999px";
      contenedor.style.opacity = "0";
      contenedor.innerHTML = parrafosHtml;
      document.body.appendChild(contenedor);

      const rango = document.createRange();
      rango.selectNodeContents(contenedor);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(rango);
      try {
        document.execCommand("copy");
        copiado = true;
      } catch {
        // Respaldo final en texto plano
      }
      sel.removeAllRanges();
      document.body.removeChild(contenedor);

      if (!copiado) {
        try {
          await navigator.clipboard.writeText(textoPlano);
        } catch {
          // Ignorar
        }
      }
    }

    btn.classList.add("is-copied");
    btn.textContent = "¡Copiado (Arial 12)!";
    setTimeout(() => {
      btn.classList.remove("is-copied");
      btn.textContent = original;
    }, 1800);
  };

  /* ========================================================================
     1. ACRECIDAS, APORTES E IVA (CON DESCUENTO DE DINERO DEPOSITADO)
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
    const inpCapDepositado = document.getElementById("acr-cap-depositado");
    const inpHonDepositado = document.getElementById("acr-hon-depositado");
    const inpPct = document.getElementById("acr-porcentaje");
    const inpAportesPct = document.getElementById("acr-aportes-pct");
    const pillsPct = document.querySelectorAll(".jk-pill[data-acr-pct]");

    const rowBruto = document.getElementById("acr-row-bruto");
    const rowDepositado = document.getElementById("acr-row-depositado");
    const rowBase = document.getElementById("acr-row-base");
    const rowAportes = document.getElementById("acr-row-aportes");
    const rowIva = document.getElementById("acr-row-iva");
    const rowAccesorios = document.getElementById("acr-row-accesorios");

    const outBrutoLabel = document.getElementById("acr-res-bruto-label");
    const outBruto = document.getElementById("acr-res-bruto");
    const outDepositado = document.getElementById("acr-res-depositado");
    const outBaseLabel = document.getElementById("acr-res-base-label");
    const outBase = document.getElementById("acr-res-base");
    const outApLabel = document.getElementById("acr-res-ap-label");
    const outAportes = document.getElementById("acr-res-aportes");
    const outAcrLabel = document.getElementById("acr-res-acr-label");
    const outAcrecidas = document.getElementById("acr-res-acrecidas");
    const outIvaLabel = document.getElementById("acr-res-iva-label");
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
      "acr-bruto": 0,
      "acr-depositado": 0,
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

    const sincronizarVisibilidad = (esHonorarios, esRI, hayDeposito, pctAportes, pctAcrecidas) => {
      if (grupoCapital) grupoCapital.classList.toggle("hidden", esHonorarios);
      if (grupoHonorarios) grupoHonorarios.classList.toggle("hidden", !esHonorarios);

      if (badgeBase) {
        if (!esHonorarios) {
          badgeBase.textContent = hayDeposito ? "Capital · Saldo a embargar" : "Base: Capital";
        } else {
          const sufijoFiscal = esRI ? "Resp. Inscripto" : "Monotributo";
          badgeBase.textContent = hayDeposito
            ? `Honorarios · ${sufijoFiscal} (Saldo)`
            : `Honorarios · ${sufijoFiscal}`;
        }
      }

      if (rowBruto) rowBruto.classList.toggle("hidden", !hayDeposito);
      if (rowDepositado) rowDepositado.classList.toggle("hidden", !hayDeposito);
      if (rowBase) rowBase.classList.toggle("is-highlight", hayDeposito);

      if (outBrutoLabel) {
        outBrutoLabel.textContent = esHonorarios
          ? "Honorarios regulados totales"
          : "Capital total reclamado";
      }

      if (outBaseLabel) {
        if (!esHonorarios) {
          outBaseLabel.textContent = hayDeposito ? "Saldo de capital a embargar" : "Base de cálculo";
        } else {
          outBaseLabel.textContent = hayDeposito
            ? "Saldo de honorarios a embargar"
            : "Honorarios regulados totales";
        }
      }

      if (rowAportes) rowAportes.classList.toggle("hidden", !esHonorarios);
      if (outApLabel) {
        outApLabel.textContent = hayDeposito
          ? `Aportes demandado (${pctAportes}% s/ total regulado)`
          : `Aportes demandado (${pctAportes}%)`;
      }

      if (outAcrLabel) {
        outAcrLabel.textContent = hayDeposito
          ? `Acrecidas (${pctAcrecidas}% s/ saldo)`
          : `Acrecidas (${pctAcrecidas}%)`;
      }

      if (rowIva) rowIva.classList.toggle("hidden", !(esHonorarios && esRI));
      if (outIvaLabel) {
        outIvaLabel.textContent = hayDeposito
          ? "IVA (21% s/ total regulado)"
          : "IVA (21% s/ honorarios)";
      }

      if (rowAccesorios) rowAccesorios.classList.toggle("hidden", !esHonorarios);
      if (outAccLabel) {
        outAccLabel.textContent = esRI
          ? "Total accesorios (Aportes + Acrecidas + IVA)"
          : "Total accesorios (Aportes + Acrecidas)";
      }

      if (outTotalLabel) {
        if (!esHonorarios) {
          outTotalLabel.textContent = hayDeposito
            ? "Total a embargar (Saldo + Acrecidas)"
            : "Total (Base + Acrecidas)";
        } else {
          const etiquetaBaseHon = hayDeposito ? "Saldo" : "Honorarios";
          outTotalLabel.textContent = esRI
            ? `Total a embargar (${etiquetaBaseHon} + Aportes + Acrecidas + IVA)`
            : `Total a embargar (${etiquetaBaseHon} + Aportes + Acrecidas)`;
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

      const totalBruto = esHonorarios
        ? sumarRegulaciones()
        : parsearMonto(inpCapital.value) + parsearMonto(inpExtra ? inpExtra.value : 0);

      const depositado = esHonorarios
        ? parsearMonto(inpHonDepositado ? inpHonDepositado.value : 0)
        : parsearMonto(inpCapDepositado ? inpCapDepositado.value : 0);

      const hayDeposito = depositado > 0;
      const saldo = Math.max(0, totalBruto - depositado);

      const pctAportes = Math.max(0, parseFloat(inpAportesPct ? inpAportesPct.value : 10) || 0);
      const pctAcrecidas = Math.max(0, parseFloat(inpPct.value) || 0);

      sincronizarVisibilidad(esHonorarios, esRI, hayDeposito, pctAportes, pctAcrecidas);

      const aportes = esHonorarios ? totalBruto * (pctAportes / 100) : 0;
      const acrecidas = saldo * (pctAcrecidas / 100);
      const iva = esRI ? totalBruto * 0.21 : 0;
      const accesorios = aportes + acrecidas + iva;
      const total = saldo + accesorios;

      valoresNumericos["acr-bruto"] = totalBruto;
      valoresNumericos["acr-depositado"] = depositado;
      valoresNumericos["acr-base"] = saldo;
      valoresNumericos["acr-aportes"] = aportes;
      valoresNumericos["acr-acrecidas"] = acrecidas;
      valoresNumericos["acr-iva"] = iva;
      valoresNumericos["acr-accesorios"] = accesorios;
      valoresNumericos["acr-total"] = total;

      if (outBruto) outBruto.textContent = formatearMoneda(totalBruto);
      if (outDepositado) outDepositado.textContent = "- " + formatearMoneda(depositado);
      outBase.textContent = formatearMoneda(saldo);
      if (outAportes) outAportes.textContent = formatearMoneda(aportes);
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

    [inpCapital, inpExtra, inpCapDepositado, inpHonDepositado, inpPct, inpAportesPct].forEach((el) => {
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
        if (inpCapDepositado) inpCapDepositado.value = "";
        if (inpHonDepositado) inpHonDepositado.value = "";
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
     2. ÓRDENES DE PAGO POR HONORARIOS (MACRONLINE / OFICIO + PADRÓN + CUIT)
     ======================================================================== */
  function inicializarHonorarios() {
    const STORAGE_TPL = "juskit_op_decreto_tpl";
    const STORAGE_PROFS = "juskit_op_profesionales_cache";

    const BANCOS_POR_CBU = {
      "007": "Banco de Galicia y Buenos Aires S.A.U.",
      "011": "Banco de la Nación Argentina",
      "014": "Banco de la Provincia de Buenos Aires",
      "015": "Industrial and Commercial Bank of China (ICBC)",
      "017": "Banco BBVA Argentina S.A.",
      "027": "Banco Supervielle S.A.",
      "029": "Banco Ciudad de Buenos Aires",
      "034": "Banco Patagonia S.A.",
      "044": "Banco Hipotecario S.A.",
      "072": "Banco Santander Argentina S.A.",
      "143": "Brubank S.A.U.",
      "150": "HSBC / Galicia Más",
      "191": "Banco Credicoop Cooperativo Limitado",
      "259": "Banco Itaú / Macro BMA",
      "285": "Banco Macro S.A.",
      "299": "Banco Comafi S.A.",
      "321": "Banco Santiago del Estero S.A."
    };

    const radiosModalidad = document.querySelectorAll('input[name="hon-modalidad"]');
    const inpFondo = document.getElementById("hon-fondo");
    const inpApelacion = document.getElementById("hon-apelacion");
    const inpBanco = document.getElementById("hon-banco");

    const inpBuscadorPadron = document.getElementById("hon-buscador-padron");
    const dropPadron = document.getElementById("hon-padron-resultados");
    const inpProfesional = document.getElementById("hon-profesional");
    const inpMatricula = document.getElementById("hon-matricula");
    const inpCuit = document.getElementById("hon-cuit");
    const outCuitStatus = document.getElementById("hon-cuit-status");
    const radiosIva = document.querySelectorAll('input[name="hon-iva"]');

    const inpCuentaJudicial = document.getElementById("hon-cuenta-judicial");
    const inpCuentaDestino = document.getElementById("hon-cuenta-destino");
    const inpCbu = document.getElementById("hon-cbu");
    const outCbuStatus = document.getElementById("hon-cbu-status");
    const selBancoDestino = document.getElementById("hon-banco-destino");
    const chkRecordarProf = document.getElementById("hon-recordar-prof");
    const chkPrevioArca = document.getElementById("hon-previo-arca");

    const badgeModo = document.getElementById("hon-modo-badge");
    const outRegulado = document.getElementById("hon-res-regulado");
    const outNeto = document.getElementById("hon-res-neto");
    const outNeto92 = document.getElementById("hon-res-neto92");
    const rowIva = document.getElementById("hon-row-iva");
    const outIva = document.getElementById("hon-res-iva");
    const outTransferirLabel = document.getElementById("hon-res-transferir-label");
    const outTransferir = document.getElementById("hon-res-transferir");
    const outCajaLabel = document.getElementById("hon-res-caja-label");
    const outCaja = document.getElementById("hon-res-caja");
    const outTotal = document.getElementById("hon-res-total");
    const rowSaldo = document.getElementById("hon-row-saldo");
    const outSaldo = document.getElementById("hon-res-saldo");

    const outDecretoTitulo = document.getElementById("hon-decreto-titulo");
    const outTexto = document.getElementById("hon-texto");
    const btnToggleTpl = document.getElementById("hon-btn-toggle-tpl");
    const boxTpl = document.getElementById("hon-tpl-box");
    const inpTplCustom = document.getElementById("hon-tpl-custom");
    const btnSaveTpl = document.getElementById("hon-btn-save-tpl");
    const btnResetTpl = document.getElementById("hon-btn-reset-tpl");
    const btnReset = document.querySelector('[data-reset="honorarios"]');

    if (!inpFondo || !inpApelacion) return;

    const valoresNumericos = {
      "hon-regulado": 0,
      "hon-neto": 0,
      "hon-neto92": 0,
      "hon-iva": 0,
      "hon-transferir": 0,
      "hon-caja": 0,
      "hon-total": 0,
      "hon-saldo": 0
    };

    const obtenerModalidad = () => {
      const checked = document.querySelector('input[name="hon-modalidad"]:checked');
      return checked ? checked.value : "macronline";
    };

    const esResponsableInscripto = () => {
      const checked = document.querySelector('input[name="hon-iva"]:checked');
      return checked && checked.value === "ri";
    };

    const validarCuit = (digitos) => {
      if (digitos.length !== 11) return false;
      const mult = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
      let suma = 0;
      for (let i = 0; i < 10; i++) {
        suma += Number(digitos[i]) * mult[i];
      }
      const resto = 11 - (suma % 11);
      const verificador = resto === 11 ? 0 : resto === 10 ? 9 : resto;
      return verificador === Number(digitos[10]);
    };

    const formatearCuitInput = () => {
      if (!inpCuit) return "";
      const digitos = inpCuit.value.replace(/\D/g, "").slice(0, 11);
      let formateado = digitos;
      if (digitos.length > 2 && digitos.length <= 10) {
        formateado = `${digitos.slice(0, 2)}-${digitos.slice(2)}`;
      } else if (digitos.length === 11) {
        formateado = `${digitos.slice(0, 2)}-${digitos.slice(2, 10)}-${digitos.slice(10)}`;
      }
      inpCuit.value = formateado;

      if (outCuitStatus) {
        outCuitStatus.classList.remove("is-ok", "is-err");
        if (digitos.length === 0) {
          outCuitStatus.textContent = "11 dígitos (se formatea solo).";
        } else if (digitos.length < 11) {
          outCuitStatus.textContent = `Faltan ${11 - digitos.length} dígitos.`;
        } else if (validarCuit(digitos)) {
          outCuitStatus.textContent = "CUIT/CUIL válido.";
          outCuitStatus.classList.add("is-ok");
        } else {
          outCuitStatus.textContent = "Dígito verificador inválido; revisá el número.";
          outCuitStatus.classList.add("is-err");
        }
      }
      return formateado;
    };

    const procesarCbuInput = () => {
      if (!inpCbu) return "";
      const digitos = inpCbu.value.replace(/\D/g, "").slice(0, 22);
      inpCbu.value = digitos;

      if (digitos.length >= 3 && selBancoDestino) {
        const prefijo = digitos.slice(0, 3);
        if (digitos.startsWith("00000031")) {
          selBancoDestino.value = "Mercado Pago (CVU)";
        } else if (BANCOS_POR_CBU[prefijo]) {
          selBancoDestino.value = BANCOS_POR_CBU[prefijo];
        }
      }

      if (outCbuStatus) {
        outCbuStatus.classList.remove("is-ok", "is-err");
        if (digitos.length === 0) {
          outCbuStatus.textContent = "Detecta automáticamente el banco al pegar el CBU.";
        } else if (digitos.length < 22) {
          outCbuStatus.textContent = `${digitos.length}/22 dígitos ingresados.`;
        } else {
          outCbuStatus.textContent = `CBU completo (22 dígitos · ${selBancoDestino ? selBancoDestino.value : ""}).`;
          outCbuStatus.classList.add("is-ok");
        }
      }
      return digitos;
    };

    const leerCacheProfesionales = () => {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_PROFS) || "{}");
      } catch {
        return {};
      }
    };

    const guardarDatosProfesional = () => {
      if (!chkRecordarProf || !chkRecordarProf.checked) return;
      const mat = (inpMatricula ? inpMatricula.value : "").trim();
      const nombre = (inpProfesional ? inpProfesional.value : "").trim().toUpperCase();
      const clave = mat ? `M:${mat}` : nombre ? `N:${nombre}` : "";
      if (!clave) return;

      const cache = leerCacheProfesionales();
      cache[clave] = {
        cuit: inpCuit ? inpCuit.value.trim() : "",
        iva: esResponsableInscripto() ? "ri" : "mono",
        cuentaDestino: inpCuentaDestino ? inpCuentaDestino.value.trim() : "",
        cbu: inpCbu ? inpCbu.value.trim() : "",
        bancoDestino: selBancoDestino ? selBancoDestino.value : "Banco Macro S.A."
      };

      try {
        localStorage.setItem(STORAGE_PROFS, JSON.stringify(cache));
      } catch {
        // Ignorar si localStorage no está disponible
      }
    };

    const cargarDatosGuardadosProfesional = (mat, nombre) => {
      const cache = leerCacheProfesionales();
      const registro = (mat && cache[`M:${mat}`]) || (nombre && cache[`N:${nombre.toUpperCase()}`]);
      if (!registro) return false;

      if (inpCuit && registro.cuit) inpCuit.value = registro.cuit;
      if (registro.iva) {
        const radioIva = document.querySelector(`input[name="hon-iva"][value="${registro.iva}"]`);
        if (radioIva) radioIva.checked = true;
      }
      if (inpCuentaDestino && registro.cuentaDestino) inpCuentaDestino.value = registro.cuentaDestino;
      if (inpCbu && registro.cbu) inpCbu.value = registro.cbu;
      if (selBancoDestino && registro.bancoDestino) selBancoDestino.value = registro.bancoDestino;

      formatearCuitInput();
      procesarCbuInput();
      return true;
    };

    /* --- Buscador del padrón de abogados --- */
    const cerrarDropdownPadron = () => {
      if (dropPadron) {
        dropPadron.classList.add("hidden");
        dropPadron.innerHTML = "";
      }
    };

    if (inpBuscadorPadron && dropPadron) {
      inpBuscadorPadron.addEventListener("input", () => {
        const consulta = normalizarTexto(inpBuscadorPadron.value);
        if (consulta.length < 2) {
          cerrarDropdownPadron();
          return;
        }

        const padron = Array.isArray(window.PADRON_ABOGADOS) ? window.PADRON_ABOGADOS : [];
        const terminos = consulta.split(/\s+/).filter(Boolean);
        const coincidencias = [];

        for (let i = 0; i < padron.length; i++) {
          const item = padron[i];
          const mat = Array.isArray(item) ? String(item[0]) : String(item.matricula || "");
          const nom = Array.isArray(item) ? String(item[1]) : String(item.nombre || "");
          const haystack = normalizarTexto(`${mat} ${nom}`);

          if (terminos.every((t) => haystack.includes(t))) {
            coincidencias.push({ mat, nom });
            if (coincidencias.length >= 14) break;
          }
        }

        if (!coincidencias.length) {
          cerrarDropdownPadron();
          return;
        }

        dropPadron.innerHTML = "";
        coincidencias.forEach(({ mat, nom }) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "jk-padron-item";
          btn.innerHTML = `<span>${nom}</span><span class="jk-padron-mat">M.P. ${mat}</span>`;
          btn.addEventListener("click", () => {
            if (inpProfesional) inpProfesional.value = nom;
            if (inpMatricula) inpMatricula.value = mat;
            inpBuscadorPadron.value = `${nom} (M.P. ${mat})`;
            cerrarDropdownPadron();

            const teniaGuardado = cargarDatosGuardadosProfesional(mat, nom);
            calcular();
            if (!teniaGuardado && inpCuit) inpCuit.focus();
          });
          dropPadron.appendChild(btn);
        });

        dropPadron.classList.remove("hidden");
      });

      document.addEventListener("click", (ev) => {
        if (!ev.target.closest(".jk-padron-wrap")) {
          cerrarDropdownPadron();
        }
      });
    }

    /* --- Plantilla personalizada del juzgado --- */
    const leerPlantillaCustom = () => {
      try {
        return localStorage.getItem(STORAGE_TPL) || "";
      } catch {
        return "";
      }
    };

    if (inpTplCustom) {
      inpTplCustom.value = leerPlantillaCustom();
    }

    if (btnToggleTpl && boxTpl) {
      btnToggleTpl.addEventListener("click", () => {
        boxTpl.classList.toggle("hidden");
      });
    }

    if (btnSaveTpl && inpTplCustom) {
      btnSaveTpl.addEventListener("click", () => {
        try {
          localStorage.setItem(STORAGE_TPL, inpTplCustom.value.trim());
        } catch {
          // Ignorar
        }
        calcular();
        copiarAlPortapapeles(inpTplCustom.value.trim(), btnSaveTpl);
      });
    }

    if (btnResetTpl && inpTplCustom) {
      btnResetTpl.addEventListener("click", () => {
        inpTplCustom.value = "";
        try {
          localStorage.removeItem(STORAGE_TPL);
        } catch {
          // Ignorar
        }
        calcular();
      });
    }

    const construirTramoCuentaDestino = (cuentaDest, cbuDest, bancoDest) => {
      if (cuentaDest && cbuDest) {
        return `a la Cuenta N.° ${cuentaDest} / CBU ${cbuDest} del ${bancoDest}`;
      }
      if (cbuDest) {
        return `al CBU ${cbuDest} del ${bancoDest}`;
      }
      if (cuentaDest) {
        return `a la Cuenta N.° ${cuentaDest} del ${bancoDest}`;
      }
      return `a la cuenta/CBU denunciada del ${bancoDest}`;
    };

    const calcular = () => {
      const modalidad = obtenerModalidad();
      const esOficio = modalidad === "oficio";
      const conPrevioArca = Boolean(chkPrevioArca && chkPrevioArca.checked);
      const fondo = parsearMonto(inpFondo.value);
      const apelacion = parsearMonto(inpApelacion.value);
      const regulado = fondo + apelacion;
      const tieneBanco = inpBanco && inpBanco.value.trim() !== "";
      const saldoBanco = tieneBanco ? parsearMonto(inpBanco.value) : Infinity;
      const esRI = esResponsableInscripto();

      const coefTotal = esRI ? 1.31 : 1.1;
      const totalNecesario = regulado * coefTotal;

      if (outDecretoTitulo) {
        outDecretoTitulo.textContent = esOficio
          ? "Decreto completo (Por Oficio al Banco Macro)"
          : "Decreto completo (Macronline / O.P.J.E.)";
      }

      if (outTransferirLabel) {
        outTransferirLabel.textContent = esRI
          ? "A transferir al profesional (92% + 21% IVA)"
          : "A transferir al profesional (92%)";
      }

      if (outCajaLabel) {
        outCajaLabel.textContent = esOficio
          ? "Aporte Caja 18% (Oficio a Cta. Caja Ley 6.059)"
          : "Aporte Caja 18% (Retención automática Macro)";
      }

      if (rowIva) rowIva.classList.toggle("hidden", !esRI);

      if (regulado <= 0) {
        badgeModo.textContent = "Pago Total (100%)";
        badgeModo.classList.remove("is-prorrateo");
        outRegulado.textContent = "$ 0,00";
        outNeto.textContent = "$ 0,00";
        if (outNeto92) outNeto92.textContent = "$ 0,00";
        outIva.textContent = "$ 0,00";
        outTransferir.textContent = "$ 0,00";
        outCaja.textContent = "$ 0,00";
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

      const aporte10 = baseImputada * 0.1;
      const aporte8 = baseImputada * 0.08;
      const neto92 = baseImputada - aporte8;
      const caja18 = aporte10 + aporte8;
      const iva = esRI ? baseImputada * 0.21 : 0;
      const aTransferir = neto92 + iva;
      const saldoPendiente = Math.max(0, regulado - baseImputada);

      valoresNumericos["hon-regulado"] = regulado;
      valoresNumericos["hon-neto"] = baseImputada;
      valoresNumericos["hon-neto92"] = neto92;
      valoresNumericos["hon-iva"] = iva;
      valoresNumericos["hon-transferir"] = aTransferir;
      valoresNumericos["hon-caja"] = caja18;
      valoresNumericos["hon-total"] = totalOrden;
      valoresNumericos["hon-saldo"] = saldoPendiente;

      if (esProrrateo) {
        badgeModo.textContent = "Prorrateo por Saldo Bancario";
        badgeModo.classList.add("is-prorrateo");
      } else {
        badgeModo.textContent = "Pago Total (100%)";
        badgeModo.classList.remove("is-prorrateo");
      }

      outRegulado.textContent = formatearMoneda(regulado);
      outNeto.textContent = formatearMoneda(baseImputada);
      if (outNeto92) outNeto92.textContent = formatearMoneda(neto92);
      outIva.textContent = formatearMoneda(iva);
      outTransferir.textContent = formatearMoneda(aTransferir);
      outCaja.textContent = formatearMoneda(caja18);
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
        const fechaHoy = obtenerFechaHoyLarga();
        const profNombre = (inpProfesional && inpProfesional.value.trim()) || "[APELLIDO Y NOMBRE]";
        const matTxt = (inpMatricula && inpMatricula.value.trim()) || "[MATRÍCULA]";
        const cuitTxt = (inpCuit && inpCuit.value.trim()) || "[CUIT]";
        const condIvaTxt = esRI
          ? "condición ante el IVA responsable inscripto"
          : "monotributista";
        const ctaJudicialTxt = (inpCuentaJudicial && inpCuentaJudicial.value.trim()) || "[CUENTA JUDICIAL]";
        const ctaDestinoTxt = (inpCuentaDestino && inpCuentaDestino.value.trim()) || "";
        const cbuDestinoTxt = (inpCbu && inpCbu.value.trim()) || "";
        const bancoDestinoTxt = (selBancoDestino && selBancoDestino.value) || "Banco Macro S.A.";
        const tramoDestino = construirTramoCuentaDestino(ctaDestinoTxt, cbuDestinoTxt, bancoDestinoTxt);

        const clausulaPrevioArca = conPrevioArca
          ? esOficio
            ? "Atento las nuevas normativas vigentes conforme RESOG-2026-5824-E-ARCA-ARCA- (Procedimiento. Regímenes de emisión de comprobantes. Resolución General N.° 1.415, norma modificatoria y complementaria), previo a librar oficio al Banco Macro S.A. adjunte la facturación correspondiente.-"
            : "Atento las nuevas normativas vigentes conforme RESOG-2026-5824-E-ARCA-ARCA- (Procedimiento. Regímenes de emisión de comprobantes. Resolución General N.° 1.415, norma modificatoria y complementaria), previo a hacer efectiva la transferencia ordenada adjunte la facturación correspondiente.-"
          : "";

        const plantillaCustom = leerPlantillaCustom();
        if (plantillaCustom) {
          const reemplazos = {
            "{FECHA}": fechaHoy,
            "{BENEFICIARIO}": profNombre,
            "{MATRICULA}": matTxt,
            "{CUIT}": cuitTxt,
            "{CONDICION_IVA}": condIvaTxt,
            "{CUENTA_JUDICIAL}": ctaJudicialTxt,
            "{CUENTA_DESTINO}": ctaDestinoTxt || "[CUENTA DESTINO]",
            "{CBU_DESTINO}": cbuDestinoTxt || "[CBU DESTINO]",
            "{BANCO_DESTINO}": bancoDestinoTxt,
            "{TOTAL_ORDEN}": formatearMoneda(totalOrden),
            "{BASE_IMPUTADA}": formatearMoneda(baseImputada),
            "{NETO_92}": formatearMoneda(neto92),
            "{APORTE_10}": formatearMoneda(aporte10),
            "{APORTE_8}": formatearMoneda(aporte8),
            "{CAJA_18}": formatearMoneda(caja18),
            "{IVA_21}": formatearMoneda(iva),
            "{A_TRANSFERIR}": formatearMoneda(aTransferir),
            "{SALDO_PENDIENTE}": formatearMoneda(saldoPendiente),
            "{PREVIO_ARCA}": clausulaPrevioArca
          };

          let textoFinal = plantillaCustom;
          Object.entries(reemplazos).forEach(([clave, valor]) => {
            textoFinal = textoFinal.split(clave).join(valor);
          });
          outTexto.value = textoFinal;
          return;
        }

        const conceptoCorto = esProrrateo
          ? "a cuenta de honorarios regulados"
          : "cancelación de honorarios regulados";
        const tramoSaldo = esProrrateo
          ? `, restando un saldo de honorarios pendiente de ${formatearMoneda(saldoPendiente)}`
          : "";
        const detalleImputacion = esRI
          ? `honorarios: ${formatearMoneda(baseImputada)} en concepto de "${conceptoCorto}" menos el 8% de aportes a cargo del/la profesional: ${formatearMoneda(aporte8)}, más 21% de IVA: ${formatearMoneda(iva)}${tramoSaldo}`
          : `honorarios: ${formatearMoneda(baseImputada)} en concepto de "${conceptoCorto}" menos el 8% de aportes a cargo del/la profesional: ${formatearMoneda(aporte8)}${tramoSaldo}`;

        const puntoIV = conPrevioArca ? ` IV) ${clausulaPrevioArca}` : "";

        if (!esOficio) {
          outTexto.value =
            `San Miguel de Tucumán, ${fechaHoy}.- ` +
            `I) Téngase presente informe de cuentas bancarias judiciales, constancia de ARCA, certificado negativo del Registro de Deudores Alimentarios y CBU.- ` +
            `II) Atento lo peticionado y constancias de autos, líbrese Orden de Pago Judicial Electrónica a favor del/la letrado/a ${profNombre} (M.P. N.° ${matTxt}), ` +
            `por la suma de ${formatearMoneda(totalOrden)}. A sus efectos, procédase a transferir, de la suma depositada a la orden de este Juzgado y Secretaría ` +
            `en la cuenta judicial N.° ${ctaJudicialTxt} del Banco Macro S.A., el monto de ${formatearMoneda(aTransferir)} (${detalleImputacion}) ` +
            `${tramoDestino}, a favor del/la letrado/a ${profNombre}, CUIT ${cuitTxt}, ${condIvaTxt}, y siempre y cuando dicha cuenta se encuentre a su nombre.- ` +
            `III) Asimismo, hago conocer a las partes y a la Caja de Previsión y Seguridad Social para Abogados y Procuradores de Tucumán, ` +
            `que los aportes correspondientes de ley 6059, art. 26, inc. J (10% a cargo de la parte condenada en costas: ${formatearMoneda(aporte10)} ` +
            `y 8% a cargo del/la profesional: ${formatearMoneda(aporte8)}, totalizando ${formatearMoneda(caja18)}), serán retenidos en forma automática ` +
            `por la plataforma del Banco Macro, en la proporción indicada.-${puntoIV}`;
        } else {
          outTexto.value =
            `San Miguel de Tucumán, ${fechaHoy}.- ` +
            `I) Téngase presente informe de cuentas bancarias judiciales, constancia de ARCA, certificado negativo del Registro de Deudores Alimentarios y CBU.- ` +
            `II) Atento lo peticionado y constancias de autos, líbrese orden de pago a favor del/la letrado/a ${profNombre} (M.P. N.° ${matTxt}), ` +
            `por la suma de ${formatearMoneda(totalOrden)}. A sus efectos, líbrese oficio al Banco Macro S.A. Sucursal Tribunales a fin de que: ` +
            `a) Proceda a transferir, de la suma depositada a la orden de este Juzgado y Secretaría en la cuenta N.° ${ctaJudicialTxt}, ` +
            `el monto de ${formatearMoneda(aTransferir)} (${detalleImputacion}) ${tramoDestino}, en concepto de ${conceptoCorto}, ` +
            `a favor del/la letrado/a ${profNombre}, CUIT N.° ${cuitTxt}, ${condIvaTxt}, y siempre y cuando dicha cuenta se encuentre a su nombre. ` +
            `b) Proceda a transferir de la cuenta N.° ${ctaJudicialTxt} perteneciente a los presentes autos, el monto de ${formatearMoneda(caja18)} ` +
            `correspondiente al 18% de aportes previsionales (ley 6059) de los honorarios a favor del/la letrado/a ${profNombre}, ` +
            `que se compone de ${formatearMoneda(aporte10)} equivalente al 10% a cargo del vencido y ${formatearMoneda(aporte8)} por el 8% ` +
            `a cargo del/la profesional, a la cuenta corriente N.° 3-622-0010000553-1, CBU 2850622330001000055312, CUIT 33-53964515-9, ` +
            `de titularidad de la Caja de Previsión y Seguridad Social de Abogados y Procuradores de Tucumán, abierta en el Banco Macro S.A. Sucursal Tribunales.- ` +
            `III) Asimismo, notifíquese la presente providencia en el casillero digital de la Caja de Previsión y Seguridad Social de Abogados y Procuradores de Tucumán.-${puntoIV}`;
        }
      }
    };

    document.querySelectorAll(".jk-btn-copy[data-copy-hon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const clave = btn.dataset.copyHon;
        const valor = valoresNumericos[clave] ?? 0;
        copiarAlPortapapeles(formatearNumeroSinSigno(valor), btn);
      });
    });

    document.querySelectorAll(".jk-btn-copy[data-copy-sae]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.copySae);
        if (target && target.value.trim()) {
          copiarDecretoFormateadoSAE(target.value, btn);
        }
      });
    });

    if (inpCuit) {
      inpCuit.addEventListener("input", () => {
        formatearCuitInput();
        guardarDatosProfesional();
        calcular();
      });
    }

    if (inpCbu) {
      inpCbu.addEventListener("input", () => {
        procesarCbuInput();
        guardarDatosProfesional();
        calcular();
      });
    }

    [inpFondo, inpApelacion, inpBanco, inpProfesional, inpMatricula, inpCuentaJudicial, inpCuentaDestino].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", () => {
        if (el === inpProfesional || el === inpMatricula || el === inpCuentaDestino) {
          guardarDatosProfesional();
        }
        calcular();
      });
    });

    if (selBancoDestino) {
      selBancoDestino.addEventListener("change", () => {
        guardarDatosProfesional();
        calcular();
      });
    }

    if (chkPrevioArca) {
      chkPrevioArca.addEventListener("change", calcular);
    }

    radiosModalidad.forEach((radio) => {
      radio.addEventListener("change", calcular);
    });

    radiosIva.forEach((radio) => {
      radio.addEventListener("change", () => {
        guardarDatosProfesional();
        calcular();
      });
    });

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        const radioMacro = document.querySelector('input[name="hon-modalidad"][value="macronline"]');
        if (radioMacro) radioMacro.checked = true;

        inpFondo.value = "";
        inpApelacion.value = "";
        if (inpBanco) inpBanco.value = "";
        if (inpBuscadorPadron) inpBuscadorPadron.value = "";
        cerrarDropdownPadron();
        if (inpProfesional) inpProfesional.value = "";
        if (inpMatricula) inpMatricula.value = "";
        if (inpCuit) inpCuit.value = "";
        if (inpCuentaJudicial) inpCuentaJudicial.value = "";
        if (inpCuentaDestino) inpCuentaDestino.value = "";
        if (inpCbu) inpCbu.value = "";
        if (selBancoDestino) selBancoDestino.value = "Banco Macro S.A.";
        if (chkPrevioArca) chkPrevioArca.checked = false;

        const mono = document.querySelector('input[name="hon-iva"][value="mono"]');
        if (mono) mono.checked = true;

        formatearCuitInput();
        procesarCbuInput();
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