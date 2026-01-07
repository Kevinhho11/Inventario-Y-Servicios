
  function swal_alert(titulo, texto, icono) {
    return Swal.fire({
      title: titulo,
      text: texto,
      icon: icono,
      confirmButtonColor: '#0755BA'
    });
  }

  function clearContainers() {
    const tablaAprobados = document.getElementById('tb-repo-status-finalizado');
    const contenedorPendientes = document.getElementById('contentCardAPB');
    if (tablaAprobados) {
        tablaAprobados.innerHTML = '';
    }
    if (contenedorPendientes) {
        contenedorPendientes.innerHTML = '';
    }
  }

  function generateStatusHtml(estadosArray) {
    let htmlString = '<ul style="text-align: left; margin: 0; padding-left: 1rem; list-style: none;">';
    let foundApproved = false;
    estadosArray.forEach(estado => {
      if (estado && estado.length >= 5 &&
      typeof estado[1] === 'string' &&
      estado[2] === 'APROBACION' &&
      typeof estado[3] === 'string' &&
      typeof estado[4] === 'string' &&
      estado[4].startsWith('#')) {
        foundApproved = true;
        const safeStatusName = estado[1].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
        const safeDescription = estado[3].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '>').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
        const statusColor = estado[4];
        htmlString += `
          <li> <span style="display: inline-block; width: 14px; height: 14px; border-radius: 50%; background-color: ${statusColor}; border: 1px solid #ccc; margin-right: 8px; vertical-align: middle; flex-shrink: 0; "></span>
          <strong>${safeStatusName}:</strong> ${safeDescription}
        </li>`;
      } else {
      }
    });
    htmlString += '</ul>';
    return htmlString;
  }

  function convertirFecha(fechaString) {
    const partes = fechaString.split('/');
    if (partes.length === 3) {
      const dia = parseInt(partes[0], 10);
      const mes = parseInt(partes[1], 10) - 1;
      const ano = parseInt(partes[2], 10);
      return new Date(ano, mes, dia);
    } else {
      return null;
    }
  }

  function salir() {
    var loginContainer = document.getElementById('loginContainer');
    var menuContainer = document.getElementById('menuContainer');
    var doriaContainer = document.getElementById('doriaContainer');
    var spinnerOverlay = document.getElementById('spinnerOverlay'); 
    if (menuContainer) {
        menuContainer.classList.add('d-none');
    }
    if (doriaContainer) {
        doriaContainer.classList.add('d-none');
    }
    if (spinnerOverlay) {
      spinnerOverlay.style.display = 'none';
    }
    if (loginContainer) {
      loginContainer.classList.remove('d-none');
    }
    setTimeout(function() {
      var passwordInput = document.getElementById('inpt_lg_cedula');
      if (passwordInput) {
        passwordInput.value = ''; 
      }
      var welcomeUserElementDoria = document.getElementById('welcomeUser'); 
      if (welcomeUserElementDoria) {
        welcomeUserElementDoria.textContent = "";
      }
      var welcomeUserMenuElement = document.getElementById('welcomeUserMenu'); 
      if (welcomeUserMenuElement) {
        welcomeUserMenuElement.textContent = "";
      }
    }, 0);
  }

  function menu() {
    var menuContainer = document.getElementById('menuContainer');
    var doriaContainer = document.getElementById('doriaContainer');
    if (doriaContainer) {
      doriaContainer.classList.add('d-none');
    }
    if (menuContainer) {
      menuContainer.classList.remove('d-none');
    }
  }


  function actualizar() {
    startSpinner();
    google.script.run
    .withSuccessHandler(function(datos) {
      data_user = [];
      data_user = datos.info_usuarios;
      dataRepuestos = [];
      dataRepuestos = datos.repuestos;
      dataEstados = [];
      dataEstados = datos.estados;
      dataMateriales = [];
      dataMateriales = datos.materiales;
      dataPreguntas = [];
      dataPreguntas = datos.preguntas;
      dataFormulario = [];
      dataFormulario = datos.formulario;
      dataAcreedores = [];
      dataAcreedores = datos.acreedores;
      
      mostrarRepuestos();
      poblarFormulario();
      stopSpinner();
    })
    .getDataSheets();
  }

  function bindCardEdit(fragment, item) {
    const btnEditar = fragment.querySelector('.btn-editar');
    if (btnEditar) btnEditar.addEventListener('click', () => openUnifiedModal(item, 'edit'));
    const btnDetalles = fragment.querySelector('.btn-detalles');
    if (btnDetalles) btnDetalles.addEventListener('click', () => openUnifiedModal(item, 'details'));
  }

  function poblarCampoPorTipo(elemento, valorActual, tipoFiltro, dataArray) {
    if (elemento.tagName === 'SELECT') {
    elemento.innerHTML = '';
    let existe = false;
    dataArray.forEach(e => {
      if (e && e[2] === tipoFiltro) {
        const mostrarParaTodos = e[3] !== "SI";
        const noMostrarTecnico = e[3] === "SI" && dataUsuariosSesion[5] !== "TECNICO";
        if (mostrarParaTodos || noMostrarTecnico) {
          const opt = new Option(e[1], e[1]);
          if (e[1] === valorActual) {
            existe = true;
          }
          elemento.appendChild(opt);
        }
      }
    });
    if (!existe && valorActual) {
      elemento.appendChild(new Option(valorActual, valorActual));
    }
    elemento.value = valorActual;
    } else if (elemento.tagName === 'INPUT' && elemento.getAttribute('list')) {
      const datalistId = elemento.getAttribute('list');
      const datalist = document.getElementById(datalistId);
      if (datalist) {
        datalist.innerHTML = '';
        let existe = false;
        dataArray.forEach(e => {
          if (e && e[2] === tipoFiltro) {
            const option = document.createElement('option');
            option.value = e[1];
            if (e[1] === valorActual) existe = true;
            datalist.appendChild(option);
          }
        });
        if (!existe && valorActual) {
          const option = document.createElement('option');
          option.value = valorActual;
          datalist.appendChild(option);
        }
        elemento.value = valorActual || '';
      }
    }
  }
