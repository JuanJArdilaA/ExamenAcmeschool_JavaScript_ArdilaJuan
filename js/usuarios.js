// imports y arranque
import {
  inicializarDatos,
  obtenerUsuarios,
  guardarUsuarios,
  generarId
} from "./datos.js";
import { protegerRuta } from "./auth.js";
import {
  validarNombre,
  validarDocumento,
  validarTelefono,
  validarCorreo,
  validarClave,
  marcarErrorCampo,
  limpiarErrorCampo,
  limpiarErroresFormulario
} from "./validaciones.js";
import "./componentes/navbar.js";

inicializarDatos();
const sesion = protegerRuta(["administrativo"]);

// elementos del dom y estado
const formUsuario = document.getElementById("formUsuario");
const tituloForm = document.getElementById("tituloForm");
const inputNombre = document.getElementById("inputNombre");
const inputDocumento = document.getElementById("inputDocumento");
const inputTelefono = document.getElementById("inputTelefono");
const inputCorreo = document.getElementById("inputCorreo");
const inputClave = document.getElementById("inputClave");
const selectRol = document.getElementById("selectRol");
const selectEstado = document.getElementById("selectEstado");
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
const mensajeUsuario = document.getElementById("mensajeUsuario");
const inputBuscar = document.getElementById("inputBuscar");
const filtroRol = document.getElementById("filtroRol");
const filtroEstado = document.getElementById("filtroEstado");
const contadorUsuarios = document.getElementById("contadorUsuarios");
const tablaUsuarios = document.getElementById("tablaUsuarios");

let idEditando = null;

// funciones principales

// mostrar alerta de exito o error
function mostrarMensaje(texto, tipo) {
  mensajeUsuario.textContent = texto;
  mensajeUsuario.className = "alerta " + (tipo === "error" ? "alerta-error" : "alerta-exito");
}

// ocultar alerta del formulario
function ocultarMensaje() {
  mensajeUsuario.textContent = "";
  mensajeUsuario.className = "alerta oculto";
}

// convertir clave de rol a texto legible
function formatearRol(rol) {
  if (rol === "administrativo") {
    return "Administrativo";
  }
  if (rol === "docente") {
    return "Docente";
  }
  return "Estudiante";
}

// reiniciar formulario y estado de edicion
function limpiarFormulario() {
  formUsuario.reset();
  limpiarErroresFormulario(formUsuario);
  idEditando = null;
  tituloForm.textContent = "Nuevo usuario";
  btnGuardar.textContent = "Guardar usuario";
  btnCancelar.classList.add("oculto");
}

// validar un campo con su regla correspondiente
function validarCampoIndividual(input, funcionValidadora) {
  const resultado = funcionValidadora(input.value);
  if (!resultado.ok) {
    marcarErrorCampo(input, resultado.mensaje);
    return resultado;
  }
  limpiarErrorCampo(input);
  return resultado;
}

