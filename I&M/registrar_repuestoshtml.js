
var currentStep = 1;
var $solicitudForm = $("#solicitudForm");
var $importadoFields = $("#importadoFields");
var $tipoRepuesto = $("#tipoRepuesto");
var $primeraVez = $("#primeraVez");
var $imputacion = $("#imputacion");
var $ordenMttoContainer = $("#ordenMtto").closest(".mb-3");
var $capexContainer = $("#capexContainer"); 
var $consumoPublicoContainer = $("#consumoPublicoContainer");
var $consumoComponenteContainer = $("#consumoComponenteContainer");
const $stopMaximoContainer = $("#stopMaximoContainer");
const $stopMinimoContainer = $("#stopMinimoContainer");

function toggleFields($container, shouldShow) {
  const $inputs = $container.find("input:not([type='file']), select, textarea");
  if (shouldShow) {
    $container.show();
    $inputs.prop("required", true).prop("disabled", false).removeClass("skip-validation");
  } else {
    $container.hide();
    $inputs.val("").prop("required", false).prop("disabled", true).addClass("skip-validation");
  }
}

function updateImportadoFieldsVisibility() {
  const shouldShow = $tipoRepuesto.val() === "Importado" && $primeraVez.val() === "Sí, es la primera vez";
  toggleFields($importadoFields, shouldShow);
}

function updateOrdenAvisoFieldsVisibility() {
  const shouldShow = $.trim($imputacion.val()).toUpperCase() === "ORDEN Y AVISO";
  toggleFields($ordenMttoContainer, shouldShow);
}

function updateCapexFieldsVisibility() {
  const shouldShow = $.trim($imputacion.val()).toUpperCase() === "CAPEX";
  toggleFields($capexContainer, shouldShow);
}

function updateStopFieldsVisibility() {
  const shouldShow = $.trim($imputacion.val()).toUpperCase() === "MRP";
  toggleFields($stopMaximoContainer, shouldShow);
  toggleFields($stopMinimoContainer, shouldShow);
}

// Función para actualizar la visibilidad de los campos de consumo
function updateConsumoFieldsVisibility() {
  const imputacionValue = $.trim($imputacion.val()).toUpperCase();
  
  // Mostrar consumo público solo para SERVICIO PUBLICO
  const showConsumoPublico = imputacionValue === "SERVICIO PUBLICO";
  toggleFields($consumoPublicoContainer, showConsumoPublico);
  
  // Mostrar consumo componente para todas las demás imputaciones
  const showConsumoComponente = imputacionValue !== "SERVICIO PUBLICO" && imputacionValue !== "";
  toggleFields($consumoComponenteContainer, showConsumoComponente);
  
  // Actualizar las opciones de ambos select
  updateConsumoOptions();
}

// Función para actualizar las opciones de ambos select
function updateConsumoOptions() {
  const imputacionValue = $.trim($imputacion.val()).toUpperCase();
  
  console.log("Actualizando opciones para imputación:", imputacionValue); // Debug
  
  // Opciones para Consumo Público
  const $consumoPublico = $("#consumoPublico");
  $consumoPublico.empty().append('<option value="">Seleccione el tipo de consumo público</option>');

  if (imputacionValue === "SERVICIO PUBLICO") {
    const opcionesPublico = ["Energia", "Gas", "Aire ambiente", "Aire comprimido"];
    opcionesPublico.forEach(function(opt) {
      $consumoPublico.append($('<option>', { value: opt, text: opt }));
    });
    console.log("Opciones consumo público cargadas:", opcionesPublico); // Debug
  }

  // Opciones para Consumo Componente
  const $consumoComponente = $("#consumoComponente");
  $consumoComponente.empty().append('<option value="">Seleccionar Componente</option>');

  if (imputacionValue === "CAPEX") {
    const opcionesCapex = ["Inmediato", "Intervención stock"];
    opcionesCapex.forEach(function(opt) {
      $consumoComponente.append($('<option>', { value: opt, text: opt }));
    });
    console.log("Opciones CAPEX cargadas:", opcionesCapex); // Debug
  }
  else if (imputacionValue === "ORDEN Y AVISO" || imputacionValue === "MRP") {
    // Para ORDEN Y AVISO y MRP mostrar los componentes estándar
    const opcionesComponentes = ["Inmediato", "Stock - Almacen", "Planeación", "Intervención"];
    opcionesComponentes.forEach(function(opt) {
      $consumoComponente.append($('<option>', { value: opt, text: opt }));
    });
    console.log("Opciones componentes cargadas:", opcionesComponentes); // Debug
  }
  else if (imputacionValue === "SERVICIO PUBLICO") {
    // Para SERVICIO PUBLICO mostrar los componentes estándar (sin MRP)
    const opcionesComponentesSP = ["Inmediato", "Stock - Almacen", "Planeación", "Intervención"];
    opcionesComponentesSP.forEach(function(opt) {
      $consumoComponente.append($('<option>', { value: opt, text: opt }));
    });
    console.log("Opciones componentes para SERVICIO PUBLICO cargadas:", opcionesComponentesSP); // Debug
  }
  else if (imputacionValue !== "" && imputacionValue !== "SERVICIO PUBLICO") {
    // Opciones por defecto para otras imputaciones
    const opcionesDefault = ["Inmediato", "Stock - Almacen", "Planeación", "Intervención"];
    opcionesDefault.forEach(function(opt) {
      $consumoComponente.append($('<option>', { value: opt, text: opt }));
    });
    console.log("Opciones por defecto cargadas:", opcionesDefault); // Debug
  }
}

