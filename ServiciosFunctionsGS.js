function getCotizacionesServicios() {
  try {
    var sheet = SpreadsheetApp.openById('1Mh7rioFH9KIETi1oh6eakEljmTuU5quH3dVrJ4wQLtE').getSheetByName('REGISTRO_SERVICIOS');
    var data = sheet.getDataRange().getDisplayValues(); // Usar getDisplayValues() en lugar de getValues()
    
    if (data.length < 2) return [];
    
    var headers = data.shift().map(function(h) {
      return String(h).replace(/\s+/g, ' ').trim();
    });
    
    var resultado = data
      .filter(function(row) { 
        return row[0] && String(row[0]).trim() !== ""; 
      })
      .map(function(row) {
        var obj = {};
        headers.forEach(function(h, i) { 
          // Convertir todos los valores a string para serialización segura
          obj[h] = (row[i] !== null && row[i] !== undefined) ? String(row[i]) : "";
        });
        return obj;
      });
    
    console.log('Retornando ' + resultado.length + ' elementos');
    
    // DEBUG: Ver el primer elemento
    if (resultado.length > 0) {
      console.log('Primer elemento:', JSON.stringify(resultado[0]));
    }
    
    return resultado;
    
  } catch (e) {
    console.error('Error: ' + e.toString());
    return [];
  }
}

