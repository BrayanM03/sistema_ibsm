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
            { data:6, title:'Correo' },
            { data:7, title:'Transporte' },
            { data:8, title:'Talla camisa' },
            { data:9, title:'Iglesia' },
            { data:10, title:'Dirección' },
            { data:11, title:'Acompañantes' },
            { data:16, title:'Acompañantes extra' },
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
                   <div class="col-md-3 col-12"> 
                      <div class="mb-3">
                          <label for="estado" class="form-label">Talla camisa</label>
                          <input type="text" value="${response.datos.talla_camisa}" class="form-control" id="talla_camisa" placeholder="Estado" required>
                      </div>
                  </div>
                  <div class="col-md-3 col-12"> 
                      <div class="mb-3">
                          <label for="hotel" class="form-label">Hotel</label>
                          <select class="form-control" id="hotel">
                              <option value="">Selecciona una opción</option>
                              <option value="El Paisano">Alameda</option>
                              <option value="El Paisano">El Paisano</option>
                              <option value="Best Western">Best Western</option>
                              <option value="Mirage">Mirage</option>
                          </select>
                      </div>
                  </div>
                  <div class="col-md-6"> 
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
                          <label for="telefonos" class="form-label">Dirección iglesia</label>
                          <textarea type="text" class="form-control" id="direccion_iglesia" placeholder="Escriba aquí la dirección">${response.datos.direccion_iglesia}</textarea>
                      </div>
                  </div>
                </div> 
                <hr>
               
                <!-- Iglesia -->
                <div id="area-esposa"></div>

                <div id="area-hijos"></div>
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


