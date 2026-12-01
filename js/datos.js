// claves de guardado en localstorage
const CLAVE_USUARIOS = "acme_usuarios";
const CLAVE_EXAMENES = "acme_examenes";
const CLAVE_RESULTADOS = "acme_resultados";
const CLAVE_PROGRESO = "acme_progreso_examen";

// usuarios iniciales de prueba
const USUARIOS_INICIALES = [
  {
    id: 1,
    nombre: "Juan Jose Ardila",
    documento: "1098765432",
    telefono: "3004567890",
    correo: "admin@acmeschool.edu",
    clave: "admin123",
    rol: "administrativo",
    activo: true
  },
  {
    id: 2,
    nombre: "Laura Martinez",
    documento: "1023456789",
    telefono: "3112345678",
    correo: "docente@acmeschool.edu",
    clave: "docente123",
    rol: "docente",
    activo: true
  },
  {
    id: 3,
    nombre: "Carlos Ramirez",
    documento: "1045678901",
    telefono: "3209876543",
    correo: "carlos@acmeschool.edu",
    clave: "carlos123",
    rol: "estudiante",
    activo: true
  },
  {
    id: 4,
    nombre: "Sofia Gomez",
    documento: "1067890123",
    telefono: "3156789012",
    correo: "sofia@acmeschool.edu",
    clave: "sofia123",
    rol: "estudiante",
    activo: true
  }
];

// examenes iniciales con preguntas listas
const EXAMENES_INICIALES = [
  {
    id: 1,
    titulo: "Fundamentos de JavaScript",
    materia: "Programacion",
    tiempo: 5,
    intentosMax: 3,
    descripcion: "Conceptos basicos de variables, funciones, JSON y arreglos en JavaScript.",
    activo: true,
    preguntas: [
      {
        id: 1,
        enunciado: "Que palabra clave se usa para declarar una constante en JavaScript?",
        opciones: ["var", "const", "let", "static"],
        correcta: 1
      },
      {
        id: 2,
        enunciado: "Que metodo convierte un texto JSON en un objeto de JavaScript?",
        opciones: ["JSON.stringify()", "JSON.convert()", "JSON.parse()", "JSON.object()"],
        correcta: 2
      },
      {
        id: 3,
        enunciado: "Que metodo de arreglo devuelve un nuevo arreglo solo con los elementos que cumplen una condicion?",
        opciones: ["filter()", "push()", "forEach()", "join()"],
        correcta: 0
      },
      {
        id: 4,
        enunciado: "Que operador compara tanto el valor como el tipo de dato?",
        opciones: ["==", "=", "===", "!="],
        correcta: 2
      }
    ]
  },
  {
    id: 2,
    titulo: "HTML5 y Estructura Web",
    materia: "Desarrollo Web",
    tiempo: 4,
    intentosMax: 2,
    descripcion: "Etiquetas semanticas, formularios accesibles y estructura base de una pagina HTML.",
    activo: true,
    preguntas: [
      {
        id: 1,
        enunciado: "Que etiqueta representa el contenido principal de una pagina?",
        opciones: ["<section>", "<main>", "<header>", "<aside>"],
        correcta: 1
      },
      {
        id: 2,
        enunciado: "Que atributo hace que un campo de formulario sea obligatorio?",
        opciones: ["validate", "must", "required", "checked"],
        correcta: 2
      },
      {
        id: 3,
        enunciado: "Que atributo se usa en una etiqueta <script> para habilitar import y export?",
        opciones: ['type="module"', 'mode="es6"', 'async="true"', 'rel="module"'],
        correcta: 0
      },
      {
        id: 4,
        enunciado: "Que etiqueta vincula un texto descriptivo con un campo de formulario?",
        opciones: ["<span>", "<legend>", "<label>", "<small>"],
        correcta: 2
      }
    ]
  },
  {
    id: 3,
    titulo: "CSS3 y Diseno Responsivo",
    materia: "Diseno Web",
    tiempo: 4,
    intentosMax: 3,
    descripcion: "Modelo de caja, flexbox y media queries para adaptar el diseno a cada pantalla.",
    activo: true,
    preguntas: [
      {
        id: 1,
        enunciado: "Que propiedad incluye el padding y el borde dentro del ancho total de una caja?",
        opciones: ["box-sizing: border-box", "display: block", "overflow: hidden", "position: relative"],
        correcta: 0
      },
      {
        id: 2,
        enunciado: "Que enfoque de diseno comienza por los estilos de celular y escala a pantallas mas grandes?",
        opciones: ["Desktop First", "Grid First", "Mobile First", "Fixed Layout"],
        correcta: 2
      },
      {
        id: 3,
        enunciado: "Que propiedad de Flexbox alinea los elementos en el eje principal?",
        opciones: ["align-items", "justify-content", "flex-wrap", "gap"],
        correcta: 1
      },
      {
        id: 4,
        enunciado: "En que selector se suelen declarar las variables globales de CSS?",
        opciones: ["body", ":root", "html-vars", "*"],
        correcta: 1
      }
    ]
  },
  {
    id: 4,
    titulo: "Logica de Algoritmos",
    materia: "Logica",
    tiempo: 6,
    intentosMax: 2,
    descripcion: "Evaluacion en borrador sobre condicionales, ciclos y resolucion de problemas.",
    activo: false,
    preguntas: [
      {
        id: 1,
        enunciado: "Que estructura permite repetir un bloque mientras una condicion sea verdadera?",
        opciones: ["if", "while", "switch", "return"],
        correcta: 1
      },
      {
        id: 2,
        enunciado: "Que devuelve la expresion booleana (true && false)?",
        opciones: ["true", "false", "null", "0"],
        correcta: 1
      }
    ]
  }
];

