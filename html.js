
  var data_user = [];
  var dataFormulario = [];
  var dataProveedores = [];
  var empleado = null;
  obtenerDataSheets();

  function obtenerDataSheets() {
    startSpinner();
    google.script.run
      .withSuccessHandler(datos => {
        data_user = datos.info_usuarios;
        dataFormulario = datos.formulario;
        dataProveedores = datos.proveedores;
        var ccInput = document.getElementById('inp_cedula_user_repu');
        var cc = ccInput ? ccInput.value.trim() : '';

        const userNameFirstSpan = document.getElementById('userNameFirst');
        const userNameLastSpan = document.getElementById('userNameLast');
        const welcomeUserElement = document.getElementById('welcomeUser');
        if (cc) {
          empleado = data_user.find(item => String(item[1]) === cc);

          if (empleado) {
            const cedula = empleado[1];
            const nombreCompleto = empleado[2];
            const correo = empleado[3];
            const rol = empleado[5];
            const jefatura = empleado[6]; // Esta es la jefatura

            const nombrePartes = nombreCompleto.split(' ');


            if (userNameFirstSpan) {
              userNameFirstSpan.textContent = nombrePartes[0] || '';
            }
            if (userNameLastSpan) {
              userNameLastSpan.textContent = nombrePartes.slice(1).join(' ') || '';
            }

            if (welcomeUserElement) {
              welcomeUserElement.textContent = "BIENVENIDO " + empleado[2];
            }

            actualizarEnlaceConParametros(cedula, jefatura, rol);

          } else {
            empleado = null;
            if (userNameFirstSpan) userNameFirstSpan.textContent = '';
            if (userNameLastSpan) userNameLastSpan.textContent = '';
            if (welcomeUserElement) welcomeUserElement.textContent = '';
          }
        } else {
          empleado = null;
          if (userNameFirstSpan) userNameFirstSpan.textContent = '';
          if (userNameLastSpan) userNameLastSpan.textContent = '';
          if (welcomeUserElement) welcomeUserElement.textContent = '';
        }
        poblarFormulario();
        stopSpinner();
      })
      .getDataSheetsCC();
  }

  function actualizarEnlaceConParametros(cedula, jefatura, rol) {
    const baseUrl = "https://script.google.com/a/macros/alimentosdoria.com/s/AKfycbz2w9VyIRBAEDECMQ5qcamzA8scCnZ5mbtfx-UF1Fg/dev";
    const params = [];

    if (cedula) params.push("cc=" + encodeURIComponent(cedula));
    if (jefatura) params.push("jefatura=" + encodeURIComponent(jefatura));
    if (rol) params.push("rol=" + encodeURIComponent(rol));

    let finalUrl = baseUrl;
    if (params.length > 0) {
      finalUrl += "?" + params.join("&");
    }
    const enlaceApp = document.getElementById('enlaceApp');
    if (enlaceApp) {
      enlaceApp.href = finalUrl;
    }
  }

  function startSpinner() {
    document.getElementById('spinnerOverlay').style.display = 'block';
  }

  function stopSpinner() {
    document.getElementById('spinnerOverlay').style.display = 'none';
  }

  function swal_alert(titulo, texto, icono) {
    return Swal.fire({
      title: titulo,
      text: texto,
      icon: icono,
      confirmButtonColor: '#0755BA'
    });
  }
