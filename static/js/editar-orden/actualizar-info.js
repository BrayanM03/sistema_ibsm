function actualizarDatosGenerales(folio){
    let user_sucursal = localStorage.getItem("sucursal")
    let user_project = localStorage.getItem("proyecto")

    let cliente = $("#nombre_cliente").attr("id_cliente")
    let fecha = $("#fecha").val()
    let direccion_cliente = $("#direccion_cliente").val()
    let correo_cliente = $("#correo_cliente").val()
    let telefono_cliente = $("#telefono_cliente").val()
    let comentario = $("#comentario").val()


    if(fecha == "" || fecha == null){
        Toast.fire({
            icon: 'error',
            title: "Selecciona una fecha"
          })
    }else if(cliente == null || cliente == ""){
        Toast.fire({
            icon: 'error',
            title: "Selecciona un cliente"
          })
    }else{

        $.ajax({
            type: "POST",
            url: "../servidor/editar-orden/actualizar-datos-generales.php",
            data: {
                cliente, fecha, comentario, direccion_cliente, folio, correo_cliente, telefono_cliente, user_project, user_sucursal
            },
            dataType: "JSON",
            success: function (response) {
                if(response.estatus == true){
                    traerTotales(1)
                    Swal.fire({
                        icon: 'success',
                        html: response.mensaje,
                        allowOutsideClick: false,
                        confirmButtonText: "Aceptar", 
                        didOpen: function(){

                            if(response.estatus == true){

                                Toast.fire({
                                    icon: 'success',
                                    title:  "Datos actualizados"
                                  })

                         

                            }else{
                                Toast.fire({
                                    icon: 'error',
                                    title:  "Hubo un error con la actualización"
                                  })
                            }


                        },
                        html: `
                            <div class="container">

                            <div class="list-group">
                            <a href="#" class="list-group-item list-group-item-action active" aria-current="true">
                                Ver contratos
                            </a>
                            <div id="detalles-de-orden">
                                
                            </div>
                            
                            </div>

                            </div>
                        
                        `,
                    }).then((res)=>{
                        if(res.isConfirmed){
                           
                        }
                    })
                }else{
                    Swal.fire({
                        icon: 'error',
                        html: `${response.mensaje}`,
                        confirmButtonText: "Ver remisión",
                        
                    })
                }
                tabla.ajax.reload(null, true)
            }
        });
    }

}
