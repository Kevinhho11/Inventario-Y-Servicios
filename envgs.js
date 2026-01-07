let cedula_user = "";
var ss = SpreadsheetApp.getActiveSpreadsheet();
var sheet_servicios = ss.getSheetByName('REGISTRO_SERVICIOS');
var ss_repu = SpreadsheetApp.openById('1D6Q_SFA1HbO3uQX1GZxFrFQu1xFn4XblDItpt76VlD0');
var sheet_usuarios_repu = ss_repu.getSheetByName('MAESTRA_USUARIOS');
var sheet_proveedores = ss.getSheetByName('MAESTRA_PROVEEDORES');
var sheet_formulario = ss.getSheetByName('MAESTRA_FORMULARIO');

var folderDriveCotizaciones = "1C4VKubcJmgSGqbM-ihmYeU4msuRW2xdV";

function doGet(e) {
  const html = HtmlService.createTemplateFromFile("index");
  cedula_user =  e.parameter.cc;

  return html.evaluate()
    .setTitle("SERVICIOS")
    .setFaviconUrl("https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Grupo-Nutresa-logo-bg.png/800px-Grupo-Nutresa-logo-bg.png")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
  
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
