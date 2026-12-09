/* ==========================================================================
   JUSKIT — GENERADOR DE INFORMES ACTUARIALES (SECRETARÍA / SAE)
   ========================================================================== */

(() => {
  "use strict";

  const MESES_NOMBRE = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];

  const pad2 = (n) => String(n).padStart(2, "0");

  const formatearFechaCorta = (isoStr) => {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return "";
    const [y, m, d] = isoStr.split("-");
    return `${d}/${m}/${y}`;
  };

  const formatearFechaLarga = (isoStr) => {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return "";
    const [y, m, d] = isoStr.split("-").map(Number);
    const mes = MESES_NOMBRE[(m - 1 + 12) % 12] || "";
    return `${d} de ${mes} de ${y}`;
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

  const copiarTextoLimpio = async (texto, btn) => {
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

  function inicializarInformesActuariales() {
    const selDestinatario = document.getElementById("inf-destinatario");
    const selTipo = document.getElementById("inf-tipo");
    const selEstadoAutos = document.getElementById("inf-estado-autos");
    const inpInstrumento = document.getElementById("inf-instrumento");
    const inpSaldo = document.getElementById("inf-saldo");
    const inpFechaRef = document.getElementById("inf-fecha-ref");
    const chkImpresion = document.getElementById("inf-adjunta-impresion");
    const txtObservacion = document.getElementById("inf-observacion");

    const grpSaldo = document.getElementById("inf-campo-saldo");
    const grpEstado = document.getElementById("inf-campo-estado");
    const grpInstrumento = document.getElementById("inf-campo-instrumento");
    const badgeTipo = document.getElementById("inf-tipo-badge");
    const outTexto = document.getElementById("inf-texto");
    const btnReset = document.querySelector('[data-reset="informes"]');
    const btnCopiar = document.querySelector('[data-copy="inf-texto"]');

    if (!selDestinatario || !selTipo || !outTexto) return;

    const CONFIG_DESTINATARIOS = {
      sr_director: {
        encabezado: "Sr. Director:",
        referencia: "a Ud.",
        cierre: "Es todo cuanto puedo informar. Secretaría."
      },
      sra_jueza: {
        encabezado: "Sra. Jueza:",
        referencia: "a S.S.",
        cierre: "Es todo cuanto puedo informar. Secretaría."
      },
      sr_juez: {
        encabezado: "Sr. Juez:",
        referencia: "a S.S.",
        cierre: "Es todo cuanto puedo informar. Secretaría."
      },
      despacho_ss: {
        encabezado: "A despacho:",
        referencia: "a S.S.",
        cierre: "Se eleva a despacho. Secretaría."
      }
    };

    const BADGES_TIPO = {
      saldo_cuenta: "Compulsa de saldo",
      estado_autos: "Estado de autos",
      error_manda: "Error en manda / instrumento",
      pase_despacho: "Pase a despacho / informe"
    };

    const sincronizarCampos = () => {
      const tipo = selTipo.value;
      if (grpSaldo) grpSaldo.classList.toggle("hidden", tipo !== "saldo_cuenta");
      if (grpEstado) grpEstado.classList.toggle("hidden", tipo !== "estado_autos");
      if (grpInstrumento) {
        grpInstrumento.classList.toggle("hidden", tipo !== "error_manda" && tipo !== "pase_despacho");
      }
      if (badgeTipo) badgeTipo.textContent = BADGES_TIPO[tipo] || "Informe actuarial";
    };

    const construirCuerpo = (dest) => {
      const tipo = selTipo.value;
      const fechaCorta = formatearFechaCorta(inpFechaRef ? inpFechaRef.value : "");
      const fechaLarga = formatearFechaLarga(inpFechaRef ? inpFechaRef.value : "");
      const obs = (txtObservacion ? txtObservacion.value : "").trim();
      const instrumento = (inpInstrumento ? inpInstrumento.value : "").trim() || "la manda judicial";
      const adjuntaImpresion = Boolean(chkImpresion && chkImpresion.checked);

      let cuerpo = "";

      if (tipo === "saldo_cuenta") {
        const saldo = parsearMonto(inpSaldo ? inpSaldo.value : 0);
        const fechaCompulsaTxt = fechaCorta ? ` al ${fechaCorta}` : "";
        cuerpo =
          `En el día de la fecha presento a despacho a fin de informar ${dest.referencia} que la compulsa ` +
          `de la cuenta judicial perteneciente a los presentes autos arroja que la misma dispone de un ` +
          `saldo de ${formatearMoneda(saldo)}${fechaCompulsaTxt}.`;
        if (adjuntaImpresion) {
          cuerpo += " Se adjunta impresión digital para constancia.";
        }
      } else if (tipo === "estado_autos") {
        const estadoSel = selEstadoAutos ? selEstadoAutos.value : "paralizados";
        const etiquetaEstado =
          estadoSel === "archivados"
            ? "archivados"
            : estadoSel === "casillero"
              ? "en casillero / paralizados"
              : "paralizados";
        const refFecha = fechaLarga ? ` (última actuación del ${fechaLarga})` : "";
        cuerpo =
          `En el día de la fecha informo ${dest.referencia} que los autos del epígrafe se encuentran ` +
          `${etiquetaEstado}${refFecha}.`;
      } else if (tipo === "error_manda") {
        cuerpo =
          `En el día de la fecha informo ${dest.referencia} que al controlar ${instrumento} confeccionada ` +
          `en autos se advirtió un error / observación para su corrección antes de su diligenciamiento.`;
      } else {
        const detallePase = (inpInstrumento ? inpInstrumento.value : "").trim();
        cuerpo = detallePase
          ? `En el día de la fecha presento a despacho a fin de informar ${dest.referencia} respecto de ${detallePase}.`
          : `En el día de la fecha presento a despacho a fin de informar ${dest.referencia} lo que surge de las presentes actuaciones.`;
      }

      if (obs) {
        cuerpo += ` ${/[.!?]$/.test(obs) ? obs : obs + "."}`;
      }

      return cuerpo;
    };

    const generar = () => {
      sincronizarCampos();

      const destKey = selDestinatario.value;
      const dest = CONFIG_DESTINATARIOS[destKey] || CONFIG_DESTINATARIOS.sra_jueza;
      const cuerpo = construirCuerpo(dest);

      outTexto.value = `${dest.encabezado}\n\n${cuerpo}\n\n${dest.cierre}`;
    };

    [
      selDestinatario,
      selTipo,
      selEstadoAutos,
      inpInstrumento,
      inpSaldo,
      inpFechaRef,
      chkImpresion,
      txtObservacion
    ].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", generar);
      el.addEventListener("change", generar);
    });

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        selDestinatario.value = "sra_jueza";
        selTipo.value = "saldo_cuenta";
        if (selEstadoAutos) selEstadoAutos.value = "paralizados";
        if (inpInstrumento) inpInstrumento.value = "";
        if (inpSaldo) inpSaldo.value = "";
        if (inpFechaRef) inpFechaRef.value = "";
        if (chkImpresion) chkImpresion.checked = true;
        if (txtObservacion) txtObservacion.value = "";
        generar();
      });
    }

    if (btnCopiar) {
      btnCopiar.addEventListener("click", () => {
        copiarTextoLimpio(outTexto.value, btnCopiar);
      });
    }

    generar();
  }

  document.addEventListener("DOMContentLoaded", () => {
    try {
      inicializarInformesActuariales();
    } catch (e) {
      console.error(e);
    }
  });
})();