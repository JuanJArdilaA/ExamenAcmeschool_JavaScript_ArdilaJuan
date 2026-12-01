// imports y arranque
import {
  inicializarDatos,
  obtenerExamenes,
  obtenerResultados,
  guardarResultado,
  obtenerProgresoExamen,
  guardarProgresoExamen,
  limpiarProgresoExamen,
  generarId
} from "./datos.js";
import { obtenerSesion } from "./auth.js";
import {
  validarNombre,
  validarDocumento,
  marcarErrorCampo,
  limpiarErrorCampo,
  limpiarErroresFormulario
} from "./validaciones.js";
import "./componentes/navbar.js";
import "./componentes/reloj.js";
import "./componentes/tarjeta.js";

inicializarDatos();

// elementos del dom y estado
const seccionCatalogo = document.getElementById("seccionCatalogo");
const inputBuscar = document.getElementById("inputBuscar");
const filtroMateria = document.getElementById("filtroMateria");
const listaExamenes = document.getElementById("listaExamenes");
const tablaResultados = document.getElementById("tablaResultados");

const seccionExamen = document.getElementById("seccionExamen");
const avisoRecuperacion = document.getElementById("avisoRecuperacion");
const tituloExamenActivo = document.getElementById("tituloExamenActivo");
const infoExamenActivo = document.getElementById("infoExamenActivo");
const infoIntentosActivo = document.getElementById("infoIntentosActivo");
const barraProgresoRelleno = document.getElementById("barraProgresoRelleno");
const progresoPreguntas = document.getElementById("progresoPreguntas");
const relojExamen = document.getElementById("relojExamen");
const mensajeResolver = document.getElementById("mensajeResolver");
const formResolver = document.getElementById("formResolver");
const inputEstudiante = document.getElementById("inputEstudiante");
const inputDocumentoEstudiante = document.getElementById("inputDocumentoEstudiante");
const contenedorPreguntas = document.getElementById("contenedorPreguntas");
const btnCancelarExamen = document.getElementById("btnCancelarExamen");

const seccionResultado = document.getElementById("seccionResultado");
const resumenEstudiante = document.getElementById("resumenEstudiante");
const avisoResultado = document.getElementById("avisoResultado");
const resumenPuntaje = document.getElementById("resumenPuntaje");
const resumenPorcentaje = document.getElementById("resumenPorcentaje");
const resumenEstado = document.getElementById("resumenEstado");
const resumenIntento = document.getElementById("resumenIntento");
const detalleRespuestas = document.getElementById("detalleRespuestas");
const btnVolverCatalogo = document.getElementById("btnVolverCatalogo");
const btnRepetirExamen = document.getElementById("btnRepetirExamen");

let examenActual = null;
let examenEnviado = false;
let ultimoDocumento = "";

// funciones principales

// cambiar entre vista de catalogo, examen y resultado
function mostrarVista(vista) {
  seccionCatalogo.classList.add("oculto");
  seccionExamen.classList.add("oculto");
  seccionResultado.classList.add("oculto");

  if (vista === "catalogo") {
    seccionCatalogo.classList.remove("oculto");
  } else if (vista === "examen") {
    seccionExamen.classList.remove("oculto");
  } else if (vista === "resultado") {
    seccionResultado.classList.remove("oculto");
  }
}

// mostrar alerta de error en el examen
function mostrarErrorResolver(texto) {
  mensajeResolver.textContent = texto;
  mensajeResolver.classList.remove("oculto");
}

// ocultar alerta de error
function ocultarErrorResolver() {
  mensajeResolver.textContent = "";
  mensajeResolver.classList.add("oculto");
}

// cargar materias unicas en el filtro del catalogo
function llenarFiltroMaterias() {
  const examenes = obtenerExamenes().filter(function (e) {
    return e.activo;
  });

  const materias = [];
  examenes.forEach(function (examen) {
    if (!materias.includes(examen.materia)) {
      materias.push(examen.materia);
    }
  });

  filtroMateria.innerHTML = "";
  const opcionTodas = document.createElement("option");
  opcionTodas.value = "";
  opcionTodas.textContent = "Todas las materias";
  filtroMateria.appendChild(opcionTodas);

  materias.forEach(function (materia) {
    const opcion = document.createElement("option");
    opcion.value = materia;
    opcion.textContent = materia;
    filtroMateria.appendChild(opcion);
  });
}

