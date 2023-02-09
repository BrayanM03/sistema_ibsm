function verTicketAbono(abono_id){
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

doc.addImage(logo_cb, "JPEG", 75, -3, 50, 17);
doc.setFont("helvetica", "normal"); // set font

doc.setFontSize(10);
doc.text( `C. España 71, Buena Vista, 87497  
Heroica Matamoros, Tamps.`,106,22, 'center');


  doc.setFont("helvetica", "bold"); // set font
  doc.setFontSize(11);
  doc.text( "TICKET DE ABONO",82, 17);
  doc.setFontSize(9);
  doc.text("Folio " +  data.datos.datos_abono.id,89, 33);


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
    startY:38,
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
  doc.text("Precio total $" +  data.datos.precio,129, 70);
  doc.text("Pagado $" +  data.datos.pagado,129, 76);
  doc.text("Saldo pendiente $" +  data.datos.saldo,129, 82);

  doc.text("Proyecto " +  data.datos.proyecto,70, 70);
  doc.text("Manzana " +  data.datos.manzana,70, 76);
  doc.text("Lote " +  data.datos.lote,70, 82);
  doc.addImage(logo, "JPEG", 75, 90, 50, 23);


  //----------COPIA----------//


doc.addImage(logo_cb, "JPEG", 75, 127, 50, 17);
doc.setFont("helvetica", "normal"); // set font

doc.setFontSize(10);
doc.text( `C. España 71, Buena Vista, 87497  
Heroica Matamoros, Tamps.`,106,152, 'center');


  doc.setFont("helvetica", "bold"); // set font
  doc.setFontSize(11);
  doc.text( "TICKET DE ABONO",82, 147);
  doc.setFontSize(9);
  doc.text("Folio " +  data.datos.datos_abono.id,89, 163);

   //Tabla autotable
   doc.autoTable(({
    headStyles: { fillColor: [211, 211, 211], textColor: [54, 69, 79], halign: 'justify'},
    startY:168,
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
  doc.text("Precio total $" +  data.datos.precio,129, 200);
  doc.text("Pagado $" +  data.datos.pagado,129, 206);
  doc.text("Saldo pendiente $" +  data.datos.saldo,129, 212);

  doc.text("Proyecto " +  data.datos.proyecto,70, 200);
  doc.text("Manzana " +  data.datos.manzana,70, 206);
  doc.text("Lote " +  data.datos.lote,70, 212);
  doc.addImage(logo, "JPEG", 75, 220, 50, 23);


  var string = doc.output('datauristring');
  var embed = "<embed width='100%' height='100%' src='" + string + "'/>"
var x = window.open();
x.document.open();
x.document.write(embed);
x.document.close();
  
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
  
   