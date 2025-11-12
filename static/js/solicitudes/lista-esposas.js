$(document).ready(function () {
  
    const role = $('#role').attr("role");
    tabla = $('#esposas').DataTable({
        processing: true,
        serverSide: true,
        ajax:{
            url: '../servidor/misioneros/lista-esposas.php',//
            dataType: 'json'
        },
        dom: 'Blfrtip',
        buttons: [
          'copy', 'csv', { 
            'extend':'excel',
            'title': 'Hoja Excel',
            'titleAttr': 'Excel',
            'action': newexportaction
          }, 'pdf', 'print'
      ],
        responsive: true,
        order: [0, 'desc'],
        columns:  [
            { data:0, title:'#' },
            { data:1, title:'Nombre' },
            { data:2, title:'Edad' },
            { data:3, title:'Alergias' },
            { data:4, title:'Esposo' },
            { data:6, title:'Telefono' },
            { data:5, title:'Iglesia' },
            { data:null, title:'Fecha registro', render: function(row){
            
                // Fecha en formato YY-mm-dd
                let fecha = row[9];
                // Convertir a objeto Date
                let fechaObj = new Date(fecha);
                // Opciones para formatear la fecha
                let opciones = { day: '2-digit', month: 'long', year: 'numeric' };
                // Convertir la fecha a formato "09 de Noviembre 2024"
                let fechaFormateada = fechaObj.toLocaleDateString('es-ES', opciones);
                return fechaFormateada + ' ' + row[10];
            }},
            { data:null, title:'Opciones', render: function(row){
              
                return ` `
                
            }}
        ],
        
            language: language_options,
        
    });

});