// filtrar lista en vivo y pintar tarjetas del catalogo
function pintarCatalogo() {
  const texto = inputBuscar.value.trim().toLowerCase();
  const materiaElegida = filtroMateria.value;

  const examenes = obtenerExamenes().filter(function (e) {
    if (!e.activo) {
      return false;
    }
    if (materiaElegida && e.materia !== materiaElegida) {
      return false;
    }
    if (!texto) {
      return true;
    }
    return (
      e.titulo.toLowerCase().includes(texto) ||
      e.materia.toLowerCase().includes(texto)
    );
  });

  listaExamenes.innerHTML = "";

  if (examenes.length === 0) {
    const vacio = document.createElement("div");
    vacio.className = "tarjeta tabla-vacia";
    vacio.textContent = "No hay examenes disponibles con ese filtro.";
    listaExamenes.appendChild(vacio);
    return;
  }

  examenes.forEach(function (examen) {
    const tarjeta = document.createElement("acme-tarjeta-examen");
    tarjeta.setAttribute("examen-id", String(examen.id));
    tarjeta.setAttribute("titulo", examen.titulo);
    tarjeta.setAttribute("materia", examen.materia);
    tarjeta.setAttribute("tiempo", String(examen.tiempo));
    tarjeta.setAttribute("cantidad", String((examen.preguntas || []).length));
    tarjeta.setAttribute("intentos", String(examen.intentosMax || 3));
    tarjeta.setAttribute("descripcion", examen.descripcion);
    listaExamenes.appendChild(tarjeta);
  });
}

// pintar tabla de resultados recientes
function pintarHistorial() {
  const resultados = obtenerResultados().slice(0, 8);
  tablaResultados.innerHTML = "";

  if (resultados.length === 0) {
    const filaVacia = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 7;
    celda.className = "tabla-vacia";
    celda.textContent = "Todavia no hay resultados registrados.";
    filaVacia.appendChild(celda);
    tablaResultados.appendChild(filaVacia);
    return;
  }

  resultados.forEach(function (res) {
    const fila = document.createElement("tr");

    const tdEstudiante = document.createElement("td");
    tdEstudiante.textContent = res.estudiante;

    const tdExamen = document.createElement("td");
    tdExamen.textContent = res.examenTitulo;

    const tdIntento = document.createElement("td");
    tdIntento.textContent = "#" + (res.intento || 1);

    const tdPuntaje = document.createElement("td");
    tdPuntaje.textContent = res.aciertos + " / " + res.total;

    const tdPorcentaje = document.createElement("td");
    tdPorcentaje.textContent = res.porcentaje + "%";

    const tdEstado = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = res.aprobado ? "etiqueta estado-activo" : "etiqueta estado-inactivo";
    badge.textContent = res.aprobado ? "Aprobado" : "No aprobado";
    tdEstado.appendChild(badge);

    const tdFecha = document.createElement("td");
    tdFecha.textContent = res.fecha;

    fila.appendChild(tdEstudiante);
    fila.appendChild(tdExamen);
    fila.appendChild(tdIntento);
    fila.appendChild(tdPuntaje);
    fila.appendChild(tdPorcentaje);
    fila.appendChild(tdEstado);
    fila.appendChild(tdFecha);

    tablaResultados.appendChild(fila);
  });
}

// contar intentos anteriores por estudiante y examen
function contarIntentosPrevios(examenId, documento) {
  const docLimpio = String(documento || "").trim();
  if (!docLimpio) {
    return 0;
  }

  const resultados = obtenerResultados();
  const encontrados = resultados.filter(function (res) {
    return res.examenId === examenId && res.documento === docLimpio;
  });
  return encontrados.length;
}

