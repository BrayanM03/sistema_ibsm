$(document).ready(function () {
  
    const role = $('#role').attr("role");
    tabla = $('#example').DataTable({
        processing: true,
        serverSide: true,
        ajax:{
            url: '../servidor/misioneros/server_processing_misioneros.php',//
            dataType: 'json'
        },
        dom: 'Blfrtip',
        buttons: [
          'copy', 'csv', { 
            'extend':'excel',
            'title': 'Hoja Excel',
            'titleAttr': 'Excel',
            'action': newexportaction
          }, 'pdf', 'print'
      ],
        responsive: true,
        order: [0, 'desc'],
        columns:  [
            { data:0, title:'#' },
            { data:1, title:'Nombre' },
            { data:2, title:'Edad' },
            { data:3, title:'Alergias' },
            { data:4, title:'Telefono' },
            { data:5, title:'Carga' },
            { data:21, title:'Hospedaje'},
            { data:6, title:'Correo' },
            { data:7, title:'Transporte' },
            { data:8, title:'Talla camisa' },
            { data:9, title:'Iglesia' },
            { data:10, title:'Dirección' },
            { data:11, title:'Acompañantes' },
            { data:16, title:'Acompañantes extra' },
            { data:22, title:'Comentarios' },
            { data:null, title:'Confirmacion', render:function(data){
              let texto
              if(data[12]==1){
                texto = '<span class="badge bg-success">Confirmado</span>'
              }else if(data[12]==2){
                texto = '<span class="badge bg-info">Pendiente</span>'
              }else if(data[12]==3){
                texto = '<span class="badge bg-danger">Cancelado</span>'
              }else{
                 texto = '<span class="badge bg-secondary">Aun sin confirmar</span>'
              }
              return texto

            } },
            { data:null, title:'Fecha registro', render: function(row){
            
                // Fecha en formato YY-mm-dd
                let fecha = row[13];
                // Convertir a objeto Date
                let fechaObj = new Date(fecha);
                // Opciones para formatear la fecha
                let opciones = { day: '2-digit', month: 'long', year: 'numeric' };
                // Convertir la fecha a formato "09 de Noviembre 2024"
                let fechaFormateada = fechaObj.toLocaleDateString('es-ES', opciones);
                return fechaFormateada + ' ' + row[14];
            }},
            { data:17, title:'Dias visita'},
            { data:18, title:'Patologias'},
            { data:19, title:'Primera vez'},
            { data:20, title:'Soporte llegada'},
            { data:null, title:'Opciones', render: function(row){
              
                return `
                <div class='row'>
                    <div class='col-12 col-md-6'>
                        <a onclick="verMisionero(${row[0]})"><div class="btn btn-primary">
                            <i class="fa-solid fa-eye"></i>
                        </div>
                        </a>
                    </div>
                    <div class='col-12 col-md-6'>
                        <a onclick="cancelarMisionero(${row[0]})"><div class="btn btn-danger">
                            <i class="fa-solid fa-ban"></i>
                        </div>
                        </a>
                    </div>
                </div>
                `
                
            }}
        ],
        
            language: language_options,
        
    });

   /*  tabla.on( 'order.dt search.dt', function () {
      tabla.column(0, {search:'applied', order:'applied'}).nodes().each( function (cell, i) {
          cell.innerHTML = i+1;
         
      } );
  } ).draw(); */
});