// cargar datos del usuario elegido en el formulario
function cargarUsuario(id) {
  const usuarios = obtenerUsuarios();
  const usuario = usuarios.find(function (u) {
    return u.id === id;
  });

  if (!usuario) {
    return;
  }

  ocultarMensaje();
  limpiarErroresFormulario(formUsuario);
  idEditando = usuario.id;
  inputNombre.value = usuario.nombre;
  inputDocumento.value = usuario.documento || "";
  inputTelefono.value = usuario.telefono || "";
  inputCorreo.value = usuario.correo;
  inputClave.value = usuario.clave;
  selectRol.value = usuario.rol;
  selectEstado.value = usuario.activo ? "activo" : "inactivo";

  tituloForm.textContent = "Editar usuario";
  btnGuardar.textContent = "Actualizar usuario";
  btnCancelar.classList.remove("oculto");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// eliminar usuario si no es el de la sesion activa
function eliminarUsuario(id) {
  if (sesion && sesion.id === id) {
    mostrarMensaje("No puedes eliminar el usuario con sesion activa.", "error");
    return;
  }

  const usuarios = obtenerUsuarios();
  const usuario = usuarios.find(function (u) {
    return u.id === id;
  });

  if (!usuario) {
    return;
  }

  const confirmado = confirm("Seguro que deseas eliminar a " + usuario.nombre + "?");
  if (!confirmado) {
    return;
  }

  const nuevaLista = usuarios.filter(function (u) {
    return u.id !== id;
  });

  guardarUsuarios(nuevaLista);
  if (idEditando === id) {
    limpiarFormulario();
  }
  mostrarMensaje("Usuario eliminado correctamente.", "exito");
  pintarTabla();
}

// validar campos antes de guardar o editar usuario
function guardarUsuario(evento) {
  evento.preventDefault();
  ocultarMensaje();
  limpiarErroresFormulario(formUsuario);

  const resNombre = validarCampoIndividual(inputNombre, validarNombre);
  const resDocumento = validarCampoIndividual(inputDocumento, validarDocumento);
  const resTelefono = validarCampoIndividual(inputTelefono, validarTelefono);
  const resCorreo = validarCampoIndividual(inputCorreo, validarCorreo);
  const resClave = validarCampoIndividual(inputClave, validarClave);

  const primerInvalido = [
    { res: resNombre, input: inputNombre },
    { res: resDocumento, input: inputDocumento },
    { res: resTelefono, input: inputTelefono },
    { res: resCorreo, input: inputCorreo },
    { res: resClave, input: inputClave }
  ].find(function (item) {
    return !item.res.ok;
  });

  if (primerInvalido) {
    mostrarMensaje("Corrige los campos marcados para continuar.", "error");
    primerInvalido.input.focus();
    return;
  }

  const rol = selectRol.value;
  const activo = selectEstado.value === "activo";

  if (sesion && idEditando === sesion.id && (!activo || rol !== "administrativo")) {
    mostrarMensaje("No puedes inactivar ni quitar el rol administrativo de tu sesion actual.", "error");
    return;
  }

  const usuarios = obtenerUsuarios();

  const docRepetido = usuarios.find(function (u) {
    return u.documento === resDocumento.valor && u.id !== idEditando;
  });

  if (docRepetido) {
    marcarErrorCampo(inputDocumento, "Ya existe un usuario con este documento.");
    mostrarMensaje("El numero de documento ya esta registrado.", "error");
    inputDocumento.focus();
    return;
  }

  const correoRepetido = usuarios.find(function (u) {
    return u.correo.toLowerCase() === resCorreo.valor && u.id !== idEditando;
  });

  if (correoRepetido) {
    marcarErrorCampo(inputCorreo, "Ya existe un usuario con este correo.");
    mostrarMensaje("El correo electronico ya esta registrado.", "error");
    inputCorreo.focus();
    return;
  }

  if (idEditando !== null) {
    const actualizados = usuarios.map(function (u) {
      if (u.id === idEditando) {
        return {
          id: u.id,
          nombre: resNombre.valor,
          documento: resDocumento.valor,
          telefono: resTelefono.valor,
          correo: resCorreo.valor,
          clave: resClave.valor,
          rol: rol,
          activo: activo
        };
      }
      return u;
    });

    guardarUsuarios(actualizados);
    limpiarFormulario();
    mostrarMensaje("Usuario actualizado correctamente.", "exito");
  } else {
    const nuevo = {
      id: generarId(usuarios),
      nombre: resNombre.valor,
      documento: resDocumento.valor,
      telefono: resTelefono.valor,
      correo: resCorreo.valor,
      clave: resClave.valor,
      rol: rol,
      activo: activo
    };

    usuarios.push(nuevo);
    guardarUsuarios(usuarios);
    limpiarFormulario();
    mostrarMensaje("Usuario creado correctamente.", "exito");
  }

  pintarTabla();
}

// filtrar lista en vivo y pintar tabla de usuarios
function pintarTabla() {
  const texto = inputBuscar.value.trim().toLowerCase();
  const rolElegido = filtroRol.value;
  const estadoElegido = filtroEstado.value;
  const usuarios = obtenerUsuarios();

  const filtrados = usuarios.filter(function (u) {
    if (rolElegido && u.rol !== rolElegido) {
      return false;
    }
    if (estadoElegido === "activo" && !u.activo) {
      return false;
    }
    if (estadoElegido === "inactivo" && u.activo) {
      return false;
    }
    if (!texto) {
      return true;
    }
    return (
      u.nombre.toLowerCase().includes(texto) ||
      (u.documento || "").toLowerCase().includes(texto) ||
      (u.telefono || "").toLowerCase().includes(texto) ||
      u.correo.toLowerCase().includes(texto)
    );
  });

  contadorUsuarios.textContent =
    "Mostrando " + filtrados.length + " de " + usuarios.length + " usuarios registrados.";

  tablaUsuarios.innerHTML = "";

  if (filtrados.length === 0) {
    const filaVacia = document.createElement("tr");
    const celdaVacia = document.createElement("td");
    celdaVacia.colSpan = 7;
    celdaVacia.className = "tabla-vacia";
    celdaVacia.textContent = "No se encontraron usuarios con esos filtros.";
    filaVacia.appendChild(celdaVacia);
    tablaUsuarios.appendChild(filaVacia);
    return;
  }

  filtrados.forEach(function (usuario) {
    const fila = document.createElement("tr");

    const tdNombre = document.createElement("td");
    tdNombre.textContent = usuario.nombre;

    const tdDocumento = document.createElement("td");
    tdDocumento.textContent = usuario.documento || "-";

    const tdTelefono = document.createElement("td");
    tdTelefono.textContent = usuario.telefono || "-";

    const tdCorreo = document.createElement("td");
    tdCorreo.textContent = usuario.correo;

    const tdRol = document.createElement("td");
    tdRol.textContent = formatearRol(usuario.rol);

    const tdEstado = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = usuario.activo ? "etiqueta estado-activo" : "etiqueta estado-inactivo";
    badge.textContent = usuario.activo ? "Activo" : "Inactivo";
    tdEstado.appendChild(badge);

    const tdAcciones = document.createElement("td");
    const cajaAcciones = document.createElement("div");
    cajaAcciones.className = "acciones";

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn btn-secundario btn-pequeno";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", function () {
      cargarUsuario(usuario.id);
    });

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn btn-peligro btn-pequeno";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", function () {
      eliminarUsuario(usuario.id);
    });

    cajaAcciones.appendChild(btnEditar);
    cajaAcciones.appendChild(btnEliminar);
    tdAcciones.appendChild(cajaAcciones);

    fila.appendChild(tdNombre);
    fila.appendChild(tdDocumento);
    fila.appendChild(tdTelefono);
    fila.appendChild(tdCorreo);
    fila.appendChild(tdRol);
    fila.appendChild(tdEstado);
    fila.appendChild(tdAcciones);

    tablaUsuarios.appendChild(fila);
  });
}

