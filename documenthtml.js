
  $(document).ready(function() {
    var $solicitudForm = $("#solicitudForm");

    $solicitudForm.on("submit", function(e) {
        e.preventDefault(); 
        startSpinner(); 

          var formDataOrdered = [
            empleado ? empleado[3] : "",   // formDataOrdered[0] = Correo del empleado
            $("#jefatura").val() || "",    // formDataOrdered[1] = Jefatura
            empleado ? empleado[2] : "",   // formDataOrdered[2] = Nombre del empleado
            $("#proveedor").val() || "",   // formDataOrdered[3] = Proveedor
            $("#acreedor").val() || "",    // formDataOrdered[4] = Acreedor
            $("#indicativoPeso").val() || "", // formDataOrdered[5] = Indicativo Peso
            $("#valorCotizacion").val() || "", // formDataOrdered[6] = Valor Cotización
            $("#imputacion").val() || "",  // formDataOrdered[7] = Imputación
            $("#descripcion").val() || "", // formDataOrdered[8] = Descripción
          ];
          processFileInput(document.getElementById("pdfCotizacion"), function(cot) {
            enviarSolicitud(formDataOrdered, cot); 
        });
    });
});
