function realizarCompraVenta(){
    let enganche_suma = $('#total_final').attr('enganche_suma')
    let ftmoneda_enganche_suma = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(enganche_suma)
    let user_sucursal = $("#sucursal").val()
    let user_project = localStorage.getItem("proyecto")
   
    let proyecto = $("#proyecto").val()
    
    let cliente = $("#nombre_cliente").attr("id_cliente")
    let fecha = $("#fecha").val()
    let direccion_cliente = $("#direccion_cliente").val()
    let correo_cliente = $("#correo_cliente").val()
    let telefono_cliente = $("#telefono_cliente").val()
    let comentario = $("#comentario").val();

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

        Swal.fire({
            title: 'Ingresa el monto que recibes del cliente',
            html: `
                <div class="container">
                   <div class="row">
                       <div class="col-12">
                            <input type="number" name="monto_recibido" id="monto_recibido" class="form-field" placeholder="0.00">
                       </div>
                       <div class="col-12 mt-3">
                            <span>La suma de los enganches fue ${ftmoneda_enganche_suma}, debes devolver: </span> <input type="text" class="form-field mt-2" id="devolucion" placeholder="0.00" style="background-color:whitesmoke" disabled>
                       </div>
            `,
            didOpen: function(){
                $("#monto_recibido").on('keyup', function(){
                    let actual_val = $("#monto_recibido").val().trim()=='' ? 0 : $("#monto_recibido").val();
                    let cambio = parseFloat(actual_val) - parseFloat(enganche_suma);
                    if(cambio < 0){
                        $("#devolucion").css('border', '1px solid red');
                        $("#devolucion").val('Cambio negativo')
                    }else{
                        $("#devolucion").css('border', '1px solid green');
                        $("#devolucion").val(cambio)
                    }
    
                })
            },
            confirmButtonText: 'Proceder',
            showCloseButton: true
        }).then(function(r){
            if(r.isConfirmed){

                let valor_mover_terreno = getParameterByName('mover_terreno')
                console.log(valor_mover_terreno)
                if(valor_mover_terreno == 'true'){

                    let id_detalle = getParameterByName('id_detalle')
                    let id_proyecto_anterior = getParameterByName('proyecto')
                    let manzana_anterior = getParameterByName('manzana')
                    let lote_anterior = getParameterByName('lote')
                    $.ajax({
                        type: "POST",
                        url: "../servidor/editar-orden/procesar-movimiento-terreno-venta.php",
                        data: {
                            cliente, fecha, comentario, direccion_cliente, correo_cliente, 
                            telefono_cliente,proyecto, user_sucursal, id_detalle, id_proyecto_anterior, manzana_anterior, lote_anterior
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
            
                                        if(response.array_detalle.length > 0){
            
            
                                        response.array_detalle.forEach(element => {
                                            guardarContrato(element.id,element.orden_id, response.datos_cliente.correo, response.datos_cliente.nombre, cliente)
            
                                            $("#detalles-de-orden").append(`
                                            <h3>Venta realiza</h3>
                                            Comprobantes enviados
                                            <a href="#" class="list-group-item list-group-item-action">
            
                                                <div class="row">
                                                    <div class="col-md-8">
                                                        Proyecto: ${element.proyecto} - Manzana: ${element.manzana} - Lote: ${element.lote}
                                                    </div>
                                                    <div class="col-md-4">
                                                        <div class="btn btn-danger" onclick="verContrato( ${element.id},${element.orden_id})">Ver contrato</div>
                                                    </div>
                                                </div>
            
                                            </a>
                                            `)
            
                                        });
            
                                     
                                        if(response.abonos.length > 0){
                                            response.abonos.forEach(element => {
                                                guardarTicketAbono(element)
                                            });
                                        }
            
                                        }else{
                                            $("#detalles-de-orden").append(`
                                            <a href="#" class="list-group-item list-group-item-action">
                                                Sin datos
                                            </a>
                                            `)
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
                }else{

                    $.ajax({
                        type: "POST",
                        url: "../servidor/nueva-orden/procesar-compra-venta.php",
                        data: {
                            cliente, fecha, comentario, direccion_cliente, correo_cliente, telefono_cliente,proyecto, user_sucursal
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
            
                                        if(response.array_detalle.length > 0){
            
            
                                        response.array_detalle.forEach(element => {
                                            guardarContrato(element.id,element.orden_id, response.datos_cliente.correo, response.datos_cliente.nombre, cliente)
            
                                            $("#detalles-de-orden").append(`
                                            <h3>Venta realiza</h3>
                                            Comprobantes enviados
                                            <a href="#" class="list-group-item list-group-item-action">
            
                                                <div class="row">
                                                    <div class="col-md-8">
                                                        Proyecto: ${element.proyecto} - Manzana: ${element.manzana} - Lote: ${element.lote}
                                                    </div>
                                                    <div class="col-md-4">
                                                        <div class="btn btn-danger" onclick="verContrato( ${element.id},${element.orden_id})">Ver contrato</div>
                                                    </div>
                                                </div>
            
                                            </a>
                                            `)
            
                                        });
            
                                     
                                        if(response.abonos.length > 0){
                                            response.abonos.forEach(element => {
                                                guardarTicketAbono(element)
                                            });
                                        }
            
                                        }else{
                                            $("#detalles-de-orden").append(`
                                            <a href="#" class="list-group-item list-group-item-action">
                                                Sin datos
                                            </a>
                                            `)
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
        })

        
    }

}

function cancelarMoverTerreno(){

}

function getParameterByName(name) {
    name = name.replace(/[\[]/, "\\[").replace(/[\]]/, "\\]");
    var regex = new RegExp("[\\?&]" + name + "=([^&#]*)"),
    results = regex.exec(location.search);
    return results === null ? "" : decodeURIComponent(results[1].replace(/\+/g, " "));
}