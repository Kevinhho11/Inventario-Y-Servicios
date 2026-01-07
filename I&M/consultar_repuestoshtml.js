
  let gestionConfiabilidadActivo = false;
  let dataFiltradaGestionConfiabilidad = { aprobados: [], pendientes: [] };
  let pendientesAutorizacionData = [];
  let rechazadasData = [];
  let pospuestasData = [];

  function setupFilterListeners() {
    const buscadorFiltroCards = document.querySelectorAll('.buscadorFiltroCard');
    const buscadorTextoCards = document.querySelectorAll('.buscadorTextoCard');
    const buscadorTextoTabla = document.getElementById('buscadorTexto');
    const buscadorFiltroTabla = document.getElementById('buscadorFiltro');

    buscadorTextoCards.forEach(input => {
      input.addEventListener('input', filterAndRenderData);
    });

    buscadorFiltroCards.forEach(select => {
      select.addEventListener('change', function(event) {
        const filtroSelect = event.target;
        const contenedorBuscador = filtroSelect.parentElement.nextElementSibling;
        const buscadorTextoExistente = contenedorBuscador ? contenedorBuscador.querySelector('.buscadorTextoCard') : null;
        const columnaSeleccionada = filtroSelect.value;
        if (contenedorBuscador) {
          if (columnaSeleccionada === 'estado' || columnaSeleccionada === 'jefatura' || columnaSeleccionada === 'solicitante') {
          let valoresUnicos = [];
          let datosParaExtraer = [];
          const pestanaActiva = filtroSelect.closest('.tab-pane.fade.show');
          if (pestanaActiva && pestanaActiva.id === 'porAprobar') {
            datosParaExtraer = pendientesAutorizacionData;
          } else if (pestanaActiva && pestanaActiva.id === 'rechazadas') {
            datosParaExtraer = rechazadasData;
          } else if (pestanaActiva && pestanaActiva.id === 'pospuestas') {
            datosParaExtraer = pospuestasData;
          }
          let indiceColumna;
          if (columnaSeleccionada === 'estado') indiceColumna = 41;
          else if (columnaSeleccionada === 'jefatura') indiceColumna = 2;
          else if (columnaSeleccionada === 'solicitante') indiceColumna = 3;
          if (indiceColumna !== undefined) {
            valoresUnicos = [...new Set(datosParaExtraer.map(item => item.rowData[indiceColumna]?.toLowerCase() || ''))].sort();
          }
          const nuevoSelect = document.createElement('select');
          nuevoSelect.classList.add('form-control', 'buscadorTextoCard');
          nuevoSelect.addEventListener('change', filterAndRenderData);
          const opcionPorDefecto = document.createElement('option');
          opcionPorDefecto.value = '';
          opcionPorDefecto.textContent = 'Seleccionar...';
          nuevoSelect.appendChild(opcionPorDefecto);
          valoresUnicos.forEach(valor => {
            const opcion = document.createElement('option');
            opcion.value = valor;
            opcion.textContent = valor;
            nuevoSelect.appendChild(opcion);
          });
          if (buscadorTextoExistente) {
            contenedorBuscador.replaceChild(nuevoSelect, buscadorTextoExistente);
          } else {
            contenedorBuscador.appendChild(nuevoSelect);
          }
          }  else {
            if (contenedorBuscador.querySelector('select.buscadorTextoCard') || contenedorBuscador.querySelector('input[type="date"].buscadorTextoCard')) {
              const nuevoInputTexto = document.createElement('input');
              nuevoInputTexto.type = 'text';
              nuevoInputTexto.classList.add('form-control', 'buscadorTextoCard');
              nuevoInputTexto.placeholder = 'Buscar...';
              nuevoInputTexto.addEventListener('input', filterAndRenderData);
              contenedorBuscador.replaceChild(nuevoInputTexto, contenedorBuscador.querySelector('.buscadorTextoCard'));
            } else if (!contenedorBuscador.querySelector('input[type="text"].buscadorTextoCard')) {
              const nuevoInputTexto = document.createElement('input');
              nuevoInputTexto.type = 'text';
              nuevoInputTexto.classList.add('form-control', 'buscadorTextoCard');
              nuevoInputTexto.placeholder = 'Buscar...';
              nuevoInputTexto.addEventListener('input', filterAndRenderData);
              contenedorBuscador.appendChild(nuevoInputTexto);
            }
          }
        }
        filterAndRenderData();
      });
    });
    if (buscadorTextoTabla) {
      buscadorTextoTabla.addEventListener('input', filterAndRenderData);
    }
    if (buscadorFiltroTabla) {
      buscadorFiltroTabla.addEventListener('change', function(event) {
        const filtroSelectTabla = event.target;
        const buscadorTextoTablaElement = document.getElementById('buscadorTexto');
        const columnaSeleccionadaTabla = filtroSelectTabla.value;
        if (buscadorTextoTablaElement) {
          if (columnaSeleccionadaTabla === 'status-compra' || columnaSeleccionadaTabla === 'jefatura' || columnaSeleccionadaTabla === 'solicitante') {
            let valoresUnicosTabla = [];
            let indiceColumnaTabla;
            if (columnaSeleccionadaTabla === 'status-compra') indiceColumnaTabla = 53;
            else if (columnaSeleccionadaTabla === 'jefatura') indiceColumnaTabla = 2;
            else if (columnaSeleccionadaTabla === 'solicitante') indiceColumnaTabla = 3;
            if (indiceColumnaTabla !== undefined && filteredByRoleData?.aprobados) {
              valoresUnicosTabla = [...new Set(filteredByRoleData.aprobados.map(item => item.rowData[indiceColumnaTabla]?.toLowerCase() || ''))].sort();
              const nuevoSelectTabla = document.createElement('select');
              nuevoSelectTabla.id = 'buscadorTexto';
              nuevoSelectTabla.classList.add('form-control');
              nuevoSelectTabla.addEventListener('change', filterAndRenderData);
              const opcionPorDefectoTabla = document.createElement('option');
              opcionPorDefectoTabla.value = '';
              opcionPorDefectoTabla.textContent = 'Seleccionar...';
              nuevoSelectTabla.appendChild(opcionPorDefectoTabla);
              valoresUnicosTabla.forEach(valor => {
                const opcionTabla = document.createElement('option');
                opcionTabla.value = valor;
                opcionTabla.textContent = valor;
                nuevoSelectTabla.appendChild(opcionTabla);
              });
              buscadorTextoTablaElement.parentNode.replaceChild(nuevoSelectTabla, buscadorTextoTablaElement);    
            }
          } else {
            if (document.getElementById('buscadorTexto') instanceof HTMLSelectElement || document.getElementById('buscadorTexto') instanceof HTMLInputElement && document.getElementById('buscadorTexto').type === 'date') {
              const nuevoInputTextoTabla = document.createElement('input');
              nuevoInputTextoTabla.type = 'text';
              nuevoInputTextoTabla.id = 'buscadorTexto';
              nuevoInputTextoTabla.classList.add('form-control');
              nuevoInputTextoTabla.placeholder = 'Buscar...';
              nuevoInputTextoTabla.addEventListener('input', filterAndRenderData);
              buscadorTextoTablaElement.parentNode.replaceChild(nuevoInputTextoTabla, buscadorTextoTablaElement);
            }
          }
        }
        filterAndRenderData();
      });
    }
    const gestionConfiabilidadButton = document.getElementById('gestionConfiabilidadBtn');
    const primaryColor = '#0755BA';
    const inactiveColor = '#6c757d';
    if (gestionConfiabilidadButton) {
      gestionConfiabilidadButton.addEventListener('click', function() {
        gestionConfiabilidadActivo = !gestionConfiabilidadActivo;
        filtrarPorGestionConfiabilidad();
        if (gestionConfiabilidadActivo) {
          gestionConfiabilidadButton.style.backgroundColor = primaryColor;
          gestionConfiabilidadButton.style.borderColor = primaryColor;
        } else {
          gestionConfiabilidadButton.style.backgroundColor = inactiveColor;
          gestionConfiabilidadButton.style.borderColor = inactiveColor;
        }
      });
      gestionConfiabilidadButton.style.backgroundColor = inactiveColor;
      gestionConfiabilidadButton.style.borderColor = inactiveColor;
    }
  }

  function filtrarPorGestionConfiabilidad() {
    const termGestion = 'pendiente gestión de confiabilidad'.toLowerCase();
    const columnIndexGestionTabla = 9;
    const tablaPrincipal = document.getElementById('tablaSolicitudes');
    const tbodyTabla = tablaPrincipal ? tablaPrincipal.querySelector('tbody') : null;
    const filasTabla = tbodyTabla ? tbodyTabla.getElementsByTagName('tr') : [];

    if (tbodyTabla) {
      for (let i = 0; i < filasTabla.length; i++) {
        const celdaStatusCompra = filasTabla[i].cells[columnIndexGestionTabla];
        const textoStatusCompra = celdaStatusCompra ? celdaStatusCompra.textContent.toLowerCase() : '';
        filasTabla[i].style.display = gestionConfiabilidadActivo && !textoStatusCompra.includes(termGestion) ? 'none' : '';
      }
    }
  }

  function filterAndRenderData(event) {
    let terminoFiltrado = '';
    let columnaFiltrarValor;
    let mapaIndiceColumnas = {};
    let datosParaFiltrar = gestionConfiabilidadActivo ? dataFiltradaGestionConfiabilidad : filteredByRoleData;
    let idContenedorRenderizar = '';
    let datosParaFiltrarPestana;
    let filtroCambiado = false;

    if (event && event.target) {
      const target = event.target;
      const idObjetivo = target.id;
      const classObjetivo = target.classList.contains('buscadorTextoCard') ? 'buscadorTextoCard' : '';
      const classFiltroSelect = target.classList.contains('buscadorFiltroCard') ? 'buscadorFiltroCard' : '';
      let filtroSelect;

      if (idObjetivo === 'buscadorTexto') {
        terminoFiltrado = target.value.toLowerCase();
        filtroSelect = document.getElementById('buscadorFiltro');
      } else if (classObjetivo === 'buscadorTextoCard') {
        terminoFiltrado = target.value.toLowerCase() || target.value; 
        filtroSelect = target.parentElement.previousElementSibling.querySelector('.buscadorFiltroCard');
      } else if (classFiltroSelect === 'buscadorFiltroCard') {
        filtroSelect = target;
        filtroCambiado = true;
        const buscadorAdyacente = target.parentElement.nextElementSibling;
        terminoFiltrado = buscadorAdyacente?.querySelector('.buscadorTextoCard')?.value.toLowerCase() || buscadorAdyacente?.querySelector('select.buscadorTextoCard')?.value || '';
      }
      if (!filtroSelect) return;
      columnaFiltrarValor = filtroSelect.value;
      if (terminoFiltrado !== '' || filtroCambiado) {
        if (idObjetivo === 'buscadorTexto') {
          mapaIndiceColumnas = { 'fecha': 0, 'status-compra': 53, 'jefatura': 2, 'solicitante': 3, 'codigo': 7 };
          const aprobadosFiltrados = datosParaFiltrar.aprobados.filter(item =>
          String(item.rowData[mapaIndiceColumnas[columnaFiltrarValor] || 0] || '').toLowerCase().includes(terminoFiltrado));
          const pendientesFiltrados = datosParaFiltrar.pendientes.filter(item =>
          String(item.rowData[mapaIndiceColumnas[columnaFiltrarValor] || 0] || '').toLowerCase().includes(terminoFiltrado));
          clearContainers();
          if (pendientesFiltrados.length) renderPendientes(pendientesFiltrados, 'contentCardAPB');
          if (aprobadosFiltrados.length) renderAprobados(aprobadosFiltrados);
        } else if (classObjetivo === 'buscadorTextoCard' || classFiltroSelect === 'buscadorFiltroCard') {
          const pestanaActiva = target.closest('.tab-pane.fade.show');
          if (pestanaActiva) {
            const idPestanaActiva = pestanaActiva.id;
            if (idPestanaActiva === 'porAprobar') {
              idContenedorRenderizar = 'contentCardAPB';
              datosParaFiltrarPestana = pendientesAutorizacionData;
            } else if (idPestanaActiva === 'rechazadas') {
              idContenedorRenderizar = 'contentCardRechazadas';
              datosParaFiltrarPestana = rechazadasData;
            } else if (idPestanaActiva === 'pospuestas') {
              idContenedorRenderizar = 'contentCardPospuestas';
              datosParaFiltrarPestana = pospuestasData;
            }
            let indiceColumna;
            if (columnaFiltrarValor === 'fecha') indiceColumna = 0;
            else if (columnaFiltrarValor === 'estado') indiceColumna = 41;
            else if (columnaFiltrarValor === 'jefatura') indiceColumna = 2;
            else if (columnaFiltrarValor === 'solicitante') indiceColumna = 3;
            else if (columnaFiltrarValor === 'codigo') indiceColumna = 7;
            else indiceColumna = 0; 
            const datosFiltradosCard = datosParaFiltrarPestana.filter(item =>
            String(item.rowData[indiceColumna] || '').toLowerCase().includes(terminoFiltrado));
            document.getElementById(idContenedorRenderizar).innerHTML = '';
            if (datosFiltradosCard.length) renderPendientes(datosFiltradosCard, idContenedorRenderizar);
          }
        }
      } else {
        const pestanaActiva = event.target?.closest('.tab-pane.fade.show');
        if (pestanaActiva) {
          const idPestanaActiva = pestanaActiva.id;
          let contenedorRenderizar;
          let datosRenderizar;
          if (idPestanaActiva === 'porAprobar') {
            contenedorRenderizar = 'contentCardAPB';
            datosRenderizar = pendientesAutorizacionData;
          } else if (idPestanaActiva === 'rechazadas') {
            contenedorRenderizar = 'contentCardRechazadas';
            datosRenderizar = rechazadasData;
          } else if (idPestanaActiva === 'pospuestas') {
            contenedorRenderizar = 'contentCardPospuestas';
            datosRenderizar = pospuestasData;
          }
          if (contenedorRenderizar && datosRenderizar) {
            document.getElementById(contenedorRenderizar).innerHTML = '';
            if (datosRenderizar.length) renderPendientes(datosRenderizar, contenedorRenderizar);
          }
        } else if (event === undefined) {
          clearContainers();
          if (pendientesAutorizacionData.length) renderPendientes(pendientesAutorizacionData, 'contentCardAPB');
          if (rechazadasData.length) renderPendientes(rechazadasData, 'contentCardRechazadas');
          if (pospuestasData.length) renderPendientes(pospuestasData, 'contentCardPospuestas');
          if (datosParaFiltrar.aprobados.length) renderAprobados(datosParaFiltrar.aprobados);
        }
      }
    } else {
      clearContainers();
      if (pendientesAutorizacionData.length) renderPendientes(pendientesAutorizacionData, 'contentCardAPB');
      if (rechazadasData.length) renderPendientes(rechazadasData, 'contentCardRechazadas');
      if (pospuestasData.length) renderPendientes(pospuestasData, 'contentCardPospuestas');
      if (datosParaFiltrar.aprobados.length) renderAprobados(datosParaFiltrar.aprobados);
    }
  }

  function mostrarRepuestos() {
    clearContainers();
    if (dataRepuestos && dataUsuariosSesion) {
      filteredByRoleData = filtrarRepuestosPorRol(dataRepuestos, dataUsuariosSesion);
      dataFiltradaGestionConfiabilidad = { ...filteredByRoleData };
      pendientesAutorizacionData = filteredByRoleData.pendientes.filter(item =>
      item.rowData[41]?.toLowerCase() === 'pendiente autorización' ||
      item.rowData[41]?.toLowerCase() === 'no autorizado por cotización' ||
      item.rowData[41]?.toLowerCase() === 'autorizado parcial'
      );
      rechazadasData = filteredByRoleData.pendientes.filter(item => item.rowData[41]?.toLowerCase() === 'rechazada');
      pospuestasData = filteredByRoleData.pendientes.filter(item => item.rowData[41]?.toLowerCase() === 'pospuesto');
      const contentCardAPB = document.getElementById('contentCardAPB');
      const contentCardRechazadas = document.getElementById('contentCardRechazadas');
      const contentCardPospuestas = document.getElementById('contentCardPospuestas');
      if (contentCardAPB) {
        contentCardAPB.innerHTML = '';
        if (pendientesAutorizacionData.length) renderPendientes(pendientesAutorizacionData, 'contentCardAPB');
      }
      if (contentCardRechazadas) {
        contentCardRechazadas.innerHTML = '';
        if (rechazadasData.length) renderPendientes(rechazadasData, 'contentCardRechazadas');
      }
      if (contentCardPospuestas) {
        contentCardPospuestas.innerHTML = '';
        if (pospuestasData.length) renderPendientes(pospuestasData, 'contentCardPospuestas');
      }
    }
    const tablaPrincipal = document.getElementById('tablaSolicitudes');
    if (tablaPrincipal && dataUsuariosSesion) {
      const rol = dataUsuariosSesion[5];
      const actionsHeader = tablaPrincipal.querySelector('thead th:last-child');
      if (actionsHeader) {
        if (rol === 'ADMIN') {
          actionsHeader.style.display = '';
        } else {
          actionsHeader.style.display = 'none';
        }
      }
      if (rol === 'JEFE') {
        tablaPrincipal.classList.add('jefe-role');
      } else {
        tablaPrincipal.classList.remove('jefe-role');
      }
      const filtroSelectTabla = document.getElementById('buscadorFiltro');
      if (filtroSelectTabla) {
        const jefaturaOption = filtroSelectTabla.querySelector('.jefatura-filtro');
        if (jefaturaOption) {
          if (rol === 'JEFE') {
            jefaturaOption.style.display = 'none';
            if (filtroSelectTabla.value === 'jefatura') {
              filtroSelectTabla.value = 'fecha';
            }
          } else {
            jefaturaOption.style.display = '';
          }
        }
      }
    }
  filterAndRenderData();
  }
  document.addEventListener('DOMContentLoaded', setupFilterListeners);

  function filtrarRepuestosPorRol(items, session) {
    const aprobados = [], pendientes = [];
    const rol = session[5];
    const jefaturasUsuario = rol === 'JEFE' ? session[6].split(',').map(j => j.trim().toLowerCase()) : [];
    const correoTecnicoLogueado = rol === 'TECNICO' ? session[3] : null; 
    items.forEach(item => {
      const estado = item.rowData[41];
      const jefSolicitud = item.rowData[2].trim().toLowerCase();
      const correoSolicitante = item.rowData[1];  
      const destino = estado === 'Autorizado' ? aprobados : pendientes;
      switch (rol) {
        case 'ADMIN':
        destino.push(item);
        break;
        case 'JEFE':
        const jefeCoincide = jefaturasUsuario.length > 0 && (
          jefaturasUsuario.length > 1
          ? jefaturasUsuario.includes(jefSolicitud)
          : jefSolicitud.includes(jefaturasUsuario[0])
        );
        if (jefeCoincide) destino.push(item);
        break;
        case 'TECNICO':
        if (correoSolicitante === correoTecnicoLogueado) destino.push(item);
        break;
      }
    });
    return { aprobados, pendientes };
  }

