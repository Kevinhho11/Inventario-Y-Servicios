<script>
  function actualizarEnlaceServicios() {
    var cedulaParaEnlace = sessionStorage.getItem('cedulaUsuarioActual');
    const enlaceServicios = document.getElementById('enlaceServicios'); 

    if (enlaceServicios && cedulaParaEnlace) {
      const baseUrlServicios = "https://script.google.com/macros/s/AKfycbzP-7KUA93DECOmluq-v8Nb3E5kOm3xWMMAD7JQgKEFdd_shsWeTbYqs8DHIbOVxTjp/exec"; 
      const nuevaUrlServicios = baseUrlServicios + "?cc=" + encodeURIComponent(cedulaParaEnlace);
      enlaceServicios.href = nuevaUrlServicios;
    } else {
      console.warn("DEBUG MENÚ: Enlace de Servicios no actualizado. Enlace encontrado:", !!enlaceServicios, "Cédula en sessionStorage:", !!cedulaParaEnlace);
    }
  }

  document.addEventListener('DOMContentLoaded', function() {
    var inputCedulaLogin = document.getElementById('inpt_lg_cedula');
    const urlParams = new URLSearchParams(window.location.search);
    const cedulaInicialDesdeURL = urlParams.get('cc'); 

    if (cedulaInicialDesdeURL) {
      if (inputCedulaLogin) {
        inputCedulaLogin.value = cedulaInicialDesdeURL;
      }
    }

    if (inputCedulaLogin) { 
      inputCedulaLogin.addEventListener('keypress', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          iniciar_sesion();
        }
      });
    }
    actualizarEnlaceServicios(); 

    document.querySelectorAll('.btn-salir').forEach(button => {
      button.addEventListener('click', function(e) {
        e.preventDefault();
        salir(); 
      });
    });

    document.addEventListener('click', function(event) {
      const clickedCard = event.target.closest('.menu-card');
      if (clickedCard) {
        const target = clickedCard.dataset.target;
        switch (target) {
          case 'repuestos':
          contentRepuesto();
          break;
          case 'herramientas':
          swal_alert('En Proceso', 'La gestión de Herramientas esta en proceso.', 'info');
          break;
        }
      }
    });

    document.addEventListener('click', function(event) {
      if (event.target.matches('#btnInfoEstados')) {
        const statusHtmlContent = generateStatusHtml(dataEstados); 
        Swal.fire({
          title: 'Significado de los estados',
          html: statusHtmlContent,
          confirmButtonText: 'Entendido',
          confirmButtonColor: '#0755BA',
          customClass: { popup: 'my-swal-popup' },
          animation: false
        });
      }
    });

    document.addEventListener('click', function(event) {
      if (event.target.matches('.btn-actualizar')) {
        event.preventDefault();
        actualizar(); 
      }
    });

    document.addEventListener('click', function(event) {
      if (event.target.matches('.btn-menu')) {
        event.preventDefault();
        menu(); 
      }
    });

    $(document).ready(function() {
      initMultiStepForm(); 
      $("#codigoSAP").on("blur", actualizarValidacionCantidad); 
      $("#cantidad").on("blur", actualizarValidacionCantidad); 

      var $solicitudForm = $("#solicitudForm"); 
      $solicitudForm.on("submit", function(e) {
        e.preventDefault();
        updateImportadoFieldsVisibility(); 
        updateOrdenAvisoFieldsVisibility();
        updateCapexFieldsVisibility();
        updateStopFieldsVisibility();
        startSpinner();
        if (!validateCurrentFieldset($(this).find("fieldset:visible").first())) { 
          stopSpinner();
          return false;
        }
        var proveedor = getProveedorValue(); 
        var imputacionValue = $.trim($("#imputacion").val()).toUpperCase();
        var ordenOProyecto = "";
        if (imputacionValue === "ORDEN Y AVISO") {
          ordenOProyecto = $("#ordenMtto").val() || "";
        } else if (imputacionValue === "CAPEX") {
           ordenOProyecto = $("#capexProyecto").val() || "";
        } else if (imputacionValue === "MRP") { 
          const stopMinimo = $("#stopMinimo").val() || "";
          const stopMaximo = $("#stopMaximo").val() || "";

          if (stopMinimo || stopMaximo) { 
            ordenOProyecto = `Stock minimo:${stopMinimo} ---- Stock maximo:${stopMaximo}`;
          } else {
            ordenOProyecto = ""; 
          }
        }

        var formDataOrdered = [
          usuarioInfo.correoR,
          $("#jefatura").val() || "",
          usuarioInfo.nombreR,
          $("#zona").val() || "",
          $("#tipoRepuesto").val() || "",
          $("#contacto").val() || "",
          $("#codigoSAP").val() || "",
          $("#nombreMaterial").val() || "",
          $("#cantidad").val() || "",
          $("#motivoRepuesto").val() || "",
          $("#equipoUso").val() || "",
          $("#especificaciones").val() || "",
          $("#primeraVez").val() || "",
          proveedor,
          $("#producto").val() || "",
          $("#funcionUso").val() || "",
          $("#composicion").val() || "",
          $("#modelo").val() || "",
          $("#serial").val() || "",
          $("#presentacion").val() || "",
          $("#dimensiones").val() || "",
          $("#caracteristicas").val() || "",
          $("#capacidad").val() || "",
          $("#potencia").val() || "",
          $("#tension").val() || "",
          $("#funcionMaquina").val() || "",
          $("#imputacion").val() || "",
          ordenOProyecto, 
          $("#consumoComponente").val() || "",
          $("#fechaConsumo").val() || "",
          $("#equiposUso").val() || "",
          $("#frecuenciaCambio").val() || "",
          $("#confirmacionVerificacion").val() || "",
          $("#tipoPrioridad").val() || ""
        ];
        processFileInput(document.getElementById("cotizacion"), function(cot) {
          processFileInput(document.getElementById("observaciones"), function(obs) {
            enviarSolicitud(formDataOrdered, cot || {}, obs || {});
          });
        });
      });
      poblarFormulario(); 
      $("#otroProveedor").on("input", updateSelectValue);
      $("#proveedor").on("change", toggleOtroInput);
      initMultiStepForm(); 
      $("#codigoSAP")
      .off("input.validateSAP")
      .on("input.validateSAP", function(){
        var cod = $(this).val().trim();
        var desc = "";
        if (cod.length >= 6) {
          var d = buscarNombre(cod);
          if (d !== null) desc = d;
        }
        $("#nombreMaterial").val(desc);
      });
    }); 
  }); 
</script>