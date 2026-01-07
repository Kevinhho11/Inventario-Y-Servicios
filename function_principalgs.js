function getDataSheetsCC() {
  var data_users = sheet_usuarios_repu.getDataRange().getDisplayValues();
  data_users.shift();

  var data_proveedores = sheet_proveedores.getDataRange().getDisplayValues();
  data_proveedores.shift();

  var data_formulario = sheet_formulario.getDataRange().getDisplayValues();
  data_formulario.shift();

  return {
    info_usuarios: data_users,
    proveedores: data_proveedores,
    formulario: data_formulario
  }
}

function guardar(formDataOrdered, infoCotizacion, rolDelUsuario) {
  const servicios = sheet_servicios; 
  const timestamp = new Date(); 

  let linkCotizacion = "";
  if (infoCotizacion && infoCotizacion.dataUrl) {
    linkCotizacion = guardarArchivoEnDrive(infoCotizacion, folderDriveCotizaciones); 
  }

  const fila = []; 
  fila[0] = getNextSequenceNumber();  // Columna A: ID (Consecutivo)
  fila[1] = timestamp;                // Columna B: Fecha y Hora
  fila[2] = formDataOrdered[2] || ""; // Columna C: Nombre (empleado[2])
  fila[3] = formDataOrdered[0] || ""; // Columna D: Correo (empleado[3])
  fila[4] = formDataOrdered[1] || ""; // Columna E: Jefatura
  fila[5] = formDataOrdered[3] || ""; // Columna F: Proveedor
  fila[6] = formDataOrdered[4] || ""; // Columna G: Acreedor
  fila[7] = formDataOrdered[5] || ""; // Columna H: Indicativo Peso
  fila[8] = formDataOrdered[6] || ""; // Columna I: Valor Cotización
  fila[9] = "";                       // Columna J: Vacío (o el dato que corresponda si hay uno)
  fila[10] = "";                      // Columna K: Vacío (o el dato que corresponda si hay uno)
  fila[11] = formDataOrdered[7] || "";// Columna L: Imputación (formDataOrdered[7])
  fila[12] = formDataOrdered[8] || "";
  fila[13] = linkCotizacion; 

  Logger.log("Fila a añadir: " + JSON.stringify(fila)); // Muestra la fila completa antes de añadirla

  try {
    servicios.appendRow(fila);
    Logger.log("Fila añadida a la hoja REGISTRO_SERVICIOS."); // Confirma que se añadió
    return { success: true, message: "Datos guardados exitosamente." };
  } catch (e) {
    Logger.log("ERROR al añadir fila a la hoja: " + e.message); // Atrapa errores al añadir
    return { success: false, error: "Error al guardar datos en la hoja: " + e.message };
  }
}

// En tu función guardarArchivoEnDrive, mejora el manejo de errores para el log:
function guardarArchivoEnDrive(fileInfo, folderId) {
  try {
    const folder = DriveApp.getFolderById(folderId);
    if (!folder) { // Verifica si la carpeta se obtuvo correctamente
      Logger.log("ERROR: No se encontró la carpeta de Drive con ID: " + folderId);
      throw new Error("Carpeta de Drive no encontrada."); // Lanza un error para que el catch lo atrape
    }
    
    // Asegúrate de que fileInfo.dataUrl tenga el formato correcto
    const base64Data = fileInfo.dataUrl.split(",")[1];
    if (!base64Data) {
        Logger.log("ERROR: dataUrl no tiene el formato esperado (sin prefijo base64).");
        throw new Error("Formato de Data URL incorrecto.");
    }

    const blob = Utilities.newBlob(
      Utilities.base64Decode(base64Data),
      fileInfo.mimeType,
      fileInfo.fileName
    );
    const archivo = folder.createFile(blob);
    Logger.log("Archivo creado en Drive: " + archivo.getUrl());
    return archivo.getUrl();
  } catch (error) {
    Logger.log("ERROR FATAL en guardarArchivoEnDrive: " + error.message);
    return ""; 
  }
}


function getNextSequenceNumber() {
  const sheet = sheet_servicios;
  const sequenceColumnIndex = 0;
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

function diagnosticoCompleto() {
  try {
    console.log('=== DIAGNÓSTICO COMPLETO ===');
    
    // 1. Verificar acceso al spreadsheet
    var spreadsheet = SpreadsheetApp.openById('1Mh7rioFH9KIETi1oh6eakEljmTuU5quH3dVrJ4wQLtE');
    console.log('1. Spreadsheet acceso: ' + (spreadsheet ? 'OK' : 'FALLÓ'));
    
    // 2. Verificar acceso a la hoja
    var sheet = spreadsheet.getSheetByName('REGISTRO_SERVICIOS');
    console.log('2. Hoja acceso: ' + (sheet ? 'OK' : 'FALLÓ'));
    
    // 3. Verificar datos
    var data = sheet.getDataRange().getValues();
    console.log('3. Datos obtenidos: ' + data.length + ' filas');
    
    // 4. Verificar estructura
    if (data.length > 0) {
      console.log('4. Columnas en primera fila: ' + data[0].length);
      console.log('5. Primera fila (encabezados):', data[0]);
    }
    
    // 5. Procesar como lo hace la función real
    if (data.length < 2) {
      console.log('6. Resultado: [] (menos de 2 filas)');
      return [];
    }
    
    var headers = data.shift();
    var resultado = data
      .filter(function(row) { return row[0] && String(row[0]).trim() !== ""; })
      .map(function(row) {
        var obj = {};
        headers.forEach(function(h, i) { obj[h] = row[i] !== null ? row[i] : ""; });
        return obj;
      });
    
    console.log('6. Resultado final: ' + resultado.length + ' elementos');
    console.log('7. Tipo del resultado: ' + typeof resultado);
    console.log('8. Es array: ' + Array.isArray(resultado));
    
    return resultado;
    
  } catch (error) {
    console.error('ERROR en diagnóstico:', error.toString());
    return [];
  }
}