function renderAprobados(items) {
  const tb = document.getElementById('tablaSolicitudes');
  const template = document.getElementById('row-status-finalizado').content;
  const isAdmin = dataUsuariosSesion[5] === 'ADMIN';
  const headers = Array.from(tb.querySelectorAll('th'));
  const accionesHeaderIndex = headers.findIndex(th => th.textContent.trim() === 'Acciones');
  const cotizacionesHeaderIndex = headers.findIndex(th => th.textContent.trim() === 'Cotizaciones');

  items.forEach(item => {
    const tr = template.cloneNode(true).querySelector('tr');
    fillRow(tr, item.rowData);

    // NUEVO: Aplica color según status de compra (columna 53)
    const statusCompra = item.rowData[53]; // Status Compra
    let color = '';
    if (statusCompra) {
      // Busca el color en dataEstados por statusCompra y tipo COMPRA
      const estadoCompra = dataEstados.find(e => e[1] === statusCompra && e[2] === 'COMPRA');
      if (estadoCompra && estadoCompra[4]) {
        color = estadoCompra[4];
      }
    }
    if (color) {
      tr.style.backgroundColor = color;
    } else {
      tr.style.backgroundColor = ''; // Sin color si no hay coincidencia
    }
      const cotizacionesButton = document.createElement('button');
      cotizacionesButton.textContent = 'Ver';
      cotizacionesButton.classList.add('btn', 'btn-sm', 'btn-primary');
      cotizacionesButton.addEventListener('click', () => mostrarModalCotizacion(item));
      if (cotizacionesHeaderIndex !== -1) {
        const cotizacionesCell = tr.querySelectorAll('td')[cotizacionesHeaderIndex];
        if (cotizacionesCell) {
          cotizacionesCell.appendChild(cotizacionesButton);
           const detallesButton = document.createElement('button');
    detallesButton.textContent = 'Detalles';
    detallesButton.classList.add('btn', 'btn-sm', 'btn-secondary', 'ms-2' );
    detallesButton.addEventListener('click', () => openUnifiedModal(item, 'details'));
    cotizacionesCell.appendChild(detallesButton);
          
        } else {
          console.warn('No se encontró la celda de "Cotizaciones" en la fila.');
        }
      } else {
        console.warn('No se encontró la columna de encabezado "Cotizaciones".');
        const lastCell = tr.querySelector('td:last-child');
        if (lastCell) lastCell.appendChild(cotizacionesButton);
      }
      if (accionesHeaderIndex !== -1) {
        const accionesCell = tr.querySelectorAll('td')[accionesHeaderIndex];
        const accionesHeader = headers[accionesHeaderIndex];
        if (isAdmin) {
          if (accionesHeader) accionesHeader.style.display = '';
          if (accionesCell) {
            accionesCell.style.display = '';
            attachEditButton(accionesCell, item); // Adjunta el botón de editar a la celda de "Acciones"
          }
        } else {
          if (accionesHeader) accionesHeader.style.display = 'none';
          const accionesCells = tr.querySelectorAll('td');
          if (accionesCells[accionesHeaderIndex]) {
            accionesCells[accionesHeaderIndex].style.display = 'none';
          }
        }
      } else {
        console.warn('No se encontró la columna de encabezado "Acciones". El botón de editar podría no aparecer   correctamente.');
      }
      const tbody = tb.querySelector('tbody') || tb;
      tbody.appendChild(tr);
    });
    if (cotizacionesHeaderIndex !== -1) {
      const cotizacionesHeader = headers[cotizacionesHeaderIndex];
      if (cotizacionesHeader) cotizacionesHeader.style.display = '';
      const cotizacionesCells = Array.from(tb.querySelectorAll('tbody tr')).map(row => row.querySelectorAll('td')[cotizacionesHeaderIndex]);
      cotizacionesCells.forEach(cell => {
        if (cell) cell.style.display = '';
      });
    }
  }

  function attachEditButton(container, item) {
    const btn = document.createElement('button');
    btn.textContent = 'Editar';
    btn.classList.add('btn', 'btn-sm', 'btn-primary');
    btn.addEventListener('click', () => openUnifiedModal(item, 'edit'));
    container.appendChild(btn);
  }

  function renderPendientes(items, containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.error(`No se encontró el contenedor con el ID: ${containerId}`);
      return;
    }
    container.innerHTML = ''; 
    const cardTemplate = document.getElementById('card-pendiente-apb');
    items.forEach(item => {
      if (cardTemplate) {
        const cardClone = cardTemplate.content.cloneNode(true).firstElementChild;
        if (cardClone) {
          fillCard(cardClone, item);
          container.appendChild(cardClone);
        }
      }
    });
  }

  const tabElms = document.querySelectorAll('#statusTabs a[data-bs-toggle="tab"]');
  tabElms.forEach(tabEl => {
    tabEl.addEventListener('shown.bs.tab', () => {
      const buscadorTextoCard = tabEl.parentElement.querySelector('#buscadorTextoCard');
      const buscadorFiltroCard = tabEl.parentElement.querySelector('#buscadorFiltroCard');
      if (buscadorTextoCard) {
        buscadorTextoCard.addEventListener('input', filterAndRenderData);
      }
      if (buscadorFiltroCard) {
        buscadorFiltroCard.addEventListener('change', filterAndRenderData);
      }
    });
  });

  function fillRow(tr, rowData) {
    tr.querySelector('.p-consecutivo').textContent = rowData[64];
    tr.querySelector('.p-fecha').textContent = rowData[0];
    tr.querySelector('.p-jefatura').textContent = rowData[2];
    tr.querySelector('.p-nombre').textContent = rowData[3];
    tr.querySelector('.p-codigo').textContent = rowData[7];
    tr.querySelector('.p-detalles').textContent = rowData[8];
    tr.querySelector('.p-motivo').textContent = rowData[10];
    tr.querySelector('.p-cantidad').textContent = rowData[9];
    tr.querySelector('.p-estado').textContent = rowData[41];
    tr.querySelector('.p-status-compra').textContent = rowData[53];
    tr.querySelector('.p-tipo-repuesto').textContent = rowData[5];
    const detailsButton = tr.querySelector('.btn-details');
    if(detailsButton){
      detailsButton.addEventListener('click', () => openUnifiedModal(item, 'details'));
    }
  }
 