function verMisionero(id_misionero){
  $.ajax({
    type: "post",
    url: "../servidor/misioneros/traer-informacion.php",
    data: {id_misionero},
    dataType: "json",
    success: function (response) {
      if(response.estatus){
        Swal.fire({
          didOpen: function(){
             let area_esposa = $("#area-esposa")
             let area_hijos = $("#area-hijos")
             let area_acompanantes = $("#area-acompanantes")

             $("#medio-transporte").val(response.datos.medio_transporte);
             $("#primera-vez").val(response.datos.primera_vez);
             $("#soporte-llegada").val(response.datos.soporte_llegada);
             $("#hotel").val(response.datos.hotel);
             $("#confirmacion").val(response.datos.confirmacion);

             if(response.datos.esposa.length >0){
              area_esposa.append(`
              <h3 class="ml-auto mb-3"><b>Esposa</b></h3>
              `)
                response.datos.esposa.forEach(element => {
                  area_esposa.append(`
                  <div class="row">
                    <div class="col-md-12">
                    <!-- Nombre -->
                        <div class="mb-3">
                            <label for="nombre" class="form-label">Nombre</label>
                            <input type="text" class="form-control" id="nombre-esposa" value="${element.nombre}" placeholder="Nombre completo" required>
                        </div>
                    </div>
                    <div class="col-md-4">
                    <!-- Nombre -->
                        <div class="mb-3">
                            <label for="nombre" class="form-label">Edad</label>
                            <input type="text" class="form-control" id="edad-esposa" value="${element.edad}" placeholder="Edad" required>
                        </div>
                    </div>
                    <div class="col-md-4">
                    <!-- Nombre -->
                        <div class="mb-3">
                            <label for="nombre" class="form-label">Alergias</label>
                            <input type="text" class="form-control" id="alergias-esposa" value="${element.alergias}" placeholder="Alergias" required>
                        </div>
                    </div>
                  </div>
                 <!--- <div class="row">
                    <div class="col-md-4">
                        <label for="nombre" class="form-label">Talla vestido</label>
                        <input type="text" class="form-control" id="talla-vestido-esposa" value="${element.talla_vestido}" placeholder="Talla vestido" required>
                    </div>
                  </div>--->
                    `)
                });
                  
             }
             if(response.datos.hijos.length >0){
              area_hijos.append(`
              <h3 class="ml-auto mb-3"><b>Hijos</b></h3>
              <table class="table table-bordered table-striped" style="font-size:13px;">
                <thead>
                  <th>#</th>
                  <th>Nombre</th>
                  <th>Edad</th>
                  <th>Numero calzado</th>
                  <th>US/MX</th>
                </thead>
                <tbody id="tbody-area-hijos"></tbody>
              </table>
              `)
              let tbody_area_hijos = $("#tbody-area-hijos")
              let contador =0;
                response.datos.hijos.forEach(element => {
                  contador++;
                  let mx_us = element.calzado_talla_mx == 1 ? 'MX' : 'US';
                  tbody_area_hijos.append(`
                  <tr>
                      <td>${contador}</td>
                      <td>${element.nombre}</td>
                      <td>${element.edad}</td>
                      <td>${element.numero_calzado}</td>
                      <td>${mx_us}</td>
                  </tr>
                  `)
                });
             }

             if(response.datos.acompanantes.length >0){
              area_acompanantes.append(`
              <h3 class="ml-auto mb-3"><b>Acompañantes extra</b></h3>
              <table class="table table-bordered table-striped" style="font-size:13px;">
                <thead>
                  <th>#</th>
                  <th>Nombre</th>
                  <th>Edad</th>
                </thead>
                <tbody id="tbody-area-acompanantes"></tbody>
              </table>
              `)
              let tbody_area_acomp = $("#tbody-area-acompanantes")
              let contador =0;
                response.datos.acompanantes.forEach(element => {
                  contador++;
                  tbody_area_acomp.append(`
                  <tr>
                      <td>${contador}</td>
                      <td>${element.nombre}</td>
                      <td>${element.edad}</td>
                  </tr>
                  `)
                });
             }
          },
          showCloseButton: true,
          width:'750px',
          html:`
          <h2 class="mb-4">Formulario de Registro</h2>
          <form id="formulario-solicitante">
              <div class="row">
                  <div class="col-md-8">
                  <!-- Nombre -->
                      <div class="mb-3">
                          <label for="nombre" class="form-label">Nombre</label>
                          <input type="text" class="form-control" id="nombre" value="${response.datos.nombre}" placeholder="Nombre completo" required>
                      </div>
                  </div>
              
                  <!-- Edad -->
                  <div class="col-md-4">
                      <div class="mb-3">
                          <label for="edad" class="form-label">Edad</label>
                          <input type="number" value="${response.datos.edad}" class="form-control" id="edad" placeholder="Edad" required>
                      </div>
                  </div>
              </div>
          
              <div class="row">
                  <div class="col-md-6 col-12">
                  <!-- Nombre -->
                      <div class="mb-3">
                          <label for="nombre" class="form-label">Alergias</label>
                          <input type="text" class="form-control" id="alergias" value="${response.datos.alergias}" placeholder="Alergias" required>
                      </div>
                  </div>
              
                  <!-- Edad -->
                  <div class="col-md-6 col-12">
                      <div class="mb-3">
                          <label for="telefonos" class="form-label">Teléfono</label>
                          <input type="text" value="${response.datos.numero_telefono}" class="form-control" id="telefono" placeholder="Teléfonos de contacto" required>
                      </div>
                  </div>
              </div>
                <!-- Sexo -->
              <div class="row">
                <div class="col-md-4">  
                    <div class="mb-3">
                      <label for="sexo" class="form-label">Cargo</label>
                      <input type="text" value="${response.datos.cargo}" class="form-control" id="cargo" placeholder="Teléfonos de contacto" required>
                  </div>
                </div>
                <div class="col-md-4">  
                <!-- País -->
                <div class="mb-3">
                    <label for="correo" class="form-label">Correo Electrónico</label>
                    <input type="email" value="${response.datos.correo}" class="form-control" id="correo" placeholder="Correo electrónico" required>
                </div>
                </div>
                <div class="col-md-4">  
                <!-- País -->
                  <div class="mb-3">
                      <label for="pais" class="form-label">Transporte</label>
                      <select class="form-control" id="medio-transporte">
                        <option value="">Seleccione una opción</option>
                        <option value="Auto propio">Auto propio</option>
                        <option value="Autobus">Autobus</option>
                        <option value="Avión">Avión</option>
                      </select>
                  </div>
                </div>
              </div>
              <div class="row">
              <div class="col-md-4">  
                  <div class="mb-3">
                    <label for="primera-vez" class="form-label">Primera vez</label>
                    <select class="form-control" id="primera-vez">
                      <option value="">Seleccione una opción</option>
                      <option value="Si">Si</option>
                      <option value="No">No</option>
                    </select>
                </div>
              </div>
              <div class="col-md-4">  
              <!-- País -->
              <div class="mb-3">
                  <label for="soporte-llegada" class="form-label">Soporte llegada</label>
                  <select class="form-control" id="soporte-llegada">
                  <option value="">Seleccione una opción</option>
                  <option value="Si">Si</option>
                  <option value="No">No</option>
                </select>
              </div>
              </div>
              <div class="col-md-4">  
              <!-- País -->
                <div class="mb-3">
                <label for=dias-visita" class="form-label">Dias visita</label>
                <input type="text" value="${response.datos.dias_visita}" class="form-control" id="dias-visita" placeholder="Dias que nos acompañará el misionero" required>
         
                </div>
              </div>
            </div>
                <!-- Estado -->
                <div class="row">
                   <div class="col-md-2 col-12"> 
                      <div class="mb-3">
                          <label for="estado" class="form-label">Talla camisa</label>
                          <input type="text" value="${response.datos.talla_camisa}" class="form-control" id="talla_camisa" placeholder="Estado" required>
                      </div>
                  </div>
                   <div class="col-md-2 col-12"> 
                      <div class="mb-3">
                          <label for="confirmacion" class="form-label">Confirmación</label>
                          <select class="form-control" id="confirmacion">
                          <option value="">Selecciona una opción</option>
                          <option value="1">Confirmado</option>
                          <option value="2">Pendiente</option>
                          <option value="0">Cancelado</option>
                      </select>
                      <small>Si selecciona cancelado el misionero desaparecera de la vista</small>
                      </div>
                  </div>
                  <div class="col-md-3 col-12"> 
                      <div class="mb-3">
                          <label for="hotel" class="form-label">Hospedaje</label>
                         <select class="form-control" id="hotel" name="hotel">
                            <option value="">Selecciona una opción</option>
                            <option value="1">City Express</option>
                            <option value="2">Alameda</option>
                            <option value="4">Casa atras de la iglesia</option>
                            <option value="5">Campamento La Noria</option>
                            <option value="6">Casa Pastor</option>
                            <option value="7">Cuarto misionero</option>
                            <option value="9">Casa con alberca Pastor</option>
                            <option value="10">Mirage Lauro Villar</option>
                            <option value="11">Casa atras de Pastor</option>
                            <option value="12">El Colonial</option>
                            <option value="13">Ritz</option>
                        </select>
                      </div>
                  </div>
                  <div class="col-md-5"> 
                      <div class="mb-3">
                          <label for="patologias" class="form-label">Patologías</label>
                          <input type="text" class="form-control" value="${response.datos.patologias}" id="patologias">
                      </div>
                  </div>
                </div>
          
                <div class="row">
                   <div class="col-md-12">
                      <!-- Teléfonos -->
                      <div class="mb-3">
                           <label for="telefonos" class="form-label">Iglesia</label>
                           <input type="text" value="${response.datos.nombre_iglesia}" class="form-control" id="nombre_iglesia" placeholder="Nombre iglesia" required>
                      </div>
                   </div>
                   <div class="col-md-12">
                      <!-- Teléfonos -->
                      <div class="mb-3">
                          <label for="direccion_iglesia" class="form-label">Dirección iglesia</label>
                          <textarea type="text" class="form-control" id="direccion_iglesia" placeholder="Escriba aquí la dirección">${response.datos.direccion_iglesia}</textarea>
                      </div>
                  </div>
                </div> 
                <hr>
               
                <!-- Iglesia -->
                <div id="area-esposa"></div>

                <div id="area-hijos"></div>
                <div class="row">
                <div class="col-md-12">
                      <div class="mb-3">
                          <label for="comentarios" class="form-label">Comentarios</label>
                          <textarea type="text" class="form-control" id="comentarios" placeholder="Escriba aquí los comentarios">${response.datos.comentarios}</textarea>
                      </div>
                  </div>
                </div>
                <div id="area-acompanantes"></div>
                </form>
          `,
          confirmButtonText: 'Actualizar'
        }).then((res)=>{
          if(res.isConfirmed){

            const datos ={'value':{}};
            const inputs = document.querySelectorAll('input, select, textarea');
     
          inputs.forEach((input) => {
         
            const id = input.id;
            let valor;
            if (input.type === 'checkbox') {
              valor = input.checked;  // true si está marcado, false si no
            } else {
              valor = input.value;  // valor para otros tipos de inputs
            }
            datos.value[id] = valor;
          });

          datos.value['id_misionero'] = id_misionero;
          const datosString = JSON.stringify(datos.value);

          // Utilizar fetch para enviar los datos al servidor PHP
          const apiUrl = '../servidor/misioneros/actualizar-misionero.php';
          try {
            fetch(apiUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: datosString,
            }).then(response => response.json())
            .then((data)=>{
              if(data.estatus){
                swal.fire({
                  icon: 'success',
                  title: 'Registro actualizado con exito',
                  showConfirmButton: true,
                  confirmButtonText: 'Aceptar',
                })
          
                const inputs = document.querySelectorAll('input, select');
                  inputs.forEach((input) => {
                    if (input.type === 'checkbox') {
                    input.checked=false;  // true si está marcado, false si no
                  }else{
                    input.value='';
                  }
                  });
              }
            });
        
          } catch (error) {
            console.error('Error:', error);
          }

          tabla.ajax.reload(null, false)
          }
        })
      }
    }
  });
}


function cancelarMisionero(id_misionero){
  Swal.fire({
    icon: 'question',
    title: '¿Cancelar Misionero?',
    cancelButttonText: 'No',
    showCancelButton: true,
    confirmButtonText: 'Si'

  }).then(function(r){
    if(r.isConfirmed){
      const datos ={'value':{}};
      datos.value['id_misionero'] = id_misionero;
      const datosString = JSON.stringify(datos.value);

      // Utilizar fetch para enviar los datos al servidor PHP
      const apiUrl = '../servidor/misioneros/cancelar-misionero.php';
      try {
        fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: datosString,
        }).then(response => response.json())
        .then((data)=>{
          if(data.estatus){
            swal.fire({
              icon: 'success',
              title: data.mensaje,
              showConfirmButton: true,
              confirmButtonText: 'Aceptar',
            })
            tabla.ajax.reload(null, false)
          }
        });
    
      } catch (error) {
        console.error('Error:', error);
      }
    }
  })
}


