  function getDataSheets() {
    var data_users = sheet_usuarios.getDataRange().getDisplayValues();
    data_users.shift();

    var data_repuestos = sheet_respuestos.getDataRange().getDisplayValues();
    data_repuestos.shift();

    var data_estados = sheet_estados.getDataRange().getDisplayValues();
    data_estados.shift();

    var data_materiales = sheet_materiales.getDataRange().getDisplayValues();
    data_materiales.shift();

    var data_correos = sheet_correos.getDataRange().getDisplayValues();
    data_correos.shift();

    var data_formulario = sheet_formulario.getDataRange().getDisplayValues();
    data_formulario.shift();

    var data_acreedores = sheet_acreedores.getDataRange().getDisplayValues();
    data_acreedores.shift();

    let dataRepuestosConIndex = data_repuestos.map((row, index) => {
      return {
        rowData: row,
        sheetRow: index + 2
      };
    });
    return {
      info_usuarios: data_users,
      repuestos: dataRepuestosConIndex,
      estados: data_estados,
      materiales: data_materiales,
      correos: data_correos,
      formulario: data_formulario,
      acreedores: data_acreedores
    };
  }

  function getNextSequenceNumber() {
    const sheet = sheet_respuestos;
    const sequenceColumnIndex = 64;
    const lastRow = sheet.getLastRow();

    if (lastRow < 2) {
      return 1;
    }

    const sequenceColumnDataRange = sheet.getRange(2, sequenceColumnIndex + 1, lastRow - 1, 1);
    const sequenceColumnData = sequenceColumnDataRange.getValues();
    let lastSequenceNumber = 0;

    if (sequenceColumnData && sequenceColumnData.length > 0) {
      lastSequenceNumber = sequenceColumnData.flat().reduce((max, current) => {
        const num = parseInt(current, 10);
        return !isNaN(num) ? Math.max(max, num) : max;
      }, 0);
    }
    return lastSequenceNumber + 1;
  }

  function guardar(formDataOrdered, infoCotizacion, infoObservaciones, rolUsuario) {
    const sheetRespuestos = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("SOLICITUD_DE_REPUESTOS");
    const sheetUsuarios = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("MAESTRA_USUARIOS");
    const timestamp = new Date();
    let linkCotizacion = infoCotizacion?.dataUrl ? guardarArchivoEnDrive(infoCotizacion, folderDriveCotizaciones) : "";
    let linkObservaciones = infoObservaciones?.dataUrl ? guardarArchivoEnDrive(infoObservaciones, folderDriveObservaciones) : "";

    const nextSequence = getNextSequenceNumber();
    const totalColumnsInRow = 65;
    const fila = new Array(totalColumnsInRow).fill("");

    fila[0] = timestamp;
    const startCol = 1;
    const lastBeforeAB = 25;
    formDataOrdered.forEach((valor, i) => {
      const colIdx = startCol + i + (i >= lastBeforeAB ? 1 : 0);
      fila[colIdx] = valor;
    });
  
    fila[27] = linkObservaciones;
    fila[36] = linkCotizacion;
    fila[41] = "Pendiente Autorización";
    fila[64] = nextSequence;

    const targetRow = getFirstEmptyRow(sheetRespuestos);
    if (targetRow > sheetRespuestos.getMaxRows()) sheetRespuestos.insertRowAfter(sheetRespuestos.getMaxRows());
    sheetRespuestos
    .getRange(targetRow, 1, 1, fila.length)
    .setValues([fila]);

    let tipoSolicitud;
    if (fila[53] !== "") {
      tipoSolicitud = "COMPRA";
    } else if (fila[41] !== "") {
      tipoSolicitud = "APROBACION";
    } else {
      tipoSolicitud = "DESCONOCIDO";
    }

    const correoSolicitante = fila[1];
    const codigo = fila[7];
    const nombre = fila[8];
    const cantidad = fila[9];
    const comentariosGenerales = fila[27] || linkObservaciones;
    const estadoDeCompraBB = fila[53];
    const comentarioDeValidacionBC = fila[54];
    const jefaturaTecnico = fila[2];
    let correoJefeDestinatario;
    const dataUsuarios = sheetUsuarios.getDataRange().getValues();
    const headerUsuarios = dataUsuarios[0];
    const jefaturaColIndexUsuarios = headerUsuarios.indexOf("Jefatura");
    const correoColIndexUsuarios = headerUsuarios.indexOf("Correo");
    const rolColIndexUsuarios = headerUsuarios.indexOf("Rol");

    if (jefaturaTecnico && jefaturaColIndexUsuarios !== -1 && correoColIndexUsuarios !== -1 && rolColIndexUsuarios !== -1) {
      for (let i = 1; i < dataUsuarios.length; i++) {
        const rowUsuario = dataUsuarios[i];
        const jefaturasJefe = rowUsuario[jefaturaColIndexUsuarios];
        const correoJefe = rowUsuario[correoColIndexUsuarios];
        const rolUsuarioHoja = rowUsuario[rolColIndexUsuarios]; // ¡Aquí está la variable correctamente definida!

        if (rolUsuarioHoja && rolUsuarioHoja.trim().toUpperCase() === "JEFE" && jefaturasJefe && jefaturasJefe.split(',').map(j => j.trim()).includes(jefaturaTecnico.trim())) {
          correoJefeDestinatario = correoJefe;
          break;
        }
      }
    }

    let correoAdminFijo = "";
    for (let i = 1; i < dataUsuarios.length; i++) {
      const rowUsuario = dataUsuarios[i];
      const rolUsuarioHoja = rowUsuario[rolColIndexUsuarios];
      if (rolUsuarioHoja && rolUsuarioHoja.trim().toUpperCase() === "ADMIN") {
        correoAdminFijo = rowUsuario[correoColIndexUsuarios];
        break;
      }
    }

    const formDataForEmail = {
      estadoAP: fila[41],
      estadoDeCompraBB: fila[53],
      correoSolicitante: correoSolicitante,
      correoJefe: correoJefeDestinatario,
      codigo: codigo,
      nombre: nombre,
      cantidad: cantidad,
      comentarios: comentariosGenerales, // Nombre de propiedad consistente con enviarCorreoSegunEstado
      comentarioValidacionSolicitanteJefe: comentarioDeValidacionBC,
      tipo: tipoSolicitud,
      rol: rolUsuario,
      correoAdmin: correoAdminFijo
    };

    if (formDataForEmail.estadoAP === 'Pendiente Autorización' && formDataForEmail.correoJefe) {
      enviarCorreoSegunEstado(formDataForEmail);
    } else if (formDataForEmail.estadoAP === 'Pendiente Autorización' && !formDataForEmail.correoJefe) {
      Logger.log(`No se encontró un jefe válido para la jefatura: ${jefaturaTecnico}. No se envió correo de "Pendiente Autorización".`);
    }
    return {
      success: true,
      message: "Solicitud guardada con éxito.",
      sequence: nextSequence
    };
  }

