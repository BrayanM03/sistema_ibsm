function setearProyectos(sucursal, project){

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

            /* proyecto.prop("disabled", false) */
            proyecto.css("background-color", "white")

            setearManzanas()
            /* if(tip != "lote" && tip != "lote-codigo"){
              inicializarDataTable();

            }else if(tip == 'lote-codigo'){
              let codigo = $("#codigo").val();
              
                validarCodigo(codigo)
            }else{
              setearManzanas()
             
            } */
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
            manzana.empty()/* .append(`
            <option value="null">Selecciona una manzana</option>
            `) */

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

          inicializarDataTableInventario()
          
        }
      });
    }else{
      manzana.prop("disabled", true)
      manzana.css("background-color", "rgb(231,227,227)")
    }
    
  }

  function descargarReporteInventario(){
    window.open('../servidor/reportes/excel-inventario.php', '_blank');
  }