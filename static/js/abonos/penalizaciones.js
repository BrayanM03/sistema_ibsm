function penalizacionModal(id_abono, penalizacion_estatus){

    console.log(penalizacion_estatus);
    if(penalizacion_estatus == false){
         mensj = '¿Quieres agregar una penalización a este abono?';
    }else{
         mensj = '¿Quieres remover la penalización de este abono?';

    }
    Swal.fire({
        icon: 'question',
        html: `
       ${mensj}
        `,
        allowOutsideClick: true,
        confirmButtonText: "Si",
        showCancelButton: true,
        cancelButtonText: "Mejor no"
        
    }).then((res)=>{
        if(res.isConfirmed){
            trabajarPenalizacion(id_abono, penalizacion_estatus)
        }
    })

}


function trabajarPenalizacion(id_abono, penalizacion_estatus){
   
    $.ajax({
        type: "POST",
        url: "../servidor/abonos/agregar-penalizacion.php",
        data: {"id_abono":id_abono, "tipo": penalizacion_estatus},
        dataType: "JSON",
        success: function (response) {
            if(response.estatus){
                Swal.fire({
                    icon: 'success',
                    html: response.mensaje,
                    confirmButtonText: 'Entendido'
                })

                cargarDatosPagina()
            }
        }
    });
}