let language_options = {
    "processing": "Procesando...",
    "lengthMenu": "Mostrar _MENU_ registros",
    "zeroRecords": "No se encontraron resultados",
    "emptyTable": "Ningún dato disponible en esta tabla",
    "infoEmpty": "Mostrando registros del 0 al 0 de un total de 0 registros",
    "infoFiltered": "(filtrado de un total de _MAX_ registros)",
    "search": "Buscar:",
    "infoThousands": ",",
    "loadingRecords": "Cargando...",
    "paginate": {
      "first": "Primero",
      "last": "Último",
      "next": "Siguiente",
      "previous": "Anterior"
    },
    "aria": {
      "sortAscending": ": Activar para ordenar la columna de manera ascendente",
      "sortDescending": ": Activar para ordenar la columna de manera descendente"
    },
    "buttons": {
      "copy": "Copiar",
      "colvis": "Visibilidad",
      "collection": "Colección",
      "colvisRestore": "Restaurar visibilidad",
      "copyKeys": "Presione ctrl o u2318 + C para copiar los datos de la tabla al portapapeles del sistema. <br /> <br /> Para cancelar, haga clic en este mensaje o presione escape.",
      "copySuccess": {
        "1": "Copiada 1 fila al portapapeles",
        "_": "Copiadas %ds fila al portapapeles"
      },
      "copyTitle": "Copiar al portapapeles",
      "csv": "CSV",
      "excel": "Excel",
      "pageLength": {
        "-1": "Mostrar todas las filas",
        "_": "Mostrar %d filas"
      },
      "pdf": "PDF",
      "print": "Imprimir",
      "renameState": "Cambiar nombre",
      "updateState": "Actualizar",
      "createState": "Crear Estado",
      "removeAllStates": "Remover Estados",
      "removeState": "Remover",
      "savedStates": "Estados Guardados",
      "stateRestore": "Estado %d"
    },
    "autoFill": {
      "cancel": "Cancelar",
      "fill": "Rellene todas las celdas con <i>%d</i>",
      "fillHorizontal": "Rellenar celdas horizontalmente",
      "fillVertical": "Rellenar celdas verticalmentemente"
    },
    "decimal": ",",
    "searchBuilder": {
      "add": "Añadir condición",
      "button": {
        "0": "Constructor de búsqueda",
        "_": "Constructor de búsqueda (%d)"
      },
      "clearAll": "Borrar todo",
      "condition": "Condición",
      "conditions": {
        "date": {
          "after": "Despues",
          "before": "Antes",
          "between": "Entre",
          "empty": "Vacío",
          "equals": "Igual a",
          "notBetween": "No entre",
          "notEmpty": "No Vacio",
          "not": "Diferente de"
        },
        "number": {
          "between": "Entre",
          "empty": "Vacio",
          "equals": "Igual a",
          "gt": "Mayor a",
          "gte": "Mayor o igual a",
          "lt": "Menor que",
          "lte": "Menor o igual que",
          "notBetween": "No entre",
          "notEmpty": "No vacío",
          "not": "Diferente de"
        },
        "string": {
          "contains": "Contiene",
          "empty": "Vacío",
          "endsWith": "Termina en",
          "equals": "Igual a",
          "notEmpty": "No Vacio",
          "startsWith": "Empieza con",
          "not": "Diferente de",
          "notContains": "No Contiene",
          "notStarts": "No empieza con",
          "notEnds": "No termina con"
        },
        "array": {
          "not": "Diferente de",
          "equals": "Igual",
          "empty": "Vacío",
          "contains": "Contiene",
          "notEmpty": "No Vacío",
          "without": "Sin"
        }
      },
      "data": "Data",
      "deleteTitle": "Eliminar regla de filtrado",
      "leftTitle": "Criterios anulados",
      "logicAnd": "Y",
      "logicOr": "O",
      "rightTitle": "Criterios de sangría",
      "title": {
        "0": "Constructor de búsqueda",
        "_": "Constructor de búsqueda (%d)"
      },
      "value": "Valor"
    },
    "searchPanes": {
      "clearMessage": "Borrar todo",
      "collapse": {
        "0": "Paneles de búsqueda",
        "_": "Paneles de búsqueda (%d)"
      },
      "count": "{total}",
      "countFiltered": "{shown} ({total})",
      "emptyPanes": "Sin paneles de búsqueda",
      "loadMessage": "Cargando paneles de búsqueda",
      "title": "Filtros Activos - %d",
      "showMessage": "Mostrar Todo",
      "collapseMessage": "Colapsar Todo"
    },
    "select": {
      "cells": {
        "1": "1 celda seleccionada",
        "_": "%d celdas seleccionadas"
      },
      "columns": {
        "1": "1 columna seleccionada",
        "_": "%d columnas seleccionadas"
      },
      "rows": {
        "1": "1 fila seleccionada",
        "_": "%d filas seleccionadas"
      }
    },
    "thousands": ".",
    "datetime": {
      "previous": "Anterior",
      "next": "Proximo",
      "hours": "Horas",
      "minutes": "Minutos",
      "seconds": "Segundos",
      "unknown": "-",
      "amPm": [
        "AM",
        "PM"
      ],
      "months": {
        "0": "Enero",
        "1": "Febrero",
        "2": "Marzo",
        "3": "Abril",
        "4": "Mayo",
        "5": "Junio",
        "6": "Julio",
        "7": "Agosto",
        "8": "Septiembre",
        "9": "Octubre",
        "10": "Noviembre",
        "11": "Diciembre"
      },
      "weekdays": [
        "Dom",
        "Lun",
        "Mar",
        "Mie",
        "Jue",
        "Vie",
        "Sab"
      ]
    },
    "editor": {
      "close": "Cerrar",
      "create": {
        "button": "Nuevo",
        "title": "Crear Nuevo Registro",
        "submit": "Crear"
      },
      "edit": {
        "button": "Editar",
        "title": "Editar Registro",
        "submit": "Actualizar"
      },
      "remove": {
        "button": "Eliminar",
        "title": "Eliminar Registro",
        "submit": "Eliminar",
        "confirm": {
          "1": "¿Está seguro que desea eliminar 1 fila?",
          "_": "¿Está seguro que desea eliminar %d filas?"
        }
      },
      "error": {
        "system": "Ha ocurrido un error en el sistema (<a target=\"\\\"rel=\"\\nofollow\"href=\"\\\">Más información&lt;\\/a&gt;).</a>"
      },
      "multi": {
        "title": "Múltiples Valores",
        "info": "Los elementos seleccionados contienen diferentes valores para este registro. Para editar y establecer todos los elementos de este registro con el mismo valor, hacer click o tap aquí, de lo contrario conservarán sus valores individuales.",
        "restore": "Deshacer Cambios",
        "noMulti": "Este registro puede ser editado individualmente, pero no como parte de un grupo."
      }
    },
    "info": "Mostrando _START_ a _END_ de _TOTAL_ registros",
    "stateRestore": {
      "creationModal": {
        "button": "Crear",
        "name": "Nombre:",
        "order": "Clasificación",
        "paging": "Paginación",
        "search": "Busqueda",
        "select": "Seleccionar",
        "columns": {
          "search": "Búsqueda de Columna",
          "visible": "Visibilidad de Columna"
        },
        "title": "Crear Nuevo Estado",
        "toggleLabel": "Incluir:"
      },
      "emptyError": "El nombre no puede estar vacio",
      "removeConfirm": "¿Seguro que quiere eliminar este %s?",
      "removeError": "Error al eliminar el registro",
      "removeJoiner": "y",
      "removeSubmit": "Eliminar",
      "renameButton": "Cambiar Nombre",
      "renameLabel": "Nuevo nombre para %s",
      "duplicateError": "Ya existe un Estado con este nombre.",
      "emptyStates": "No hay Estados guardados",
      "removeTitle": "Remover Estado",
      "renameTitle": "Cambiar Nombre Estado"
    }
  }

  function newexportaction(e, dt, button, config) {
    var self = this;
    var oldStart = dt.settings()[0]._iDisplayStart;
  
    dt.one('preXhr', function (e, s, data) {
      // Just this once, load all data from the server...
      data.start = 0;
      data.length = -1;
  
      dt.one('preDraw', function (e, settings) {
        // Call the original action function
        if (button[0].className.indexOf('buttons-copy') >= 0) {
          $.fn.dataTable.ext.buttons.copyHtml5.action.call(self, e, dt, button, config);
        } else if (button[0].className.indexOf('buttons-excel') >= 0) {
          $.fn.dataTable.ext.buttons.excelHtml5.available(dt, config) ?
            $.fn.dataTable.ext.buttons.excelHtml5.action.call(self, e, dt, button, config) :
            $.fn.dataTable.ext.buttons.excelFlash.action.call(self, e, dt, button, config);
        } else if (button[0].className.indexOf('buttons-csv') >= 0) {
          $.fn.dataTable.ext.buttons.csvHtml5.available(dt, config) ?
            $.fn.dataTable.ext.buttons.csvHtml5.action.call(self, e, dt, button, config) :
            $.fn.dataTable.ext.buttons.csvFlash.action.call(self, e, dt, button, config);
        } else if (button[0].className.indexOf('buttons-pdf') >= 0) {
          $.fn.dataTable.ext.buttons.pdfHtml5.available(dt, config) ?
            $.fn.dataTable.ext.buttons.pdfHtml5.action.call(self, e, dt, button, config) :
            $.fn.dataTable.ext.buttons.pdfFlash.action.call(self, e, dt, button, config);
        } else if (button[0].className.indexOf('buttons-print') >= 0) {
          $.fn.dataTable.ext.buttons.print.action(e, dt, button, config);
        }
  
        dt.one('preXhr', function (e, s, data) {
          // DataTables thinks the first item displayed is index 0, but we're not drawing that.
          // Set the property to what it was before exporting.
          settings._iDisplayStart = oldStart;
          data.start = oldStart;
        });
  
        // Reload the grid with the original page. Otherwise, API functions like table.cell(this) don't work properly.
        setTimeout(function () {
          dt.column(0, { search: 'applied', order: 'applied' }).nodes().each(function (cell, i) {
            cell.innerHTML = i + 1;
          });
          dt.ajax.reload();
        }, 0);
  
        // Prevent rendering of the full data to the DOM
        return false;
      });
    });
  
    // Requery the server with the new one-time export settings
    dt.ajax.reload();
  }
  
  function newexportactiodn(e, dt, button, config) {
  
      var self = this;
      var oldStart = dt.settings()[0]._iDisplayStart;
      dt.one('preXhr', function (e, s, data) {
        // Just this once, load all data from the server...
        data.start = 0;
        data.length = -1;
        dt.one('preDraw', function (e, settings) {
            // Call the original action function
            if (button[0].className.indexOf('buttons-copy') >= 0) {
                $.fn.dataTable.ext.buttons.copyHtml5.action.call(self, e, dt, button, config);
            } else if (button[0].className.indexOf('buttons-excel') >= 0) {
                $.fn.dataTable.ext.buttons.excelHtml5.available(dt, config) ?
                    $.fn.dataTable.ext.buttons.excelHtml5.action.call(self, e, dt, button, config) :
                    $.fn.dataTable.ext.buttons.excelFlash.action.call(self, e, dt, button, config);
            } else if (button[0].className.indexOf('buttons-csv') >= 0) {
                $.fn.dataTable.ext.buttons.csvHtml5.available(dt, config) ?
                    $.fn.dataTable.ext.buttons.csvHtml5.action.call(self, e, dt, button, config) :
                    $.fn.dataTable.ext.buttons.csvFlash.action.call(self, e, dt, button, config);
            } else if (button[0].className.indexOf('buttons-pdf') >= 0) {
                $.fn.dataTable.ext.buttons.pdfHtml5.available(dt, config) ?
                    $.fn.dataTable.ext.buttons.pdfHtml5.action.call(self, e, dt, button, config) :
                    $.fn.dataTable.ext.buttons.pdfFlash.action.call(self, e, dt, button, config);
            } else if (button[0].className.indexOf('buttons-print') >= 0) {
                $.fn.dataTable.ext.buttons.print.action(e, dt, button, config);
            }
            dt.one('preXhr', function (e, s, data) {
                // DataTables thinks the first item displayed is index 0, but we're not drawing that.
                // Set the property to what it was before exporting.
                settings._iDisplayStart = oldStart;
                data.start = oldStart;
            });
            // Reload the grid with the original page. Otherwise, API functions like table.cell(this) don't work properly.
            setTimeout(dt.ajax.reload, 0);
            // Prevent rendering of the full data to the DOM
            return false;
        });
    });
    // Requery the server with the new one-time export settings
    dt.ajax.reload();
  
  }