function cargarDatosPagina(){

    let id_detalle = getParameterByName('terreno_detalle_id')
    let orden_id = getParameterByName('orden_id')
    const role = $('#role').attr("role");

    fetch('../servidor/abonos/traer-datos-abonos.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({folio: orden_id, detalle_id: id_detalle})
        })
        .then(response => response.json())
        .then((data) =>{ 
    
            //Estableciendo datos
            $("#cliente").val(data.data.cliente_etiqueta)
            let datos_terreno = data.data.detalle_orden[0]
            $("#proyecto").val(datos_terreno.proyecto)
            $("#manzana").val(datos_terreno.manzana)
            $("#lote").val(datos_terreno.lote)
            $("#mensualidad-label").attr("mensualidad", datos_terreno.mensualidad)
            $("#precio-total").val(datos_terreno.precio)
            $("#total-abonado").val(datos_terreno.pagado)
            $("#restante").val(datos_terreno.restante)
            $("#lote").val(datos_terreno.lote)
            bar.animate(datos_terreno.porcentaje_pago);
            document.getElementById('logo-proyecto').src='img/icons/'+data.data.proyecto_id+'.jpg'

            
            if(datos_terreno.abonos == null){
                $("#abonos").val(0)
                $("#tbody-abonos").empty();
                $("#tbody-abonos").append(`
                <tr>
                <td class="text-center p-3" colspan="8">
                <img src="./img/load.gif" style="width: 130px"><br>
                Cargando...
                </td>
                </tr>
                `)
                setTimeout(()=>{
                    $("#tbody-abonos").empty();
                  
                        $("#tbody-abonos").append(`
                        <tr>
                        <td class="p2 text-center" colspan="8">No hay datos en esta tabla</td>
                       
                        </tr>
                        `)
                
                }, 2000)

                $("#mensualidad").val("0/"+datos_terreno.plazo)
                
            }else{
    
                $("#abonos").val(datos_terreno.abonos.length)
                $("#tbody-abonos").empty();
                $("#tbody-abonos").append(`
                <tr>
                <td class="text-center p-3" colspan="10">
                <img src="./img/load.gif" style="width: 130px"><br>
                Cargando...
                </td>
                </tr>
                `)
                setTimeout(()=>{
                    $("#tbody-abonos").empty();
                     flag = 0
                    datos_terreno.abonos.forEach(element => {
                     
                        if(element.tipo == "Abono"){
                            flag += 1
                        }

                       
                        const fechaObj = new Date(Date.UTC(
                            Number(element.fecha.substr(0,4)), 
                            Number(element.fecha.substr(5,2))-1, 
                            Number(element.fecha.substr(8,2))
                          ));
                        const dia = fechaObj.getUTCDate().toString().padStart(2, '0');
                        const mes = (fechaObj.getUTCMonth() + 1).toString().padStart(2, '0');
                        const anio = fechaObj.getUTCFullYear();
                        const fechaFormateada = `${dia}/${mes}/${anio}`;
                        

                        if(role == 'sales' || role == 'visitor'){
                            $("#tbody-abonos").append(`
                            <tr>
                            <td>${element.id}</td>
                            <td>${element.no_abono}</td>
                            <td>${fechaFormateada}</td>
                            <td>${element.hora}</td>
                            <td>${element.total}</td>
                            <td>${element.mes}</td>
                            <td>${element.year}</td>
                            <td>${element.tipo}</td>
                            <td>${element.usuario}</td>
                            <td>
                            <div class="btn btn-danger" onclick="verTicketAbono( ${element.id})"><i class="fa-solid fa-file-pdf"></i></div>
                            <div class="btn ${element.penalizacion == 'true' ? 'btn-info':'btn-secondary'}" onclick="penalizacionModal( ${element.id},  ${element.penalizacion})"><i class="fa-solid fa-bomb"></i></div>
                           
                            </td>
                        </tr>
                            `)
                        }else{

                            $("#tbody-abonos").append(`
                            <tr>
                            <td>${element.id}</td>
                            <td>${element.no_abono}</td>
                            <td>${fechaFormateada}</td>
                            <td>${element.hora}</td>
                            <td>${element.total}</td>
                            <td>${element.mes}</td>
                            <td>${element.year}</td>
                            <td>${element.tipo}</td>
                            <td>${element.usuario}</td>
                            <td>
                            <div class="btn btn-danger" onclick="verTicketAbono( ${element.id})"><i class="fa-solid fa-file-pdf"></i></div>
                            <div class="btn btn-warning" onclick="borrarTicketABono( ${element.id})"><i class="fa-solid fa-trash"></i></div>
                            <div class="btn ${element.penalizacion == 'true' ? 'btn-info':'btn-secondary'}" onclick="penalizacionModal( ${element.id},  ${element.penalizacion})"><i class="fa-solid fa-bomb"></i></div>
                            </td>
                        </tr>
                            `)
                        }
                        
                    });

                    $("#mensualidad").val(flag+"/"+datos_terreno.plazo)
                },2000)
                
            }
            
            
    
    
    
        })
}

