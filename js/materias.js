// imports y arranque
import {
  inicializarDatos,
  obtenerExamenes,
  guardarExamenes,
  generarId
} from "./datos.js";
import { protegerRuta } from "./auth.js";
import {
  validarTextoObligatorio,
  validarNumeroRango,
  marcarErrorCampo,
  limpiarErrorCampo,
  limpiarErroresFormulario
} from "./validaciones.js";
import "./componentes/navbar.js";

inicializarDatos();
const sesion = protegerRuta(["administrativo", "docente"]);

// elementos del dom y estado
const formExamen = document.getElementById("formExamen");
const tituloFormExamen = document.getElementById("tituloFormExamen");
const inputTitulo = document.getElementById("inputTitulo");
const inputMateria = document.getElementById("inputMateria");
const inputTiempo = document.getElementById("inputTiempo");
const inputIntentos = document.getElementById("inputIntentos");
const inputDescripcion = document.getElementById("inputDescripcion");
const selectEstadoExamen = document.getElementById("selectEstadoExamen");
const btnGuardarExamen = document.getElementById("btnGuardarExamen");
const btnCancelarExamen = document.getElementById("btnCancelarExamen");
const mensajeExamen = document.getElementById("mensajeExamen");
const inputBuscarExamen = document.getElementById("inputBuscarExamen");
const filtroEstadoExamen = document.getElementById("filtroEstadoExamen");
const contadorExamenes = document.getElementById("contadorExamenes");
const tablaExamenes = document.getElementById("tablaExamenes");

const seccionPreguntas = document.getElementById("seccionPreguntas");
const tituloPreguntas = document.getElementById("tituloPreguntas");
const btnCerrarPreguntas = document.getElementById("btnCerrarPreguntas");
const formPregunta = document.getElementById("formPregunta");
const tituloFormPregunta = document.getElementById("tituloFormPregunta");
const inputEnunciado = document.getElementById("inputEnunciado");
const opcion0 = document.getElementById("opcion0");
const opcion1 = document.getElementById("opcion1");
const opcion2 = document.getElementById("opcion2");
const opcion3 = document.getElementById("opcion3");
const selectCorrecta = document.getElementById("selectCorrecta");
const btnGuardarPregunta = document.getElementById("btnGuardarPregunta");
const btnCancelarPregunta = document.getElementById("btnCancelarPregunta");
const mensajePregunta = document.getElementById("mensajePregunta");
const listaPreguntas = document.getElementById("listaPreguntas");

let idExamenEditando = null;
let idExamenPreguntas = null;
let idPreguntaEditando = null;

// funciones principales

// mostrar alerta en el bloque indicado
function mostrarMensaje(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = "alerta " + (tipo === "error" ? "alerta-error" : "alerta-exito");
}

// ocultar alerta del bloque indicado
function ocultarMensaje(elemento) {
  elemento.textContent = "";
  elemento.className = "alerta oculto";
}

// reiniciar formulario de examen
function limpiarFormExamen() {
  formExamen.reset();
  limpiarErroresFormulario(formExamen);
  inputTiempo.value = "5";
  inputIntentos.value = "3";
  idExamenEditando = null;
  tituloFormExamen.textContent = "Nuevo examen";
  btnGuardarExamen.textContent = "Guardar examen";
  btnCancelarExamen.classList.add("oculto");
}