// mostrar numero de intento disponible segun documento
function actualizarAvisoIntentos() {
  if (!examenActual) {
    return;
  }

  const maximo = examenActual.intentosMax || 3;
  const doc = inputDocumentoEstudiante.value.trim();

  if (!doc) {
    infoIntentosActivo.textContent = "Intentos permitidos para este examen: " + maximo;
    return;
  }

  const previos = contarIntentosPrevios(examenActual.id, doc);
  if (previos >= maximo) {
    infoIntentosActivo.textContent =
      "Este documento ya alcanzo el limite de " + maximo + " intentos.";
  } else {
    infoIntentosActivo.textContent =
      "Intento actual: " + (previos + 1) + " de " + maximo;
  }
}

// recoger respuestas seleccionadas actualmente
function recogerRespuestasMarcadas() {
  const mapa = {};
  if (!examenActual) {
    return mapa;
  }

  examenActual.preguntas.forEach(function (pregunta, indice) {
    const marcada = formResolver.querySelector('input[name="pregunta-' + indice + '"]:checked');
    if (marcada) {
      mapa[String(indice)] = Number(marcada.value);
    }
  });
  return mapa;
}

// guardar avance en localstorage para resistir recarga f5
function guardarProgresoActual(segundosActuales) {
  if (!examenActual || examenEnviado) {
    return;
  }

  const segundos =
    typeof segundosActuales === "number"
      ? segundosActuales
      : relojExamen.obtenerSegundosRestantes();

  guardarProgresoExamen({
    examenId: examenActual.id,
    estudiante: inputEstudiante.value,
    documento: inputDocumentoEstudiante.value,
    respuestas: recogerRespuestasMarcadas(),
    segundosTotal: examenActual.tiempo * 60,
    segundosRestantes: segundos
  });
}

