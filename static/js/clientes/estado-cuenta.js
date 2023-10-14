function estadoCuentaCliente(id){


    // Landscape export, 2×4 inches
    const doc = new jsPDF();
    pageHeight= doc.internal.pageSize.height;
    
    
    let id_cliente =id// getParameterByName("id_orden")  
    
    $.ajax({
        type: "POST",
        url: "../servidor/clientes/estado-cuenta.php",
        data: {id_cliente: id_cliente},
        dataType: "JSON",
        success: function (response) {
            console.log(response);
    
    data_logo = logo_base64;
    logo = data_logo.replace(/[\s"\\]/gm, "");
    doc.addImage(logo, "JPEG", 8, 5, 40, 33);
    
    
    doc.setFont("helvetica"); // set font
    doc.setFontType("bolditalic"); // set font
    doc.setFontSize(10);
    doc.text(`Estado de cuenta`, 170, 25);
    doc.setFontSize(8);
    doc.setFontType("normal"); // set font
    doc.text(`${response.data_cliente.nombre}`, 10, 36);
    
    doc.setDrawColor(255,0,0); // draw red lines
    doc.line(8, 30, 200, 30); //Line
    doc.setDrawColor(10,10,10); // draw black lines
    doc.line(8, 31, 200, 31); //Line
    
    //Diseño de formulario de datoa de cliente - maquetacion
    doc.setDrawColor(220,220,220); // draw gray lines
    doc.rect(8,32,192,15)

    let string_terrenos = '';
    response.data_detalles.detalles.forEach((element, index) => {
      string_terrenos += `Manzana: ${element.manzana} - Lote: ${element.lote}`; 
       // Verifica si no estás en el último elemento antes de agregar la coma
    if (index !== response.data_detalles.detalles.length - 1) {
          string_terrenos += ", ";
      }
    });
    doc.text(`Terrenos vendidos: ${string_terrenos}`, 10, 44);
    doc.text(`No. de terrenos: ${response.data_detalles.detalles.length}`, 146, 36);
    doc.line(8, 39, 200, 39); //Line
    doc.line(145, 32, 145, 47); // vertical line
    
    /* doc.rect(8,47,192,15)
    doc.line(8, 55, 200, 55); //Line
    doc.line(145, 47, 145, 62); // vertical line */
    
    doc.setDrawColor(10,10,10); // draw black lines
    doc.setFontType("normal"); // set font
    doc.setFontSize(9);
  
     //---------Recorriendo abonos y detalles---//
     let deuda_total = 0;
     let restante_total =0;
     response.data_detalles.detalles.forEach(element => {
        deuda_total += parseFloat(element.precio)
        restante_total += parseFloat(element.restante)
     });

     let bodySeries = [];
     let contador = 1;
     let suma_abonos = 0;
     response.data_abonos.forEach(element => {
    // Paso 2: Obtener el día, mes y año
    console.log(element.fecha);
        const fechaOriginal = new Date(element.fecha);
        const dia = fechaOriginal.getDate();
        const mes = fechaOriginal.toLocaleString('default', { month: 'short' });
        const año = fechaOriginal.getFullYear();

        // Paso 3: Crear la cadena formateada
        const fechaFormateada = `${dia}-${mes}-${año}`;
        element.fecha = fechaFormateada;
        let total_abono = element["total"];
        let total_abono_f = currency(total_abono);
        element["importe"] = total_abono_f;
        suma_abonos = suma_abonos + parseFloat(total_abono);
    }); 
    
    
    let bodyTable = response.data_abonos;
    let startY = 53;
    doc.autoTable(({
        theme: 'grid',
        headStyles: { fillColor: [211, 211, 211], textColor: [54, 69, 79]},
        body: bodyTable,
        styles: { cellPadding: 1, fontSize: 9, halign: 'center'},
        columnStyles: { descripcion: { halign: 'center' } },
        columns: [
          { header: 'Fecha', dataKey: 'fecha' },
          { header: 'Mes correp.', dataKey: 'mes' },
          { header: 'Proyecto', dataKey: 'proyecto'},
          { header: 'Manzana', dataKey: 'manzana'},
          { header: 'Lote', dataKey: 'lote'},
          { header: 'Tipo', dataKey: 'tipo'},
          { header: 'Monto abonado', dataKey: 'importe'},
        ],
        startY:startY,
        margin: { left: 8 },
        tableWidth: 193
      }))
      pageHeight= doc.internal.pageSize.height;

      console.log(6 * (bodyTable.length));
      let alturaAbonos = (6 * (bodyTable.length)) + startY + 10; //Los 10 son el espacio entre la tabla de abonos y el total
      
      if (alturaAbonos  >= 283)
      {
        //doc.addPage();
        alturaAbonos = (bodyTable.length*2) + 10 // Restart height position

      }
      doc.rect(8,alturaAbonos,130,8);
      let suma_saldo_vencido = 0;
      $altura_cuadro_mes = 8;
      response.data_detalles.vencido.forEach(element => {
        suma_saldo_vencido += element.saldo_vencido;
        doc.rect(8, alturaAbonos + $altura_cuadro_mes, 130, 11);
        doc.text(`Manzana:${element.manzana}  - Lote ${element.lote}: meses ${element.meses_nombres}`, 10, alturaAbonos + $altura_cuadro_mes +4)
        $altura_cuadro_mes += 10;
      });
      let suma_saldo_vencido_ft = currency(suma_saldo_vencido);
      doc.text(`Saldo vencido: ${suma_saldo_vencido_ft}`, 10, alturaAbonos + 5);
      
      doc.setFontSize(8); 
      doc.text(`Total deuda`, 150, alturaAbonos);
      doc.text(`Total abonado`, 150, alturaAbonos + 5);
      doc.text(`Restante`, 150, alturaAbonos + 10);
      total_deuda_formt = currency(deuda_total);
      suma_abonos_formt = currency(suma_abonos);
      total_restante_formt = currency(restante_total);

      doc.text(`${total_deuda_formt}`, 174, alturaAbonos );
      doc.text(`${suma_abonos_formt}`, 174, alturaAbonos +5);
      doc.text(`${total_restante_formt}`, 174, alturaAbonos +10);
    //doc.save("Orden F"+ response.folio+".pdf");
    var string = doc.output('datauristring');
    var embed = "<embed width='100%' height='100%' src='" + string + "' style='margin:0px; padding:0px;'/>"
    var x = window.open();
    
    x.document.open();
    x.document.write(embed);
    x.document.close();
    x.document.body.id = 'embed';
    /*doc = document.getElementById("embed")
    doc.style.margin = "0px 0px 0px 0px";
    doc.style.padding = "0px 0px 0px 0px";*/
    
    
      }
    });
    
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
    
     const currency = function(number) {
      return new Intl.NumberFormat('es-MX', {style: 'currency', currency: 'MXN', minimunFractionDigits: 2}).format(number);
     }
    
     function addFooters() {
      const pageCount = doc.internal.getNumberOfPages();
      for(var i = 1; i <= pageCount; i++) {
          doc.text(String(i), 196, 285);
      }
    }