function reiniciarFormulario() {
  $solicitudForm[0].reset();
  $solicitudForm.find("fieldset").hide();
  $solicitudForm.find("fieldset:first").css({ display: "block", opacity: 1 });
  $("#progressbar li").removeClass("active").first().addClass("active");
  currentStep = 1;
  updateFormProgress();
  $("html, body").animate({ scrollTop: 0 }, "fast");
  updateImportadoFieldsVisibility();
  updateOrdenAvisoFieldsVisibility();
  updateCapexFieldsVisibility();
  updateStopFieldsVisibility();
  updateConsumoFieldsVisibility(); // Nueva llamada
  clearContainers();
}

function initMultiStepForm() {
  $(".next").on("click", function() {
    nextStep($(this));
  });
  $(".previous").on("click", function() {
    previousStep($(this));
  });
  $("#tipoRepuesto, #primeraVez").on("change", function() {
    updateImportadoFieldsVisibility();
    updateFormProgress();
  });
  $("#imputacion").on("change", function() {
    updateOrdenAvisoFieldsVisibility();
    updateCapexFieldsVisibility();
    updateStopFieldsVisibility();
    updateConsumoFieldsVisibility(); // Cambiada por la nueva función
  });
  updateImportadoFieldsVisibility();
  updateOrdenAvisoFieldsVisibility();
  updateCapexFieldsVisibility();
  updateStopFieldsVisibility();
  updateConsumoFieldsVisibility(); // Cambiada por la nueva función
  updateFormProgress();
}

// También necesitamos actualizar la función poblarFormulario para que no interfiera:
function poblarFormulario() {
  const formulario = document.getElementById('solicitudForm');

  const selectZona = formulario.querySelector('#zona');
  if (selectZona) {
    poblarCampoPorTipo(selectZona, null, 'ZONA', dataFormulario);
  }

  const selectTipoRepuesto = formulario.querySelector('#tipoRepuesto');
  if (selectTipoRepuesto) {
    poblarCampoPorTipo(selectTipoRepuesto, null, 'TIPO', dataFormulario);
  }

  const selectContacto = formulario.querySelector('#contacto');
  if (selectContacto) {
    poblarCampoPorTipo(selectContacto, null, 'CONTACTO', dataFormulario);
  }

  const selectPrimeraVez = formulario.querySelector('#primeraVez');
  if (selectPrimeraVez) {
    poblarCampoPorTipo(selectPrimeraVez, null, 'PRIMERA', dataFormulario);
  }

  const selectImputacion = formulario.querySelector('#imputacion');
  if (selectImputacion) {
    poblarCampoPorTipo(selectImputacion, null, 'IMPUTACION', dataFormulario);
  }

  // NO poblar los select de consumo aquí, se poblarán dinámicamente
  // Solo asegurarnos de que tengan una opción por defecto
  const selectConsumoPublico = formulario.querySelector('#consumoPublico');
  if (selectConsumoPublico && selectConsumoPublico.innerHTML === '') {
    selectConsumoPublico.innerHTML = '<option value="">Seleccione el tipo de consumo público</option>';
  }

  const selectConsumoComponente = formulario.querySelector('#consumoComponente');
  if (selectConsumoComponente && selectConsumoComponente.innerHTML === '') {
    selectConsumoComponente.innerHTML = '<option value="">Inmediato</option>'
    '<option value="">Stock Almacen</option>'
    '<option value="">Planeacion</option>'
    '<option value="">Intervención</option>';
  }

  const selectCapex = formulario.querySelector('#capexProyecto');
  if (selectCapex) {
    poblarCampoPorTipo(selectCapex, null, 'CAPEX', dataFormulario);
  }

  const selectFrecuenciaCambio = formulario.querySelector('#frecuenciaCambio');
  if (selectFrecuenciaCambio) {
    poblarCampoPorTipo(selectFrecuenciaCambio, null, 'FRECUENCIA', dataFormulario);
  }

  const selectJefatura = formulario.querySelector('#jefatura');
  if (selectJefatura) {
    poblarCampoPorTipo(selectJefatura, usuarioInfo.jefaturaR, 'JEFATURA', dataFormulario);
  }

  const selectProv = document.getElementById('proveedor');
  const proveedoresDatalist = document.getElementById('listaProveedores');
  if (!selectProv || !proveedoresDatalist) {
    console.error('Error: No se encontraron los elementos HTML "proveedor" o "listaProveedores".');
    return;
  }

  proveedoresDatalist.innerHTML = '';
  if (typeof dataFormulario !== 'undefined' && Array.isArray(dataAcreedores)) {
    const acreedoresParaDatalist = dataAcreedores.filter(item => {
      return item[2] === 'ACREEDOR'; 
    });

    acreedoresParaDatalist.forEach(item => {
      const option = document.createElement('option');
      if (item[1]) {
        option.value = item[1];
        proveedoresDatalist.appendChild(option);
      } else {
        console.warn('Advertencia: Un elemento en dataAcreedores no tiene el nombre del proveedor en la posición 1.', item);
      }
    });
  } else {
    console.warn('Advertencia: dataFormulario no está disponible o dataAcreedores no es un array.');
  }

  const otroOption = document.createElement('option');
  otroOption.value = "Otro";
  proveedoresDatalist.appendChild(otroOption);

  const selectTipoPrioridad = formulario.querySelector('#tipoPrioridad');
  if (selectTipoPrioridad) {
    poblarCampoPorTipo(selectTipoPrioridad, null, 'PRIORIDAD', dataFormulario);
  }
}