function actualizarEstado(idSolicitud, nuevoEstado, observaciones, criticidad, autorizador) {
  try {
    console.log('=== ACTUALIZANDO ESTADO ===');
    console.log('ID:', idSolicitud);
    console.log('Nuevo estado:', nuevoEstado);
    console.log('Observaciones:', observaciones);
    console.log('Criticidad:', criticidad);
    console.log('Autorizador recibido:', autorizador);

    var sheet = SpreadsheetApp.openById('1Mh7rioFH9KIETi1oh6eakEljmTuU5quH3dVrJ4wQLtE').getSheetByName('REGISTRO_SERVICIOS');
    var data = sheet.getDataRange().getValues();
    var headers = data[0];

    console.log('Headers disponibles:', headers);

    // Solo permitir los estados definidos
    var estadosPermitidos = ['Autorizado', 'Rechazado', 'Pospuesto', 'Sin autorización'];
    if (!estadosPermitidos.includes(nuevoEstado)) {
      throw new Error('Estado no permitido: ' + nuevoEstado);
    }

    // Procesar el nombre del autorizador
    var nombreAutorizador = '';
    if (autorizador && typeof autorizador === 'string' && autorizador.trim() !== '' && autorizador.indexOf('@') === -1) {
      nombreAutorizador = autorizador.trim();
      console.log('✅ Usando nombre del autorizador enviado:', nombreAutorizador);
    } else if (nuevoEstado === 'Autorizado') {
      try {
        var usuario = Session.getActiveUser();
        if (usuario) {
          nombreAutorizador = usuario.getEmail();
          console.log('⚠️ Usando email del usuario activo (fallback):', nombreAutorizador);
        }
      } catch (e) {
        console.warn('No se pudo obtener el usuario activo:', e);
      }
    }

    // Encontrar la columna ESTADO DE AUTORIZACION
    var columnaEstadoAutorizacionIndex = headers.findIndex(function(header) {
      return String(header).replace(/\s+/g, ' ').trim().toUpperCase() === 'ESTADO DE AUTORIZACION';
    });
    
    var columnaFechaAprobacionIndex = headers.findIndex(function(header) {
      return String(header).trim().toUpperCase() === 'FECHA APROBACION';
    });
    
    var columnaSubestadoFacturacionIndex = headers.findIndex(function(header) {
      return String(header).trim().toUpperCase() === 'SUBESTADO FACTURACION';
    });
    
    var columnaObservacionesIndex = headers.findIndex(function(header) {
      return String(header).trim().toUpperCase() === 'OBSERVACIONES AUTORIZA';
    });
    
    var columnaCriticidadIndex = headers.findIndex(function(header) {
      return String(header).trim().toUpperCase() === 'CRITICIDAD';
    });

    // IMPORTANTE: Buscar la columna COORDINADOR QUE AUTORIZA (columna P)
    var columnaAutorizadorIndex = headers.findIndex(function(header) {
      var headerLimpio = String(header).replace(/\s+/g, ' ').trim().toUpperCase();
      return headerLimpio === 'COORDINADOR QUE AUTORIZA';
    });

    console.log('Índices encontrados:', {
      estadoAutorizacion: columnaEstadoAutorizacionIndex,
      fechaAprobacion: columnaFechaAprobacionIndex,
      subestado: columnaSubestadoFacturacionIndex,
      observaciones: columnaObservacionesIndex,
      criticidad: columnaCriticidadIndex,
      autorizador: columnaAutorizadorIndex
    });

    if (columnaEstadoAutorizacionIndex === -1) throw new Error('No se encontró la columna ESTADO DE AUTORIZACION');

    // Buscar la fila con el ID
    var filaEncontrada = -1;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(idSolicitud)) {
        filaEncontrada = i + 1;
        break;
      }
    }
    
    if (filaEncontrada === -1) throw new Error('No se encontró la solicitud con ID: ' + idSolicitud);

    console.log('Fila encontrada:', filaEncontrada);

    // Actualizar el estado de autorización
    sheet.getRange(filaEncontrada, columnaEstadoAutorizacionIndex + 1).setValue(nuevoEstado);
    console.log('Estado de autorización actualizado a:', nuevoEstado);

    // Si el estado es de aprobación, actualizar la fecha de aprobación
    if (columnaFechaAprobacionIndex !== -1 && nuevoEstado === 'Autorizado') {
      var fechaActual = new Date();
      sheet.getRange(filaEncontrada, columnaFechaAprobacionIndex + 1).setValue(fechaActual);
      console.log('Fecha de aprobación actualizada:', fechaActual);
    } else if (columnaFechaAprobacionIndex !== -1 && nuevoEstado !== 'Autorizado') {
      sheet.getRange(filaEncontrada, columnaFechaAprobacionIndex + 1).setValue('');
      console.log('Fecha de aprobación limpiada');
    }

    // Subestado de facturación: Facturado, Sin facturar, Parcial
    if (columnaSubestadoFacturacionIndex !== -1) {
      sheet.getRange(filaEncontrada, columnaSubestadoFacturacionIndex + 1).setValue('Sin facturar');
      console.log('Subestado facturación actualizado a: Sin facturar');
    }

    // Guardar observaciones y criticidad si se proporcionan y existen las columnas
    if (observaciones && observaciones !== 'undefined' && columnaObservacionesIndex !== -1) {
      sheet.getRange(filaEncontrada, columnaObservacionesIndex + 1).setValue(observaciones);
      console.log('Observaciones guardadas:', observaciones);
    } else {
      console.log('No se guardaron observaciones - Razón:', {
        tieneObservaciones: !!observaciones,
        observaciones: observaciones,
        columnaExiste: columnaObservacionesIndex !== -1
      });
    }

    if (criticidad && criticidad !== 'undefined' && columnaCriticidadIndex !== -1) {
      sheet.getRange(filaEncontrada, columnaCriticidadIndex + 1).setValue(criticidad);
      console.log('Criticidad guardada:', criticidad);
    } else {
      console.log('No se guardó criticidad - Razón:', {
        tieneCriticidad: !!criticidad,
        criticidad: criticidad,
        columnaExiste: columnaCriticidadIndex !== -1
      });
    }

    // ✅ GUARDAR EL NOMBRE DEL AUTORIZADOR EN LA COLUMNA P (COORDINADOR QUE AUTORIZA)
    if (nuevoEstado === 'Autorizado') {
      if (columnaAutorizadorIndex !== -1) {
        if (nombreAutorizador && nombreAutorizador.trim() !== '') {
          sheet.getRange(filaEncontrada, columnaAutorizadorIndex + 1).setValue(nombreAutorizador);
          console.log('✅ NOMBRE DEL AUTORIZADOR GUARDADO en columna', columnaAutorizadorIndex + 1, ':', nombreAutorizador);
        } else {
          console.warn('⚠️ No se pudo guardar el autorizador - nombre vacío');
        }
      } else {
        console.error('❌ No se encontró la columna COORDINADOR QUE AUTORIZA');
        // Intentar crear la columna si no existe
        var ultimaColumna = sheet.getLastColumn();
        Logger.log('Última columna:', ultimaColumna);
        // Verificar si podemos encontrarla por otro patrón
        for (var j = 0; j < headers.length; j++) {
          Logger.log('Encabezado ' + j + ':', headers[j]);
        }
      }
    }

    // Forzar la actualización
    SpreadsheetApp.flush();
    
    console.log('✅ Actualización completada exitosamente');
    return { success: true, message: 'Estado actualizado correctamente' };
    
  } catch (error) {
    console.error('❌ Error al actualizar estado:', error.toString());
    throw error;
  }
}

