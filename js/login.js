// imports y arranque
import { inicializarDatos } from "./datos.js";
import { iniciarSesion, obtenerSesion, obtenerRutaInicioRol } from "./auth.js";
import {
  validarCorreo,
  validarClave,
  marcarErrorCampo,
  limpiarErrorCampo,
  limpiarErroresFormulario
} from "./validaciones.js";
import "./componentes/navbar.js";

inicializarDatos();

// elementos del dom y estado
const formLogin = document.getElementById("formLogin");
const inputCorreo = document.getElementById("inputCorreo");
const inputClave = document.getElementById("inputClave");
const btnVerClave = document.getElementById("btnVerClave");
const mensajeError = document.getElementById("mensajeError");

const sesionActual = obtenerSesion();

// funciones principales

// mostrar mensaje de error en pantalla
function mostrarError(texto) {
  mensajeError.textContent = texto;
  mensajeError.classList.remove("oculto");
}

// limpiar aviso de error
function limpiarError() {
  mensajeError.textContent = "";
  mensajeError.classList.add("oculto");
}

// redirigir si ya existe sesion activa
function verificarSesion() {
  if (sesionActual) {
    window.location.href = obtenerRutaInicioRol(sesionActual.rol);
  }
}

// validar formato del correo
function validarCampoCorreo() {
  const resultado = validarCorreo(inputCorreo.value);
  if (!resultado.ok) {
    marcarErrorCampo(inputCorreo, resultado.mensaje);
    return false;
  }
  limpiarErrorCampo(inputCorreo);
  return true;
}

// validar longitud y formato de la clave
function validarCampoClave() {
  const resultado = validarClave(inputClave.value);
  if (!resultado.ok) {
    marcarErrorCampo(inputClave, resultado.mensaje);
    return false;
  }
  limpiarErrorCampo(inputClave);
  return true;
}

// mostrar u ocultar texto de la contrasena
function alternarClave() {
  const esOculta = inputClave.type === "password";
  inputClave.type = esOculta ? "text" : "password";
  btnVerClave.textContent = esOculta ? "Ocultar" : "Ver";
  btnVerClave.setAttribute("aria-pressed", esOculta ? "true" : "false");
}

// validar credenciales e iniciar sesion
function manejarLogin(evento) {
  evento.preventDefault();
  limpiarError();
  limpiarErroresFormulario(formLogin);

  const correoValido = validarCampoCorreo();
  const claveValida = validarCampoClave();

  if (!correoValido) {
    mostrarError("Revisa los campos marcados antes de ingresar.");
    inputCorreo.focus();
    return;
  }

  if (!claveValida) {
    mostrarError("Revisa los campos marcados antes de ingresar.");
    inputClave.focus();
    return;
  }

  const resultado = iniciarSesion(inputCorreo.value, inputClave.value);

  if (!resultado.ok) {
    mostrarError(resultado.mensaje);
    inputClave.focus();
    return;
  }

  window.location.href = obtenerRutaInicioRol(resultado.usuario.rol);
}

// eventos e inicio
inputCorreo.addEventListener("blur", function () {
  if (inputCorreo.value.trim() !== "") {
    validarCampoCorreo();
  }
});
inputCorreo.addEventListener("input", function () {
  limpiarErrorCampo(inputCorreo);
  limpiarError();
});

inputClave.addEventListener("blur", function () {
  if (inputClave.value !== "") {
    validarCampoClave();
  }
});
inputClave.addEventListener("input", function () {
  limpiarErrorCampo(inputClave);
  limpiarError();
});

btnVerClave.addEventListener("click", alternarClave);
formLogin.addEventListener("submit", manejarLogin);

verificarSesion();
