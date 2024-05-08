function verDetalleOrden(id){
    const role = $('#role').attr("role");

    Swal.fire({
        icon: 'info',
        title: "Orden folio: " + id,
        allowOutsideClick: false,
        customClass: 'swal-wide',
        confirmButtonText: "Aceptar",
        showCloseButton: true,
        didOpen: ()=>{

            fetch('../servidor/historial/traer-datos-compra-venta.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({folio: id})
            })
            .then(response => response.json())
            .then((data) =>{
           
                //Setando datos orden

                $("#cliente").text(data.data.cliente_etiqueta);

                const fechaObj = new Date(Date.UTC(
                    Number(data.data.fecha.substr(0,4)), 
                    Number(data.data.fecha.substr(5,2))-1, 
                    Number(data.data.fecha.substr(8,2))
                  ));

                const diax = fechaObj.getUTCDate().toString().padStart(2, '0');
                const mesx = (fechaObj.getUTCMonth() + 1).toString().padStart(2, '0');
                const aniox = fechaObj.getUTCFullYear();
                const fechaFormatead = `${diax}/${mesx}/${aniox}`;
                $("#fecha").text(fechaFormatead);
                $("#direccion").text(data.data.direccion);
                $("#correo").text(data.data.correo);
                $("#comentario-orden").val(data.data.comentario)
                document.getElementById('proyecto-logo').src='img/icons/'+data.data.proyecto_id+'.jpg'
                document.getElementById('nombre-proyecto-orden').innerHTML=data.data.detalle_orden[0].proyecto
             //Invocando graficos
             
                // Pie chart
                var triggerEl = document.querySelector('#list-tab a[href="#list-messages"]')
                var triggerDocs = document.querySelector('#list-tab a[href="#list-settings"]')

                //var tabElms = document.querySelectorAll('a[data-bs-toggle="list"]')

                var tabElms = document.querySelectorAll('a[data-bs-toggle="list"]')
        tabElms.forEach(function(tabElm) {
        tabElm.addEventListener('shown.bs.tab', function (event) {
            event.target // newly activated tab
            event.relatedTarget // previous active tab
          /*   console.log( event.target);
            console.log(triggerEl); */
            if(event.target === triggerEl){
                
                    $("#area-grafico").append(`
                    <div class="align-self-center w-100 p-2">
										<div class="py-3">
											<div class="chart chart-xs">
												<canvas id="chartjs-dashboard-pie"></canvas>
											</div>
										</div>

										<table class="table w-70 mb-2" id="tabla-datos-abonos">
											<tbody>
												<tr>
													<td><b>Precio total:<b></td>
													<td class="text-end" id="precio-total"></td>
												</tr>
												<tr>
													<td>Total abonado</td>
													<td class="text-end" id="total-abonado"></td>
												</tr>
												<tr>
													<td>Restante</td>
													<td class="text-end" id="restante"></td>
												</tr>
											</tbody>
										</table>
									</div>
                    
                    `)

                    let total =    parseFloat(data.data.detalle_orden[0].precio)
                    let restante =    parseFloat(data.data.detalle_orden[0].restante)
                    let pagado =    parseFloat(data.data.detalle_orden[0].pagado)

                    let total_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(total)
                    let restante_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(restante)
                    let total_abonado_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(pagado)

                    $("#precio-total").text(total_f)
                    $("#total-abonado").text(total_abonado_f)
                    $("#restante").text(restante_f)
                    setGraph(pagado, restante)


            }else if(event.target === triggerDocs){
                $("#area-grafico").empty()
                establecerDocumentos(data.data.id_cliente)
            }else{
                $("#area-grafico").empty()
                console.log("no son los mismo");
            }
        })
        })
                
               
            

             //Datos del cliente
             $("#cliente").val(data.data.cliente_etiqueta);
             $("#telefono").val(data.data.telefono);
             $("#correo").val(data.data.correo);
             $("#direccion").val(data.data.direccion);

             //Detalle de orden
             $("#body-estatus").empty();
             $("#body-contratos").empty();
             $("#select-abonos").empty();

             let precio_total = 0;
             let mensualidad_total = 0;
             data.data.detalle_orden.forEach(element => {
                let total_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(element.precio)

                if(element.estatus == "Vencida"){
                    clase_lista = "list-group-item-danger"
                }else{
                    clase_lista = ""
                }

                precio_total += parseFloat(element.precio);
                mensualidad_total += parseFloat(element.mensualidad);

                const fechaObj = new Date(Date.UTC(
                    Number(element.fecha_vencimiento.substr(0,4)), 
                    Number(element.fecha_vencimiento.substr(5,2))-1, 
                    Number(element.fecha_vencimiento.substr(8,2))
                  ));
                const dia = fechaObj.getUTCDate().toString().padStart(2, '0');
                const mes = (fechaObj.getUTCMonth() + 1).toString().padStart(2, '0');
                const anio = fechaObj.getUTCFullYear();
                const fechaVenFormateada = `${dia}/${mes}/${anio}`;

                if(role == "sales"  || role == "visitor"){
                    $("#body-estatus").append(`
                    <a class="list-group-item list-group-item-action ${clase_lista}" id="list-profile-list">
                    <div class="row">
                            <div class="col-1">
                               ${element.codigo}
                            </div>
                            <div class="col-2">
                               ${element.proyecto}
                            </div>
                            <div class="col-1">
                              ${element.manzana}
                            </div>
                            <div class="col-1">
                              ${element.lote}
                            </div>
                            <div class="col-1">
                              ${element.area}
                            </div>
                            <div class="col-2"> 
                              ${total_f}
       
                            </div>
                            <div class="col-2"> 
                            ${fechaVenFormateada}
     
                          </div>
                            <div class="col-1"> 
                              ${element.estatus}
       
                            </div>
    
                            <div class="col-1">  
                            </div>
    
                    </div>
       
                    </a>
                    `);
                }else{
                    $("#body-estatus").append(`
                    <a class="list-group-item list-group-item-action ${clase_lista}" id="list-profile-list">
                    <div class="row">
                            <div class="col-1">
                               ${element.codigo}
                            </div>
                            <div class="col-2">
                               ${element.proyecto}
                            </div>
                            <div class="col-1">
                              ${element.manzana}
                            </div>
                            <div class="col-1">
                              ${element.lote}
                            </div>
                            <div class="col-1">
                              ${element.area}
                            </div>
                            <div class="col-2"> 
                              ${total_f}
       
                            </div>
                            <div class="col-2"> 
                            ${fechaVenFormateada}
     
                          </div>
                            <div class="col-1"> 
                              ${element.estatus}
       
                            </div>
    
                            <div class="col-1">  
                                <div class="btn btn-warning" onclick="eliminarDetalle(${element.id}, ${id})"><i class="fa-solid fa-trash"></i></div>
                            </div>
    
                    </div>
       
                    </a>
                    `);
                }
                
             });

             $("#mens-total").val(mensualidad_total)
             precio_total =  Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(precio_total)
             mensualidad_total = Intl.NumberFormat('es-MX',{style:'currency', currency:'MXN'}).format(mensualidad_total)
             $("#precio-neto").text(precio_total)
             $("#mensualidad-total").text(mensualidad_total)

             //Contratos
             data.data.detalle_orden.forEach(element => {
                if(element.estatus == "Vencida"){
                    clase_lista = "list-group-item-danger"
                }else{
                    clase_lista = ""
                }

                $("#body-contratos").append(`
                <a class="list-group-item list-group-item-action ${clase_lista}" id="list-profile-list">
                <div class="row">
                        <div class="col-3">
                           ${element.codigo}
                        </div>
                        <div class="col-3">
                           ${element.proyecto}
                        </div>
                        <div class="col-2">
                          ${element.manzana}
                        </div>
                        <div class="col-2">
                          ${element.lote}
                        </div>
                        <div class="col-2">
                          <div class="btn btn-danger" onclick="verContrato( ${element.id},${element.orden_id})"><i class="fa-solid fa-file-pdf"></i></div>
                          <div class="btn btn-info" onclick="EnviarContrato( ${element.id}, ${data.data.id_cliente}, ${id})"><i class="fa-solid fa-envelope"></i></div>
                        </div>
                </div>
   
                </a>
                `);
             });

             //Abonos
             data.data.detalle_orden.forEach(element => {
                $("#select-abonos").append(`
                <option value="${element.id}">
                    ${element.codigo} ${element.proyecto} Manzana ${element.manzana} Lote ${element.lote}
                </option>
                `);


             })

             let primer_terreno = data.data.detalle_orden[0]
             const abonos_primer_terreno = primer_terreno.abonos
             let ide_detalle = primer_terreno.id
             $("#btn-add-abono").attr("href", "agregar-abono.php?orden_id="+ data.data.id +"&terreno_detalle_id=" + ide_detalle)
             $("#btn-add-abono").attr("target", "_blank" )
             
             $("#body-abonos").empty()
             if(abonos_primer_terreno !== undefined){
                abonos_primer_terreno.forEach(el => {
                    let total = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(el.total)
                    let restante = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(el.restante)
                    let total_abonado = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(el.total_abonado)

                    const fechaObj = new Date(Date.UTC(
                        Number(el.fecha.substr(0,4)), 
                        Number(el.fecha.substr(5,2))-1, 
                        Number(el.fecha.substr(8,2))
                      ));
                    const dia = fechaObj.getUTCDate().toString().padStart(2, '0');
                    const mes = (fechaObj.getUTCMonth() + 1).toString().padStart(2, '0');
                    const anio = fechaObj.getUTCFullYear();
                    const fechaFormateada = `${dia}/${mes}/${anio}`;

                    if(role == 'sales'  || role == 'visitor'){
                        $("#body-abonos").append(`
                        <a class="list-group-item list-group-item-action">
                                <div class="row">
        
                                    <div class="col-1">
                                        ${el.no_abono}
                                    </div>
                                    <div class="col-2">
                                        ${fechaFormateada}
                                    </div>
                                    <div class="col-1">
                                        ${total}
                                    </div>
                                    <div class="col-2">
                                        ${restante}
                                    </div>
                                    <div class="col-2">
                                        ${total_abonado}
        
                                    </div>
                                    <div class="col-1">
                                     ${el.mes}
                                    </div>
                                    <div class="col-3">
                                    <div class="btn btn-danger" onclick="verTicketAbono( ${el.id})"><i class="fa-solid fa-file-pdf"></i></div>
                                    <div class="btn btn-info" onclick="EnviarTicketAbono( ${el.id}, ${data.data.id_cliente})"><i class="fa-solid fa-envelope"></i></div>
                                    </div>
                                </div>
        
                            </a>
                            `);
                    }else{
                        $("#body-abonos").append(`
                        <a class="list-group-item list-group-item-action">
                                <div class="row">
        
                                    <div class="col-1">
                                        ${el.no_abono}
                                    </div>
                                    <div class="col-2">
                                        ${fechaFormateada}
                                    </div>
                                    <div class="col-1">
                                        ${total}
                                    </div>
                                    <div class="col-2">
                                        ${restante}
                                    </div>
                                    <div class="col-2">
                                        ${total_abonado}
        
                                    </div>
                                    <div class="col-1">
                                     ${el.mes}
                                    </div>
                                    <div class="col-3">
                                    <div class="btn btn-danger" onclick="verTicketAbono( ${el.id})"><i class="fa-solid fa-file-pdf"></i></div>
                                    <div class="btn btn-info" onclick="EnviarTicketAbono( ${el.id}, ${data.data.id_cliente})"><i class="fa-solid fa-envelope"></i></div>
                                    <div class="btn btn-warning" onclick="eliminarAbono(${el.id}, ${id})"><i class="fa-solid fa-trash"></i></div>
                                    </div>
                                </div>
        
                            </a>
                            `);
                    }
                     
                 })
             }else{
                $("#body-abonos").append(`
                    <a class="list-group-item list-group-item-action">
                            <div class="row">
    
                                <div class="col-12 text-center">
                                   Ningun abono realizado
                                </div>
                               
                            </div>
    
                        </a>
                        `);
             }
             

             $("#select-abonos").change(()=>{
                let id_detalle = $("#select-abonos").val();

                $("#btn-add-abono").attr("href", "agregar-abono.php?orden_id="+ data.data.id +"&terreno_detalle_id=" + id_detalle)
                $("#btn-add-abono").attr("target", "_blank" )
           
                $("#body-abonos").empty()
                data.data.detalle_orden.forEach(elemento => {

                    const arr_element = elemento.abonos.filter(el => el.detalle_id == id_detalle);
                   

                    if(arr_element.length > 0) {
                        arr_element.forEach(el => {
                            if(el.estatus == "Vencida"){
                                clase_lista = "list-group-item-danger"
                            }else{
                                clase_lista = ""
                            }

                            let total = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(el.total)
                            let restante = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(el.restante)
                            let total_abonado = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(el.total_abonado)

                            const fechaObj = new Date(Date.UTC(
                                Number(el.fecha.substr(0,4)), 
                                Number(el.fecha.substr(5,2))-1, 
                                Number(el.fecha.substr(8,2))
                              ));
                            const dia = fechaObj.getUTCDate().toString().padStart(2, '0');
                            const mes = (fechaObj.getUTCMonth() + 1).toString().padStart(2, '0');
                            const anio = fechaObj.getUTCFullYear();
                            const fechaFormateada = `${dia}/${mes}/${anio}`;
                            if(role == 'sales'  || role == 'visitor'){
                                $("#body-abonos").append(`
                                <a class="list-group-item list-group-item-action ${clase_lista}">
                                        <div class="row">
        
                                            <div class="col-1">
                                                ${el.no_abono}
                                            </div>
                                            <div class="col-2">
                                                ${fechaFormateada}
                                            </div>
                                            <div class="col-1">
                                                ${total}
                                            </div>
                                            <div class="col-2">
                                                ${restante}
                                            </div>
                                            <div class="col-2">
                                                ${total_abonado}
        
                                            </div>
                                            <div class="col-1">
                                             ${el.mes}
                                            </div>
                                            <div class="col-3">
                                            <div class="btn btn-danger" onclick="verTicketAbono( ${el.id})"><i class="fa-solid fa-file-pdf"></i></div>
                                            <div class="btn btn-info" onclick="EnviarTicketAbono( ${el.id}, ${data.data.id_cliente})"><i class="fa-solid fa-envelope"></i></div>
                                           
                                            </div>
                                        </div>
        
                                    </a>
                                    `);
                            }else{
                                $("#body-abonos").append(`
                                <a class="list-group-item list-group-item-action ${clase_lista}">
                                        <div class="row">
        
                                            <div class="col-1">
                                                ${el.no_abono}
                                            </div>
                                            <div class="col-2">
                                                ${fechaFormateada}
                                            </div>
                                            <div class="col-1">
                                                ${total}
                                            </div>
                                            <div class="col-2">
                                                ${restante}
                                            </div>
                                            <div class="col-2">
                                                ${total_abonado}
        
                                            </div>
                                            <div class="col-1">
                                             ${el.mes}
                                            </div>
                                            <div class="col-3">
                                            <div class="btn btn-danger" onclick="verTicketAbono( ${el.id})"><i class="fa-solid fa-file-pdf"></i></div>
                                            <div class="btn btn-info" onclick="EnviarTicketAbono( ${el.id}, ${data.data.id_cliente})"><i class="fa-solid fa-envelope"></i></div>
                                            <div class="btn btn-warning" onclick="eliminarAbono(${el.id}, ${id})"><i class="fa-solid fa-trash"></i></div>
                                           
                                            </div>
                                        </div>
        
                                    </a>
                                    `);
                            }
                          
                        })

                        let total =    parseFloat(elemento.precio)
                        let restante =    parseFloat(elemento.restante)
                        let pagado =    parseFloat(elemento.pagado)

                        let total_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(total)
                        let restante_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(restante)
                        let total_abonado_f = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(pagado)
    
                        $("#precio-total").text(total_f)
                        $("#total-abonado").text(total_abonado_f)
                        $("#restante").text(restante_f)
                        setGraph(pagado, restante)
                    }
                    
                    console.log(arr_element);
                    
                 })
                

                

             })

             opcionesAdelanto()
             $("#mes-abono").val(null)
             .selectpicker('destroy')
             .prop("multiple", true)
             .selectpicker('render');


             for (let index = 1970; index < 2050; index++) {
                $("#year-abono").append(`<option value="${index}">${index}</option>`)
                
             }
             var fecha_a = new Date();
             const offset = fecha_a.getTimezoneOffset()
             yourDate = new Date(fecha_a.getTime() - (offset*60*1000))
             fecha_form = yourDate.toISOString().split('T')[0]
            
            $("#year-abono").val(fecha_a.getFullYear())
            $("#fecha-descargar").val(fecha_form)
            
            })
            .catch(error => console.error(error))


        },
        html: `
            <div class="container">

            <div class="row">
              <div class="col-6 tarjeta-cliente">
                    <div class="row">
                        <div class="col-md-4">
                        <label><b>Cliente:</b></label><br/>
                        <span id="cliente">Sin datos</span>
                        </div>
        
                        <div class="col-md-3">
                        <label><b>Telefono:</b></label><br/>
                        <span id="telefono"></span>
                        </div>

                        <div class="col-md-3">
                        <label><b>Fecha:</b></label><br/>
                        <span id="fecha"></span>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-6 mt-2">
                        <label><b>Dirección:</b></label><br/>
                        <span id="direccion"></span>
                        </div>
        
                        <div class="col-md-4 mt-2">
                        <label><b>Correo:</b></label><br/>
                        <span id="correo"></span>
                        </div>
                    </div>

                    <div class="row">
                        <div class="col-md-4 mt-2">
                        <label><b>Precio neto:</b></label><br/>
                        <span id="precio-neto"></span>
                        </div>

                        <div class="col-md-4 mt-2">
                        <label><b>Mensualidad total:</b></label><br/>
                        <span id="mensualidad-total"></span>
                        </div>

                        <div class="col-md-4 mt-2">
                        <label><b>Proyecto <div id="nombre-proyecto-orden"></div></b></label><br/>
                        <img src="img/productos/NA.jpg" id="proyecto-logo" style="width:8rem; margin-top:5px; border-radius:7px">
                        </div>
                    </div>


              </div>
               
              <div class="col-6" id="area-grafico">

                       <div class="row">
                            <div class="col-12 col-md-12">
                                <b>Comentarios</b>
                                <textarea class="form-control" id="comentario-orden"></textarea>
                            </div>
                       </div>    

              </div>
                
            </div>


            <div class="row mt-3">
            <div class="row">
                <div class="col-2">
                <div class="list-group" id="list-tab" role="tablist">
                    <a class="list-group-item list-group-item-action active" id="list-home-list" data-bs-toggle="list" href="#list-home" role="tab" aria-controls="list-home">Estatus</a>
                    <a class="list-group-item list-group-item-action" id="list-profile-list" data-bs-toggle="list" href="#list-profile" role="tab" aria-controls="list-profile">Contratos</a>
                    <a class="list-group-item list-group-item-action" id="list-messages-list" data-bs-toggle="list" href="#list-messages" role="tab" aria-controls="list-messages">Abonos</a>
                    <a class="list-group-item list-group-item-action" id="list-abono-list" data-bs-toggle="list" href="#list-abono-g" role="tab" aria-controls="list-abono-g">Ticket global</a>
                    <a class="list-group-item list-group-item-action" id="list-settings-list" data-bs-toggle="list" href="#list-settings" role="tab" aria-controls="list-settings">Documentos</a>
                </div>
                </div>
                <div class="col-10">
                <div class="tab-content" id="nav-tabContent">

                    <div class="tab-pane fade show active" id="list-home" role="tabpanel" aria-labelledby="list-home-list">
                        <div class="container">
                            <div class="row justify-content-end">
                                <div class="col-12 col-md-3">
                                    <a href="editar-orden.php?folio=${id}"><div class="btn btn-info">Agregar terreno</div></a>
                                </div>
                            </div>
                            <div class="row mt-3">
                                <div class="col-12 col-md-12">
                                <div class="list-group" id="list-terrenos" role="tablist">
                                    <a class="list-group-item list-group-item-action active" id="list-home-list">Terrenos vendidos</a>
                                    <a class="list-group-item list-group-item-action" id="list-header-t">
                                        <div class="row">

                                            <div class="col-1">
                                                <b>Codigo: </b>
                                            </div>
                                            <div class="col-2">
                                                <b>Proyecto: </b>
                                            </div>
                                            <div class="col-1">
                                                <b>Manzana: </b>
                                            </div>
                                            <div class="col-1">
                                                <b>Lote: </b>
                                            </div>
                                            <div class="col-1">
                                                <b>Area: </b>
                                            </div>
                                            <div class="col-2">
                                                <b>Precio </b>
                                            </div>
                                            <div class="col-2"> 
                                            Vence
                     
                                          </div>
                                            <div class="col-1"> 
                                              Estatus
                       
                                            </div>
                                            <div class="col-1">
                                                <b>Acción </b>
                                            </div>
                                        </div>

                                    </a>
                                    <div id="body-estatus">
                                    
                                    </div>

                                </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="tab-pane fade" id="list-profile" role="tabpanel" aria-labelledby="list-profile-list">
                        Contratos
                        <div class="container">

                        <div class="row">
                                <div class="col-12 col-md-12">
                                <div class="list-group" id="list-terrenos" role="tablist">
                                    <a class="list-group-item list-group-item-action active" id="list-home-list">Terrenos vendidos</a>
                                    <a class="list-group-item list-group-item-action" id="list-header-t">
                                        <div class="row">

                                            <div class="col-3">
                                                <b>Codigo: </b>
                                            </div>
                                            <div class="col-3">
                                                <b>Proyecto: </b>
                                            </div>
                                            <div class="col-2">
                                                <b>Manzana: </b>
                                            </div>
                                            <div class="col-2">
                                                <b>Lote: </b>
                                            </div>
                                            <div class="col-2">
                                                <b>Descargar </b>
                                            </div>
                                        </div>

                                    </a>
                                    <div id="body-contratos">
                                    
                                    </div>

                                </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div class="tab-pane fade" id="list-messages" role="tabpanel" aria-labelledby="list-messages-list">
                            <div class="container">
                                <div class="row">
                                    <div class="col-8">
                                        <span>Selecciona un terreno</span>
                                        <select class="form-control" id="select-abonos">
                                           
                                        </select>
                                    </div>
                                    <div class="mr-2 col-4">
                                        <a href="" id="btn-add-abono" target="_blank"><div class="btn btn-primary" style="margin-top:20px">Agregar abono </div></a>
                                        <a id="btn-add-abono-multiple" onclick="abonarMultiple(${id})"><div class="btn btn-info" style="margin-top:20px">Abono multiple </div></a>
                                    </div>
                                </div> 

                                <div class="row mt-3">
                                    <div class="col-12 col-md-12">
                                    <div class="list-group" id="list-terrenos" role="tablist">
                                        <a class="list-group-item list-group-item-action active" id="list-home-list">Abonos realizados</a>
                                        <a class="list-group-item list-group-item-action" id="list-header-t">
                                            <div class="row">

                                                <div class="col-1">
                                                    <b>No. Abono: </b>
                                                </div>
                                                <div class="col-2">
                                                    <b>Fecha: </b>
                                                </div>
                                                <div class="col-1">
                                                    <b>Monto: </b>
                                                </div>
                                                <div class="col-2">
                                                    <b>Restante: </b>
                                                </div>
                                                <div class="col-2">
                                                    <b>Total abonado: </b>
                                                </div>
                                                <div class="col-2">
                                                    <b>Mes: </b>
                                                </div>
                                                <div class="col-2">
                                                    <b>Ticket: </b>
                                                </div>
                                            </div>

                                        </a>
                                        <div id="body-abonos">
                                        
                                        </div>

                                    </div>
                                    </div>
                                </div>
                            </div>
                    </div>
                    <div class="tab-pane fade" id="list-abono-g" role="tabpanel" aria-labelledby="list-abono-list">
                            <div class="container">
                                <div class="row justify-content-center">
                                    <div class="col-12 col-md-6">
                                    <label>Agregar abono general</label>
                                    </div>
                                </div>

                                <div class="row mt-3 justify-content-center">
                                    <div class="col-12 col-md-4">
                                        <label for="cant-abono">Fecha del pago</label>
                                        <input type="date" class="form-field" id="fecha-descargar">
                                    </div>
                                </div>    
                                <div class="row mt-3 justify-content-center">
                                    <div class="col-12 col-md-4">
                                        <div onclick="reporteAbonosGlobal(${id})" class="btn btn-success">
                                            Descargar reporte global
                                        </div>
                                    </div>
                                </div>

                            </div>
                    </div>        

                    <div class="tab-pane fade" id="list-settings" role="tabpanel" aria-labelledby="list-settings-list">Documentos</div>
                </div>
                </div>
            </div>
            </div>
            </div>
        
        `,
    }).then((res)=>{
        if(res.isConfirmed){
           
        }
    })

}


