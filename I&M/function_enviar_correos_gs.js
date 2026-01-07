  function enviarCorreoSegunEstado(formData) {
    const tipoSolicitud = formData.tipo;
    const estadoAP = formData.estadoAP;
    const estadoDeCompraBB = formData.estadoDeCompraBB;
    const codigoMaterial = formData.codigo;
    const nombreMaterial = formData.nombre;
    const cantidadMaterial = formData.cantidad;
    const comentariosGenerales = formData.comentarios; 
    const comentarioValidacionSolicitanteJefe = formData.comentarioValidacionSolicitanteJefe;
    const correoSolicitante = formData.correoSolicitante;
    const correoJefe = formData.correoJefe;
    const correoAdmin = formData.correoAdmin;

    let estadoParaBuscarPlantilla;
    if (tipoSolicitud === "COMPRA") {
      estadoParaBuscarPlantilla = estadoDeCompraBB;
    } else {
      estadoParaBuscarPlantilla = estadoAP; 
    }
    estadoParaBuscarPlantilla = estadoParaBuscarPlantilla ? String(estadoParaBuscarPlantilla).trim() : "";

    const sheetCorreos = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("MAESTRA_CORREOS");
    const correosData = sheetCorreos.getDataRange().getDisplayValues();
    const headerCorreos = correosData[0];
    const tipoColIndex = headerCorreos.indexOf("TIPO");
    const rolDestinatarioColIndex = headerCorreos.indexOf("ROL");
    const estadoColIndex = headerCorreos.indexOf("ESTADO");
    const tituloColIndex = headerCorreos.indexOf("TITULO_CORREO");
    const cuerpoColIndex = headerCorreos.indexOf("CUERPO_CORREO");

    if (tipoColIndex === -1 || rolDestinatarioColIndex === -1 || estadoColIndex === -1 || tituloColIndex === -1 || cuerpoColIndex === -1) {
      Logger.log("Error: No se encontraron las columnas necesarias en la hoja MAESTRA_CORREOS. Asegúrate de que existan 'TIPO', 'ROL', 'ESTADO', 'TITULO_CORREO', 'CUERPO_CORREO'.");
      return;
    }

    const estilosCSS = `
      <style>
        body { font-family: sans-serif; line-height: 1.6; color: #333; }
        .container { width: 80%; margin: 20px auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px; background-color: #f9f9f9; }
        .header { background-color: #0755BA; color: white; padding: 15px; text-align: center; border-radius: 5px 5px 0 0; margin-bottom: 20px; }
        .header-rejected { background-color: #DC3545; }
        .header-postponed { background-color: #FFC107; }
        .content { padding: 20px; }
        .info { margin-bottom: 10px; }
        .info strong { font-weight: bold; }
        .saludo { font-style: italic; margin-bottom: 15px; }
        .firma { margin-top: 20px; color: #777; }
      </style>
    `;

    let emailSentCount = 0;
    for (let i = 1; i < correosData.length; i++) {
      const rowCorreo = correosData[i];
      const templateTipo = String(rowCorreo[tipoColIndex]).trim();
      const templateEstado = String(rowCorreo[estadoColIndex]).trim();
      const templateRolDestinatario = String(rowCorreo[rolDestinatarioColIndex]).trim();

      if (templateTipo === tipoSolicitud.trim() && templateEstado === estadoParaBuscarPlantilla) {
        let destinatarioCorreo;

        if (templateRolDestinatario === "TECNICO") {
          destinatarioCorreo = correoSolicitante;
        } else if (templateRolDestinatario === "JEFE") {
          destinatarioCorreo = correoJefe;
        } else if (templateRolDestinatario === "ADMIN") {
          destinatarioCorreo = correoAdmin;
        }

        if (destinatarioCorreo && destinatarioCorreo.trim() !== "") {
          let tituloCorreoBase = rowCorreo[tituloColIndex];
          let cuerpoCorreoBase = rowCorreo[cuerpoColIndex];
          let tituloCorreo = tituloCorreoBase;
          let cuerpoCorreoHTML = `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8">
              <title>${tituloCorreoBase}</title>
              ${estilosCSS}
            </head>
            <body class="container">
              <div class="header">
                <h2>${tituloCorreoBase}</h2>
              </div>
              <div class="content">
                <p class="saludo">Buen día,</p>
                ${cuerpoCorreoBase}
                <p class="firma">Quedamos atentos <br> Muchas gracias <br> Cordialmente equipo compras ingenieria y montajes</p>
              </div>
            </body>
            </html>
          `;

          tituloCorreo = tituloCorreo.replace(/<<codigo - nombre del material>>/g, `${codigoMaterial} - ${nombreMaterial}`);
          cuerpoCorreoHTML = cuerpoCorreoHTML.replace(/<<codigo - nombre del material>>/g, `${codigoMaterial} - ${nombreMaterial}`);
          cuerpoCorreoHTML = cuerpoCorreoHTML.replace(/<<codigo - nombre material>>/g, `${nombreMaterial}`);
          cuerpoCorreoHTML = cuerpoCorreoHTML.replace(/<<codigo - nombre del material - cantidad>>/g, `${codigoMaterial} - ${nombreMaterial} - ${cantidadMaterial}`);

          if (estadoParaBuscarPlantilla === "Validación Solicitante y Jefe") {
            cuerpoCorreoHTML = cuerpoCorreoHTML.replace(/<<Comentarios para el solicitantes y el jefe>>/g, comentarioValidacionSolicitanteJefe || '');
            cuerpoCorreoHTML = cuerpoCorreoHTML.replace(/<<Comentarios para compra Pospuesta y rechazada>>/g, '');
            cuerpoCorreoHTML = cuerpoCorreoHTML.replace(/<<comentariosGenerales>>/g, '');
          } else {
            cuerpoCorreoHTML = cuerpoCorreoHTML.replace(/<<Comentarios para compra Pospuesta y rechazada>>/g, comentariosGenerales || '');
            cuerpoCorreoHTML = cuerpoCorreoHTML.replace(/<<Comentarios para el solicitantes y el jefe>>/g, comentariosGenerales || '');
            cuerpoCorreoHTML = cuerpoCorreoHTML.replace(/<<comentariosGenerales>>/g, comentariosGenerales || '');
          }

          let headerClass = "header";
          if (estadoParaBuscarPlantilla.toLowerCase().includes("rechazada")) {
            headerClass = "header header-rejected";
          } else if (estadoParaBuscarPlantilla.toLowerCase().includes("pospuesto")) {
            headerClass = "header header-postponed";
          }
          cuerpoCorreoHTML = cuerpoCorreoHTML.replace('<div class="header">', `<div class="${headerClass}">`);

          try {
            MailApp.sendEmail({
              to: destinatarioCorreo.trim(),
              subject: tituloCorreo,
              htmlBody: cuerpoCorreoHTML
            });
            Logger.log(`Correo de ${tipoSolicitud} para ${templateRolDestinatario} con estado "${estadoParaBuscarPlantilla}" enviado a ${destinatarioCorreo.trim()}.`);
            emailSentCount++;
          } catch (error) {
            Logger.log(`Error al enviar correo a ${destinatarioCorreo.trim()} para ${templateRolDestinatario}: ${error}`);
          }
        } else {
          Logger.log(`No se encontró un correo válido para el rol "${templateRolDestinatario}" para enviar el correo de ${tipoSolicitud} con estado "${estadoParaBuscarPlantilla}".`);
        }
      }
    }
    if (emailSentCount === 0) {
      Logger.log(`No se encontró plantilla de correo que coincida con TIPO: "${tipoSolicitud}", ESTADO: "${estadoParaBuscarPlantilla}" para ningún ROL de destinatario, o no se pudo enviar ningún correo.`);
    }
  }