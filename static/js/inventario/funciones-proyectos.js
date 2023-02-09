let user_rol = localStorage.getItem('rol');
let user_sucursal = localStorage.getItem('sucursal');


function setearSucursales(tipo){ 

    $.ajax({
        type: "POST",
        url: "../servidor/sucursal/traer-sucursales.php",
        data: "ok",
        dataType: "JSON",
        success: function (response) {
          
            let sucursal_select = $("#sucursal");
            if(response.estatus == true) {
  
                sucursal_select.empty()
                response.data.forEach(element => {
                    sucursal_select.append(`
                        <option value="${element.id}">${element.name}</option>
                    `)
                });

                sucursal_select.val(user_sucursal)

                //Aqui inizicializo el datatable dependiendo si el tipo de tabla es de proyectos o manzanas
                if(tipo == "manzanas"){
                  setearProyectos()
                }else if(tipo == "proyectos"){
                  inicializarDataTableProyectos();

                }

  
            }else{
                sucursal_select.empty() 
                sucursal_select.append(`
                <option value="null">No hay sucursales</option>
            `)
            }
  
        }
      });
}; 

function agregarProyecto(){
    
    let nombre_proyecto = $("#nombre_proyecto").val();
    let sucursal_id = $("#sucursal").val();
  
    let dato = {
        type: "insercion",
          nombre_proyecto,
          sucursal_id
    };
  
    $.ajax({
        type: "POST",
        url: "../servidor/inventario/agregar-proyecto.php",
        data: dato,
        dataType: "JSON",
        success: function (response) {
          
            if(response.status == true) {
  
                Toast.fire({
                    icon: 'success',
                    title: response.mensaje
                  })
  
                  tabla.ajax.reload(null, false);
                  setearForm()
           
  
            }else{
                Toast.fire({
                    icon: 'error',
                    title: response.mensaje
                  })
            
            }
  
        }
      });
  
  
  
  };

  
function eliminarProyecto(id_proyecto){

    Swal.fire({
      icon: "question",
      html: "<b>¿Seguro de eliminarlo de la lista? Se borraran las manzanas asociadas a este proyecto</b>",
      confirmButtonText: "Si",
      showCancelButton: true,
      cancelButtonText: "Mejor no"
    }).then((response) => {
      if(response.isConfirmed) {
  
        let dato = {
          type: "eliminacion",
          id_proyecto: id_proyecto
      };
  
        $.ajax({
          type: "POST",
          url: "../servidor/inventario/eliminar-proyecto.php",
          data: dato,
          dataType: "JSON",
          success: function (response) {
            if(response.estatus == true){
         
              tabla.ajax.reload(null, false);
              Toast.fire({
                icon: 'success',
                title: response.mensaje
              })
            }
         
            
          }
      });
  
      }
    }) 
      
  }

function inicializarDataTableProyectos(){

    let sucursal_id = $("#sucursal").val()
    tabla = $('#example').DataTable({
      processing: true,
      serverSide: true,
      destroy: true,
      ajax:{
          url: '../servidor/inventario/server-process-proyectos.php?sucursal_id=' + sucursal_id ,
          dataType: 'json'
      },
      responsive: true,
      order: [0, 'asc'],
      columns:  [ 
          { data:0, title:'#' },
          { data:1, title:'Nombre' },
         /*  { data:12, title:'Imagen', render: ()=>{ 
            return `<img src="./img/productos/NA.jpg" style="width:60px; border-radius:5px; border:1px solid 	#B4B2B1">`;}},
           */{ data:null, title:'Opciones', render: function(row){
              return `
              <div class='row'>
                  <div class='col-12 col-md-12'>
                      <div class="btn btn-danger" onclick="eliminarProyecto(${row[0]})"><i class="fa-solid fa-trash"></i></div>
                  </div>
              </div>
              `
          }}
      ],
      
          language: language_options,
  
      
  });
  }