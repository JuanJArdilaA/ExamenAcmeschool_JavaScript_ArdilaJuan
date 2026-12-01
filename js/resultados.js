// imports y arranque
import { inicializarDatos, obtenerResultados } from "./datos.js";
import { protegerRuta } from "./auth.js";
import "./componentes/navbar.js";

inicializarDatos();
const sesion = protegerRuta(["administrativo", "docente"]);

// elementos del dom y estado
const metricaTotal = document.getElementById("metricaTotal");
const metricaPromedio = document.getElementById("metricaPromedio");
const metricaAprobacion = document.getElementById("metricaAprobacion");
const metricaMejor = document.getElementById("metricaMejor");
const inputBuscarResultado = document.getElementById("inputBuscarResultado");
const filtroExamen = document.getElementById("filtroExamen");
const filtroEstadoResultado = document.getElementById("filtroEstadoResultado");
const contadorResultados = document.getElementById("contadorResultados");
const tablaResultados = document.getElementById("tablaResultados");
const btnExportarCsv = document.getElementById("btnExportarCsv");
const mensajeResultados = document.getElementById("mensajeResultados");

let resultadosFiltrados = [];

// funciones principales

// mostrar mensaje de estado al usuario
function mostrarMensaje(texto, tipo) {
  mensajeResultados.textContent = texto;
  mensajeResultados.className = "alerta " + (tipo === "error" ? "alerta-error" : "alerta-exito");
}

// ocultar mensaje activo
function ocultarMensaje() {
  mensajeResultados.textContent = "";
  mensajeResultados.className = "alerta oculto";
}

// cargar lista unica de examenes en el selector
function llenarFiltroExamenes() {
  const resultados = obtenerResultados();
  const titulos = [];

  resultados.forEach(function (res) {
    if (res.examenTitulo && !titulos.includes(res.examenTitulo)) {
      titulos.push(res.examenTitulo);
    }
  });

  filtroExamen.innerHTML = "";
  const opcionTodos = document.createElement("option");
  opcionTodos.value = "";
  opcionTodos.textContent = "Todos los examenes";
  filtroExamen.appendChild(opcionTodos);

  titulos.forEach(function (titulo) {
    const opcion = document.createElement("option");
    opcion.value = titulo;
    opcion.textContent = titulo;
    filtroExamen.appendChild(opcion);
  });
}

// filtrar lista en vivo segun texto, examen y estado
function filtrarLista() {
  const texto = inputBuscarResultado.value.trim().toLowerCase();
  const examenElegido = filtroExamen.value;
  const estadoElegido = filtroEstadoResultado.value;
  const todos = obtenerResultados();

  return todos.filter(function (res) {
    if (examenElegido && res.examenTitulo !== examenElegido) {
      return false;
    }
    if (estadoElegido === "aprobado" && !res.aprobado) {
      return false;
    }
    if (estadoElegido === "reprobado" && res.aprobado) {
      return false;
    }
    if (!texto) {
      return true;
    }
    return (
      (res.estudiante || "").toLowerCase().includes(texto) ||
      (res.documento || "").toLowerCase().includes(texto) ||
      (res.examenTitulo || "").toLowerCase().includes(texto)
    );
  });
}

// calcular indicadores del panel con los registros visibles
function pintarMetricas(lista) {
  const total = lista.length;
  metricaTotal.textContent = String(total);

  if (total === 0) {
    metricaPromedio.textContent = "0%";
    metricaAprobacion.textContent = "0%";
    metricaMejor.textContent = "0%";
    return;
  }

  let sumaPorcentajes = 0;
  let aprobados = 0;
  let mejor = 0;

  lista.forEach(function (res) {
    const valor = Number(res.porcentaje) || 0;
    sumaPorcentajes = sumaPorcentajes + valor;
    if (res.aprobado) {
      aprobados = aprobados + 1;
    }
    if (valor > mejor) {
      mejor = valor;
    }
  });

  const promedio = Math.round(sumaPorcentajes / total);
  const tasaAprobacion = Math.round((aprobados / total) * 100);

  metricaPromedio.textContent = promedio + "%";
  metricaAprobacion.textContent = tasaAprobacion + "%";
  metricaMejor.textContent = mejor + "%";
}