// cargar datos del examen elegido para editar
function cargarExamen(id) {
  const examenes = obtenerExamenes();
  const examen = examenes.find(function (e) {
    return e.id === id;
  });

  if (!examen) {
    return;
  }

  ocultarMensaje(mensajeExamen);
  limpiarErroresFormulario(formExamen);
  idExamenEditando = examen.id;
  inputTitulo.value = examen.titulo;
  inputMateria.value = examen.materia;
  inputTiempo.value = String(examen.tiempo);
  inputIntentos.value = String(examen.intentosMax || 3);
  inputDescripcion.value = examen.descripcion;
  selectEstadoExamen.value = examen.activo ? "activo" : "inactivo";

  tituloFormExamen.textContent = "Editar examen";
  btnGuardarExamen.textContent = "Actualizar examen";
  btnCancelarExamen.classList.remove("oculto");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// alternar estado publicado u oculto del examen
function cambiarEstadoExamen(id) {
  const examenes = obtenerExamenes();
  let nuevoEstado = false;

  const actualizados = examenes.map(function (e) {
    if (e.id === id) {
      nuevoEstado = !e.activo;
      return {
        id: e.id,
        titulo: e.titulo,
        materia: e.materia,
        tiempo: e.tiempo,
        intentosMax: e.intentosMax || 3,
        descripcion: e.descripcion,
        activo: nuevoEstado,
        preguntas: e.preguntas || []
      };
    }
    return e;
  });

  guardarExamenes(actualizados);
  mostrarMensaje(
    mensajeExamen,
    nuevoEstado ? "Examen publicado en el catalogo." : "Examen ocultado del catalogo.",
    "exito"
  );
  pintarTablaExamenes();
}

// eliminar examen y cerrar su banco de preguntas si estaba abierto
function eliminarExamen(id) {
  const examenes = obtenerExamenes();
  const examen = examenes.find(function (e) {
    return e.id === id;
  });

  if (!examen) {
    return;
  }

  const confirmado = confirm("Seguro que deseas eliminar el examen \"" + examen.titulo + "\"?");
  if (!confirmado) {
    return;
  }

  const nuevaLista = examenes.filter(function (e) {
    return e.id !== id;
  });

  guardarExamenes(nuevaLista);

  if (idExamenEditando === id) {
    limpiarFormExamen();
  }
  if (idExamenPreguntas === id) {
    cerrarPreguntas();
  }

  mostrarMensaje(mensajeExamen, "Examen eliminado correctamente.", "exito");
  pintarTablaExamenes();
}

// validar campos antes de guardar o editar examen
function guardarExamen(evento) {
  evento.preventDefault();
  ocultarMensaje(mensajeExamen);
  limpiarErroresFormulario(formExamen);

  const resTitulo = validarTextoObligatorio(inputTitulo.value, "El titulo", 3, 80);
  const resMateria = validarTextoObligatorio(inputMateria.value, "La materia", 3, 40);
  const resTiempo = validarNumeroRango(inputTiempo.value, "El tiempo", 1, 120);
  const resIntentos = validarNumeroRango(inputIntentos.value, "Los intentos", 1, 10);
  const resDescripcion = validarTextoObligatorio(inputDescripcion.value, "La descripcion", 10, 200);

  const validaciones = [
    { res: resTitulo, input: inputTitulo },
    { res: resMateria, input: inputMateria },
    { res: resTiempo, input: inputTiempo },
    { res: resIntentos, input: inputIntentos },
    { res: resDescripcion, input: inputDescripcion }
  ];

  let primerError = null;
  validaciones.forEach(function (item) {
    if (!item.res.ok) {
      marcarErrorCampo(item.input, item.res.mensaje);
      if (!primerError) {
        primerError = item.input;
      }
    }
  });

  if (primerError) {
    mostrarMensaje(mensajeExamen, "Corrige los campos marcados del examen.", "error");
    primerError.focus();
    return;
  }

  const activo = selectEstadoExamen.value === "activo";
  const examenes = obtenerExamenes();

  if (idExamenEditando !== null) {
    const actualizados = examenes.map(function (e) {
      if (e.id === idExamenEditando) {
        return {
          id: e.id,
          titulo: resTitulo.valor,
          materia: resMateria.valor,
          tiempo: resTiempo.valor,
          intentosMax: resIntentos.valor,
          descripcion: resDescripcion.valor,
          activo: activo,
          preguntas: e.preguntas || []
        };
      }
      return e;
    });

    guardarExamenes(actualizados);
    limpiarFormExamen();
    mostrarMensaje(mensajeExamen, "Examen actualizado correctamente.", "exito");
  } else {
    const nuevo = {
      id: generarId(examenes),
      titulo: resTitulo.valor,
      materia: resMateria.valor,
      tiempo: resTiempo.valor,
      intentosMax: resIntentos.valor,
      descripcion: resDescripcion.valor,
      activo: activo,
      preguntas: []
    };

    examenes.push(nuevo);
    guardarExamenes(examenes);
    limpiarFormExamen();
    mostrarMensaje(mensajeExamen, "Examen creado. Ahora puedes agregar preguntas.", "exito");
  }

  pintarTablaExamenes();
  if (idExamenPreguntas !== null) {
    pintarPreguntas();
  }
}

// filtrar lista en vivo y pintar tabla de examenes
function pintarTablaExamenes() {
  const texto = inputBuscarExamen.value.trim().toLowerCase();
  const estadoElegido = filtroEstadoExamen.value;
  const examenes = obtenerExamenes();

  const filtrados = examenes.filter(function (e) {
    if (estadoElegido === "activo" && !e.activo) {
      return false;
    }
    if (estadoElegido === "inactivo" && e.activo) {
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

  contadorExamenes.textContent =
    "Mostrando " + filtrados.length + " de " + examenes.length + " examenes.";

  tablaExamenes.innerHTML = "";

  if (filtrados.length === 0) {
    const filaVacia = document.createElement("tr");
    const celdaVacia = document.createElement("td");
    celdaVacia.colSpan = 7;
    celdaVacia.className = "tabla-vacia";
    celdaVacia.textContent = "No hay examenes para mostrar.";
    filaVacia.appendChild(celdaVacia);
    tablaExamenes.appendChild(filaVacia);
    return;
  }

  filtrados.forEach(function (examen) {
    const fila = document.createElement("tr");

    const tdTitulo = document.createElement("td");
    tdTitulo.textContent = examen.titulo;

    const tdMateria = document.createElement("td");
    tdMateria.textContent = examen.materia;

    const tdTiempo = document.createElement("td");
    tdTiempo.textContent = examen.tiempo + " min";

    const tdIntentos = document.createElement("td");
    tdIntentos.textContent = String(examen.intentosMax || 3);

    const tdCantidad = document.createElement("td");
    tdCantidad.textContent = String((examen.preguntas || []).length);

    const tdEstado = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = examen.activo ? "etiqueta estado-activo" : "etiqueta estado-inactivo";
    badge.textContent = examen.activo ? "Publicado" : "Oculto";
    tdEstado.appendChild(badge);

    const tdAcciones = document.createElement("td");
    const cajaAcciones = document.createElement("div");
    cajaAcciones.className = "acciones";

    const btnPreguntas = document.createElement("button");
    btnPreguntas.type = "button";
    btnPreguntas.className = "btn btn-primario btn-pequeno";
    btnPreguntas.textContent = "Preguntas";
    btnPreguntas.addEventListener("click", function () {
      abrirPreguntas(examen.id);
    });

    const btnEstado = document.createElement("button");
    btnEstado.type = "button";
    btnEstado.className = "btn btn-dorado btn-pequeno";
    btnEstado.textContent = examen.activo ? "Ocultar" : "Publicar";
    btnEstado.addEventListener("click", function () {
      cambiarEstadoExamen(examen.id);
    });

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn btn-secundario btn-pequeno";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", function () {
      cargarExamen(examen.id);
    });

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn btn-peligro btn-pequeno";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", function () {
      eliminarExamen(examen.id);
    });

    cajaAcciones.appendChild(btnPreguntas);
    cajaAcciones.appendChild(btnEstado);
    cajaAcciones.appendChild(btnEditar);
    cajaAcciones.appendChild(btnEliminar);
    tdAcciones.appendChild(cajaAcciones);

    fila.appendChild(tdTitulo);
    fila.appendChild(tdMateria);
    fila.appendChild(tdTiempo);
    fila.appendChild(tdIntentos);
    fila.appendChild(tdCantidad);
    fila.appendChild(tdEstado);
    fila.appendChild(tdAcciones);

    tablaExamenes.appendChild(fila);
  });
}

// abrir panel de preguntas del examen seleccionado
function abrirPreguntas(idExamen) {
  idExamenPreguntas = idExamen;
  limpiarFormPregunta();
  ocultarMensaje(mensajePregunta);
  seccionPreguntas.classList.remove("oculto");
  pintarPreguntas();
  seccionPreguntas.scrollIntoView({ behavior: "smooth" });
}

// cerrar panel de preguntas
function cerrarPreguntas() {
  idExamenPreguntas = null;
  limpiarFormPregunta();
  ocultarMensaje(mensajePregunta);
  seccionPreguntas.classList.add("oculto");
}

// reiniciar formulario de preguntas
function limpiarFormPregunta() {
  formPregunta.reset();
  limpiarErroresFormulario(formPregunta);
  idPreguntaEditando = null;
  tituloFormPregunta.textContent = "Nueva pregunta";
  btnGuardarPregunta.textContent = "Agregar pregunta";
  btnCancelarPregunta.classList.add("oculto");
}

// buscar el examen que esta abierto en el panel de preguntas
function obtenerExamenSeleccionado() {
  const examenes = obtenerExamenes();
  return examenes.find(function (e) {
    return e.id === idExamenPreguntas;
  });
}

// cargar datos de una pregunta para editar
function cargarPregunta(idPregunta) {
  const examen = obtenerExamenSeleccionado();
  if (!examen) {
    return;
  }

  const pregunta = examen.preguntas.find(function (p) {
    return p.id === idPregunta;
  });

  if (!pregunta) {
    return;
  }

  ocultarMensaje(mensajePregunta);
  limpiarErroresFormulario(formPregunta);
  idPreguntaEditando = pregunta.id;
  inputEnunciado.value = pregunta.enunciado;
  opcion0.value = pregunta.opciones[0] || "";
  opcion1.value = pregunta.opciones[1] || "";
  opcion2.value = pregunta.opciones[2] || "";
  opcion3.value = pregunta.opciones[3] || "";
  selectCorrecta.value = String(pregunta.correcta);

  tituloFormPregunta.textContent = "Editar pregunta";
  btnGuardarPregunta.textContent = "Actualizar pregunta";
  btnCancelarPregunta.classList.remove("oculto");
}

// eliminar pregunta del examen activo
function eliminarPregunta(idPregunta) {
  const confirmado = confirm("Seguro que deseas eliminar esta pregunta?");
  if (!confirmado) {
    return;
  }

  const examenes = obtenerExamenes();
  const actualizados = examenes.map(function (e) {
    if (e.id === idExamenPreguntas) {
      const restantes = e.preguntas.filter(function (p) {
        return p.id !== idPregunta;
      });
      return {
        id: e.id,
        titulo: e.titulo,
        materia: e.materia,
        tiempo: e.tiempo,
        intentosMax: e.intentosMax || 3,
        descripcion: e.descripcion,
        activo: e.activo,
        preguntas: restantes
      };
    }
    return e;
  });

  guardarExamenes(actualizados);

  if (idPreguntaEditando === idPregunta) {
    limpiarFormPregunta();
  }

  mostrarMensaje(mensajePregunta, "Pregunta eliminada correctamente.", "exito");
  pintarPreguntas();
  pintarTablaExamenes();
}

// validar enunciado y opciones antes de guardar pregunta
function guardarPregunta(evento) {
  evento.preventDefault();
  ocultarMensaje(mensajePregunta);
  limpiarErroresFormulario(formPregunta);

  if (idExamenPreguntas === null) {
    return;
  }

  const resEnunciado = validarTextoObligatorio(inputEnunciado.value, "El enunciado", 5, 220);
  const camposOpciones = [opcion0, opcion1, opcion2, opcion3];
  const resOpciones = camposOpciones.map(function (campo, indice) {
    return validarTextoObligatorio(campo.value, "La opcion " + (indice + 1), 1, 120);
  });

  let primerError = null;
  if (!resEnunciado.ok) {
    marcarErrorCampo(inputEnunciado, resEnunciado.mensaje);
    primerError = inputEnunciado;
  }

  resOpciones.forEach(function (res, indice) {
    if (!res.ok) {
      marcarErrorCampo(camposOpciones[indice], res.mensaje);
      if (!primerError) {
        primerError = camposOpciones[indice];
      }
    }
  });

  if (primerError) {
    mostrarMensaje(mensajePregunta, "Completa el enunciado y las cuatro opciones.", "error");
    primerError.focus();
    return;
  }

  const opciones = resOpciones.map(function (r) {
    return r.valor;
  });

  const unicas = [];
  let hayRepetida = false;
  opciones.forEach(function (op) {
    const clave = op.toLowerCase();
    if (unicas.includes(clave)) {
      hayRepetida = true;
    } else {
      unicas.push(clave);
    }
  });

  if (hayRepetida) {
    mostrarMensaje(mensajePregunta, "Las cuatro opciones deben ser diferentes entre si.", "error");
    return;
  }

  const correcta = Number(selectCorrecta.value);
  const examenes = obtenerExamenes();
  let fueEdicion = false;

  const actualizados = examenes.map(function (e) {
    if (e.id !== idExamenPreguntas) {
      return e;
    }

    const preguntas = e.preguntas || [];
    let nuevasPreguntas = [];

    if (idPreguntaEditando !== null) {
      fueEdicion = true;
      nuevasPreguntas = preguntas.map(function (p) {
        if (p.id === idPreguntaEditando) {
          return {
            id: p.id,
            enunciado: resEnunciado.valor,
            opciones: opciones,
            correcta: correcta
          };
        }
        return p;
      });
    } else {
      const nueva = {
        id: generarId(preguntas),
        enunciado: resEnunciado.valor,
        opciones: opciones,
        correcta: correcta
      };
      nuevasPreguntas = preguntas.concat([nueva]);
    }

    return {
      id: e.id,
      titulo: e.titulo,
      materia: e.materia,
      tiempo: e.tiempo,
      intentosMax: e.intentosMax || 3,
      descripcion: e.descripcion,
      activo: e.activo,
      preguntas: nuevasPreguntas
    };
  });

  guardarExamenes(actualizados);
  limpiarFormPregunta();
  mostrarMensaje(
    mensajePregunta,
    fueEdicion ? "Pregunta actualizada correctamente." : "Pregunta agregada correctamente.",
    "exito"
  );
  pintarPreguntas();
  pintarTablaExamenes();
}

// pintar listado de preguntas del examen abierto
function pintarPreguntas() {
  const examen = obtenerExamenSeleccionado();
  if (!examen) {
    cerrarPreguntas();
    return;
  }

  tituloPreguntas.textContent = "Preguntas de: " + examen.titulo;
  listaPreguntas.innerHTML = "";

  const preguntas = examen.preguntas || [];
  if (preguntas.length === 0) {
    const aviso = document.createElement("p");
    aviso.className = "tabla-vacia";
    aviso.textContent = "Este examen aun no tiene preguntas.";
    listaPreguntas.appendChild(aviso);
    return;
  }

  const letras = ["A", "B", "C", "D"];

  preguntas.forEach(function (pregunta, indice) {
    const caja = document.createElement("div");
    caja.className = "pregunta-item";

    const titulo = document.createElement("strong");
    titulo.textContent = (indice + 1) + ". " + pregunta.enunciado;

    const lista = document.createElement("ul");
    lista.className = "pregunta-opciones-lista";

    pregunta.opciones.forEach(function (opcion, idxOpcion) {
      const item = document.createElement("li");
      const esCorrecta = idxOpcion === pregunta.correcta;
      item.textContent = letras[idxOpcion] + ") " + opcion + (esCorrecta ? " (Correcta)" : "");
      if (esCorrecta) {
        item.className = "opcion-correcta";
      }
      lista.appendChild(item);
    });

    const acciones = document.createElement("div");
    acciones.className = "acciones";

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn btn-secundario btn-pequeno";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", function () {
      cargarPregunta(pregunta.id);
    });

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn btn-peligro btn-pequeno";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", function () {
      eliminarPregunta(pregunta.id);
    });

    acciones.appendChild(btnEditar);
    acciones.appendChild(btnEliminar);

    caja.appendChild(titulo);
    caja.appendChild(lista);
    caja.appendChild(acciones);
    listaPreguntas.appendChild(caja);
  });
}

// eventos e inicio
[inputTitulo, inputMateria, inputTiempo, inputIntentos, inputDescripcion].forEach(function (campo) {
  campo.addEventListener("input", function () {
    limpiarErrorCampo(campo);
  });
});

[inputEnunciado, opcion0, opcion1, opcion2, opcion3].forEach(function (campo) {
  campo.addEventListener("input", function () {
    limpiarErrorCampo(campo);
  });
});

formExamen.addEventListener("submit", guardarExamen);
btnCancelarExamen.addEventListener("click", function () {
  ocultarMensaje(mensajeExamen);
  limpiarFormExamen();
});
inputBuscarExamen.addEventListener("input", pintarTablaExamenes);
filtroEstadoExamen.addEventListener("change", pintarTablaExamenes);

btnCerrarPreguntas.addEventListener("click", cerrarPreguntas);
formPregunta.addEventListener("submit", guardarPregunta);
btnCancelarPregunta.addEventListener("click", function () {
  ocultarMensaje(mensajePregunta);
  limpiarFormPregunta();
});

if (sesion) {
  pintarTablaExamenes();
}
