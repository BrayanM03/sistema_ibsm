cargarDatosPagina()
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
                            <div class="btn btn-primary" onclick="editarAbono( ${element.id})"><i class="fa-solid fa-edit"></i></div>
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

function editarAbono(id_abono){
    $.ajax({
        type: "post",
        url: "../servidor/abonos/traer-abono-individual.php",
        data: {'abono_id':id_abono},
        dataType: "json",
        success: function (response) {
            if(response.estatus){

                Swal.fire({
                    title: 'Editar abono',
                    html:`
                        <div class="container">
                            <div class="row">
                                <div class="col-4">
                                    <label for="no_abono_edit">No. abono</label>
                                    <input type="number" class="form-control"  value="${response.datos.datos_abono.no_abono}" id="no_abono_edit" placeholder="0">
                                </div>
                                <div class="col-4">
                                    <label for="fecha_edit">Fecha</label>
                                    <input type="datetime-local" class="form-control" id="fecha_edit">
                                </div>
                                <div class="col-4">
                                    <label for="monto_edit">Monto</label>
                                    <input type="number" class="form-control"  value="${response.datos.datos_abono.total}" id="monto_edit" placeholder="0">
                                </div>
                            </div>
                            <div class="row mt-3">
                                <div class="col-4">
                                    <label for="mes_edit">Mes</label>
                                    <select class="form-control" id="mes_edit" value="${response.datos.datos_abono.mes}">
                                        <option value="Enero">Enero</option>
                                        <option value="Febrero">Febrero</option>
                                        <option value="Marzo">Marzo</option>
                                        <option value="Abril">Abril</option>
                                        <option value="Mayo">Mayo</option>
                                        <option value="Junio">Junio</option>
                                        <option value="Julio">Julio</option>
                                        <option value="Agosto">Agosto</option>
                                        <option value="Septiembre">Septiembre</option>
                                        <option value="Octubre">Octubre</option>
                                        <option value="Noviembre">Noviembre</option>
                                        <option value="Diciembre">Diciembre</option>
                                    </select>
                                </div>
                                <div class="col-4">
                                    <label for="year_edit">Año</label>
                                    <select class="form-control" id="year_edit">
                                    </select>
                                </div>
                                <div class="col-4">
                                    <label for="tipo_edit">Tipo</label>
                                    <select class="form-control" id="tipo_edit" value="${response.datos.datos_abono.tipo}">
                                        <option value="">Selecciona un tipo</option>
                                        <option value="Abono">Abono</option>
                                        <option value="Enganche">Enganche</option>
                                        <option value="Adelanto">Adelanto</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    `,
                    didOpen(){
                        let year_edit = $("#year_edit");
                        let mes_edit = $("#mes_edit");
                        let tipo_edit = $("#tipo_edit");
                 
                        for ($i = 1970; $i <= 2080; $i++) {
                            year_edit.append('<option value="'+$i+'">'+$i+'</option>');
                        }

                        year_edit.val(response.datos.datos_abono.year)
                        mes_edit.val(response.datos.datos_abono.mes)
                        tipo_edit.val(response.datos.datos_abono.tipo)

                        const fecha = response.datos.datos_abono.fecha;
                        const hora = response.datos.datos_abono.hora;
                       // Simplifica la lógica para convertir la hora a formato 24 horas
                        const hora24 = hora.includes('pm') ? (parseInt(hora.replace('pm', '').trim()) % 12) + 12 : parseInt(hora.replace('am', '').trim()) % 12;
                        const minutos = hora.split(':')[1].replace(/\D/g, '');  // Obtén los minutos

                        // Combina la fecha y la hora en el formato correcto
                        const valorInput = `${fecha}T${hora24.toString().padStart(2, '0')}:${minutos.padStart(2, '0')}`;

                        // Setear el valor en el input
                       $('#fecha_edit').val(valorInput);
                    },
                    confirmButtonText: 'Actualizar',
                    showCloseButton:true,
                }).then(function(r){
                    if(r.isConfirmed){
                        let mes = $("#mes_edit").val()
                        let year = $("#year_edit").val()
                        let fecha = $("#fecha_edit").val()
                        let total = $("#monto_edit").val()
                        let tipo = $("#tipo_edit").val()
                        $.ajax({
                            type: "post",
                            url: "../servidor/abonos/actualizar-abono.php",
                            data: {id_abono, mes, year, fecha, total, tipo},
                            dataType: "json",
                            success: function (response) {
                                let icon = response.estatus == true ? 'success' : 'error';
                                Swal.fire(
                                    {icon:icon, title:response.mensaje, confirmButtonText: 'Entendido'}
                                )
                                cargarDatosPagina()
                            }
                        });
                    }
                })
            }else{
                Swal.fire()({
                    icon: 'error',
                    html: response.mensaje
                })
            }
        }
    });
    
}

function getParameterByName(name, url = window.location.href) {
    name = name.replace(/[\[\]]/g, '\\$&');
    var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)'),
        results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
}

