
function capturarDatos(orden_id, detalle_id){

    let monto_abono = $("#monto-abono").val().trim() == '' ? 0 : $("#monto-abono").val() 
    let mes_abono = $("#mes-abono").val()
    let year_abono = $("#year-abono").val()
    let fecha_abono = $("#fecha-abono").val()
    let tipo_abono = $("#tipo-abono").val()

    if(monto_abono <= 0 || monto_abono == "" || monto_abono == null){
       
        Toast.fire({
            icon: 'error',
            title:  "Escribe un abono, la cantidad no debe ser negativa"
          })
    }else if(fecha_abono.length == 0 || fecha_abono == ""){
        Toast.fire({
            icon: 'error',
            title:  "Escribe una fecha" 
          })
    }else if(mes_abono.length == null){
        Toast.fire({
            icon: 'error',
            title:  "Selecciona un mes de abono o adelanto" 
          })
    }else{

        let ftmoneda_monto = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(monto_abono)
        Swal.fire({
            title: 'Ingresa el monto que recibes del cliente',
            html: `
                <div class="container">
                   <div class="row">
                       <div class="col-12">
                            <input type="number" name="monto_recibido" id="monto_recibido" class="form-field" placeholder="0.00">
                       </div>
                       <div class="col-12 mt-3">
                            <span>La suma de los enganches fue ${ftmoneda_monto}, debes devolver: </span> <input type="text" class="form-field mt-2" id="devolucion" placeholder="0.00" style="background-color:whitesmoke" disabled>
                       </div>
            `,
            didOpen: function(){
                $("#monto_recibido").on('keyup', function(){
                    let actual_val = $("#monto_recibido").val().trim()=='' ? 0 : $("#monto_recibido").val();
                    let cambio = parseFloat(actual_val) - parseFloat(monto_abono);
                    if(cambio < 0){
                        $("#devolucion").css('border', '1px solid red');
                        $("#devolucion").val('Cambio negativo')
                    }else{
                        $("#devolucion").css('border', '1px solid green');
                        $("#devolucion").val(cambio)
                    }
    
                })
            },
            confirmButtonText: 'Realizar abono',
            showCloseButton: true
        }).then(function(r){
            if(r.isConfirmed){
                if(tipo_abono == "Adelanto"){

                    let mensualidad = parseFloat($("#mensualidad-label").attr("mensualidad"))
                    let mensualidad_calc =  parseFloat(monto_abono) / mes_abono.length
                    let diferencia =  mensualidad - mensualidad_calc;
                    console.log(mensualidad_calc);
                    console.log(mensualidad);
                    console.log(diferencia);
                    
                    if(mensualidad_calc == mensualidad){
                        realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono)
                    }else if(mensualidad_calc >= mensualidad && mes_abono.length == 1){
        
                        Swal.fire({
                            icon: "warning",
                            html: `<b>Advertencia:</b> El monto calculado es mayor al numero de meses elegidos,
                            la diferencia no se reflejará.
                             `
                        })
        
                    }else if(mensualidad_calc >= mensualidad){
                        Swal.fire({
                            icon: "warning",
                            html: `<b>Advertencia:</b> El monto calculado es mayor a la mensualidad, la diferencia se cargara al ultimo mes
                            ¿Quieres realizarlo?`,
                            showCancelButton: true,
                            cancelButtonText: "Mejor no",
                            confirmButtonText: "Si"
                        }).then((re)=>{
                            if(re.isConfirmed){
                                realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono)
                            }
                        })
                       
                    }else if(mensualidad_calc < mensualidad && mes_abono.length == 1){
                        Swal.fire({
                            icon: "warning",
                            html: `<b>Advertencia:</b> El monto calculado es menor a la mensualidad, 
                            ¿Quieres realizarlo?`,
                            cancelButtonText: "Mejor no",
                            confirmButtonText: "Si"
                        }).then((re)=>{
                            if(re.isConfirmed){
                                realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono)
                            }
                        })
        
                    }else if(mensualidad_calc < mensualidad){
                        Swal.fire({
                            icon: "warning",
                            html: `<b>Advertencia:</b> El monto calculado es menor a las mensualidades,
                             la diferencia se cargara al ultimo mes
                            ¿Quieres realizarlo?`,
                            showCancelButton:true,
                             cancelButtonText: "Mejor no",
                             confirmButtonText: "Si"
                         }).then((re)=>{
                             if(re.isConfirmed){
                                 realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono)
                             }
                         })
        
                    }else{
                        Swal.fire({
                            icon: "error",
                            html: `Ha ocurrido un error con el procesamiento de las cantidades`
                        })
                    }
                  
                }else{
                    realizarAbono(monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono)
                }
            }});

    }

    

}


