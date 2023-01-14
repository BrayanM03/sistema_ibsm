
function capturarDatos(orden_id, detalle_id){

    let monto_abono = $("#monto-abono").val() 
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
    }else{

        console.log(tipo_abono);
        console.log(mes_abono);
        if(tipo_abono == "Adelanto"){

            let mensualidad = parseFloat($("#mensualidad-label").attr("mensualidad"))
            let mensualidad_calc =  parseFloat(monto_abono) / mes_abono.length
            console.log(mensualidad_calc);
            console.log(mensualidad);
            if(mensualidad_calc != mensualidad){
                Swal.fire({
                    icon: "warning",
                    html: `<b>Advertencia:</b> El monto del adelanto no es igual a la suma de la mensualidad de los meses elegidos
                    
                    <p><small style="color:gray;">Si continuas la cantidad se repartira en cantides iguales entre los meses elegidos</small></p> 
                    ¿Continuar?`
                }).then((re)=>{
                    if(re.isConfirmed){
                        realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono)
                    }
                })
            }else{
                realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono)
            }
          
        }else{
            realizarAbono(monto_abono, mes_abono, year_abono, fecha_abono, orden_id, detalle_id, tipo_abono)
        }
    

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

            console.log(response);
            if(response.estatus == true){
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