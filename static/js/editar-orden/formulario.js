

function actualizarDetalle(folio){
  let proyecto =  $("#proyecto").val()
  let proyecto_actual = $("#proyecto").attr('proyecto_actual')
  let manzana = $("#manzana").val()
  let lote = $("#lote").val()
  let precio = $("#precio").val()
  let norte = $("#norte").val()
  let sur = $("#sur").val()
  let este = $("#este").val()
  let oeste = $("#oeste").val()
  let area = $("#area").val()

  let enganche_1 = $("#enganche_1").val()
  let enganche_2 = $("#enganche_2").val()
  let enganche_3 = $("#enganche_3").val()
  let plazo = $("#plazo").val()
  let mensualidad = $("#mensualidad").val()
  let fecha_detalle = $("#fecha-detalle").val()
  let sucursal = $("#sucursal").val()

  if(proyecto == "null"){
    Toast.fire({
      icon: 'error',
      title:  "Selecciona un proyecto"
    })
  }else if(proyecto != proyecto_actual){
    Toast.fire({
      icon: 'error',
      title:  "El proyecto no puede ser distinto al actual, contacte al administrador."
    })
  }else if(manzana == "null"){
    Toast.fire({
      icon: 'error',
      title:  "Selecciona una manzana"
    })
  }else if(lote== "null"){
    Toast.fire({
      icon: 'error',
      title:  "Selecciona un lote"
    })
  }else if(precio <= 0){
    Toast.fire({
      icon: 'error',
      title:  "El precio no deberia en 0 o negativo"
    })
  } else{

    $.ajax({
      type: "POST",
      url: "../servidor/editar-orden/actualizar-detalle.php?folio=" + folio ,
      data: {
        proyecto,
        manzana,
        lote,
        precio,
        norte,
        sur,
        este,
        oeste,
        plazo,
        mensualidad,
        enganche_1,
        enganche_2,
        enganche_3,
        fecha_detalle,
        area,
        sucursal
      },
      dataType: "JSON",
      success: function (response) {
        if(response.status == true){
          Toast.fire({
            icon: 'success',
            title: response.message
          })

         
        }else{
          Toast.fire({
            icon: 'error',
            title:  response.message
          })
        }
        tabla.ajax.reload(null, false)
        traerTotales(0)
      }
    });

  }

}


function eliminarDetalle(id_prod){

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
        detalle_id: id_prod
    };

      $.ajax({
        type: "POST",
        url: "../servidor/historial/eliminar-detalle.php",
        data: dato,
        dataType: "JSON",
        success: function (response) {
        
        tabla.ajax.reload(null, false)
        traerTotales()
        Toast.fire({
          icon: 'success',
          title: "Eliminado correctamente"
        })
          
        }
    });

    }
  }) 
    
}

function traerTotales(tipo){
  
  $.ajax({
    type: "POST",
    url: "../servidor/nueva-orden/setear-datos.php",
    data: {"tipo": tipo},
    dataType: "JSON",
    success: function (response) {

    let neto = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(response.importe)

     $("#total_final").text(neto)
    }
  });
}
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer)
    toast.addEventListener('mouseleave', Swal.resumeTimer)
  }
})

activarEventosKeyUp()
function activarEventosKeyUp(){
    let porcentaje_utilidad = $("#porcentaje")
    let costo = $("#costo")
    let utilidad = $("#utilidad")
    let precio = $("#precio")
    let descuento = $("#descuento")

    costo.on('keyup change',()=>{
     
     let nueva_utilidad = (parseFloat(costo.val()) * (parseFloat(porcentaje_utilidad.val() ? porcentaje_utilidad.val() : 0)/ 100)).toFixed(2)
     let nuevo_precio_base = (parseFloat(costo.val()) + parseFloat(nueva_utilidad)).toFixed(2)
   
     utilidad.val(nueva_utilidad)
     precio.val(nuevo_precio_base)
     colocarDatosDePreciosEnLabel()
    })

    porcentaje_utilidad.on('keyup change',()=>{
      let nueva_utilidad = (parseFloat(costo.val()) * (parseFloat(porcentaje_utilidad.val() ? porcentaje_utilidad.val() : 0)/ 100)).toFixed(2)
      let nuevo_precio_base = (parseFloat(costo.val() ? costo.val() : 0) + parseFloat(nueva_utilidad)).toFixed(2)
      utilidad.val(nueva_utilidad)
      precio.val(nuevo_precio_base)
      colocarDatosDePreciosEnLabel()
    })

    utilidad.on('keyup change',()=>{
      let nuevo_porcentaje =  ((parseFloat(utilidad.val() ? utilidad.val() : 0) / parseFloat(costo.val() ? costo.val() : 0))*100).toFixed(2)
      let nuevo_precio_base = (parseFloat(costo.val() ? costo.val() : 0) + parseFloat(utilidad.val() ? utilidad.val() : 0)).toFixed(2)
      porcentaje_utilidad.val(nuevo_porcentaje)
      precio.val(nuevo_precio_base)
      colocarDatosDePreciosEnLabel()
    })

    precio.on('keyup change',()=>{
      let nueva_utilidad = (parseFloat(precio.val() ? precio.val() : 0) - parseFloat(precio.val() ? precio.val() : 0)).toFixed(2)
      let nuevo_porcentaje =  ((parseFloat(nueva_utilidad) / parseFloat(costo.val() ? costo.val() : 0))*100).toFixed(2)
      porcentaje_utilidad.val(nuevo_porcentaje)
      utilidad.val(nueva_utilidad)
      colocarDatosDePreciosEnLabel()
    })

    descuento.on('keyup change',()=>{
      colocarDatosDePreciosEnLabel()
    })
}

function colocarDatosDePreciosEnLabel(){
  let cant = $("#cantidad").val() ? $("#cantidad").val() : 0
  let precio_base = (parseFloat($("#precio").val() ? $("#precio").val() : 0)).toFixed(2)
  let precio_base_total = cant * precio_base
  let descuento = (parseFloat($("#descuento").val() ? $("#descuento").val() : 0)).toFixed(2)

  let descueno_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(descuento)
  let precio_base_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(precio_base)
  let precio_base_total_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(precio_base_total)
  $("#cantidad_label").text(cant)
  $("#precio_base_label").text(precio_base_f)
  $("#precio_base_total_label").text(precio_base_total_f)
  $("#descuento_label").text(descueno_f)

  let precio_final = precio_base_total - descuento;
  let precio_final_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(precio_final)
  $("#precio_final_label").text(precio_final_f)
}

