let user_rol = localStorage.getItem('rol');
let user_sucursal = localStorage.getItem('sucursal');
$("#sucursal").val(user_sucursal);

let user_project = localStorage.getItem("proyecto")

setearProyectos(0)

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

            
            
            
            if(tip == 0){ //Si es igual a 0 sera la primera vez que se ejecuta
              $("#proyecto").val(user_project)
            }else{
              proyecto.prop("disabled", false)
              proyecto.css("background-color", "white")
              
            }
            inicializarDataTableHistorial();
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

 

  

