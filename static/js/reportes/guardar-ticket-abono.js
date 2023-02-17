function guardarTicketAbono(abono_id){ 
    // Landscape export, 2×4 inches
    const doc = new jsPDF();
      
    
    fetch('../servidor/abonos/traer-ticket-abono.php', {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json'
      },
      body: JSON.stringify({"abono_id":abono_id})
      })
      .then(response => response.json())
      .then((data) =>{
    
    
       console.log(data);
  
       logo = data_logo_montealto.replace(/[\s"\\]/gm, "");
       logo_cb = data_logo_cb.replace(/[\s"\\]/gm, "");
  
  doc.addImage(logo_cb, "JPEG", 75, 10, 50, 17);
  doc.setFont("helvetica", "normal"); // set font
  
  doc.setFontSize(10);
  doc.text( `Av. España 65 entre 12 y 14 Planta Alta 
  Col. Buena Vista Matamoros Tamaulipas`,106,29, 'center');
  
  
    doc.setFont("helvetica", "bold"); // set font
    doc.setFontSize(11);
    doc.text( "TICKET DE ABONO",82, 43);
    doc.setFontSize(9);
    doc.text("Folio " +  data.datos.datos_abono.id,89, 47);
  
  
    cliente_mayus = data.datos.cliente.toUpperCase();
    pagado = data.datos.pagado
    saldo = data.datos.saldo           
    proyecto = data.datos.proyecto 
    manzana = data.datos.manzana
    lote = data.datos.lote  
    fecha = data.datos.datos_abono.fecha
    total = data.datos.datos_abono.total
    tipo = data.datos.datos_abono.tipo
    no_abono = data.datos.datos_abono.no_abono
  
    DatosGenerales = [{"cliente": cliente_mayus,"fecha": fecha, "total": total, "tipo": tipo, "no_abono": no_abono}]
    bodyContract = [{data: DatosGenerales}]
    //Tabla autotable
    doc.autoTable(({
      headStyles: { fillColor: [211, 211, 211], textColor: [54, 69, 79], halign: 'justify'},
      startY:53,
      body: DatosGenerales,
      styles: { cellPadding: 4, fontSize: 11 },
      margin: { left: 8, top: 8},
      tableWidth: 190,
      columns: [
        { header: 'Cliente', dataKey: 'cliente' },
        { header: 'Fecha', dataKey: 'fecha' },
        { header: 'Abono', dataKey: 'total'},
        { header: 'Tipo', dataKey: 'tipo'},
        { header: 'No. abono', dataKey: 'no_abono' },
      ],
    }))
  
    doc.setFontSize(11)
    doc.text("Precio total $" +  data.datos.precio,129, 94);
    /* doc.text("Pagado $" +  data.datos.pagado,129, 100);
    doc.text("Saldo pendiente $" +  data.datos.saldo,129, 106); */
  
    doc.text("Proyecto " +  data.datos.proyecto,70, 94);
    doc.text("Manzana " +  data.datos.manzana,70, 100);
    doc.text("Lote " +  data.datos.lote,70, 106);

  doc.addImage(logo, "JPEG", 75, 140, 50, 23);

    
    var string = doc.output('datauristring');
    var blob = doc.output('blob');
    var formData = new FormData();
    formData.append('pdf', blob);
    formData.append('cliente', data.datos.id_cliente);
    formData.append('abono_id', abono_id);
    formData.append('tipo', 'ticket');
    
    $.ajax({
      url: '../servidor/reportes/guardar-contrato-servidor.php',
     
      method: 'POST',
      data: formData,
      processData: false,
                    contentType: false,
      success: function(response) {
        console.log('Archivo guardado en el servidor');

        $.ajax({
            type: "POST",
            url: "../servidor/correo/enviar-correo-ticket.php",
            data: {"nombre_cliente": data.datos.cliente, 
            "correo_cliente": data.datos.correo, "cliente_id": data.datos.id_cliente,
             'abono_id': abono_id},
            dataType: "JSON",
            success: function (response) {
                if(response.estatus == false){
                    $("#estatus-correo").text(response.mensaje)
                }
            }
        });

      },
      error: function(error) {
        console.error('Error al guardar el archivo en el servidor');
      }
    });
    
      })
           
    
    
    
    }
    
    /* 
    console.log(doc.getFontList()); */
    
    
    
    
    function getParameterByName(name) {
        name = name.replace(/[\[]/, "\\[").replace(/[\]]/, "\\]");
        var regex = new RegExp("[\\?&]" + name + "=([^&#]*)"),
        results = regex.exec(location.search);
        return results === null ? "" : decodeURIComponent(results[1].replace(/\+/g, " "));
      }
    
      function cerrar() { 
        window.open('','_parent',''); 
        window.close(); 
     } 