// El resto de las funciones se mantienen igual...
function toggleOtroInput(selectedValue) {
  var otroDiv = document.getElementById('otroProveedorDiv'),
    otroInput = document.getElementById('otroProveedor');

  if (selectedValue === 'Otro') {
    otroDiv.style.display = 'block';
    otroInput.focus();
  } else {
    otroDiv.style.display = 'none';
    otroInput.value = '';
  }
}

function updateSelectValue() {
  var otroInput = document.getElementById('otroProveedor'),
    select = document.getElementById('proveedor');
  if (otroInput.value.trim() !== '') {
    select.value = 'Otro';
  }
}

function getProveedorValue() {
  var select = document.getElementById('proveedor'),
    otroInput = document.getElementById('otroProveedor');
  if (select.value === 'Otro' && otroInput.value.trim() !== '') {
    return otroInput.value.trim();
  }
  return select.value;
}

function getTotalSteps() {
  return ($tipoRepuesto.val() === "Importado" && $primeraVez.val() === "Sí, es la primera vez") ? 3 : 2;
}

function updateFormProgress() {
  const totalSteps = getTotalSteps();
  const currentStepIndex = currentStep;
  const pct = (100 / totalSteps) * currentStepIndex;
  $(".progress-bar").css("width", pct.toFixed() + "%");

  if (totalSteps === 2) {
    $("#progressbar li").eq(2).hide();
    $("#progressbar li").css("width", "50%");
    $("#progressbar li").eq(0).text("Datos de compra");
    $("#progressbar li").eq(1).text("Datos Finales");   
  } else {
    $("#progressbar li").eq(2).show();
    $("#progressbar li").css("width", "33.33%");
    $("#progressbar li").eq(0).text("Datos de compra");
    $("#progressbar li").eq(1).text("Datos importados");
    $("#progressbar li").eq(2).text("Datos Finales");
  }
}

function buscarNombre(codigo) {
  for (var i = 0; i < dataMateriales.length; i++) {
    if (dataMateriales[i][0] === codigo) {
      return dataMateriales[i][1];
    }
  }
  return null;
}

function validateCodigoSAP() {
  var codigo = $("#codigoSAP").val().trim();
  if (codigo.length > 0) {
    var descripcion = buscarNombre(codigo);
    if (descripcion === null) {
      Swal.fire({
        title: 'Código SAP no encontrado',
        text: "El código no se encuentra en MB52. Por favor, confírmelo en el catálogo o solicite su inclusión en MB52.",
        icon: 'warning',
        confirmButtonText: 'Entendido'
      });
      $("#nombreMaterial").val("");
      return false;
    }
    $("#nombreMaterial").val(descripcion);
  } else {
    $("#nombreMaterial").val("");
  }
  return true;
}