function openUnifiedModal(item, mode) {
    const isEditMode = mode === 'edit';
    const valoresDetalle = extraerValoresExtra(item.rowData);
    const template = document.getElementById('modal-editar-template');
    if (!template) {
      Swal.fire('Error', 'Plantilla del modal (modal-editar-template) no encontrada.', 'error');
      return;
    }
    const modalContent = template.content.cloneNode(true);
    const modalBody = modalContent.firstElementChild;
    const getModalValue = (selector) => modalBody.querySelector(selector)?.value;
    const isModalChecked = (selector) => modalBody.querySelector(selector)?.checked;
    const esTecnico = dataUsuariosSesion[5] === 'TECNICO'; 
    const esJefe = dataUsuariosSesion[5] === 'JEFE';
    const esAdmin = dataUsuariosSesion[5] === 'ADMIN';

    // OCULTAR CAMPOS SEGÚN ROL
    if (!esAdmin) {
      // Acreedor
      hideField(modalBody, '#modal-edit-campo2');
      // Grupo Compras
      hideField(modalBody, '#modal-edit-campo6');
      // Tipo de envío
      hideField(modalBody, '#modal-edit-campo13');
      // Información PA
      hideField(modalBody, '#modal-edit-campo14');
    }

    const swalOptions = {
      title: isEditMode ? 'Editar Solicitud' : 'Detalles de la Solicitud',
      width: '900px',
      html: modalBody,
      showCloseButton: true,
      showCancelButton: true,
      cancelButtonText: isEditMode ? 'Cancelar' : 'Cerrar',
      confirmButtonText: 'Guardar',
      confirmButtonColor: '#0755BA',
      showConfirmButton: isEditMode,
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {

        processField('#modal-edit-campo1', valoresDetalle.campo1, isEditMode, modalBody);
        processField('#modal-edit-campo2', valoresDetalle.campo2, isEditMode, modalBody);
        processField('#modal-edit-campo3', valoresDetalle.campo3, isEditMode, modalBody);
        if (esTecnico) {
          hideField(modalBody, '#modal-edit-campo4'); 
          const containerCampo4 = modalBody.querySelector('#modal-edit-campo4')?.closest('.col-md-4');
          if (containerCampo4) {
            containerCampo4.innerHTML = '';
            const label = document.createElement('label');
            label.textContent = 'Valor Cotización';
            label.classList.add('form-label', 'form-label-sm');
            containerCampo4.appendChild(label);
            const textDisplay = document.createElement('div');
            textDisplay.classList.add('form-control-plaintext', 'form-control-sm', 'border', 'rounded');
            textDisplay.textContent = item.rowData[47] || 'Sin información'; // Columna AV (índice 39)
            containerCampo4.appendChild(textDisplay);
          }
        } else {
          processField('#modal-edit-campo4', valoresDetalle.campo4, isEditMode, modalBody);
        }
        processField('#modal-edit-campo5', valoresDetalle.campo5, isEditMode, modalBody);
        processField('#modal-edit-campo6', valoresDetalle.campo6, isEditMode, modalBody);
        processField('#modal-edit-campo7', valoresDetalle.campo7, isEditMode, modalBody);
        processField('#modal-edit-campo8', valoresDetalle.campo8, isEditMode, modalBody);
        processField('#modal-edit-campo9', valoresDetalle.campo9, isEditMode, modalBody);
        processField('#modal-edit-campo10', valoresDetalle.campo10, isEditMode, modalBody);
        processField('#modal-edit-campo11', valoresDetalle.campo11, isEditMode, modalBody);
        processField('#modal-edit-campo12', valoresDetalle.campo12, isEditMode, modalBody);
        processField('#modal-edit-campo13', valoresDetalle.campo13, isEditMode, modalBody);
        processField('#modal-edit-campo14', valoresDetalle.campo14, isEditMode, modalBody);
        if (isEditMode) {
          const selectAcreedorInput = modalBody.querySelector('#modal-edit-campo1');
          const acreedorInput = modalBody.querySelector('#modal-edit-campo2');
          if (selectAcreedorInput) {
            poblarCampoPorTipo(selectAcreedorInput, valoresDetalle.campo1, 'ACREEDOR', dataAcreedores);
            if (acreedorInput) {
              selectAcreedorInput.addEventListener('input', function() {
                const proveedorSeleccionado = this.value;
                const proveedorEncontrado = dataAcreedores.find(fila => fila[1] === proveedorSeleccionado);
                acreedorInput.value = proveedorEncontrado ? proveedorEncontrado[3] || '' : '';
              });
              if (selectAcreedorInput.value) {
                selectAcreedorInput.dispatchEvent(new Event('input'));
              }
            }
          }
          const selectStatus = modalBody.querySelector('#modal-edit-campo9');
          if (selectStatus) poblarCampoPorTipo(selectStatus, valoresDetalle.campo9, 'COMPRA', dataEstados);
          const selectMoneda = modalBody.querySelector('#modal-edit-campo4');
          if (selectMoneda) poblarCampoPorTipo(selectMoneda, valoresDetalle.campo4, 'MONEDA', dataEstados);
          const selectPlataforma = modalBody.querySelector('#modal-edit-campo13');
          if (selectPlataforma) poblarCampoPorTipo(selectPlataforma, valoresDetalle.campo13, 'PLATAFORMA', dataEstados);
          const selectGrupo = modalBody.querySelector('#modal-edit-campo6');
          if (selectGrupo) poblarCampoPorTipo(selectGrupo, valoresDetalle.campo6, 'GRUPO', dataEstados);
        } else if (esTecnico) {
  hideField(modalBody, '#modal-edit-campo2');
  // NO ocultes toda la sección, solo los campos que no debe ver el técnico.
  // Si quieres ocultar solo campos específicos, usa:
  // hideField(modalBody, '#modal-edit-campo6'); // Grupo Compras
  // hideField(modalBody, '#modal-edit-campo13'); // Tipo de envío
  // hideField(modalBody, '#modal-edit-campo14'); // Información PA
} else {
          const selectAcreedorInput = modalBody.querySelector('#modal-edit-campo1');
          const acreedorDisplayDiv = modalBody.querySelector('#modal-edit-campo2');
          if (selectAcreedorInput && acreedorDisplayDiv) {
            const proveedorSeleccionado = selectAcreedorInput.textContent;
            const proveedorEncontrado = dataAcreedores.find(fila => fila[1] === proveedorSeleccionado);
          }
        }
        const cancelButton = Swal.getCancelButton();
        if (cancelButton) {
          cancelButton.textContent = isEditMode ? 'Cancelar' : 'Cerrar';
        }
      },
      preConfirm: isEditMode ? () => {
        return {
          campo1: getModalValue('#modal-edit-campo1'),
          campo2: getModalValue('#modal-edit-campo2'),
          campo3: getModalValue('#modal-edit-campo3'),
          campo4: getModalValue('#modal-edit-campo4'),
          campo5: getModalValue('#modal-edit-campo5'),
          campo6: getModalValue('#modal-edit-campo6'),
          campo7: getModalValue('#modal-edit-campo7'),
          campo8: getModalValue('#modal-edit-campo8'),
          campo9: getModalValue('#modal-edit-campo9'),
          campo10: getModalValue('#modal-edit-campo10'),
          campo11: getModalValue('#modal-edit-campo11'),
          campo12: getModalValue('#modal-edit-campo12'),
          campo13: getModalValue('#modal-edit-campo13'),
          campo14: isModalChecked('#modal-edit-campo14'),
        };
      } : undefined,
    };
    Swal.fire(swalOptions).then(result => {
      if (isEditMode && result.isConfirmed) {
        startSpinner();
        google.script.run.withSuccessHandler(() => {
          stopSpinner();
          actualizar();
        })
        .updateAdditionalData(item.sheetRow, result.value);
      }
    });
  }

 function hideField(modalBody, selector) {
  const element = modalBody.querySelector(selector);
  if (element) {
    // Oculta el contenedor padre .col-md-4 si existe, si no, oculta el elemento
    const colContainer = element.closest('.col-md-4');
    if (colContainer) {
      colContainer.style.display = 'none';
    } else {
      element.style.display = 'none';
    }
  }
}
function processField(selector, value, isEditMode, modalBody) {
  const container = modalBody.querySelector(selector)?.closest('.col-md-4');
  const label = container?.querySelector('label');
  if (!isEditMode) {
    if (container) {
      container.innerHTML = '';
      if (label) {
        const labelClone = label.cloneNode(true);
        container.appendChild(labelClone);
      }
      const textDisplay = document.createElement('div');
      textDisplay.classList.add('form-control-plaintext', 'form-control-sm', 'border', 'rounded');
      if (selector.includes('#modal-edit-campo14')) {
        textDisplay.textContent = value ? 'Sí' : 'No';
        textDisplay.classList.add('text-center');
        container.classList.add('d-flex', 'flex-column', 'align-items-center');
        if (label) label.classList.add('text-center', 'mb-1');
      } else {
        // Si value está vacío, muestra string vacío
        textDisplay.textContent = value ? value : '';
      }
      container.appendChild(textDisplay);
    }
  } else {
    const inputField = container?.querySelector('input, select, textarea');
    const checkboxContainer = container?.querySelector('.form-check');
    if (inputField) {
      if (inputField.tagName === 'SELECT') {
        inputField.value = value || '';
      } else if (inputField.tagName === 'TEXTAREA') {
        inputField.textContent = value || '';
      } else {
        inputField.value = value || '';
      }
      inputField.removeAttribute('readonly');
      inputField.removeAttribute('disabled');
      inputField.classList.remove('form-control-plaintext');
      inputField.style.cursor = '';
    } else if (checkboxContainer) {
      const checkboxInput = checkboxContainer.querySelector('input[type="checkbox"]');
      if (checkboxInput) {
        checkboxInput.checked = value === true || String(value).toLowerCase() === 'true';
        checkboxInput.removeAttribute('disabled');
        checkboxInput.style.pointerEvents = '';
      }
      checkboxContainer.style.display = '';
    }
  }
}

  function extraerValoresExtra(row) {
    const raw7 = row[51];
    const raw8 = row[52];
    const date7 = convertirFecha(raw7);
    const date8 = convertirFecha(raw8);
    const cotizacionLinksString = row[36];
    let enlaceCotizacionArray = [];

    if (cotizacionLinksString) {
      enlaceCotizacionArray = String(cotizacionLinksString).split(',')
      .map(link => link.trim())
      .filter(link => link !== '');
    }
    return {
      campo1: row[42] || '',
      campo2: row[43] || '',
      campo3: row[44] || '',
      campo4: row[45] || '',
      campo5: row[48] || '',
      campo6: row[50] || '',
      campo7: date7 ? date7.toISOString().split('T')[0] : '',
      campo8: date8 ? date8.toISOString().split('T')[0] : '',
      campo9: row[53] || '',
      campo10: row[54] || '',
      campo11: row[55] || '',
      campo12: row[56] || '',
      campo13: row[58] || '',
      campo14: row[59] === true || String(row[59]).toLowerCase() === 'true',
      enlaceCotizacion: enlaceCotizacionArray
    };
  }

