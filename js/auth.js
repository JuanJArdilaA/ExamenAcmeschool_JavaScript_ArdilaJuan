import { obtenerUsuarios } from "./datos.js";

const CLAVE_SESION = "acme_sesion";

// leer sesion activa desde localstorage
export function obtenerSesion() {
  const texto = localStorage.getItem(CLAVE_SESION);
  if (!texto) {
    return null;
  }

  try {
    return JSON.parse(texto);
  } catch (error) {
    return null;
  }
}

// ruta principal segun el rol del usuario
export function obtenerRutaInicioRol(rol) {
  if (rol === "administrativo") {
    return "usuarios.html";
  }
  if (rol === "docente") {
    return "examenes.html";
  }
  return "resolver.html";
}

// autenticar correo y clave contra usuarios guardados
export function iniciarSesion(correo, clave) {
  const usuarios = obtenerUsuarios();
  const correoLimpio = correo.trim().toLowerCase();

  const usuario = usuarios.find(function (u) {
    return u.correo.toLowerCase() === correoLimpio && u.clave === clave;
  });

  if (!usuario) {
    return {
      ok: false,
      mensaje: "Correo o contrasena incorrectos."
    };
  }

  if (!usuario.activo) {
    return {
      ok: false,
      mensaje: "Este usuario se encuentra inactivo."
    };
  }

  const sesion = {
    id: usuario.id,
    nombre: usuario.nombre,
    documento: usuario.documento || "",
    correo: usuario.correo,
    rol: usuario.rol
  };

  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  return {
    ok: true,
    usuario: sesion
  };
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
  window.location.href = "index.html";
}

// proteger vistas privadas por sesion y rol permitido
export function protegerRuta(rolesPermitidos) {
  const sesion = obtenerSesion();
  if (!sesion) {
    window.location.href = "index.html";
    return null;
  }

  // confirmar que el usuario siga activo en el almacenamiento
  const usuarios = obtenerUsuarios();
  const usuarioActual = usuarios.find(function (u) {
    return u.id === sesion.id && u.activo;
  });

  if (!usuarioActual) {
    localStorage.removeItem(CLAVE_SESION);
    window.location.href = "index.html";
    return null;
  }

  const sesionVigente = {
    id: usuarioActual.id,
    nombre: usuarioActual.nombre,
    documento: usuarioActual.documento || "",
    correo: usuarioActual.correo,
    rol: usuarioActual.rol
  };
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesionVigente));

  if (Array.isArray(rolesPermitidos) && rolesPermitidos.length > 0) {
    if (!rolesPermitidos.includes(sesionVigente.rol)) {
      window.location.href = obtenerRutaInicioRol(sesionVigente.rol);
      return null;
    }
  }

  return sesionVigente;
}