function nextStep($btn) {
  if ($btn.closest("fieldset").index() === 0) {
    if (!validateCodigoSAP()) {
      return false;
    }
  }
  if (!validateCurrentFieldset($btn)) return false;
  var fs = $btn.closest("fieldset"),
    nxt;
  var totalSteps = getTotalSteps();
  if (fs.index() === 0) {
    nxt = (totalSteps === 3) ? fs.next("fieldset") : fs.next("fieldset").next("fieldset");
  } else {
    nxt = fs.next("fieldset");
  }
  $("#progressbar li").eq(getFieldsetIndex(nxt)).addClass("active");
  animateTransition(fs, nxt);
  currentStep++;
  updateFormProgress();
}

function previousStep($btn) {
  var fs = $btn.closest("fieldset"),
    prev;
  var totalSteps = getTotalSteps();
  if (fs.index() === 2) {
    prev = (totalSteps === 3) ? fs.prev("fieldset") : fs.prev("fieldset").prev("fieldset");
  } else {
    prev = fs.prev("fieldset");
  }
  $("#progressbar li").eq(getFieldsetIndex(fs)).removeClass("active");
  animateTransition(fs, prev);
  currentStep--;
  updateFormProgress();
}

function animateTransition(fromFs, toFs) {
  toFs.show();
  fromFs.animate({ opacity: 0 }, {
    step: function(now) {
      fromFs.css({ display: 'none', position: 'relative' });
      toFs.css({ opacity: 1 - now });
    },
    duration: 200,
    complete: function() {
      $("html, body").animate({ scrollTop: 0 }, "fast");
    }
  });
}

function validateCurrentFieldset($btn) {
  ok = true;
  $btn.closest("fieldset").find("input:not([type='file']), select, textarea").each(function() {
    var $el = $(this);
    if ($el.is(":visible") && !$el.prop("disabled") && $el.attr("id") !== "nombreMaterial") {
      if ($el.attr("type") !== "radio" && $.trim($el.val()) === "") {
        ok = false;
        $el.addClass("is-invalid");
      } else {
        $el.removeClass("is-invalid");
      }
    }
  });
  if (!ok) {
    swal_alert('Upss!', "Complete todos los campos obligatorios", 'warning');
  }
  return ok;
}

function getFieldsetIndex(fs) {
  if (fs.index() === 2 && getTotalSteps() === 2) {
    return 1;
  }
  return fs.index();
}

function processFileInput(el, cb) {
  if (el && el.files.length > 0) {
    var file = el.files[0],
      reader = new FileReader();
    reader.onload = function(e) {
      cb({ dataUrl: e.target.result, mimeType: file.type, fileName: file.name });
    };
    reader.readAsDataURL(file);
  } else cb(null);
}

function enviarSolicitud(dataOrdered, cot, obs) {
  const rolDelUsuario = dataUsuariosSesion[5]; 
  google.script.run.withSuccessHandler(function(res) {
    actualizar();
    stopSpinner();
    if (res && res.error) {
      swal_alert('Error', res.error, 'error');
    } else {
      swal_alert('Enviado!', "Tu solicitud de repuestos ser procesada", 'success').then(reiniciarFormulario);
    }
  }).guardar(dataOrdered, cot, obs, rolDelUsuario);
}

function buscarInventario(codigo) {
  for (var i = 0; i < dataMateriales.length; i++) {
    if (dataMateriales[i][0] === codigo && parseInt(dataMateriales[i][5]) > 0) {
      return { nombre: dataMateriales[i][1], cantidadInventario: parseInt(dataMateriales[i][5]) };
    }
  }
  return null;
}

function actualizarValidacionCantidad() {
  var codigoSAP = $("#codigoSAP").val().trim();
  var cantidad = $("#cantidad").val();

  if (codigoSAP && cantidad && !isNaN(cantidad) && parseInt(cantidad) > 0) {
    var inventario = buscarInventario(codigoSAP);
    if (inventario) {
      Swal.fire({
        title: 'Confirmar Cantidad',
        text: `¿Estás seguro de pedir ${$("#nombreMaterial").val()}? Ya se encuentran ${inventario.cantidadInventario} en inventario.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Seguir con la solicitud',
        cancelButtonText: 'Cancelar solicitud'
      }).then((result) => {
        if (result.isConfirmed) {
          console.log("Usuario confirmó la cantidad a pesar del inventario.");
        } else {
          $("#cantidad").val("");
          $("#cantidad").focus();
        }
      });
    }
  }
}

function validateAllSteps() {
  let isValid = true;
  $("#solicitudForm fieldset:visible").each(function() {
    const $fieldset = $(this);
    $fieldset.find("input:not([type='file']), select, textarea").each(function() {
      const $el = $(this);
      if (!$el.hasClass("skip-validation") && $.trim($el.val()) === "") {
        isValid = false;
        $el.addClass("is-invalid");
      } else {
        $el.removeClass("is-invalid");
      }
    });
  });
  if (!isValid) {
    swal_alert('Upss!', "Complete todos los campos obligatorios", 'warning');
  }
  return isValid;
}

