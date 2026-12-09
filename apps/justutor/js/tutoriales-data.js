const TUTORIALES = {
  "crear-cedula": {
    area: "SAE",
    nivel: "Nivel Inicial",
    duracion: "2:20",
    titulo: "Crear Cédulas en SAE",
    descripcion: "Procedimiento completo paso a paso para generar y emitir una cédula desde el expediente en el sistema SAE.",
    tags: ["cedula", "cedulas", "notificacion", "notificaciones", "sae", "expediente"],
    imagen: "img/crear-cedula.jpg",
    video: "https://drive.google.com/file/d/1t0dCYY9B1xgsh_gwzdiCuiq1YqTA-olY/preview",
    pdf: "",
    pasos: [
      { tiempo: 0, texto: "Ingresar al expediente correspondiente." },
      { tiempo: 14, texto: "Seleccionar la opción de generación de cédulas." },
      { tiempo: 28, texto: "Completar los datos del destinatario y el domicilio." },
      { tiempo: 45, texto: "Revisar el contenido antes de emitirla." },
      { tiempo: 58, texto: "Generar la cédula y verificar su incorporación al historial." }
    ],
    prueba: {
      pregunta: "Antes de confirmar la emisión de la cédula en el SAE, ¿qué conviene verificar siempre en pantalla?",
      opciones: [
        {
          texto: "Que el domicilio constituido o real y el carácter de la notificación coincidan con lo ordenado.",
          correcta: true,
          feedback: "Exacto. Controlar el domicilio y el carácter antes de emitir evita nulidades o tener que librar una nueva cédula."
        },
        {
          texto: "Que el decreto previo esté firmado en papel antes de cargarlo.",
          correcta: false,
          feedback: "No hace falta soporte papel: el circuito de cédulas opera digitalmente dentro del expediente en SAE."
        },
        {
          texto: "Cerrar el expediente en otras pestañas para que no se duplique el cargo.",
          correcta: false,
          feedback: "El sistema asigna la numeración automáticamente al emitir; lo crítico es revisar destinatario, domicilio y adjuntos."
        }
      ]
    },
    relacionados: ["crear-oficio", "atajos-sae"]
  },

  "crear-oficio": {
    area: "SAE",
    nivel: "Nivel Inicial",
    duracion: "01:08",
    titulo: "Crear Oficios en SAE",
    descripcion: "Generación, control y emisión de oficios judiciales utilizando las plantillas y circuitos del sistema SAE.",
    tags: ["oficio", "oficios", "comunicacion", "bus federal", "sae", "modelos"],
    imagen: "img/crear-oficio.jpg",
    video: "https://drive.google.com/file/d/1Lqhb93tCHwYcj5cOpsXk0quhch1V7KiF/preview",
    pdf: "",
    pasos: [
      { tiempo: 0, texto: "Ingresar al expediente correspondiente." },
      { tiempo: 12, texto: "Seleccionar la opción de generación de oficios." },
      { tiempo: 26, texto: "Elegir el modelo o completar los datos del organismo destinatario." },
      { tiempo: 42, texto: "Revisar el texto antes de confirmar." },
      { tiempo: 55, texto: "Emitir el oficio y verificar su registro en el expediente." }
    ],
    prueba: {
      pregunta: "Si necesitás librar un oficio repetitivo a un organismo habitual, ¿qué recurso del SAE te ahorra más tiempo?",
      opciones: [
        {
          texto: "Partir desde un modelo preconfigurado del SAE y completar solo los datos variables del caso.",
          correcta: true,
          feedback: "Correcto. Usar modelos estandarizados reduce errores de encabezado y acelera la carga diaria."
        },
        {
          texto: "Redactarlo siempre desde cero en blanco para evitar que arrastre datos viejos.",
          correcta: false,
          feedback: "Los modelos del SAE ya traen campos dinámicos justamente para evitar la carga manual repetitiva."
        }
      ]
    },
    relacionados: ["crear-cedula", "atajos-sae"]
  },

  "atajos-sae": {
    area: "Productividad",
    nivel: "Nivel Inicial",
    duracion: "00:17",
    titulo: "5 atajos indispensables en SAE",
    descripcion: "Combinaciones rápidas de teclado y trucos prácticos para agilizar la carga diaria sin depender tanto del mouse.",
    tags: ["atajos", "atajos sae", "teclado", "productividad", "rapido", "trucos"],
    imagen: "img/atajos-sae.jpg",
    video: "https://drive.google.com/file/d/1hLW_QOM5dgZqho3QnQ5ZrLMnefbD1yt6/preview",
    pdf: null,
    pasos: [
      { tiempo: 0, texto: "Borrar palabras completas con Ctrl + Retroceso." },
      { tiempo: 15, texto: "Saltar entre campos con Tab y retroceder con Shift + Tab." },
      { tiempo: 30, texto: "Seleccionar texto preciso con Shift + Flechas." },
      { tiempo: 45, texto: "Usar F2 (nueva actuación) y F4 (modificar) dentro del SAE." }
    ],
    prueba: {
      pregunta: "Estás cargando un formulario en el SAE y te pasaste de campo usando Tab. ¿Qué combinación te devuelve al campo anterior sin tocar el mouse?",
      opciones: [
        {
          texto: "Alt + Shift",
          correcta: false,
          feedback: "Cuidado: Alt + Shift suele cambiar el idioma del teclado en Windows. Para retroceder entre campos se usa Shift + Tab."
        },
        {
          texto: "Shift + Tab",
          correcta: true,
          feedback: "Tal cual. Shift + Tab retrocede el foco al campo anterior al instante."
        },
        {
          texto: "Ctrl + Z",
          correcta: false,
          feedback: "Ctrl + Z deshace el texto escrito, pero no mueve el cursor hacia el campo previo."
        }
      ]
    },
    relacionados: ["crear-cedula", "crear-oficio"]
  },

  "ventanas-sae": {
    area: "SAE",
    nivel: "Nivel Inicial",
    duracion: "06:03",
    titulo: "Recorrido por las ventanas del SAE",
    descripcion: "Qué función cumple cada panel y barra de herramientas al ingresar al sistema.",
    tags: ["ventanas", "interfaz", "basico", "sae", "pantalla", "inicio"],
    imagen: "img/ventanas-sae.jpg",
    video: "https://drive.google.com/file/d/1ZQ8JsMHrw5CULYU9CcTXA4tW8gY3_bDT/preview",
    pdf: null,
    pasos: [
      "Identificar el panel izquierdo de búsqueda y filtros.",
      "Ubicar la grilla central de expedientes y actuaciones.",
      "Reconocer los accesos rápidos superiores."
    ],
    relacionados: ["buscar-expediente", "crear-modelo-sae"]
  },

  "organizacion-poder-judicial": {
    area: "Poder Judicial",
    nivel: "General · Ingresantes",
    duracion: "06:19",
    titulo: "Así se organiza la Justicia en Tucumán",
    descripcion: "Mapa institucional del Poder Judicial: gobierno de la Corte Suprema, autonomía de los Ministerios Públicos, fueros, Centros Judiciales y acceso.",
    tags: ["poder judicial", "corte suprema", "superintendencia", "fueros", "centros judiciales", "capital", "concepcion", "monteros", "este", "ministerio publico", "acceso"],
    imagen: "img/pj-organizacion.jpg",
    video: "https://drive.google.com/file/d/1NcSUjZixnsH6owvGh-oHB9_4ceuJWHJL/preview",
    pdf: null,
    pasos: [
      { tiempo: 0, texto: "Ubicación institucional: uno de los tres poderes del Estado provincial." },
      { tiempo: 20, texto: "Corte Suprema (5 Vocales): ejerce la Superintendencia y no depende de otro poder." },
      { tiempo: 32, texto: "Ministerios Públicos (Fiscal y Pupilar/Defensa): autonomía funcional, administrativa y financiera." },
      { tiempo: 45, texto: "División por materia (8 fueros) y por territorio (4 Centros Judiciales + Juzgados de Paz)." },
      { tiempo: 75, texto: "Doble vía de acceso: concurso e idoneidad al cargo; gratuidad y defensa pública al servicio." }
    ],
    prueba: {
      pregunta: "¿Qué función ejerce la Corte Suprema sobre toda la estructura del Poder Judicial de Tucumán?",
      opciones: [
        { texto: "La Superintendencia: gobierno, administración, presupuesto y control disciplinario.", correcta: true, feedback: "Exacto. La Corte no depende de otro poder y ejerce la Superintendencia sobre toda la organización judicial." },
        { texto: "Depende administrativamente del Poder Ejecutivo para designar personal.", correcta: false, feedback: "Incorrecto. El Poder Judicial tiene gobierno propio e independencia funcional." }
      ]
    },
    relacionados: ["derechos-obligaciones", "capacitacion-ascensos"]
  },

  "derechos-obligaciones": {
    area: "Poder Judicial",
    nivel: "Ingresantes",
    duracion: "08:32",
    titulo: "Derechos y Obligaciones en el Despacho",
    descripcion: "Reglas esenciales de jornada, avisos de inasistencia, incompatibilidades, estabilidad y licencias (Ley Orgánica N.° 6.238 y Acordada N.° 234/91).",
    tags: ["derechos", "obligaciones", "licencias", "horario", "jornada", "inasistencia", "feria", "ingresantes", "acordada 234", "ley organica"],
    imagen: "img/pj-derechos.jpg",
    video: "https://drive.google.com/file/d/1SjexgfYN9jssmemrIp_GrL5ssO5qTeFs/preview",
    pdf: null,
    pasos: [
      { tiempo: 15, texto: "Jornada laboral mínima de 6 horas diarias y aviso de inasistencia en las 2 primeras horas hábiles." },
      { tiempo: 30, texto: "Horario especial (hasta 10 hs semanales con aviso de 24 hs) e incompatibilidades estrictas." },
      { tiempo: 50, texto: "Derechos: estabilidad laboral, escala salarial única y sumario previo ante sanciones graves." },
      { tiempo: 65, texto: "Licencias: 5 días particulares/año (con 1 año de antigüedad), 20 días capacitación y compensatoria de feria." },
      { tiempo: 90, texto: "Acreditación en término: 5 días hábiles para presentar certificado de examen." }
    ],
    prueba: {
      pregunta: "Si tenés un imprevisto y no podés asistir a trabajar, ¿dentro de qué plazo debés dar aviso?",
      opciones: [
        { texto: "Dentro de las dos (2) primeras horas hábiles de la jornada.", correcta: true, feedback: "Correcto. Dar aviso dentro de las dos primeras horas hábiles evita que se compute como inasistencia injustificada." },
        { texto: "Al día siguiente al reintegrarte a la oficina.", correcta: false, feedback: "No: el aviso debe realizarse dentro de las dos primeras horas hábiles del mismo día." }
      ]
    },
    relacionados: ["capacitacion-ascensos", "organizacion-poder-judicial"]
  },

  "capacitacion-ascensos": {
    area: "Poder Judicial",
    nivel: "Ingresantes",
    duracion: "05:31",
    titulo: "Carrera Judicial, Capacitación y Ascensos",
    descripcion: "Cómo se construyen los 100 puntos del Orden de Mérito en SIGRH (Acordada N.° 917/2013) y qué requisitos exige cada promoción.",
    tags: ["ascensos", "capacitacion", "orden de merito", "sigrh", "puntaje", "cursos", "prosecretario", "acordada 917", "ingresantes"],
    imagen: "img/pj-ascensos.jpg",
    video: "https://drive.google.com/file/d/1rMkSYEMvOW1i8WQrM2r1GG55eEFqaQ86/preview",
    pdf: null,
    pasos: [
      { tiempo: 0, texto: "Sistema objetivo de Orden de Mérito en SIGRH por Centro Judicial, fuero y categoría." },
      { tiempo: 20, texto: "5 factores (100 pts): Capacitación judicial (30), Calificación (25), Títulos (20), Experiencia (15) y Asistencia (10)." },
      { tiempo: 75, texto: "Vacantes: RRHH eleva los 5 mejores puntajes (Top 5) de la categoría inmediata inferior." },
      { tiempo: 90, texto: "Condiciones: 1 año mínimo en el cargo, ascenso de a una escala y sin sanciones en los últimos 12 meses." },
      { tiempo: 105, texto: "Prosecretario: requiere título de Procurador o ser Encargado Mayor con 5 años en el cargo." }
    ],
    prueba: {
      pregunta: "¿Cuál es el factor que mayor puntaje otorga dentro de los 100 puntos del Orden de Mérito?",
      opciones: [
        { texto: "La capacitación judicial obligatoria del Centro de Especialización (hasta 30 puntos).", correcta: true, feedback: "Exacto. Los cursos obligatorios aportan hasta 30 puntos, seguidos por la calificación anual (25) y títulos formales (20)." },
        { texto: "La antigüedad o experiencia judicial (hasta 50 puntos).", correcta: false, feedback: "La experiencia suma 0,5 puntos por año hasta un máximo de 15 puntos." }
      ]
    },
    relacionados: ["derechos-obligaciones", "organizacion-poder-judicial"]
  },

  "sae-introduccion": {
    area: "SAE",
    titulo: "Introducción al SAE: recorrido general por las ventanas",
    nivel: "Inicial",
    duracion: "05:26",
    descripcion: "Recorrido guiado por las pantallas principales del Sistema de Administración de Expedientes (SAE) para usuarios sin experiencia previa: búsqueda de causas, consulta segura, lectura de escritos en Historia, vista previa de Modelos y control de Partes.",
    imagen: "assets/img/tutorials/sae-introduccion.jpg",
    video: "https://drive.google.com/file/d/1CfwPYNZ6xkDI8yYhRfptxHJd_jf3m_Eu/preview",
    pdf: "",
    pasos: [
      {
        tiempo: 0,
        texto: "Buscar el expediente: localizá la causa ingresando su número o filtrando por apellido o nombre de la parte actora."
      },
      {
        tiempo: 24,
        texto: "Ingresar en modo Consulta: diferenciá Modificar (carátula, reserva o acumulación) de Consultar o Enter para trabajar sin alterar datos por error."
      },
      {
        tiempo: 61,
        texto: "Revisar la pestaña Datos: verificá el resumen general del juicio (juzgado, estado actual, fecha de inicio y monto reclamado)."
      },
      {
        tiempo: 76,
        texto: "Consultar la Historia y escritos web: recorré los movimientos (de lo último arriba a lo más viejo abajo) y abrí los PDF adjuntos antes de proyectar."
      },
      {
        tiempo: 146,
        texto: "Agregar actuaciones y previsualizar Modelos: cargá nuevos actos procesales, filtrá plantillas por palabra clave en Modelos y revisá el texto con el botón Ver."
      },
      {
        tiempo: 213,
        texto: "Recorrer pestañas complementarias: consultá Diligencias, Trámites (recorrido interno), Notificación, Incidencia, Contabilidad, Radicaciones y Registros."
      },
      {
        tiempo: 291,
        texto: "Verificar y gestionar Partes: revisá actores, demandados y letrados por derecho propio, y hacé doble clic para chequear CUIT y domicilios constituidos."
      }
    ],
    relacionados: ["crear-cedula", "crear-oficio"]
  }
};
