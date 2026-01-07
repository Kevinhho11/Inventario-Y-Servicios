


// Variables globales y restauración de usuarioInfo
let dataUsuariosSesion = [];
let data_user = [];
let dataRepuestos = [];
let dataEstados = [];
let dataMateriales = [];
let dataCorreos = [];
let dataAcreedores = [];
let dataFormulario = [];
var usuarioInfo = {};
let TIPOCAPEX_OPTIONS = [];
let ORDEN_CAPEX_MAPEO = {};
let IMPUTACION_OPTIONS = [];

// Restaurar usuarioInfo desde sessionStorage si existe (solo aquí, login en loginhtml.js)
try {
  const usuarioInfoStr = sessionStorage.getItem('usuarioInfo');
  if (usuarioInfoStr) {
    usuarioInfo = JSON.parse(usuarioInfoStr);
    if (typeof window !== 'undefined') {
      window.usuarioInfo = usuarioInfo;
      window.usuarioLogueado = usuarioInfo;
      window.nombreAutorizador = usuarioInfo.nombreR;
    }
  }
} catch (e) {
  usuarioInfo = {};
}

obtenerDataSheets();

function obtenerDataSheets() {
  startSpinner();
  google.script.run
    .withSuccessHandler(datos => {
      data_user = datos.info_usuarios;
      dataRepuestos = datos.repuestos;
      dataEstados = datos.estados;
      dataMateriales = datos.materiales;
      dataCorreos = datos.correos;
      dataFormulario = datos.formulario;
      dataAcreedores = datos.acreedores;
      procesarDataFormulario();
      mostrarRepuestos();
      stopSpinner();
    })
    .withFailureHandler(error => {
      stopSpinner();
      if (typeof Swal !== 'undefined') {
        Swal.fire('Error', 'No se pudo cargar la información: ' + error, 'error');
      } else {
        alert('No se pudo cargar la información: ' + error);
      }
    })
    .getDataSheets();
}

function procesarDataFormulario() {
  TIPOCAPEX_OPTIONS = [];
  ORDEN_CAPEX_MAPEO = {};
  IMPUTACION_OPTIONS = [];
  dataFormulario.forEach(row => {
    const valor = row[1];
    const categoria = row[2];
    const orden = row[4];
    if (categoria === 'CAPEX' && valor && orden) {
      TIPOCAPEX_OPTIONS.push({ value: valor, text: valor });
      ORDEN_CAPEX_MAPEO[valor] = orden;
    } else if (categoria === 'IMPUTACION' && valor) {
      IMPUTACION_OPTIONS.push({ value: valor, text: valor });
    }
  });
  dataFormulario.TIPOCAPEX = TIPOCAPEX_OPTIONS;
  dataFormulario.ORDEN_CAPEX_MAPEO = ORDEN_CAPEX_MAPEO;
  dataFormulario.IMPUTACION = IMPUTACION_OPTIONS;
}

function startSpinner() {
  document.getElementById('spinnerOverlay').style.display = 'block';
}

function stopSpinner() {
  document.getElementById('spinnerOverlay').style.display = 'none';
}