function fillCard(card, item) {
  const r = item.rowData;
  const esJefe = dataUsuariosSesion && dataUsuariosSesion[5] === 'JEFE';
  card.querySelector('.consecutivo_apb').textContent = r[64] || '';
  card.querySelector('.fecha_apb').textContent = r[0] || '';
  card.querySelector('.nombreMaterial_apb').textContent = r[8] || '';
  card.querySelector('.codigo_apb').textContent = r[7] || '';
  card.querySelector('.cantidades_apb').textContent = r[9] || '';
  card.querySelector('.usuario_apb').textContent = r[3] || '';
  // NUEVO: Mostrar equipo en el que se va a utilizar
  const equipoElem = card.querySelector('.equipo_apb');
    const jefaturaInfo = card.querySelector('.jefatura-info');
    const motivoInfo = card.querySelector('.motivo-info');
    const motivoValue = card.querySelector('.motivo_apb');
    const jefaturaValue = card.querySelector('.jefatura_apb');
      if (equipoElem) equipoElem.textContent = r[11] || ''; 

    if (esJefe) {
      if (jefaturaInfo) jefaturaInfo.classList.add('d-none');
      if (motivoInfo) motivoInfo.classList.remove('d-none');
      if (motivoValue) motivoValue.textContent = r[10] || '';
    } else {
      if (jefaturaInfo) jefaturaInfo.classList.remove('d-none');
      if (motivoInfo) motivoInfo.classList.add('d-none');
      if (jefaturaValue) jefaturaValue.textContent = r[2] || '';
    }
    const estadoValorElement = card.querySelector('.estado-valor');
    if (estadoValorElement) {
      estadoValorElement.textContent = r[41] || '';
    }
    aplicarColorEstado(card, r[41], dataEstados);
    configurarSelectEstado(card, r, item.sheetRow);
    const isAdmin = dataUsuariosSesion[5] === 'ADMIN';
    const editButton = card.querySelector('.btn-editar');
    const detailsButton = card.querySelector('.btn-detalles');
    const cotizacionesButton = card.querySelector('.btn-cotizaciones');
    if (cotizacionesButton) {
      if (esJefe) {
        cotizacionesButton.style.display = 'none';
      } else {
        cotizacionesButton.style.display = ''; // Asegurar que se muestre para otros roles
        cotizacionesButton.addEventListener('click', () => mostrarModalCotizacion(item));
      }
    }
    if (editButton) {
      if (isAdmin) {
        editButton.style.display = '';
        editButton.addEventListener('click', () => openUnifiedModal(item, 'edit'));
      } else {
        editButton.style.display = 'none';
      }
    }
    if (detailsButton) {
      detailsButton.style.display = '';
      detailsButton.addEventListener('click', () => openUnifiedModal(item, 'details'));
    }
    card.setAttribute('data-sheet-row', item.sheetRow);
  }

  const displayCotizationLinks = (linksArray, containerElement) => {
    containerElement.innerHTML = ''; 
    if (!linksArray || linksArray.length === 0) {
      containerElement.textContent = 'Sin cotización(es) adjunta(s)';
      return;
    }
    linksArray.forEach((link, index) => {
      const linkElement = document.createElement('div');
      const linkText = `Cotización ${index + 1}`;
      linkElement.innerHTML = `<a href="${link}" target="_blank">${linkText}</a>`;
      containerElement.appendChild(linkElement);
    });
  };

  function mostrarModalCotizacion(item) {
    const modalCotizacionTemplate = document.getElementById('modal-cotizacion-template');
    if (!modalCotizacionTemplate) {
      Swal.fire('Error', 'Plantilla del modal de cotización no encontrada.', 'error');
      return;
    }
    const modalContent = modalCotizacionTemplate.content.cloneNode(true);
    const modalElement = modalContent.querySelector('#modalCotizacion');
    const modalBody = modalElement.querySelector('#modal-cotizacion-body');
    const cotizacionLinksString = item.rowData[36];
    const enlacesArray = String(cotizacionLinksString || '').split(',').map(link => link.trim()).filter(link => link !== '');
    modalBody.innerHTML = `
      <div>
        <h5>Cotizaciones Adjuntas:</h5>
        <div id="cotizacion-links-container-modal"></div>
          <hr>
          <h5>Subir Nueva Cotización:</h5>
            <div class="mb-3">
              <input type="file" class="form-control form-control-sm" id="modal-upload-cotizacion-file" multiple>
            </div>
          <button type="button" class="btn btn-primary btn-sm rounded-4" id="modal-upload-cotizacion-btn-modal">Subir Cotizaciones</button>
        <div id="upload-status-modal" class="mt-2"></div>
      </div>
    `;

    const cotizacionLinksContainerModal = modalBody.querySelector('#cotizacion-links-container-modal');
    displayCotizationLinks(enlacesArray, cotizacionLinksContainerModal);
    const fileInputModal = modalBody.querySelector('#modal-upload-cotizacion-file');
    const uploadButtonModal = modalBody.querySelector('#modal-upload-cotizacion-btn-modal');
    const uploadStatusModal = modalBody.querySelector('#upload-status-modal');
    uploadButtonModal.addEventListener('click', async function() {
      const files = fileInputModal.files;
      if (!files || files.length === 0) {
        Swal.fire('Atención', 'Por favor, selecciona uno o más archivos para subir.', 'warning');
        return;
      }
      const fileInfoArray = [];
      const readPromises = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        readPromises.push(new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve({
            dataUrl: e.target.result,
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream'
          });
          reader.readAsDataURL(file);
        }));
      }
      const results = await Promise.all(readPromises);
      const successfulReads = results.filter(result => result !== null);
      if (successfulReads.length === 0) {
        Swal.fire('Atención', 'Ningún archivo pudo ser leído correctamente para subir.', 'warning');
        return;
      }
      Swal.fire({
        title: `Subiendo ${successfulReads.length} archivo(s)...`,
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });
      google.script.run.withSuccessHandler(function(response) {
        Swal.close();
        if (response.success) {
          if (cotizacionLinksContainerModal && response.links) {
            displayCotizationLinks(response.links, cotizacionLinksContainerModal);
              const cardElement = document.querySelector(`[data-sheet-row="${item.sheetRow}"]`);
              if (cardElement) {
                const r = item.rowData;
                r[36] = response.links.join(',');
                const cotizacionesButton = cardElement.querySelector('.btn-cotizaciones');
                if (cotizacionesButton) {
                  cotizacionesButton.removeEventListener('click', () => mostrarModalCotizacion(item));
                  cotizacionesButton.addEventListener('click', () => mostrarModalCotizacion(item));
                }
              }
          }
        fileInputModal.value = '';
        uploadStatusModal.textContent = 'Archivos subidos correctamente.';
        uploadStatusModal.className = 'text-success mt-2';
        } else {
          Swal.fire('Error', response.message || 'Error al guardar el(los) archivo(s).', 'error');
          uploadStatusModal.textContent = 'Error al subir los archivos.';
          uploadStatusModal.className = 'text-danger mt-2';
        }
      }).uploadMultipleCotizaciones(item.sheetRow, successfulReads);
    });
    const modalBootstrap = new bootstrap.Modal(modalElement);
    modalBootstrap.show();
    
  }

  function aplicarColorEstado(fragment, estado, dataEstados) {
    const card = fragment.querySelector('.custom-card');
    if (card) {
      const estadoEncontrado = dataEstados.find(item => item[1] === estado && item[2] === 'APROBACION');
      if (estadoEncontrado && estadoEncontrado[4]) {
        card.style.backgroundColor = estadoEncontrado[4];
      }
    }
  }

  function configurarSelectEstado(fragment, rowData, sheetRow) {
    const div = fragment.querySelector('.input-group');
    const select = div.querySelector('select');
    const estadoActual = rowData[41];
    const cantidadSolicitada = rowData[9];
    const imputacionCompra = rowData[28];

    if (['ADMIN','JEFE'].includes(dataUsuariosSesion[5])) {
      poblarCampoPorTipo(select, estadoActual, 'APROBACION', dataEstados);
      select.addEventListener('focus', () => select.dataset.previous = select.value);
      select.addEventListener('change', e => confirmEstadoChange(e, sheetRow, estadoActual, cantidadSolicitada, imputacionCompra, rowData));
    } else {
      div.innerHTML = `<span class="status_apb fw-semibold fs-6 me-2">Estado:</span> ${estadoActual}`;
      const selectToRemove = div.querySelector('select');
      if (selectToRemove) {
        selectToRemove.remove();
      }
    }
  }


  function confirmEstadoChange(event, sheetRow, prev, cantidadSolicitada, imputacionCompra, rowData) {
    const nuevo = event.target.value;
    Swal.fire({
    html: `
        <p>¿Está seguro de cambiar estado a <b>${nuevo}</b>?</p>
        <div style="margin-bottom: 5px;">
          <input id="swal-input1" class="swal2-input" placeholder="Comentarios">
        </div>
        ${nuevo !== 'Rechazada' && nuevo !== 'Pospuesto' ? `
        <p style="margin-bottom: 5px;">Cantidad Solicitada: <b>${cantidadSolicitada}</b></p>
        <div style="margin-bottom: 10px;">
          <input id="swal-cantidad-final" class="swal2-input" type="number" value="${cantidadSolicitada}" placeholder="Cantidad aprobada">
        </div>
        ` : ''}
       :

    ${nuevo !== 'Rechazada' && nuevo !== 'Pospuesto' ? `
      <p style="margin-bottom: 5px;">Cantidad Solicitada: <b>${cantidadSolicitada}</b></p>
      <div style="margin-bottom: 10px;">
        <input id="swal-cantidad-final" class="swal2-input" type="number" value="${cantidadSolicitada}" placeholder="Cantidad aprobada">
      </div>
      <div style="display: flex; justify-content: center; gap: 20px; margin-bottom: 10px;">
        <div style="flex: 1; max-width: 250px;">
          <label>Criticidad</label>
          <select id="swal-criticidad" class="swal2-select" style="width: 100%;">
            <option value="" disabled selected>Seleccione...</option>
            <option>Alta</option>
            <option>Media</option>
            <option>Baja</option>
          </select>
        </div>
        <div style="flex: 1; max-width: 250px;">
          <label>Imputación</label>
          <select id="swal-imputacion-select" class="swal2-select" style="width: 100%;">
            <option value="" disabled selected>Seleccione una opción...</option>
          </select>
        </div>
      </div>
      <div id="orden-mtto-modal-container" style="display:none; margin-bottom: 10px;">
        <label style="font-weight:bold;">ORDEN DE MTTO / CAPEX / MRP:</label>
        <input id="swal-orden-mtto" class="swal2-input" type="text" style="width: 100%;"/>
      </div>
    ` : ''}
  `,
    width: '700px', 
    didOpen: () => {
      const imputacionSelect = document.getElementById('swal-imputacion-select');
      const capexExtraFieldContainer = document.getElementById('capex-extra-field-container');
      const capexExtraSelect = document.getElementById('swal-capex-extra-select');
      const ordenCapexContainer = document.getElementById('orden-capex-container');
      const swalOrdenCapexInput = document.getElementById('swal-orden-capex');
      const ordenesCapexMapping = ORDEN_CAPEX_MAPEO; 
  const ordenMttoContainer = document.getElementById('orden-mtto-modal-container');
  const ordenMttoInput = document.getElementById('swal-orden-mtto');
  const estadosMostrar = [
    'autorizado',
    'no autorizado por cotización',
    'autorizado parcial'
  ];
  if (estadosMostrar.includes(nuevo.toLowerCase())) {
    if (ordenMttoContainer) ordenMttoContainer.style.display = 'block';
    if (ordenMttoInput) ordenMttoInput.value = rowData[29] || '';
  } else {
    if (ordenMttoContainer) ordenMttoContainer.style.display = 'none';
  }
      if (imputacionSelect) {
        poblarCampoPorTipo(imputacionSelect, imputacionCompra, 'IMPUTACION', dataFormulario);
        // ...existing code...
if (capexExtraSelect) {
  const capexActualValueFromRow = rowData[29] || '';
  // Si la imputación es CAPEX o SERVICIOS PUBLICOS, poblar con las opciones de CAPEX
  if (imputacionCompra === 'Servicio Publico' || imputacionCompra === 'SERVICIOS PUBLICOS') {
    poblarCampoPorTipo(capexExtraSelect, capexActualValueFromRow, 'Servicio Publico', dataFormulario);
  } else {
    poblarCampoPorTipo(capexExtraSelect, capexActualValueFromRow, 'SERVICIOS PUBLICOS', dataFormulario);
  }
  capexExtraSelect.addEventListener('change', (e) => {
    const selectedType = e.target.value;
    const orden = ordenesCapexMapping[selectedType];
    if (orden) {
      swalOrdenCapexInput.value = orden;
      ordenCapexContainer.style.display = 'block';
    } else {
      swalOrdenCapexInput.value = '';
      ordenCapexContainer.style.display = 'none';
    }
  });
  if ((imputacionCompra === 'CAPEX' || imputacionCompra === 'SERVICIOS PUBLICOS') && capexActualValueFromRow && ordenesCapexMapping[capexActualValueFromRow]) {
    swalOrdenCapexInput.value = ordenesCapexMapping[capexActualValueFromRow];
    ordenCapexContainer.style.display = 'block';
  }
}
// ...existing code...ing code...
// ...existing code...
const toggleCapexFields = () => {
  // Mostrar el campo si es CAPEX o SERVICIOS PUBLICOS
  if (imputacionSelect.value === 'CAPEX' || imputacionSelect.value === 'SERVICIOS PUBLICOS') {
    capexExtraFieldContainer.style.display = 'block';
    // SIEMPRE poblar con las opciones de CAPEX
    poblarCampoPorTipo(capexExtraSelect, capexExtraSelect.value, 'Servicio Publico', dataFormulario);
    // Opcional: Si quieres que se seleccione el primer valor por defecto
    if (!capexExtraSelect.value && capexExtraSelect.options.length > 0) {
      capexExtraSelect.selectedIndex = 0;
    }
    // Mostrar orden si corresponde
    const currentCapexType = capexExtraSelect.value;
    if (currentCapexType && ordenesCapexMapping[currentCapexType]) {
      swalOrdenCapexInput.value = ordenesCapexMapping[currentCapexType];
      ordenCapexContainer.style.display = 'block';
    } else {
      ordenCapexContainer.style.display = 'none';
      swalOrdenCapexInput.value = '';
    }
  } else {
    capexExtraFieldContainer.style.display = 'none';
    ordenCapexContainer.style.display = 'none';
    if (capexExtraSelect) {
      capexExtraSelect.value = '';
    }
    if (swalOrdenCapexInput) {
      swalOrdenCapexInput.value = '';
    }
  }
};
// ...existing code...
// ...existing code...
        toggleCapexFields();
        imputacionSelect.addEventListener('change', toggleCapexFields);
      }
    },
    showCancelButton: true,
    confirmButtonText: 'Confirmar',
    confirmButtonColor: '#0755BA',
    preConfirm: () => {
      const observaciones = document.getElementById('swal-input1').value || '';
      const criticidad = document.getElementById('swal-criticidad')?.value || '';
      const cantidadFinal = document.getElementById('swal-cantidad-final')?.value || cantidadSolicitada;
      const nuevaImputacion = document.getElementById('swal-imputacion-select')?.value || '';
      const ordenMtto = document.getElementById('swal-orden-mtto')?.value || '';
      const nuevoTipoCapex = document.getElementById('swal-capex-extra-select')?.value || '';
      const ordenCapexParaGuardar = nuevaImputacion === 'CAPEX' && nuevoTipoCapex
      ? (ORDEN_CAPEX_MAPEO[nuevoTipoCapex] || ''): '';
      return { observaciones, criticidad, cantidadFinal, nuevaImputacion, nuevoTipoCapex, ordenCapexParaGuardar, ordenMtto  };
    }
    }).then(res => {
      if (res.isConfirmed) {
        startSpinner();
        google.script.run.withSuccessHandler(() => {
          stopSpinner();
          const card = event.target.closest('.custom-card');
          const estadoSpan = card.querySelector('.status_apb + span') || card.querySelector('.input-group > span:last-child');
          if (estadoSpan) {
            estadoSpan.textContent = `Estado: ${nuevo}`;
          }
          const contenedorPorAprobar = document.getElementById('contentCardAPB');
          const contenedorRechazadas = document.getElementById('contentCardRechazadas');
          const contenedorPospuestas = document.getElementById('contentCardPospuestas');
          if (nuevo === 'Rechazada' && contenedorRechazadas) {
            contenedorRechazadas.appendChild(card);
          } else if (nuevo === 'Pospuesto' && contenedorPospuestas) {
            contenedorPospuestas.appendChild(card);
          } else if (['Pendiente Autorización', 'No Autorizado por Cotización', 'Autorizado Parcial'].includes(nuevo) && contenedorPorAprobar) {
            contenedorPorAprobar.appendChild(card);
          }
          actualizar(); 
         google.script.run.updateEstados(
  sheetRow,
  nuevo, 
  res.value.observaciones,
  dataUsuariosSesion[2] || '',
  res.value.criticidad,
  dataUsuariosSesion[5] || '',
  res.value.nuevaImputacion,
  res.value.nuevoTipoCapex,
  res.value.ordenMtto // <-- ¡Agrega esto!
);
        })
        .withFailureHandler((error) => {
          stopSpinner();
          swal_alert('Error', 'No se pudo actualizar el estado.', 'error');
        })
        .updateCantidadFinal(sheetRow, res.value.cantidadFinal);
      } else {
        event.target.value = event.target.dataset.previous || prev;
        swal_alert('', 'Cambio de estado cancelado', 'info');
      }
    });
  }