function updateEstados(rowId, nuevoEstado, observaciones, authorizedName, criticidad, rolUsuario, nuevaImputacion, nuevoTipoCapex, ordenMtto) {
  const sheet = sheet_respuestos;
  sheet.getRange(rowId, 42).setValue(nuevoEstado);         // Estado (AP)
  sheet.getRange(rowId, 38).setValue(authorizedName);      // Autorizador
  sheet.getRange(rowId, 39).setValue(criticidad);          // Criticidad
  const fecha = new Date();
  sheet.getRange(rowId, 40).setValue(fecha);               // Fecha
  sheet.getRange(rowId, 41).setValue(observaciones);       // Observaciones
  sheet.getRange(rowId, 29).setValue(nuevaImputacion);     // Imputación
  sheet.getRange(rowId, 30).setValue(nuevoTipoCapex);      // Tipo CAPEX
  sheet.getRange(rowId, 30).setValue(ordenMtto);           // Orden de mtto / CAPEX / MRP (columna AD)

  // Si el estado es Autorizado o Autorizado Parcial, actualiza columna BB si está vacía
  const targetColumnBBIndex = 53; // Columna BB (índice 53, 0-based)
  const targetColumnBB = targetColumnBBIndex + 1; // 1-based index for getRange (54)
  if (nuevoEstado === "Autorizado" || nuevoEstado === "Autorizado Parcial") {
    const currentBBValue = sheet.getRange(rowId, targetColumnBB).getValue();
    if (!currentBBValue || String(currentBBValue).trim() === "") {
      sheet.getRange(rowId, targetColumnBB).setValue("Pendiente Gestión de Confiabilidad");
    }
  }

  // Enviar correo según el estado
  const rowValues = sheet.getRange(rowId, 1, 1, sheet.getLastColumn()).getValues()[0];
  let tipoSolicitud;
  if (rowValues[53] !== "") {
    tipoSolicitud = "COMPRA";
  } else if (rowValues[41] !== "") {
    tipoSolicitud = "APROBACION";
  } else {
    tipoSolicitud = "DESCONOCIDO";
  }
  if (nuevoEstado === "Autorizado Parcial") {
    tipoSolicitud = "APROBACION";
  }

  const comentariosGenerales = observaciones || "";
  const estadoDeCompraBB = rowValues[53];
  const comentarioDeValidacionBC = rowValues[54];
  const correoSolicitante = rowValues[1];
  const jefaturaTecnico = rowValues[2];
  const codigo = rowValues[7];
  const nombre = rowValues[8];
  const cantidad = rowValues[9];
  let correoJefeDestinatario;
  const dataUsuarios = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("MAESTRA_USUARIOS").getDataRange().getValues();
  const headerUsuarios = dataUsuarios[0];
  const jefaturaColIndexUsuarios = headerUsuarios.indexOf("Jefatura");
  const correoColIndexUsuarios = headerUsuarios.indexOf("Correo");
  const rolColIndexUsuarios = headerUsuarios.indexOf("Rol");

  if (jefaturaTecnico && jefaturaColIndexUsuarios !== -1 && correoColIndexUsuarios !== -1 && rolColIndexUsuarios !== -1) {
    for (let i = 1; i < dataUsuarios.length; i++) {
      const rowUsuario = dataUsuarios[i];
      const jefaturasJefe = rowUsuario[jefaturaColIndexUsuarios];
      const correoJefe = rowUsuario[correoColIndexUsuarios];
      const rolUsuarioHoja = rowUsuario[rolColIndexUsuarios];

      if (rolUsuarioHoja && rolUsuarioHoja.trim().toUpperCase() === "JEFE" && jefaturasJefe && jefaturasJefe.split(',').map(j => j.trim()).includes(jefaturaTecnico.trim())) {
        correoJefeDestinatario = correoJefe;
        break;
      }
    }
  }
  let correoAdminFijo = "";
  for (let i = 1; i < dataUsuarios.length; i++) {
    const rowUsuario = dataUsuarios[i];
    const rolUsuarioHoja = rowUsuario[rolColIndexUsuarios];
    if (rolUsuarioHoja && rolUsuarioHoja.trim().toUpperCase() === "ADMIN") {
      correoAdminFijo = rowUsuario[correoColIndexUsuarios];
      break;
    }
  }

  const formData = {
    estadoAP: nuevoEstado,
    codigo: codigo,
    nombre: nombre,
    cantidad: cantidad,
    comentarios: comentariosGenerales,
    comentarioValidacionSolicitanteJefe: comentarioDeValidacionBC,
    estadoDeCompraBB: estadoDeCompraBB,
    tipo: tipoSolicitud,
    correoSolicitante: correoSolicitante,
    correoJefe: correoJefeDestinatario,
    rol: rolUsuario,
    correoAdmin: correoAdminFijo
  };
  enviarCorreoSegunEstado(formData);
  SpreadsheetApp.flush();
  return "Actualizado correctamente";
}

  function guardarArchivoEnDrive(fileInfo, folderId) {
    try {
      const folder = DriveApp.getFolderById(folderId);
      const blob = Utilities.newBlob(
        Utilities.base64Decode(fileInfo.dataUrl.split(",")[1]),
        fileInfo.mimeType,
        fileInfo.fileName
      );
      const archivo = folder.createFile(blob);
      return archivo.getUrl();
    } catch (error) {
      return " ";
    }
  }

  function getFirstEmptyRow(sheet) {
    var lastRow = sheet.getLastRow();
    return lastRow + 1;
  }

  function updateCantidadFinal(rowId, cantidadFinal) {
    const sheet = sheet_respuestos;
    const targetColumnBNIndex = 65;
    sheet.getRange(rowId, targetColumnBNIndex + 1).setValue(cantidadFinal);
    return "Cantidad final actualizada correctamente";
  }

  function updateCantidadFinal(rowId, cantidadFinal) {
    const sheet = sheet_respuestos;
    const targetColumnBNIndex = 65;
    sheet.getRange(rowId, targetColumnBNIndex + 1).setValue(cantidadFinal);
    return "Cantidad final actualizada correctamente";
  }

  function updateAdditionalData(rowId, data) {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("SOLICITUD_DE_REPUESTOS");
    const sheetUsuarios = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("MAESTRA_USUARIOS");

    sheet.getRange(rowId, 43).setValue(data.campo1);
    sheet.getRange(rowId, 44).setValue(data.campo2);
    sheet.getRange(rowId, 45).setValue(data.campo3);
    sheet.getRange(rowId, 46).setValue(data.campo4);
    sheet.getRange(rowId, 49).setValue(data.campo5);
    sheet.getRange(rowId, 51).setValue(data.campo6);
    sheet.getRange(rowId, 52).setValue(data.campo7);
    sheet.getRange(rowId, 54).setValue(data.campo9);
    sheet.getRange(rowId, 55).setValue(data.campo10);
    sheet.getRange(rowId, 56).setValue(data.campo11);
    sheet.getRange(rowId, 57).setValue(data.campo12);
    sheet.getRange(rowId, 59).setValue(data.campo13);
    sheet.getRange(rowId, 60).setValue(data.campo14);

    const rowValues = sheet.getRange(rowId, 1, 1, sheet.getLastColumn()).getValues()[0];
    let tipoSolicitud;
    if (rowValues[53] !== "") {
      tipoSolicitud = "COMPRA";
    } else if (rowValues[41] !== "") {
      tipoSolicitud = "APROBACION";
    } else {
      tipoSolicitud = "DESCONOCIDO";
    } 

    const correoSolicitante = rowValues[1];
    const jefaturaTecnico = rowValues[2];
    const codigo = rowValues[7];
    const nombre = rowValues[8];
    const cantidad = rowValues[9];
    const comentariosGenerales = rowValues[42] || "";
    const estadoDeCompraBB = rowValues[53];
    const comentarioDeValidacionBC = rowValues[54];
    let correoJefeDestinatario;
    const dataUsuarios = sheetUsuarios.getDataRange().getValues();
    const headerUsuarios = dataUsuarios[0];
    const jefaturaColIndexUsuarios = headerUsuarios.indexOf("Jefatura");
    const correoColIndexUsuarios = headerUsuarios.indexOf("Correo");
    const rolColIndexUsuarios = headerUsuarios.indexOf("Rol");
  
    if (jefaturaTecnico && jefaturaColIndexUsuarios !== -1 && correoColIndexUsuarios !== -1 && rolColIndexUsuarios !== -1) {
      for (let i = 1; i < dataUsuarios.length; i++) {
        const rowUsuario = dataUsuarios[i];
        const jefaturasJefe = rowUsuario[jefaturaColIndexUsuarios];
        const correoJefe = rowUsuario[correoColIndexUsuarios];
        const rolUsuarioHoja = rowUsuario[rolColIndexUsuarios];

        if (rolUsuarioHoja && rolUsuarioHoja.trim().toUpperCase() === "JEFE" && jefaturasJefe && jefaturasJefe.split(',').map(j => j.trim()).includes(jefaturaTecnico.trim())) {
          correoJefeDestinatario = correoJefe;
          break;
        }
      }
    }

    let correoAdminFijo = "";
    for (let i = 1; i < dataUsuarios.length; i++) {
      const rowUsuario = dataUsuarios[i];
      const rolUsuarioHoja = rowUsuario[rolColIndexUsuarios];
      if (rolUsuarioHoja && rolUsuarioHoja.trim().toUpperCase() === "ADMIN") {
        correoAdminFijo = rowUsuario[correoColIndexUsuarios];
        break;
      }
    }
    const formData = {
      estadoAP: rowValues[41],
      codigo: codigo,
      nombre: nombre,
      cantidad: cantidad,
      comentarios: comentariosGenerales,
      comentarioValidacionSolicitanteJefe: comentarioDeValidacionBC,
      estadoDeCompraBB: estadoDeCompraBB,
      tipo: tipoSolicitud,
      correoSolicitante: correoSolicitante,
      correoJefe: correoJefeDestinatario,
      rol: "ADMIN",
      correoAdmin: correoAdminFijo
    };
    enviarCorreoSegunEstado(formData);
    return "Datos adicionales actualizados";
  }

  function uploadMultipleCotizaciones(rowNumber, fileInfoArray) {
    const column_cotizacion_link = 37;
    const range = sheet_respuestos.getRange(rowNumber, column_cotizacion_link);
    const currentLinksString = range.getValue();

    let allLinksArray = [];
    if (currentLinksString) {
      allLinksArray = String(currentLinksString).split(',')
      .map(link => link.trim())
      .filter(link => link !== '');
    }

    const newLinksArray = [];
    for (const fileInfo of fileInfoArray) {
      const fileUrl = guardarArchivoEnDrive(fileInfo, folderDriveCotizaciones);
      newLinksArray.push(fileUrl); // Añadir la URL del archivo recién guardado
    }

    const combinedLinksSet = new Set(allLinksArray.concat(newLinksArray));
    allLinksArray = Array.from(combinedLinksSet);
    const updatedLinksString = allLinksArray.join(',');
    range.setValue(updatedLinksString);

    return {
      success: true,
      links: allLinksArray
    };
  }

   function updateCampoOrdenMtto(rowId, nuevoValor) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("SOLICITUD_DE_REPUESTOS");
  sheet.getRange(rowId, 30).setValue(nuevoValor); // Columna AD = índice 29, pero getRange es 1-based
  return "Orden actualizada";
}
function getEstadosCompra() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('MAESTRA_ESTADOS');
  var data = sheet.getDataRange().getDisplayValues();
  data.shift(); // Quita encabezado
  // Solo los de tipo COMPRA
  return data.filter(row => row[2] === 'COMPRA');
}