// pintar tabla de resultados y actualizar metricas
function pintarTabla() {
  const todos = obtenerResultados();
  resultadosFiltrados = filtrarLista();

  pintarMetricas(resultadosFiltrados);
  contadorResultados.textContent =
    "Mostrando " + resultadosFiltrados.length + " de " + todos.length + " resultados.";

  tablaResultados.innerHTML = "";

  if (resultadosFiltrados.length === 0) {
    const filaVacia = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 10;
    celda.className = "tabla-vacia";
    celda.textContent = "No hay resultados para mostrar con esos filtros.";
    filaVacia.appendChild(celda);
    tablaResultados.appendChild(filaVacia);
    return;
  }

  resultadosFiltrados.forEach(function (res) {
    const fila = document.createElement("tr");

    const tdEstudiante = document.createElement("td");
    tdEstudiante.textContent = res.estudiante || "-";

    const tdDocumento = document.createElement("td");
    tdDocumento.textContent = res.documento || "-";

    const tdExamen = document.createElement("td");
    tdExamen.textContent = res.examenTitulo || "-";

    const tdMateria = document.createElement("td");
    tdMateria.textContent = res.materia || "-";

    const tdIntento = document.createElement("td");
    tdIntento.textContent = "#" + (res.intento || 1);

    const tdPuntaje = document.createElement("td");
    tdPuntaje.textContent = res.aciertos + " / " + res.total;

    const tdPorcentaje = document.createElement("td");
    tdPorcentaje.textContent = res.porcentaje + "%";

    const tdTiempo = document.createElement("td");
    tdTiempo.textContent = res.tiempoUsado || "-";

    const tdEstado = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = res.aprobado ? "etiqueta estado-activo" : "etiqueta estado-inactivo";
    badge.textContent = res.aprobado ? "Aprobado" : "No aprobado";
    tdEstado.appendChild(badge);

    const tdFecha = document.createElement("td");
    tdFecha.textContent = res.fecha || "-";

    fila.appendChild(tdEstudiante);
    fila.appendChild(tdDocumento);
    fila.appendChild(tdExamen);
    fila.appendChild(tdMateria);
    fila.appendChild(tdIntento);
    fila.appendChild(tdPuntaje);
    fila.appendChild(tdPorcentaje);
    fila.appendChild(tdTiempo);
    fila.appendChild(tdEstado);
    fila.appendChild(tdFecha);

    tablaResultados.appendChild(fila);
  });
}

// escapar comillas y comas para celdas csv
function prepararCeldaCsv(valor) {
  const texto = String(valor === undefined || valor === null ? "" : valor);
  const limpio = texto.replace(/"/g, '""');
  return '"' + limpio + '"';
}

// descargar archivo csv con los registros filtrados
function exportarCsv() {
  ocultarMensaje();

  if (resultadosFiltrados.length === 0) {
    mostrarMensaje("No hay resultados visibles para exportar.", "error");
    return;
  }

  const encabezados = [
    "Estudiante",
    "Documento",
    "Examen",
    "Materia",
    "Intento",
    "Aciertos",
    "Total",
    "Porcentaje",
    "Tiempo",
    "Estado",
    "Fecha"
  ];

  const lineas = [encabezados.map(prepararCeldaCsv).join(",")];

  resultadosFiltrados.forEach(function (res) {
    const fila = [
      res.estudiante || "",
      res.documento || "",
      res.examenTitulo || "",
      res.materia || "",
      res.intento || 1,
      res.aciertos,
      res.total,
      res.porcentaje + "%",
      res.tiempoUsado || "",
      res.aprobado ? "Aprobado" : "No aprobado",
      res.fecha || ""
    ];
    lineas.push(fila.map(prepararCeldaCsv).join(","));
  });

  const contenido = "\uFEFF" + lineas.join("\n");
  const archivo = new Blob([contenido], { type: "text/csv;charset=utf-8;" });
  const enlace = document.createElement("a");
  const url = URL.createObjectURL(archivo);

  enlace.href = url;
  enlace.download = "resultados-acme-school.csv";
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);

  mostrarMensaje("Archivo CSV generado correctamente.", "exito");
}

// eventos e inicio
inputBuscarResultado.addEventListener("input", pintarTabla);
filtroExamen.addEventListener("change", pintarTabla);
filtroEstadoResultado.addEventListener("change", pintarTabla);
btnExportarCsv.addEventListener("click", exportarCsv);

if (sesion) {
  llenarFiltroExamenes();
  pintarTabla();
}
