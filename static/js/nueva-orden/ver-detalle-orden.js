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
													<td class="text-end" id="precio-total">4306</td>
												</tr>
												<tr>
													<td>Total abonado</td>
													<td class="text-end" id="total-abonado">3801</td>
												</tr>
												<tr>
													<td>Restante</td>
													<td class="text-end" id="restante">1689</td>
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
                        <span id="cliente">Brayan Maldonado Morgado</span>
                        </div>
        
                        <div class="col-md-3">
                        <label><b>Telefono:</b></label><br/>
                        <span id="telefono">8683471939</span>
                        </div>

                        <div class="col-md-3">
                        <label><b>Fecha:</b></label><br/>
                        <span id="fecha"></span>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-6 mt-2">
                        <label><b>Dirección:</b></label><br/>
                        <span id="direccion">ATAPCO MOVIMIENTO 18 DE OCTUBRE null 87350 HEROICA MATAMOROS TAM MEX</span>
                        </div>
        
                        <div class="col-md-4 mt-2">
                        <label><b>Correo:</b></label><br/>
                        <span id="correo">natsu5679@gmail.com</span>
                        </div>
                    </div>

                    <div class="row">
                        <div class="col-md-6 mt-2">
                        <label><b>Precio neto:</b></label><br/>
                        <span id="precio-neto"></span>
                        </div>

                        <div class="col-md-6 mt-2">
                        <label><b>Mensualidad total:</b></label><br/>
                        <span id="mensualidad-total"></span>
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
                                    <div class="col-10">
                                        <span>Selecciona un terreno</span>
                                        <select class="form-control" id="select-abonos">
                                            <option value="1">Monte Alto Manzana 1 Lote 2</option>
                                            <option value="2">Monte Alto Manzana 2 Lote 3</option>
                                        </select>
                                    </div>
                                    <div class="mr-2 col-2">
                                        <a href="" id="btn-add-abono" target="_blank"><div class="btn btn-primary" style="margin-top:20px">Agregar abono </div></a>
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