function renderInfoEstadosGestionModal() {
  google.script.run.withSuccessHandler(function(estadosCompra) {
    const tbody = document.getElementById('tbody-info-estados-gestion');
    if (!tbody) return;
    tbody.innerHTML = '';
    estadosCompra.forEach(estado => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${estado[1]}</td>
        <td>${estado[3]}</td>
        <td>
          <span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:${estado[4] || '#eee'};border:1px solid #aaa;"></span>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }).getEstadosCompra();
}


document.getElementById('btnInfoEstadosGestion').addEventListener('click', function() {
  renderInfoEstadosGestionModal();
  var modal = new bootstrap.Modal(document.getElementById('modalInfoEstadosGestion'));
  modal.show();
});
// ...existing code...




window.dataEstados = [
  ['1_COM', 'Pendiente Gestión de Confiabilidad', 'COMPRA', 'Sin gestión por Equipo confiabilidad', '#E3E3E3'],
  ['2_COM', 'Proceso de Cotización', 'COMPRA', 'Se esta cotizando componente', '#BFD5FF'],
  ['3_COM', 'Revision Tecnica Cotización', 'COMPRA', 'Tecnico debe revisar y aprobar caracteristicas tecnicas de la cotizacion ( Via correo)', '#EBCED9'],
  ['4_COM', 'Comite de Compras', 'COMPRA', 'Jefe revisa valor e imputación para continuar compra', '#FCE1E1'],
  ['5_COM', 'Validación Solicitante y Jefe', 'COMPRA', 'Revision de datos (codigos, unidades en inventario y cantidades a comprar)', '#9C9C9C'],
  ['6_COM', 'Crear Solped', 'COMPRA', 'Aprobado para crear solped', '#FFF1C9'],
  ['7_COM', 'Gestión Comprador Nutresa', 'COMPRA', 'Creacion de la orden', '#FFE1C9'],
  ['8_COM', 'En Proceso de Entrega', 'COMPRA', 'Componente en entrega', '#D7D0F2'],
  ['9_COM', 'En Gestión Cargo', 'COMPRA', 'Importación en nacionalizacion', '#D3D6ED'],
  ['10_COM', 'Almacén', 'COMPRA', 'Componente en almacen Doria', '#D6EDD3'],
  ['11_COM', 'Consumido', 'COMPRA', 'Componente retirado y utilizado', '#D3E7ED'],
  ['12_COM', 'Pospuesto', 'COMPRA', 'Planeación presupuesto - intervención', '#FAF8CA'],
  ['12_COM', 'Rechazado', 'COMPRA', 'No se requiere esta compra', '#FACACA']
];

// ...existing code...
