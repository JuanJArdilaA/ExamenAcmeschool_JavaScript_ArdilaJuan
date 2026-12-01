# Acme School

Plataforma web para la gestion academica y resolucion de examenes en linea, desarrollada con HTML5, CSS3 y JavaScript Vanilla (ES6+, Web Components en Light DOM y persistencia en `localStorage` en formato JSON).

## Modulos del sistema

- **Inicio de sesion y acceso publico (`index.html`):** pantalla principal con formulario autenticado para personal administrativo y docentes, validacion por campo y boton de ingreso directo al catalogo publico de evaluaciones.
- **Catalogo y resolucion publica (`resolver.html`):** busqueda por titulo o materia, tarjetas de examenes disponibles, temporizador en cuenta regresiva, barra de progreso visual, autoguardado en `localStorage` ante recargas de pagina, control de intentos por documento, envio automatico al vencer el tiempo y revision pregunta por pregunta.
- **Gestion de usuarios (`usuarios.html`):** modulo privado exclusivo para el rol administrativo con registro, edicion, eliminacion, buscador en vivo, filtros por rol y estado, validacion de formato (nombre, documento, telefono, correo y contrasena) y control de duplicados.
- **Gestion de examenes y preguntas (`examenes.html`):** modulo privado para administrativo y docente que permite crear, editar, publicar, ocultar y eliminar evaluaciones, asi como administrar su banco de preguntas de opcion multiple.
- **Panel de resultados y CSV (`resultados.html`):** modulo privado para administrativo y docente con indicadores de desempeno (total de registros, promedio general, tasa de aprobacion y mejor puntaje), filtros combinados y descarga de archivo CSV.
- **Web Components en Light DOM:** `<acme-navbar>`, `<acme-reloj>` y `<acme-tarjeta-examen>` implementados con `HTMLElement` y estilos compartidos en `css/estilos.css`.

## Estructura de archivos

```text
./
├── index.html
├── resolver.html
├── usuarios.html
├── examenes.html
├── resultados.html
├── css/
│   └── estilos.css
├── js/
│   ├── datos.js
│   ├── validaciones.js
│   ├── auth.js
│   ├── login.js
│   ├── usuarios.js
│   ├── examenes.js
│   ├── resolver.js
│   ├── resultados.js
│   └── componentes/
│       ├── navbar.js
│       ├── reloj.js
│       └── tarjeta.js
└── README.md
```

## Ejecucion local

El proyecto utiliza modulos nativos de JavaScript (`type="module"`), por lo que debe abrirse desde un servidor local:

1. Abrir la carpeta del repositorio en Visual Studio Code.
2. Ejecutar **Live Server** sobre `index.html` o iniciar un servidor estatico local en la raiz del proyecto.
3. Ingresar con una cuenta de prueba o acceder directamente al catalogo publico de examenes desde el boton principal.

## Cuentas iniciales de prueba

Al abrir la aplicacion por primera vez, `js/datos.js` inicializa usuarios, examenes y resultados de ejemplo en `localStorage`:

| Rol | Correo | Contrasena |
| --- | --- | --- |
| Administrativo | `admin@acmeschool.edu` | `admin123` |
| Docente | `docente@acmeschool.edu` | `docente123` |
| Estudiante | `carlos@acmeschool.edu` | `carlos123` |

## Autor

**Juan José Ardila Arévalo** (`JuanJArdilaA`)
