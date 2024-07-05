function setearManzanas(){

    let proyecto = $("#proyecto").val();
    if(proyecto !== null){ 
      $.ajax({
        type: "post",
        url: "../servidor/inventario/traer-manzanas.php",
        data: {"proyecto_id": proyecto},
        dataType: "JSON",
        success: function (response) {
          let manzana = $("#manzana")
          
          if(response.arreglo_manzanas != null){
            let cant_manzanas = parseInt(response.arreglo_manzanas.length);
            manzana.empty().append(`
            <option value="null">Selecciona una manzana</option>
            `)

            response.arreglo_manzanas.forEach(element => {
             
              manzana.append(`<option value="${element.no_manzana}">Manzana ${element.no_manzana}</option>`)
            });

            manzana.prop("disabled", false)
            manzana.css("background-color", "white")
          }else{
            manzana.prop("disabled", true)
            manzana.css("background-color", "rgb(231,227,227)")
            manzana.empty().append(`
            <option value="null">No hay manzanas registradas</option>
            `)
          }
          
        }
      });
    }else{
      manzana.prop("disabled", true)
      manzana.css("background-color", "rgb(231,227,227)")
    }
    
  }

  function setearProyectos(tip){

    let sucursal = $("#sucursal").val();

    if(sucursal !== null){ 
      $.ajax({
        type: "post",
        url: "../servidor/inventario/traer-datos-en-base-uno.php",
        data: {"id": sucursal, "tabla": "proyectos", "indicador": "sucursal_id"},
        dataType: "JSON",
        success: function (response) {
          let proyecto = $("#proyecto")
          if(response.data != null){
            proyecto.empty()/* .append(`
            <option value="null">Selecciona una manzana</option>
            `) */

            response.data.forEach(element => {
             
              proyecto.append(`<option value="${element.id}">${element.nombre}</option>`)
            });

            proyecto.prop("disabled", false)
            proyecto.css("background-color", "white")
            if(tip != "lote" && tip != "lote-codigo"){
              inicializarDataTable();

            }else if(tip == 'lote-codigo'){
              let codigo = $("#codigo").val();
              
                validarCodigo(codigo)
            }else{
              setearManzanas()
             
            }
          }else{
            proyecto.prop("disabled", true)
            proyecto.css("background-color", "rgb(231,227,227)")
            proyecto.empty().append(`
            <option value="null">No proyectos registrados</option>
            `)
          }
          
        }
      });
    }else{
      proyecto.prop("disabled", true)
      proyecto.css("background-color", "rgb(231,227,227)")
    }
    
  }  

function agregarManzana(){
    
    let numero_manzana = $("#numero_manzana").val();
    let cantidad_lotes = $("#cantidad_lotes").val();
    let proyecto = $("#proyecto").val();
    let sucursal = $("#sucursal").val();

    let dato = {
        type: "insercion",
          numero_manzana,
          cantidad_lotes,
          proyecto,
          sucursal
        
    };

    

    $.ajax({
        type: "POST",
        url: "../servidor/inventario/agregar-manzana.php",
        data: dato,
        dataType: "JSON",
        success: function (response) {
          
            if(response.status == true) {

                Toast.fire({
                    icon: 'success',
                    title: response.mensaje
                  })

                  tabla.ajax.reload(null, false);
                  setearForm()
           

            }else{
                Toast.fire({
                    icon: 'error',
                    title: response.mensaje
                  })
            
            }

        }
      });



};

function editarProducto(id_manzana){
  $.ajax({
    type: "post",
    url: "../servidor/inventario/traer-lotes-x-manzana.php",
    data: {id_manzana},
    dataType: "json",
    success: function (response) {
      Swal.fire({
        icon: 'info',
        html: `
          <div class="container">
            <div class="row">
                <div class="col-12">
                    <label>Cantidad de lotes</label>
                    <input type="text" class="form-control mt-2" id="cantidad_lotes_editar" value="${response.cantidad_lotes}" placeholder="0">
                </div>
            </div>
          </div>    
        `,
        confirmButtonText: 'Actualizar',
        showCloseButton: true,
        showCancelButton: false,
      }).then(function(result){
        if(result.isConfirmed){
          let cantidad_lotes = $("#cantidad_lotes_editar").val();
          $.ajax({
            type: "post",
            url: "../servidor/inventario/actualizar-manzana.php",
            data: {cantidad_lotes, id_manzana},
            dataType: "json",
            success: function (response) {
            let icono = response.estatus == true ? "success" : "error";
              Swal.fire({
                icon: icono,
                title: response.mensaje
              })
              clickagregarManzana()
            }
          });
        }
      })
    }
  });
}


