function getParameterByName(name, url = window.location.href) {
    name = name.replace(/[\[\]]/g, '\\$&');
    var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)'),
        results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
}

let folio = getParameterByName('folio')

$.ajax({
    type: "POST",
    url: "../servidor/editar-orden/traer-datos-orden.php",
    data: {"folio": folio},
    dataType: "JSON",
    success: function (response) {

        if(response.estatus == true){
            $("#nombre_cliente").attr("id_cliente", response.datos_cliente.id)

            if(response.datos_cliente.direccion == false){
                $("#direccion_cliente").empty().append(`
                <option value="null">Este cliente no cuenta con una dirección asignada</option>
                `)
            }else{
                $("#select2-cliente-container").text(response.datos_cliente.nombre)
              $("#direccion_cliente").empty()
            response.datos_cliente.direccion.forEach(element => {
                let direccion_id = element[0]
            
                let calle = element.calle == null || element.calle == "null" ? "" : element.calle
                let colonia = element.colonia == null || element.colonia == "null" ? "" : element.colonia
                let numero_int = element.numero_int == null || element.numero_int == "null" ? "" : 'interior ' + element.numero_int
                let numero_ext = element.numero_ext == null || element.numero_ext == "null" ? "" :  'numero ' + element.numero_ext
                let cp = element.cp == null || element.cp == "null" ? "" : element.cp
                let ciudad = element.ciudad == null || element.ciudad == "null" ? "" : element.ciudad
                let municipio = element.municipio == null || element.municipio == "null" ? "" : element.municipio
                let estado = element.estado == null || element.estado == "null" ? "" : element.estado
                let pais = element.pais == null || element.pais == "null" ? "" : element.pais
                let direccion_tag = `${calle} ${numero_ext} ${numero_int} ${colonia} ${cp} ${municipio} ${estado} ${pais}`
                $("#direccion_cliente").append(`
                    <option value="${direccion_id}">${direccion_tag}</option>
                `)
            });

        }

        if(response.datos_cliente.correos == false){
            $("#correo_cliente").empty().append(`
            <option value="null">Este cliente no cuenta con un correo asignado</option>
            `)
          }else{
  
            $("#correo_cliente").empty()
            response.datos_cliente.correos.forEach(element => {
              let correo_id = element[0]
              let correo_tag = `${element.correo} ---- ${element.etiqueta}`
              $("#correo_cliente").append(`
                  <option value="${correo_id}">${correo_tag}</option>
              `)
            });

          }
  
          $("#telefono_cliente").val(response.datos_cliente.telefono)
          $("#fecha").val(response.datos_orden.fecha)
          $("#direccion_cliente").val(response.datos_orden.direccion_id)
          $("#correo_cliente").val(response.datos_orden.correo_id)
          $("#comentario").val(response.datos_orden.comentario)

          
            
        }
        
        setTimeout(function(){
            $('#proyecto').val(response.datos_orden.proyecto_id)
            $("#logo-proyecto").attr("src", 'img/icons/'+response.datos_orden.proyecto_id+'.jpg')
            console.log(response.datos_orden.proyecto_id);
            $("#proyecto").attr('proyecto_actual', response.datos_orden.proyecto_id)
            updateSecondSelect()
        },100)
        
    }
});


