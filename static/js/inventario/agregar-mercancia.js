



function setearForm() {
  
  $("#numero_manzana").val("");
 $("#cantidad_lotes").val("");
  
};


function eliminarProducto(id_manzana){

  Swal.fire({
    icon: "question",
    html: "<b>¿Seguro de eliminarlo de la lista?</b>",
    confirmButtonText: "Si",
    showCancelButton: true,
    cancelButtonText: "Mejor no"
  }).then((response) => {
    if(response.isConfirmed) {

      let dato = {
        type: "eliminacion",
        id_detalle: id_manzana
    };

      $.ajax({
        type: "POST",
        url: "../servidor/inventario/eliminar-manzana.php",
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

function restearTabla(id){
  $.ajax({
      type: "POST",
      url: "../servidor/inventario/reset-entrada-temp.php",
      data: {id:id},
      dataType: "JSON",
      success: function (response2) { 
          if(response2.status == true){
            tabla.ajax.reload(null, false);
  
             
          }
      }
  });
  
}  