// resultados de ejemplo para mostrar metricas desde el inicio
const RESULTADOS_INICIALES = [
  {
    id: 1,
    estudiante: "Carlos Ramirez",
    documento: "1045678901",
    examenId: 1,
    examenTitulo: "Fundamentos de JavaScript",
    materia: "Programacion",
    intento: 1,
    aciertos: 4,
    total: 4,
    porcentaje: 100,
    aprobado: true,
    tiempoUsado: "02:15",
    motivoEnvio: "Manual",
    fecha: "28/11/2026 09:40"
  },
  {
    id: 2,
    estudiante: "Sofia Gomez",
    documento: "1067890123",
    examenId: 2,
    examenTitulo: "HTML5 y Estructura Web",
    materia: "Desarrollo Web",
    intento: 1,
    aciertos: 3,
    total: 4,
    porcentaje: 75,
    aprobado: true,
    tiempoUsado: "01:50",
    motivoEnvio: "Manual",
    fecha: "29/11/2026 14:20"
  },
  {
    id: 3,
    estudiante: "Mateo Castro",
    documento: "1088123456",
    examenId: 3,
    examenTitulo: "CSS3 y Diseno Responsivo",
    materia: "Diseno Web",
    intento: 1,
    aciertos: 2,
    total: 4,
    porcentaje: 50,
    aprobado: false,
    tiempoUsado: "03:42",
    motivoEnvio: "Manual",
    fecha: "30/11/2026 10:05"
  }
];

// leer json de localstorage sin romper si hay error
function leerStorage(clave) {
  const texto = localStorage.getItem(clave);
  if (!texto) {
    return null;
  }

  try {
    return JSON.parse(texto);
  } catch (error) {
    return null;
  }
}

function guardarStorage(clave, datos) {
  localStorage.setItem(clave, JSON.stringify(datos));
}

// cargar datos semilla la primera vez o completar campos faltantes
export function inicializarDatos() {
  const usuarios = leerStorage(CLAVE_USUARIOS);
  if (!Array.isArray(usuarios) || usuarios.length === 0) {
    guardarStorage(CLAVE_USUARIOS, USUARIOS_INICIALES);
  } else {
    const usuariosAjustados = usuarios.map(function (u, indice) {
      return {
        id: u.id,
        nombre: u.nombre || "Usuario",
        documento: u.documento || String(10000000 + indice),
        telefono: u.telefono || "3000000000",
        correo: u.correo,
        clave: u.clave,
        rol: u.rol === "administrador" ? "administrativo" : u.rol,
        activo: Boolean(u.activo)
      };
    });
    guardarStorage(CLAVE_USUARIOS, usuariosAjustados);
  }

  const examenes = leerStorage(CLAVE_EXAMENES);
  if (!Array.isArray(examenes)) {
    guardarStorage(CLAVE_EXAMENES, EXAMENES_INICIALES);
  } else {
    const examenesAjustados = examenes.map(function (e) {
      return {
        id: e.id,
        titulo: e.titulo,
        materia: e.materia,
        tiempo: Number(e.tiempo) || 5,
        intentosMax: Number(e.intentosMax) || 3,
        descripcion: e.descripcion || "",
        activo: Boolean(e.activo),
        preguntas: Array.isArray(e.preguntas) ? e.preguntas : []
      };
    });
    guardarStorage(CLAVE_EXAMENES, examenesAjustados);
  }

  const resultados = leerStorage(CLAVE_RESULTADOS);
  if (!Array.isArray(resultados)) {
    guardarStorage(CLAVE_RESULTADOS, RESULTADOS_INICIALES);
  }
}

export function generarId(lista) {
  let mayor = 0;
  lista.forEach(function (item) {
    if (item.id > mayor) {
      mayor = item.id;
    }
  });
  return mayor + 1;
}

export function obtenerUsuarios() {
  const usuarios = leerStorage(CLAVE_USUARIOS);
  if (Array.isArray(usuarios)) {
    return usuarios;
  }
  return [];
}

export function guardarUsuarios(usuarios) {
  guardarStorage(CLAVE_USUARIOS, usuarios);
}

export function obtenerExamenes() {
  const examenes = leerStorage(CLAVE_EXAMENES);
  if (Array.isArray(examenes)) {
    return examenes;
  }
  return [];
}

export function guardarExamenes(examenes) {
  guardarStorage(CLAVE_EXAMENES, examenes);
}

export function obtenerResultados() {
  const resultados = leerStorage(CLAVE_RESULTADOS);
  if (Array.isArray(resultados)) {
    return resultados;
  }
  return [];
}

export function guardarResultado(resultado) {
  const resultados = obtenerResultados();
  resultados.unshift(resultado);
  guardarStorage(CLAVE_RESULTADOS, resultados);
}

// progreso autoguardado para recuperar si recarga la pagina
export function obtenerProgresoExamen() {
  const progreso = leerStorage(CLAVE_PROGRESO);
  if (progreso && typeof progreso === "object") {
    return progreso;
  }
  return null;
}

export function guardarProgresoExamen(progreso) {
  guardarStorage(CLAVE_PROGRESO, progreso);
}

export function limpiarProgresoExamen() {
  localStorage.removeItem(CLAVE_PROGRESO);
}