// iniciar un examen nuevo o reanudar uno guardado
function iniciarExamen(idExamen, datosRecuperados) {
  const examenes = obtenerExamenes();
  const encontrado = examenes.find(function (e) {
    return e.id === idExamen;
  });

  if (!encontrado || !encontrado.preguntas || encontrado.preguntas.length === 0) {
    return;
  }

  examenActual = encontrado;
  examenEnviado = false;
  ocultarErrorResolver();
  limpiarErroresFormulario(formResolver);

  const sesion = obtenerSesion();
  if (datosRecuperados) {
    inputEstudiante.value = datosRecuperados.estudiante || "";
    inputDocumentoEstudiante.value = datosRecuperados.documento || "";
    avisoRecuperacion.textContent =
      "Se recupero tu avance guardado antes de recargar la pagina.";
    avisoRecuperacion.classList.remove("oculto");
  } else {
    inputEstudiante.value = sesion ? sesion.nombre : "";
    inputDocumentoEstudiante.value = sesion ? (sesion.documento || "") : "";
    avisoRecuperacion.classList.add("oculto");
  }

  tituloExamenActivo.textContent = examenActual.titulo;
  infoExamenActivo.textContent =
    examenActual.materia + " - " + examenActual.preguntas.length + " preguntas";

  const respuestasPrevias = datosRecuperados ? datosRecuperados.respuestas : null;
  pintarPreguntasExamen(respuestasPrevias);
  actualizarProgreso();
  actualizarAvisoIntentos();
  mostrarVista("examen");

  const segundosInicio =
    datosRecuperados && datosRecuperados.segundosRestantes > 0
      ? datosRecuperados.segundosRestantes
      : examenActual.tiempo * 60;

  relojExamen.iniciarSegundos(
    segundosInicio,
    function () {
      finalizarExamen(true);
    },
    function (segundosRestantes) {
      guardarProgresoActual(segundosRestantes);
    }
  );

  guardarProgresoActual(segundosInicio);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// pintar preguntas y marcar respuestas recuperadas si existen
function pintarPreguntasExamen(respuestasPrevias) {
  contenedorPreguntas.innerHTML = "";
  const letras = ["A", "B", "C", "D"];

  examenActual.preguntas.forEach(function (pregunta, indice) {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta tarjeta-pregunta";

    const enunciado = document.createElement("h3");
    enunciado.textContent = (indice + 1) + ". " + pregunta.enunciado;

    const listaOpciones = document.createElement("div");
    listaOpciones.className = "lista-opciones";

    const guardada =
      respuestasPrevias && respuestasPrevias[String(indice)] !== undefined
        ? Number(respuestasPrevias[String(indice)])
        : -1;

    pregunta.opciones.forEach(function (textoOpcion, idxOpcion) {
      const etiqueta = document.createElement("label");
      etiqueta.className = "opcion-respuesta";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "pregunta-" + indice;
      radio.value = String(idxOpcion);
      if (guardada === idxOpcion) {
        radio.checked = true;
      }

      const texto = document.createElement("span");
      texto.textContent = letras[idxOpcion] + ") " + textoOpcion;

      etiqueta.appendChild(radio);
      etiqueta.appendChild(texto);
      listaOpciones.appendChild(etiqueta);
    });

    tarjeta.appendChild(enunciado);
    tarjeta.appendChild(listaOpciones);
    contenedorPreguntas.appendChild(tarjeta);
  });
}

// calcular barra de progreso de preguntas respondidas
function actualizarProgreso() {
  if (!examenActual) {
    return;
  }

  let respondidas = 0;
  examenActual.preguntas.forEach(function (pregunta, indice) {
    const marcada = formResolver.querySelector('input[name="pregunta-' + indice + '"]:checked');
    if (marcada) {
      respondidas = respondidas + 1;
    }
  });

  const total = examenActual.preguntas.length;
  const porcentaje = Math.round((respondidas / total) * 100);

  barraProgresoRelleno.style.width = porcentaje + "%";
  progresoPreguntas.textContent =
    "Respondidas: " + respondidas + " de " + total + " (" + porcentaje + "%)";
}

// cancelar examen actual y limpiar avance guardado
function cancelarExamen() {
  const confirmado = confirm("Seguro que deseas salir del examen? Se borrara tu avance guardado.");
  if (!confirmado) {
    return;
  }

  relojExamen.detener();
  limpiarProgresoExamen();
  examenActual = null;
  examenEnviado = false;
  mostrarVista("catalogo");
}

// formatear fecha y hora actual del intento
function formatearFecha() {
  const ahora = new Date();
  const dia = String(ahora.getDate()).padStart(2, "0");
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const anio = ahora.getFullYear();
  const hora = String(ahora.getHours()).padStart(2, "0");
  const min = String(ahora.getMinutes()).padStart(2, "0");
  return dia + "/" + mes + "/" + anio + " " + hora + ":" + min;
}

// calcular tiempo empleado en formato minutos y segundos
function formatearTiempoUsado(segundosTotales, segundosRestantes) {
  const usados = Math.max(0, segundosTotales - segundosRestantes);
  const minutos = Math.floor(usados / 60);
  const resto = usados % 60;
  return String(minutos).padStart(2, "0") + ":" + String(resto).padStart(2, "0");
}

// validar datos, calificar respuestas y guardar resultado
function finalizarExamen(porTiempo) {
  if (examenEnviado || !examenActual) {
    return;
  }

  ocultarErrorResolver();

  let nombreEstudiante = "";
  let documentoEstudiante = "";

  if (!porTiempo) {
    limpiarErroresFormulario(formResolver);
    const resNombre = validarNombre(inputEstudiante.value);
    const resDoc = validarDocumento(inputDocumentoEstudiante.value);

    if (!resNombre.ok) {
      marcarErrorCampo(inputEstudiante, resNombre.mensaje);
    }
    if (!resDoc.ok) {
      marcarErrorCampo(inputDocumentoEstudiante, resDoc.mensaje);
    }

    if (!resNombre.ok || !resDoc.ok) {
      mostrarErrorResolver("Completa correctamente tu nombre y documento antes de enviar.");
      if (!resNombre.ok) {
        inputEstudiante.focus();
      } else {
        inputDocumentoEstudiante.focus();
      }
      return;
    }

    const previos = contarIntentosPrevios(examenActual.id, resDoc.valor);
    const maximo = examenActual.intentosMax || 3;
    if (previos >= maximo) {
      marcarErrorCampo(inputDocumentoEstudiante, "Limite de intentos alcanzado para este examen.");
      mostrarErrorResolver(
        "Ya completaste el maximo de " + maximo + " intentos permitidos con ese documento."
      );
      inputDocumentoEstudiante.focus();
      return;
    }

    nombreEstudiante = resNombre.valor;
    documentoEstudiante = resDoc.valor;
  } else {
    const resNombre = validarNombre(inputEstudiante.value);
    const resDoc = validarDocumento(inputDocumentoEstudiante.value);
    nombreEstudiante = resNombre.ok ? resNombre.valor : "Estudiante invitado";
    documentoEstudiante = resDoc.ok ? resDoc.valor : "Sin documento";
  }

  examenEnviado = true;
  const segundosRestantes = relojExamen.obtenerSegundosRestantes();
  relojExamen.detener();
  limpiarProgresoExamen();

  let aciertos = 0;
  const respuestas = [];

  examenActual.preguntas.forEach(function (pregunta, indice) {
    const marcada = formResolver.querySelector('input[name="pregunta-' + indice + '"]:checked');
    const seleccion = marcada ? Number(marcada.value) : -1;
    const esCorrecta = seleccion === pregunta.correcta;

    if (esCorrecta) {
      aciertos = aciertos + 1;
    }

    respuestas.push({
      pregunta: pregunta,
      seleccion: seleccion,
      esCorrecta: esCorrecta
    });
  });

  const total = examenActual.preguntas.length;
  const porcentaje = Math.round((aciertos / total) * 100);
  const aprobado = porcentaje >= 60;
  const intentoNumero =
    documentoEstudiante !== "Sin documento"
      ? contarIntentosPrevios(examenActual.id, documentoEstudiante) + 1
      : 1;
  ultimoDocumento = documentoEstudiante;

  const registro = {
    id: generarId(obtenerResultados()),
    estudiante: nombreEstudiante,
    documento: documentoEstudiante,
    examenId: examenActual.id,
    examenTitulo: examenActual.titulo,
    materia: examenActual.materia,
    intento: intentoNumero,
    aciertos: aciertos,
    total: total,
    porcentaje: porcentaje,
    aprobado: aprobado,
    tiempoUsado: formatearTiempoUsado(examenActual.tiempo * 60, segundosRestantes),
    motivoEnvio: porTiempo ? "Tiempo agotado" : "Manual",
    fecha: formatearFecha()
  };

  guardarResultado(registro);

  resumenEstudiante.textContent =
    nombreEstudiante + " (" + documentoEstudiante + ") - " + examenActual.titulo;
  resumenPuntaje.textContent = aciertos + " / " + total;
  resumenPorcentaje.textContent = porcentaje + "%";
  resumenEstado.textContent = aprobado ? "Aprobado" : "No aprobado";
  resumenIntento.textContent =
    intentoNumero + " / " + (examenActual.intentosMax || 3);

  const maximo = examenActual.intentosMax || 3;
  const sinIntentos =
    documentoEstudiante !== "Sin documento" && intentoNumero >= maximo;
  btnRepetirExamen.disabled = sinIntentos;
  btnRepetirExamen.textContent = sinIntentos
    ? "Limite de intentos alcanzado"
    : "Repetir examen";

  if (porTiempo) {
    avisoResultado.textContent = "Se agoto el tiempo y el examen se envio automaticamente.";
    avisoResultado.classList.remove("oculto");
  } else {
    avisoResultado.classList.add("oculto");
  }

  pintarDetalleResultado(respuestas);
  pintarHistorial();
  mostrarVista("resultado");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// pintar revision pregunta por pregunta
function pintarDetalleResultado(respuestas) {
  detalleRespuestas.innerHTML = "";
  const letras = ["A", "B", "C", "D"];

  respuestas.forEach(function (item, indice) {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta tarjeta-pregunta";

    const titulo = document.createElement("h3");
    titulo.textContent = (indice + 1) + ". " + item.pregunta.enunciado;

    const respuestaUsuario = document.createElement("p");
    if (item.seleccion === -1) {
      respuestaUsuario.className = "alerta alerta-error";
      respuestaUsuario.textContent = "Tu respuesta: Sin responder";
    } else if (item.esCorrecta) {
      respuestaUsuario.className = "alerta alerta-exito";
      respuestaUsuario.textContent =
        "Tu respuesta: " +
        letras[item.seleccion] +
        ") " +
        item.pregunta.opciones[item.seleccion] +
        " (Correcta)";
    } else {
      respuestaUsuario.className = "alerta alerta-error";
      respuestaUsuario.textContent =
        "Tu respuesta: " +
        letras[item.seleccion] +
        ") " +
        item.pregunta.opciones[item.seleccion] +
        " (Incorrecta)";
    }

    tarjeta.appendChild(titulo);
    tarjeta.appendChild(respuestaUsuario);

    if (!item.esCorrecta) {
      const correcta = document.createElement("p");
      correcta.className = "alerta alerta-exito";
      correcta.textContent =
        "Respuesta correcta: " +
        letras[item.pregunta.correcta] +
        ") " +
        item.pregunta.opciones[item.pregunta.correcta];
      tarjeta.appendChild(correcta);
    }

    detalleRespuestas.appendChild(tarjeta);
  });
}

// recuperar progreso guardado al recargar la pagina
function recuperarProgreso() {
  const progreso = obtenerProgresoExamen();
  if (!progreso || !progreso.examenId || !progreso.segundosRestantes) {
    return;
  }

  const examenes = obtenerExamenes();
  const existe = examenes.find(function (e) {
    return e.id === progreso.examenId && e.activo;
  });

  if (!existe) {
    limpiarProgresoExamen();
    return;
  }

  iniciarExamen(existe.id, progreso);
}

// eventos e inicio
inputBuscar.addEventListener("input", pintarCatalogo);
filtroMateria.addEventListener("change", pintarCatalogo);

listaExamenes.addEventListener("iniciar-examen", function (evento) {
  iniciarExamen(evento.detail.id, null);
});

inputEstudiante.addEventListener("input", function () {
  limpiarErrorCampo(inputEstudiante);
  ocultarErrorResolver();
  guardarProgresoActual();
});

inputEstudiante.addEventListener("blur", function () {
  if (inputEstudiante.value.trim() !== "") {
    const res = validarNombre(inputEstudiante.value);
    if (!res.ok) {
      marcarErrorCampo(inputEstudiante, res.mensaje);
    }
  }
});

inputDocumentoEstudiante.addEventListener("input", function () {
  limpiarErrorCampo(inputDocumentoEstudiante);
  ocultarErrorResolver();
  actualizarAvisoIntentos();
  guardarProgresoActual();
});

inputDocumentoEstudiante.addEventListener("blur", function () {
  if (inputDocumentoEstudiante.value.trim() !== "") {
    const res = validarDocumento(inputDocumentoEstudiante.value);
    if (!res.ok) {
      marcarErrorCampo(inputDocumentoEstudiante, res.mensaje);
    }
  }
});

contenedorPreguntas.addEventListener("change", function () {
  actualizarProgreso();
  guardarProgresoActual();
});

formResolver.addEventListener("submit", function (evento) {
  evento.preventDefault();
  finalizarExamen(false);
});

btnCancelarExamen.addEventListener("click", cancelarExamen);

btnVolverCatalogo.addEventListener("click", function () {
  examenActual = null;
  mostrarVista("catalogo");
});

btnRepetirExamen.addEventListener("click", function () {
  if (!examenActual) {
    return;
  }
  const maximo = examenActual.intentosMax || 3;
  if (
    ultimoDocumento &&
    ultimoDocumento !== "Sin documento" &&
    contarIntentosPrevios(examenActual.id, ultimoDocumento) >= maximo
  ) {
    return;
  }
  iniciarExamen(examenActual.id, null);
});

llenarFiltroMaterias();
pintarCatalogo();
pintarHistorial();
recuperarProgreso();
