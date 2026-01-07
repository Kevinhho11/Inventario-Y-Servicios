  var ss1 = SpreadsheetApp.getActiveSpreadsheet();
  var ss2 = SpreadsheetApp.openById('1QVugxZhNeVj2n1xSxAb9aKP6F_BomMdGSX1hV281ENU');
  var sheet_respuestos = ss1.getSheetByName('SOLICITUD_DE_REPUESTOS');
  var sheet_usuarios = ss1.getSheetByName('MAESTRA_USUARIOS');
  var sheet_estados = ss1.getSheetByName('MAESTRA_ESTADOS');
  var sheet_correos = ss1.getSheetByName('MAESTRA_CORREOS');
  var sheet_formulario = ss1.getSheetByName('MAESTRA_FORMULARIO');
  var sheet_acreedores = ss1.getSheetByName('MAESTRA_ACREEDORES');
  var sheet_materiales = ss2.getSheetByName('MAESTRA_MATERIALES')

  var folderDriveCotizaciones = "1iZ-dcMgTenUlEPlQhR0Kw9P7XVhVhJir";
  var folderDriveObservaciones = "1JwOaQbiQ1vbZuVu58xyg7Uas6fxM1Hyx";

  function doGet() {
    const html = HtmlService.createTemplateFromFile("index");
    return html.evaluate()
    .setTitle("SOLICITUDES")
    .setFaviconUrl("https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Grupo-Nutresa-logo-bg.png/800px-Grupo-Nutresa-logo-bg.png")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
  }

  function include(filename) {
    return HtmlService.createHtmlOutputFromFile(filename).getContent();
  }