// eventos e inicio
inputNombre.addEventListener("blur", function () {
  if (inputNombre.value.trim() !== "") {
    validarCampoIndividual(inputNombre, validarNombre);
  }
});
inputNombre.addEventListener("input", function () {
  limpiarErrorCampo(inputNombre);
});

inputDocumento.addEventListener("blur", function () {
  if (inputDocumento.value.trim() !== "") {
    validarCampoIndividual(inputDocumento, validarDocumento);
  }
});
inputDocumento.addEventListener("input", function () {
  limpiarErrorCampo(inputDocumento);
});

inputTelefono.addEventListener("blur", function () {
  if (inputTelefono.value.trim() !== "") {
    validarCampoIndividual(inputTelefono, validarTelefono);
  }
});
inputTelefono.addEventListener("input", function () {
  limpiarErrorCampo(inputTelefono);
});

inputCorreo.addEventListener("blur", function () {
  if (inputCorreo.value.trim() !== "") {
    validarCampoIndividual(inputCorreo, validarCorreo);
  }
});
inputCorreo.addEventListener("input", function () {
  limpiarErrorCampo(inputCorreo);
});

inputClave.addEventListener("blur", function () {
  if (inputClave.value !== "") {
    validarCampoIndividual(inputClave, validarClave);
  }
});
inputClave.addEventListener("input", function () {
  limpiarErrorCampo(inputClave);
});

formUsuario.addEventListener("submit", guardarUsuario);
btnCancelar.addEventListener("click", function () {
  ocultarMensaje();
  limpiarFormulario();
});

inputBuscar.addEventListener("input", pintarTabla);
filtroRol.addEventListener("change", pintarTabla);
filtroEstado.addEventListener("change", pintarTabla);

if (sesion) {
  pintarTabla();
}