function setGraph(total_abonado, restante){
    new Chart(document.getElementById("chartjs-dashboard-pie"), {
        type: "pie",
        data: {
            labels: ["Total abonado", "Restante"],
            datasets: [{
                data: [total_abonado, restante],
                backgroundColor: [
                    window.theme.success,
                    window.theme.warning,
                ],
                borderWidth: 5
            }]
        },
        options: {
            responsive: !window.MSInputMethodContext,
            maintainAspectRatio: false,
            legend: {
                display: false
            },
            cutoutPercentage: 75
        }
    });
}

function opcionesAdelanto(){

    $("#tipo-abono").change(function(e){
      e.preventDefault();
      if($("#tipo-abono").val() == "Adelanto"){
        console.log("ok");
        $("#etiqueta-abono-mes").text("Meses a adelantar")
        $("#mes-abono").val(null)
        .selectpicker('destroy')
        .prop("multiple", true)
        .selectpicker('render');
      }else if($("#tipo-abono").val() == "Abono"){
        console.log("ok");
        $("#etiqueta-abono-mes").text("Mes a abonar")
        $("#mes-abono").val(null)
        .selectpicker('destroy')
        .prop("multiple", false)
        .selectpicker('render');
      }else if($("#tipo-abono").val() == "Enganche"){
        $("#etiqueta-abono-mes").text("Mes a enganchar")
        $("#mes-abono").val(null)
        .selectpicker('destroy')
        .prop("multiple", false)
        .selectpicker('render');
      }
    })
  }


  function abonarMultiple(id){
    Swal.fire({
        icon: 'info',
        title: "Abonar a multiple terrenos. Orden folio: " + id,
        allowOutsideClick: false,
        customClass: 'swal-wide',
        imageUrl: "https://unsplash.it/400/200",
        imageWidth: 200,
        imageHeight: 120,
        confirmButtonText: "Aceptar",
        showCloseButton: true,
        html:`
        <div class="nuevo-abono">

        <div class="row mt-4">
            <span>En este panel puedes abonar a ordenes con multiples terrenos, la cantidad abonada se repartira entre los terrenos registrados.</span>

        </div>
        <div class="row mt-2">
            <div class="col-12 col-md-12 text-center">
                <h3><b>Nuevo abono</b></h3>
            </div>
        </div>

        <div class="row">
            <div class="col-12 col-md-2">
                <label for="cant-abono">Cantidad a abonar</label>
                <input type="number" class="form-control" id="monto-abono" placeholder="0.00">
            </div>

            <div class="col-12 col-md-2">
                <label for="tipo-abono">Tipo</label>
                <select id="tipo-abono"  class="form-control">
                    <option value="Abono">Abono</option>
                    <option value="Adelanto">Adelanto</option>
                    <option value="Enganche">Enganche</option>
                </select>
            </div>

            <div class="col-12 col-md-2">
                <label for="year-abono">Año</label>
                <select id="year-abono" value="" class="form-control">
                </select>
            </div>

            <div class="col-12 col-md-2" style="display: flex; flex-direction:column;">
                <label for="etiqueta" id="etiqueta-abono-mes">
                    Mes a abonar
                </label>
                <select id="mes-abono" class="form-control">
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
                <!-- <input type="text" class="form-field" id="etiqueta-abono" placeholder="Etiqueta"> -->
            </div>

            <div class="col-12 col-md-2">
                <label for="cant-abono">Fecha del pago</label>
                <input type="date" id="fecha-abono" value="" class="form-control">
            </div>

            <div class="col-12 col-md-2" style="margin-top: 10px;">
                <div type="text" class="btn btn-success mt-3" onclick="capturarDatosAbonosMultiple(${id})">Abonar</div>
            </div>
        </div>

        <div class="row mt-5">
            <div class="col-12">
                <span>Terrenos en esta orden</span>
            </div>

            <div class="col-12 mt-3">
                <div class="table-resposive">
                <table id="tabla-abonos" class="table table-bordered table-hover mb-5">
                    <thead class="table-primary">
                        <tr>
                            <th>#</th>
                            <th>Codigo</th>
                            <th>Proyecto</th>
                            <th>Manzana</th>
                            <th>Lote</th>
                            <th>Precio</th>
                            <th>Pagado</th>
                            <th>Restante</th>
                            <th>Descripción</th>
                            <th>Estatus</th>
                            <th>Fecha venci.</th>
                        </tr>
                    </thead>
                    <tbody id="tbody-terrenos">

                    </tbody>
                </table>
                </div>
               
            </div>
        </div>

        </div>
        `,
        didOpen: ()=>{

            fetch('../servidor/historial/traer-datos-compra-venta.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({folio: id})
            })
            .then(response => response.json())
            .then((data) =>{
                let tbody_terrenos =$("#tbody-terrenos")
                let idn =0;
                global_detalle_orden = data.data.detalle_orden
                let suma_precio =0;
                let suma_pagado =0;
                let suma_restante =0;
                document.getElementsByClassName('swal2-image')[0].src ='img/icons/'+data.data.proyecto_id+'.jpg'
                data.data.detalle_orden.forEach(element => {
                    idn++;
                    let ftmoneda_precio = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(element.precio)
                    let ftmoneda_restante = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(element.restante)
                    let ftmoneda_pagado = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(element.pagado)
                    let ftmoneda_mensualidad = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(element.mensualidad)
                    suma_precio += parseFloat(element.precio)
                    suma_pagado += parseFloat(element.pagado)
                    suma_restante += parseFloat(element.restante)
                    tbody_terrenos.append(`
                    <tr>
                    <td>${idn}</td>
                    <td>${element.codigo}</td>
                    <td>${element.proyecto}</td>
                    <td>${element.manzana}</td>
                    <td>${element.lote}</td>
                    <td>${ftmoneda_precio}</td>
                    <td>${ftmoneda_pagado}</td>
                    <td>${ftmoneda_restante}</td>
                    <td>${ftmoneda_mensualidad}</td>
                    <td>${element.estatus}</td>
                    <td>${element.fecha_vencimiento}</td>
                </tr>
                    `)
                });
                ftmoneda_suma_precio = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(suma_precio)
                ftmoneda_suma_pagado = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(suma_pagado)
                ftmoneda_suma_restante = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(suma_restante)
                tbody_terrenos.append(`
                <tr>
                  <td colspan="4"></td>
                  <td colspan="1"><b>Sumatorias:</b></td>
                  <td><b>${ftmoneda_suma_precio}</b></td>
                  <td><b>${ftmoneda_suma_pagado}</b></td>
                  <td><b>${ftmoneda_suma_restante}</b></td>
                  <td colspan="3"></td>

                </tr>
                
                `)
            })

            //Formateando fechas
            var today = new Date();
            var actual_year = today.getFullYear();
            let select_year = $("#year-abono");
            for (let index = 1970; index < 2080; index++) {
                select_year.append(`
                <option value="${index}">${index}</option>
                `)   
            }
            select_year.val(actual_year)
            today.toISOString().split('T')[0]
            const offset = yourDate.getTimezoneOffset()
            yourDate = new Date(yourDate.getTime() - (offset*60*1000))
            let actual_fecha = yourDate.toISOString().split('T')[0]
            $("#fecha-abono").val(actual_fecha);
            //Terminando de formatear las perras fechas
        }
    })
  }

  function capturarDatosAbonosMultiple(id){
    let monto_abono = $("#monto-abono").val().trim() == '' ? 0 : parseFloat($("#monto-abono").val())
    let numero_terrenos = global_detalle_orden.length
    let mes_abono = $("#mes-abono").val()
    let year_abono = $("#year-abono").val()
    let fecha_abono = $("#fecha-abono").val()
    let tipo_abono = $("#tipo-abono").val()

    if(monto_abono <= 0 || monto_abono == "" || monto_abono == null){
       
        Toast.fire({
            icon: 'error',
            title:  "Escribe un abono, la cantidad no debe ser negativa"
          }).then(function(){
            abonarMultiple(id)
          })
    }else if(fecha_abono.length == 0 || fecha_abono == ""){
        Toast.fire({
            icon: 'error',
            title:  "Escribe una fecha" 
          }).then(function(){
            abonarMultiple(id)
          })
    }else if(mes_abono.length == null){
        Toast.fire({
            icon: 'error',
            title:  "Selecciona un mes de abono o adelanto" 
          }).then(function(){
            abonarMultiple(id)
          })
    }else{
        let arreglo_reparticion_abonos = repartirSinDecimales(monto_abono, numero_terrenos)
        console.log('Monto: ' +monto_abono);
        console.log('No terrenos: ' +numero_terrenos);
        console.log(arreglo_reparticion_abonos);

        const terrenos_con_montos_asociados = global_detalle_orden.map((objeto, indice) => {
            return { ...objeto, monto: arreglo_reparticion_abonos[indice] };
          });

          console.log(terrenos_con_montos_asociados);
          terrenos_con_montos_asociados.forEach(element => {
              let monto_abono = element.monto;
            if(tipo_abono == "Adelanto"){
                let mensualidad = parseFloat($("#mensualidad-label").attr("mensualidad"))
                let mensualidad_calc =  parseFloat(monto_abono) / mes_abono.length
                let diferencia =  mensualidad - mensualidad_calc;
                console.log(mensualidad_calc);
                console.log(mensualidad);
                console.log(diferencia);
                
                if(mensualidad_calc == mensualidad){
                    realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, element.orden_id, element.id, tipo_abono)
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
                            realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, element.orden_id, element.id, tipo_abono)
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
                            realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, element.orden_id, element.id, tipo_abono)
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
                             realizarAdelanto(monto_abono, mes_abono, year_abono, fecha_abono, element.orden_id, element.id, tipo_abono)
                         }
                     })
    
                }else{
                    Swal.fire({
                        icon: "error",
                        html: `Ha ocurrido un error con el procesamiento de las cantidades`
                    })
                }
              
            }else{
                realizarAbono(monto_abono, mes_abono, year_abono, fecha_abono, element.orden_id, element.id, tipo_abono)
            }
          });
    }
  }

  function repartirSinDecimales(monto, cantidadPersonas) {
    // Validar parámetros
    if (monto <= 0 || cantidadPersonas <= 0) {
      throw new Error("Monto y cantidad de personas deben ser números positivos mayores que cero.");
    }
  
    // Calcular la división entera
    const cantidadBase = Math.floor(monto / cantidadPersonas);
  
    // Calcular el residuo
    const residuo = monto % cantidadPersonas;
  
    // Crear un array para almacenar las cantidades repartidas
    const cantidades = [];
  
    // Asignar la cantidad base a cada persona
    for (let i = 0; i < cantidadPersonas - 1; i++) {
      cantidades.push(cantidadBase);
    }
  
    // Asignar el residuo a una persona
    cantidades.push(cantidadBase + residuo);
  
    return cantidades;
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
    
                            abonarMultiple(orden_id)
    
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
    
                    abonarMultiple(orden_id)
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
                            abonarMultiple(orden_id)
    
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
    
                   
                }
               
                
            }
        });
    
    }