function actualizarSolicitudCompleta(idSolicitud, datos, nombreAutorizador) {
  try {
    console.log('=== ACTUALIZANDO SOLICITUD COMPLETA ===');
    console.log('ID:', idSolicitud);
    console.log('Datos recibidos:', JSON.stringify(datos));
    console.log('Nombre del autorizador:', nombreAutorizador);
    
    var sheet = SpreadsheetApp.openById('1Mh7rioFH9KIETi1oh6eakEljmTuU5quH3dVrJ4wQLtE').getSheetByName('REGISTRO_SERVICIOS');
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    
    console.log('Headers encontrados:', headers);
    
    // VERIFICAR Y CREAR COLUMNAS FALTANTES
    var columnasRequeridas = ['OBSERVACIONES AUTORIZA', 'CRITICIDAD'];
    var columnasCreadas = [];
    
    columnasRequeridas.forEach(function(columna) {
      var columnaIndex = headers.findIndex(function(header) {
        return String(header).replace(/\s+/g, ' ').trim() === columna;
      });
      
      if (columnaIndex === -1) {
        // Crear nueva columna
        var ultimaColumna = sheet.getLastColumn();
        sheet.getRange(1, ultimaColumna + 1).setValue(columna);
        console.log('✅ Columna creada:', columna, 'en posición:', ultimaColumna + 1);
        columnasCreadas.push(columna);
        
        // Actualizar headers
        headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      }
    });
    
    // Buscar la fila con el ID
    var filaEncontrada = -1;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(idSolicitud)) {
        filaEncontrada = i + 1;
        break;
      }
    }
    
    if (filaEncontrada === -1) {
      throw new Error('No se encontró la solicitud con ID: ' + idSolicitud);
    }
    
    console.log('Fila encontrada:', filaEncontrada);
    
    // Encontrar columna de fecha aprobación
    var columnaFechaAprobacionIndex = headers.findIndex(function(header) {
      return String(header).replace(/\s+/g, ' ').trim() === 'FECHA APROBACION';
    });
    
    // Encontrar columna del autorizador
    var columnaAutorizadorIndex = headers.findIndex(function(header) {
      return String(header).replace(/\s+/g, ' ').trim().toUpperCase() === 'COORDINADOR QUE AUTORIZA';
    });
    
    console.log('Índices encontrados:', {
      fechaAprobacion: columnaFechaAprobacionIndex,
      autorizador: columnaAutorizadorIndex
    });
    
    // Actualizar cada campo
    var cambiosRealizados = [];
    for (var campo in datos) {
      if (datos.hasOwnProperty(campo)) {
        var campoAjustado = campo;
        // Permitir actualizar 'ESTADO DE LA ORDEN'
        // Si el campo es 'ESTADO', lo cambiamos a 'ESTADO DE AUTORIZACION'
        if (campoAjustado === 'ESTADO') campoAjustado = 'ESTADO DE AUTORIZACION';
        var columnaIndex = headers.findIndex(function(header) {
          return String(header).replace(/\s+/g, ' ').trim() === campoAjustado;
        });
        if (columnaIndex !== -1) {
          var valorAnterior = sheet.getRange(filaEncontrada, columnaIndex + 1).getValue();
          var valorNuevo = datos[campo];
          if (String(valorAnterior) !== String(valorNuevo)) {
            sheet.getRange(filaEncontrada, columnaIndex + 1).setValue(valorNuevo);
            cambiosRealizados.push({
              campo: campoAjustado,
              anterior: valorAnterior,
              nuevo: valorNuevo
            });
            console.log('✅ Campo actualizado:', campoAjustado, 'de', valorAnterior, 'a', valorNuevo);
          }
          // Manejar fecha de aprobación automáticamente
          if (campoAjustado === 'ESTADO DE AUTORIZACION' && columnaFechaAprobacionIndex !== -1) {
            var estadosConFecha = ['Autorizado', 'Autorizado Parcial', 'Rechazado'];
            var fechaActual = new Date();
            if (estadosConFecha.includes(datos[campo])) {
              sheet.getRange(filaEncontrada, columnaFechaAprobacionIndex + 1).setValue(fechaActual);
              console.log('📅 Fecha de aprobación actualizada:', fechaActual);
            } else if (datos[campo] === 'Pendiente Autorizacion' || datos[campo] === 'No autorizado por cotizacion' || datos[campo] === 'Pospuesto') {
              sheet.getRange(filaEncontrada, columnaFechaAprobacionIndex + 1).setValue('');
              console.log('📅 Fecha de aprobación limpiada');
            }
          }
        } else {
          console.warn('⚠️ No se encontró la columna para:', campoAjustado);
        }
      }
    }
    
    // ✅ GUARDAR EL NOMBRE DEL AUTORIZADOR si el estado es Autorizado
    if (datos['ESTADO'] === 'Autorizado' && columnaAutorizadorIndex !== -1 && nombreAutorizador && nombreAutorizador.trim() !== '') {
      sheet.getRange(filaEncontrada, columnaAutorizadorIndex + 1).setValue(nombreAutorizador);
      console.log('✅ NOMBRE DEL AUTORIZADOR GUARDADO:', nombreAutorizador);
      cambiosRealizados.push({
        campo: 'COORDINADOR QUE AUTORIZA',
        nuevo: nombreAutorizador
      });
    }
    
    // Forzar actualización
    SpreadsheetApp.flush();
    
    console.log('✅ Actualización completada. Cambios:', cambiosRealizados.length);
    console.log('✅ Columnas creadas:', columnasCreadas.length > 0 ? columnasCreadas : 'Ninguna');
    
    return { 
      success: true, 
      message: 'Solicitud actualizada correctamente',
      cambios: cambiosRealizados.length,
      columnasCreadas: columnasCreadas
    };
    
  } catch (error) {
    console.error('❌ Error al actualizar solicitud:', error.toString());
    throw error;
  }
}