function borrarTicketABono(abono_id){

    Swal.fire({
        html: `
        ¿Deseas eliminar este abono?<br> Se ajustaran las cantidades
        `,
        allowOutsideClick: true,
        confirmButtonText: "Si",
        showCancelButton: true,
        cancelButtonText: "Mejor no"
        
    }).then((res)=>{
        if(res.isConfirmed){
            $.ajax({
                type: "POST",
                url: "../servidor/abonos/eliminar-abono.php",
                data: {abono_id},
                dataType: "JSON",
                success: function (response) {
                    if(response.estatus == true){
                        Swal.fire({
                            icon: 'success',
                            html: `
                            Abono eliminado<br>
                            `,
                            allowOutsideClick: true,
                            confirmButtonText: "Entendido",
                            showCancelButton: false,
                            
                        })
        
                    }else{
                        Swal.fire({
                            icon: 'error',
                            html: `
                            Ocurrio un error: ${response.mensaje}
                            `,
                            allowOutsideClick: true,
                            showCancelButton: false,
                            confirmButtonText: "Entendido",

                            
                        })
                    }

                    cargarDatosPagina()
                }
            });
        }
    })

    

}


function realizarAbono(monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono){
$.ajax({
        type: "POST",
        url: "../servidor/abonos/realizar-abono.php",
        data: {monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono},
        dataType: "JSON",
        success: function (response) {

            console.log(response);
            if(response.estatus == true){
                response.arreglo_folios.forEach(abono_id => {
                    guardarTicketAbono(abono_id)
                });
                
                Swal.fire({
                    icon: 'success',
                    html: `
                    Abono realizado<br>
                    `,
                    allowOutsideClick: true,
                    confirmButtonText: "Entendido",
                    showCancelButton: true,
                    
                }).then((re)=>{
                    if(re.isConfirmed){

                        cargarDatosPagina()

                    }else{
                        cargarDatosPagina()
                    }
                })

            }else if(response.estatus == false){
                Swal.fire({
                    icon: 'error',
                    html: `
                    Ocurrio un error: ${response.mensaje}
                    `,
                    allowOutsideClick: true,
                    confirmButtonText: "Entendido",
                    showCancelButton: false,
                    
                })

                cargarDatosPagina()
            }
           
            
        }
    });
}

function realizarAdelanto(monto_abono, meses_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono){
    
    $.ajax({
        type: "POST",
        url: "../servidor/abonos/realizar-adelanto.php",
        data: {monto_abono, meses_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono},
        dataType: "JSON",
        success: function (response) {

            if(response.estatus == true){
                response.arreglo_folios.forEach(abono_id => {
                    guardarTicketAbono(abono_id)
                });
                //

                Swal.fire({
                    icon: 'success',
                    html: `
                    Abono realizado<br>
                    `,
                    allowOutsideClick: true,
                    confirmButtonText: "Entendido",
                    showCancelButton: false,
                    cancelButtonText: "Mejor no"
                    
                }).then((re)=>{
                    if(re.isConfirmed){
                        cargarDatosPagina()

                    }else{
                        cargarDatosPagina()
                    }
                })

            }else if(response.estatus == false){
                Swal.fire({
                    icon: 'error',
                    html: `
                    Ocurrio un error: ${response.mensaje}
                    `,
                    allowOutsideClick: true,
                    confirmButtonText: "Entendido",
                    showCancelButton: false,
                    
                })

                cargarDatosPagina()
            }
           
            
        }
    });

}
const Toast = Swal.mixin({
    toast: true,
    position: 'bottom-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer)
      toast.addEventListener('mouseleave', Swal.resumeTimer)
    }
  })