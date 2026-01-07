// === LOGIN UNIFICADO PARA SERVICIOS ===
function iniciar_sesion() {
  var inpt_lg_cedula = document.getElementById('inpt_lg_cedula').value.trim();
  if (inpt_lg_cedula) {
    if (data_user && data_user.length > 0) {
      var usuarioEncontrado = data_user.find(user => String(user[1]) === inpt_lg_cedula);
      if (usuarioEncontrado) {
        swal_alert('¡Bienvenido!', "Inicio de sesión exitoso", 'success');
        dataUsuariosSesion = usuarioEncontrado;
        usuarioInfo = {
          correoR: usuarioEncontrado[3] || "",
          jefaturaR: usuarioEncontrado[6] || "",
          nombreR: usuarioEncontrado[2] || ""
        };
        // Guardar en sessionStorage como backup
        sessionStorage.setItem('cedulaUsuarioActual', inpt_lg_cedula);
        sessionStorage.setItem('nombreUsuarioActual', usuarioInfo.nombreR || '');
        // Guardar todo el objeto usuarioInfo para restaurar después del reload
        sessionStorage.setItem('usuarioInfo', JSON.stringify(usuarioInfo || {}));
        // Guardar en window para acceso global
        if (typeof window !== 'undefined') {
          window.usuarioInfo = usuarioInfo;
          window.usuarioLogueado = usuarioInfo;
          window.nombreAutorizador = usuarioInfo.nombreR;
        }
        poblarFormulario && poblarFormulario();
        var selectJefatura = document.getElementById('jefatura');
        if (selectJefatura && usuarioInfo.jefaturaR) {
          selectJefatura.value = usuarioInfo.jefaturaR;
        }
        redireccionarPrincipal();
      } else {
        swal_alert('Upss!', "Usuario no encontrado, por favor revise sus credenciales", 'error');
      }
    } else {
      swal_alert('Error', "No se pudieron cargar los datos de usuarios.", 'error');
    }
  } else {
    swal_alert('¡Campo vacío!', "Complete el campo de cédula", 'warning');
  }
}

function redireccionarPrincipal() {
  var loginContainer = document.getElementById('loginContainer');
  if (loginContainer) loginContainer.classList.add('d-none');
  var menuContainer = document.getElementById('menuContainer');
  if (menuContainer) menuContainer.classList.remove('d-none');
  var welcomeUserMenu = document.getElementById('welcomeUserMenu');
  if (welcomeUserMenu) welcomeUserMenu.textContent = "BIENVENIDO " + (usuarioInfo.nombreR || '');
  var welcomeUser = document.getElementById('welcomeUser');
  if (welcomeUser) welcomeUser.textContent = "BIENVENIDO " + (usuarioInfo.nombreR || '');
  if (dataRepuestos.length > 0 && dataUsuariosSesion) {
    poblarFormulario && poblarFormulario();
  }
  if (typeof actualizarEnlaceServicios === 'function') {
    actualizarEnlaceServicios();
  }
}