import { obtenerSesion, cerrarSesion } from "../auth.js";

// barra de navegacion reutilizable en light dom
class AcmeNavbar extends HTMLElement {
  connectedCallback() {
    const activo = this.getAttribute("activo") || "";
    const sesion = obtenerSesion();

    this.innerHTML = `
      <header class="barra">
        <div class="contenedor barra-contenido">
          <a href="index.html" class="marca">
            <span class="marca-icono">AS</span>
            <span class="marca-texto">Acme School</span>
          </a>
          <button type="button" class="btn-menu" aria-label="Abrir menu" aria-expanded="false">Menu</button>
          <nav class="menu" aria-label="Navegacion principal"></nav>
        </div>
      </header>
    `;

    const nav = this.querySelector(".menu");
    const btnMenu = this.querySelector(".btn-menu");

    this.agregarEnlace(nav, "resolver.html", "Examenes publicos", activo === "resolver");

    if (sesion) {
      if (sesion.rol === "administrativo") {
        this.agregarEnlace(nav, "usuarios.html", "Usuarios", activo === "usuarios");
      }

      if (sesion.rol === "administrativo" || sesion.rol === "docente") {
        this.agregarEnlace(nav, "examenes.html", "Gestionar examenes", activo === "examenes");
        this.agregarEnlace(nav, "materias.html", "Gestionar materias", activo === "materias");
        this.agregarEnlace(nav, "resultados.html", "Resultados", activo === "resultados");
      }

      const cajaUsuario = document.createElement("div");
      cajaUsuario.className = "menu-usuario";

      const nombre = document.createElement("span");
      nombre.className = "usuario-nombre";
      nombre.textContent = sesion.nombre + " (" + this.formatearRol(sesion.rol) + ")";

      const btnSalir = document.createElement("button");
      btnSalir.type = "button";
      btnSalir.className = "btn btn-salir";
      btnSalir.textContent = "Salir";
      btnSalir.addEventListener("click", function () {
        cerrarSesion();
      });

      cajaUsuario.appendChild(nombre);
      cajaUsuario.appendChild(btnSalir);
      nav.appendChild(cajaUsuario);
    } else {
      this.agregarEnlace(nav, "index.html", "Ingresar", activo === "login");
    }

    // abrir o cerrar menu en celular
    btnMenu.addEventListener("click", function () {
      const abierto = nav.classList.toggle("menu-abierto");
      btnMenu.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
  }

  formatearRol(rol) {
    if (rol === "administrativo") {
      return "Administrativo";
    }
    if (rol === "docente") {
      return "Docente";
    }
    return "Estudiante";
  }

  agregarEnlace(contenedor, destino, texto, esActivo) {
    const enlace = document.createElement("a");
    enlace.href = destino;
    enlace.className = esActivo ? "menu-enlace enlace-activo" : "menu-enlace";
    enlace.textContent = texto;
    if (esActivo) {
      enlace.setAttribute("aria-current", "page");
    }
    contenedor.appendChild(enlace);
  }
}

if (!customElements.get("acme-navbar")) {
  customElements.define("acme-navbar", AcmeNavbar);
}