function inicializarDataTable(){

    let sucursal_id = $("#sucursal").val()
    let proyecto_id = $("#proyecto").val()

    tabla = $('#example').DataTable({
      processing: true,
      serverSide: true,
      destroy: true,
      ajax:{
          url: '../servidor/inventario/server-process-manzanas.php?sucursal_id=' + sucursal_id + '&proyecto_id=' + proyecto_id,
          dataType: 'json'
      },
      responsive: true,
      order: [0, 'asc'],
      columns:  [ 
          { data:0, title:'#' },
          { data:1, title:'No. Manzana' },
          { data:2, title:'Cant. Lotes' },
          { data:3, title:'Proyecto' },
         /*  { data:12, title:'Imagen', render: ()=>{ 
            return `<img src="./img/productos/NA.jpg" style="width:60px; border-radius:5px; border:1px solid 	#B4B2B1">`;}},
           */{ data:null, title:'Opciones', render: function(row){
              return `
              <div class='row'>
                  <div class='col-12 col-md-12'>
                      <div class="btn btn-warning" onclick="editarProducto(${row[0]})"><i class="fa-solid fa-edit"></i></div>
                      <div class="btn btn-danger" onclick="eliminarProducto(${row[0]})"><i class="fa-solid fa-trash"></i></div>
                  </div>
              </div>
              `
          }}
      ],
      
          language: language_options,
  
      
  });
    
  
  }

  
  let language_options = {
    processing: "<div >Procesando...</div>",
    lengthMenu: "Mostrar _MENU_ registros",
    zeroRecords: "No se encontraron resultados",
    emptyTable: "Ningún dato disponible en esta tabla",
    infoEmpty: "Mostrando registros del 0 al 0 de un total de 0 registros",
    infoFiltered: "(filtrado de un total de _MAX_ registros)",
    search: "Buscar:",
    infoThousands: ",",
    loadingRecords: "Cargando...",
    paginate: {
      first: "Primero",
      last: "Último",
      next: "Siguiente",
      previous: "Anterior",
    },
    aria: {
      sortAscending: ": Activar para ordenar la columna de manera ascendente",
      sortDescending: ": Activar para ordenar la columna de manera descendente",
    },
    buttons: {
      copy: "Copiar",
      colvis: "Visibilidad",
      collection: "Colección",
      colvisRestore: "Restaurar visibilidad",
      copyKeys:
        "Presione ctrl o u2318 + C para copiar los datos de la tabla al portapapeles del sistema. <br /> <br /> Para cancelar, haga clic en este mensaje o presione escape.",
      copySuccess: {
        1: "Copiada 1 fila al portapapeles",
        _: "Copiadas %ds fila al portapapeles",
      },
      copyTitle: "Copiar al portapapeles",
      csv: "CSV",
      excel: "Excel",
      pageLength: {
        "-1": "Mostrar todas las filas",
        _: "Mostrar %d filas",
      },
      pdf: "PDF",
      print: "Imprimir",
      renameState: "Cambiar nombre",
      updateState: "Actualizar",
      createState: "Crear Estado",
      removeAllStates: "Remover Estados",
      removeState: "Remover",
      savedStates: "Estados Guardados",
      stateRestore: "Estado %d",
    },
    autoFill: {
      cancel: "Cancelar",
      fill: "Rellene todas las celdas con <i>%d</i>",
      fillHorizontal: "Rellenar celdas horizontalmente",
      fillVertical: "Rellenar celdas verticalmentemente",
    },
    decimal: ",",
    searchBuilder: {
      add: "Añadir condición",
      button: {
        0: "Constructor de búsqueda",
        _: "Constructor de búsqueda (%d)",
      },
      clearAll: "Borrar todo",
      condition: "Condición",
      conditions: {
        date: {
          after: "Despues",
          before: "Antes",
          between: "Entre",
          empty: "Vacío",
          equals: "Igual a",
          notBetween: "No entre",
          notEmpty: "No Vacio",
          not: "Diferente de",
        },
        number: {
          between: "Entre",
          empty: "Vacio",
          equals: "Igual a",
          gt: "Mayor a",
          gte: "Mayor o igual a",
          lt: "Menor que",
          lte: "Menor o igual que",
          notBetween: "No entre",
          notEmpty: "No vacío",
          not: "Diferente de",
        },
        string: {
          contains: "Contiene",
          empty: "Vacío",
          endsWith: "Termina en",
          equals: "Igual a",
          notEmpty: "No Vacio",
          startsWith: "Empieza con",
          not: "Diferente de",
          notContains: "No Contiene",
          notStarts: "No empieza con",
          notEnds: "No termina con",
        },
        array: {
          not: "Diferente de",
          equals: "Igual",
          empty: "Vacío",
          contains: "Contiene",
          notEmpty: "No Vacío",
          without: "Sin",
        },
      },
      data: "Data",
      deleteTitle: "Eliminar regla de filtrado",
      leftTitle: "Criterios anulados",
      logicAnd: "Y",
      logicOr: "O",
      rightTitle: "Criterios de sangría",
      title: {
        0: "Constructor de búsqueda",
        _: "Constructor de búsqueda (%d)",
      },
      value: "Valor",
    },
    searchPanes: {
      clearMessage: "Borrar todo",
      collapse: {
        0: "Paneles de búsqueda",
        _: "Paneles de búsqueda (%d)",
      },
      count: "{total}",
      countFiltered: "{shown} ({total})",
      emptyPanes: "Sin paneles de búsqueda",
      loadMessage: "Cargando paneles de búsqueda",
      title: "Filtros Activos - %d",
      showMessage: "Mostrar Todo",
      collapseMessage: "Colapsar Todo",
    },
    select: {
      cells: {
        1: "1 celda seleccionada",
        _: "%d celdas seleccionadas",
      },
      columns: {
        1: "1 columna seleccionada",
        _: "%d columnas seleccionadas",
      },
      rows: {
        1: "1 fila seleccionada",
        _: "%d filas seleccionadas",
      },
    },
    thousands: ".",
    datetime: {
      previous: "Anterior",
      next: "Proximo",
      hours: "Horas",
      minutes: "Minutos",
      seconds: "Segundos",
      unknown: "-",
      amPm: ["AM", "PM"],
      months: {
        0: "Enero",
        1: "Febrero",
        2: "Marzo",
        3: "Abril",
        4: "Mayo",
        5: "Junio",
        6: "Julio",
        7: "Agosto",
        8: "Septiembre",
        9: "Octubre",
        10: "Noviembre",
        11: "Diciembre",
      },
      weekdays: ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"],
    },
    editor: {
      close: "Cerrar",
      create: {
        button: "Nuevo",
        title: "Crear Nuevo Registro",
        submit: "Crear",
      },
      edit: {
        button: "Editar",
        title: "Editar Registro",
        submit: "Actualizar",
      },
      remove: {
        button: "Eliminar",
        title: "Eliminar Registro",
        submit: "Eliminar",
        confirm: {
          1: "¿Está seguro que desea eliminar 1 fila?",
          _: "¿Está seguro que desea eliminar %d filas?",
        },
      },
      error: {
        system:
          'Ha ocurrido un error en el sistema (<a target="\\"rel="\\nofollow"href="\\">Más información&lt;\\/a&gt;).</a>',
      },
      multi: {
        title: "Múltiples Valores",
        info: "Los elementos seleccionados contienen diferentes valores para este registro. Para editar y establecer todos los elementos de este registro con el mismo valor, hacer click o tap aquí, de lo contrario conservarán sus valores individuales.",
        restore: "Deshacer Cambios",
        noMulti:
          "Este registro puede ser editado individualmente, pero no como parte de un grupo.",
      },
    },
    info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
    stateRestore: {
      creationModal: {
        button: "Crear",
        name: "Nombre:",
        order: "Clasificación",
        paging: "Paginación",
        search: "Busqueda",
        select: "Seleccionar",
        columns: {
          search: "Búsqueda de Columna",
          visible: "Visibilidad de Columna",
        },
        title: "Crear Nuevo Estado",
        toggleLabel: "Incluir:",
      },
      emptyError: "El nombre no puede estar vacio",
      removeConfirm: "¿Seguro que quiere eliminar este %s?",
      removeError: "Error al eliminar el registro",
      removeJoiner: "y",
      removeSubmit: "Eliminar",
      renameButton: "Cambiar Nombre",
      renameLabel: "Nuevo nombre para %s",
      duplicateError: "Ya existe un Estado con este nombre.",
      emptyStates: "No hay Estados guardados",
      removeTitle: "Remover Estado",
      renameTitle: "Cambiar Nombre Estado",
    },
  };
  