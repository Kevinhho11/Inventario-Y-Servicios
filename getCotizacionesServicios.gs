function getCotizacionesServicios() {
  var sheet = SpreadsheetApp.openById('1Mh7rioFH9KIETi1oh6eakEljmTuU5quH3dVrJ4wQLtE').getSheetByName('REGISTRO_SERVICIOS');
  if (!sheet) {
    Logger.log('No se encontró la hoja REGISTRO_SERVICIOS');
    return [];
  }
  var data = sheet.getDataRange().getValues();
  Logger.log('Datos obtenidos: ' + JSON.stringify(data));
  if (data.length < 2) return [];
  // Limpiar encabezados: quitar saltos de línea y espacios dobles
  var headers = data.shift().map(function(h) {
    return String(h).replace(/\s+/g, ' ').trim();
  });

  var resultado = data
  .filter(function(row) { return row[0] && row[0] !== ""; })
  .map(function(row) { 
    var obj = {};
    headers.forEach(function(h, i) { obj[h] = row[i]; });
    return obj;
  });
Logger.log('Array enviado al frontend: ' + JSON.stringify(resultado));
return resultado;


  // Filtra solo filas con ID válido (primer columna no vacía)
  var resultado = data
    .filter(function(row) { return row[0] && row[0] !== ""; })
    .map(function(row) {
      var obj = {};
      headers.forEach(function(h, i) { obj[h] = row[i]; });
      return obj;
    });
  Logger.log('Array enviado al frontend: ' + JSON.stringify(resultado));
  return resultado;
}