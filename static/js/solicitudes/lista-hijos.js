$(document).ready(function () {
  
    const role = $('#role').attr("role");
    tabla = $('#hijos').DataTable({
        processing: true,
        serverSide: true,
        ajax:{
            url: '../servidor/misioneros/lista-hijos.php',//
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
            { data:null, title:'Talla', render: (data)=>{
                let str;
                let calzado_origen;
                if(data[4] == 1){
                    calzado_origen = 'MX'
                }else if(data[4]==0){
                    calzado_origen = 'Americano'
                }else{
                    calzado_origen = 'N/A'
                }
                str = data[3] + ' ' +  calzado_origen;
                return str;
            } },
            { data:6, title:'Papa' },
            { data:8, title:'Telefono' },
            { data:7, title:'Iglesia' },
            { data:null, title:'Fecha registro', render: function(row){
            
                // Fecha en formato YY-mm-dd
                let fecha = row[11];
                // Convertir a objeto Date
                let fechaObj = new Date(fecha);
                // Opciones para formatear la fecha
                let opciones = { day: '2-digit', month: 'long', year: 'numeric' };
                // Convertir la fecha a formato "09 de Noviembre 2024"
                let fechaFormateada = fechaObj.toLocaleDateString('es-ES', opciones);
                return fechaFormateada + ' ' + row[12];
            }},
          
            { data:null, title:'Opciones', render: function(row){
              
                return `
                `
                
            }}
        ],
        
            language: language_options,
        
    });

});