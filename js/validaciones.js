// quitar espacios extra al inicio, fin y en medio
export function limpiarTexto(valor) {
  return String(valor || "").trim().replace(/\s+/g, " ");
}

// validar solo letras y espacios en el nombre
export function validarNombre(valor) {
  const texto = limpiarTexto(valor);
  if (!texto) {
    return { ok: false, mensaje: "El nombre es obligatorio." };
  }
  if (texto.length < 3 || texto.length > 60) {
    return { ok: false, mensaje: "El nombre debe tener entre 3 y 60 caracteres." };
  }

  const soloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
  if (!soloLetras.test(texto)) {
    return { ok: false, mensaje: "El nombre solo puede contener letras y espacios." };
  }

  return { ok: true, valor: texto };
}

// validar numero de documento solo con digitos
export function validarDocumento(valor) {
  const texto = String(valor || "").trim();
  if (!texto) {
    return { ok: false, mensaje: "El documento es obligatorio." };
  }

  const soloDigitos = /^\d{6,12}$/;
  if (!soloDigitos.test(texto)) {
    return { ok: false, mensaje: "El documento debe tener entre 6 y 12 digitos sin puntos ni letras." };
  }

  return { ok: true, valor: texto };
}

// validar telefono solo con digitos
export function validarTelefono(valor) {
  const texto = String(valor || "").trim();
  if (!texto) {
    return { ok: false, mensaje: "El telefono es obligatorio." };
  }

  const soloDigitos = /^\d{7,10}$/;
  if (!soloDigitos.test(texto)) {
    return { ok: false, mensaje: "El telefono debe tener entre 7 y 10 digitos numericos." };
  }

  return { ok: true, valor: texto };
}

// validar formato estricto de correo electronico
export function validarCorreo(valor) {
  const texto = String(valor || "").trim().toLowerCase();
  if (!texto) {
    return { ok: false, mensaje: "El correo electronico es obligatorio." };
  }

  const formatoCorreo = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
  if (!formatoCorreo.test(texto)) {
    return { ok: false, mensaje: "Ingresa un correo valido (ejemplo: usuario@acmeschool.edu)." };
  }

  return { ok: true, valor: texto };
}

// validar contrasena sin espacios y longitud minima
export function validarClave(valor) {
  const texto = String(valor || "");
  if (!texto.trim()) {
    return { ok: false, mensaje: "La contrasena es obligatoria." };
  }
  if (texto.includes(" ")) {
    return { ok: false, mensaje: "La contrasena no puede tener espacios." };
  }
  if (texto.length < 6 || texto.length > 40) {
    return { ok: false, mensaje: "La contrasena debe tener entre 6 y 40 caracteres." };
  }

  return { ok: true, valor: texto };
}

// validar textos generales con longitud minima y maxima
export function validarTextoObligatorio(valor, etiqueta, minimo, maximo) {
  const texto = limpiarTexto(valor);
  if (!texto) {
    return { ok: false, mensaje: etiqueta + " es obligatorio." };
  }
  if (texto.length < minimo || texto.length > maximo) {
    return {
      ok: false,
      mensaje: etiqueta + " debe tener entre " + minimo + " y " + maximo + " caracteres."
    };
  }

  return { ok: true, valor: texto };
}

// validar enteros dentro de un rango permitido
export function validarNumeroRango(valor, etiqueta, minimo, maximo) {
  const texto = String(valor || "").trim();
  if (!texto || !/^\d+$/.test(texto)) {
    return { ok: false, mensaje: etiqueta + " debe ser un numero entero valido." };
  }

  const numero = Number(texto);
  if (numero < minimo || numero > maximo) {
    return {
      ok: false,
      mensaje: etiqueta + " debe estar entre " + minimo + " y " + maximo + "."
    };
  }

  return { ok: true, valor: numero };
}

// mostrar error visual debajo de cada campo
export function marcarErrorCampo(input, mensaje) {
  if (!input) {
    return;
  }
  input.classList.add("campo-invalido");
  input.setAttribute("aria-invalid", "true");

  const contenedorError = document.getElementById("error-" + input.id);
  if (contenedorError) {
    contenedorError.textContent = mensaje;
  }
}

export function limpiarErrorCampo(input) {
  if (!input) {
    return;
  }
  input.classList.remove("campo-invalido");
  input.removeAttribute("aria-invalid");

  const contenedorError = document.getElementById("error-" + input.id);
  if (contenedorError) {
    contenedorError.textContent = "";
  }
}

export function limpiarErroresFormulario(formulario) {
  if (!formulario) {
    return;
  }
  const campos = formulario.querySelectorAll("input, select, textarea");
  campos.forEach(function (campo) {
    limpiarErrorCampo(campo);
  });
}
