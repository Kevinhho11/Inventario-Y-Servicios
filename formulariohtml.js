

  var $solicitudForm = $("#solicitudForm");

  function poblarFormulario() {
    const formulario = document.getElementById('solicitudForm');
    const selectJefatura = formulario.querySelector('#jefatura');
    if (selectJefatura) {
        if (empleado) {
            poblarCampoPorTipo(selectJefatura, empleado[6], 'JEFATURA', dataFormulario);
        } else {
            poblarCampoPorTipo(selectJefatura, null, 'JEFATURA', dataFormulario); 
        }
    }

    const selectMoneda = formulario.querySelector('#indicativoPeso');
    if (selectMoneda) {
        poblarCampoPorTipo(selectMoneda, null, 'MONEDA', dataFormulario);
    }

    const selectProveedor = formulario.querySelector('#proveedor');
    const acreedorInput = formulario.querySelector('#acreedor');
    const acreedorContainer = document.getElementById('acreedorContainer');
    if (selectProveedor && acreedorInput) {
      poblarCampoPorTipo(selectProveedor, null, 'PROVEEDOR', dataProveedores);
      selectProveedor.addEventListener('input', function() {
        const proveedorSeleccionado = this.value.trim();
        if (proveedorSeleccionado === '') {
          acreedorInput.value = '';
          return;
        }
        const proveedorEncontrado = dataProveedores.find(fila => fila && fila[1] && fila[1].trim() === proveedorSeleccionado);
        if (proveedorEncontrado) {
          acreedorInput.value = proveedorEncontrado[3] || '';
        } else {
          acreedorInput.value = "Nuevo Proveedor";
        }
      });
      if (selectProveedor.value) {
        selectProveedor.dispatchEvent(new Event('input'));
      }
      // Mostrar/ocultar acreedor solo para jefes/técnicos
      if (empleado && empleado[5] && (empleado[5].toLowerCase().includes('jefe') || empleado[5].toLowerCase().includes('técnico'))) {
        acreedorContainer.style.display = 'none';
      } else {
        acreedorContainer.style.display = '';
      }
    }
  }

  function enviarSolicitud(dataOrdered, cot) {
      // Validar todos los campos obligatorios
      var camposObligatorios = [
        dataOrdered[1], // Jefatura
        dataOrdered[3], // Proveedor
        dataOrdered[5], // Indicativo Peso
        dataOrdered[6], // Valor Cotización
        dataOrdered[7], // Imputación
        dataOrdered[8]  // Descripción
      ];
      if (camposObligatorios.some(c => !c || c === '')) {
        stopSpinner();
        swal_alert('Campos obligatorios', 'Por favor complete todos los campos requeridos.', 'warning');
        return;
      }
      if (!cot || !cot.dataUrl) {
        stopSpinner();
        swal_alert('PDF requerido', 'Debe adjuntar el PDF de cotización.', 'warning');
        return;
      }
      const rolDelUsuario = empleado[5]; 
      google.script.run.withSuccessHandler(function(res) {
          stopSpinner();
          if (res && res.error) {
            swal_alert('Error', res.error, 'error');
          } else {
            swal_alert('Enviado!', "Tu solicitud de repuestos ser procesada", 'success');
          }
      }).guardar(dataOrdered, cot, rolDelUsuario);
  }

  function processFileInput(el, cb) {
    if (el && el.files.length > 0) {
        var file = el.files[0],
          reader = new FileReader();
        reader.onload = function(e) {
          cb({ dataUrl: e.target.result, mimeType: file.type, fileName: file.name });
        };
      reader.readAsDataURL(file);
    }
  }

