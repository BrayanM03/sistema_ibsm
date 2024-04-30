

let producto_buscador = $("#producto");
$("#sucursal").val(localStorage.getItem("sucursal"))
seleccionarProducto()
function seleccionarProducto(){
//Select2 clientes
let id_sucursal = $("#sucursal").val();
let indicador = "sucursal";
let tabla_ref = "terrenos";

$("#cantidad").on("keyup change", ()=>{
  colocarDatosDePreciosEnLabel()
})

traerTotales(0)

producto_buscador.select2({
    placeholder: "Productos",
    theme: "bootstrap-5",
    height:"20px",
    ajax: {
        url: "../servidor/busquedas/buscar-productos.php",
        type: "post",
        dataType: 'json',
        delay: 250,

        data: function (params) {
           
           
          return {
            tabla: tabla_ref,
            indicador: indicador,
            id: id_sucursal,
            input: params // search term
            
          };
         },
        processResults: function (data) {
            return {
               results: data
            }; 
          },
       
        cache: true

    },
    language:  {

        inputTooShort: function () {
            return "Busca un cliente...";
          },
          
        noResults: function() {
    
          return "Sin resultados";        
        },
        searching: function() {
    
          return "Buscando..";
        }
      },

      templateResult: formatResultProducts,
        templateSelection: formatSelection

});
}

function formatResultProducts(repo){
  
  
    if(repo.loading == true){
      var $container = $(
        `
        <div class="row">
          <div class="col-12 col-md-12">
            <span>${repo.text}</span>
          </div>
        </div>`
      
    );
    }else{
      if(repo.status !== false){
        var $container = $(
          `
          <div class="row">
            <div class="col-12 col-md-2">
               <img src="img/Productos/P${repo.id}/P1.jpg" style="width:60px;border-radius:8px;">
            </div>
            <div class="col-12 col-md-10 text-start">
              <div class="row">
                <span id="${repo.id}">${repo.descripcion}</span>
              </div>
              <div class="row">
                  <div class="col-12 col-md-12 text-start">
                    <span style="font-size:12px;"><b>$${repo.precio_base}</b> | ${repo.categoria} - ${repo.subcategoria} |  Stock ${repo.stock} | <i class="fa-solid fa-magnifying-glass"></i> ${repo.codigo}</span>
                  </div> 
              </div>
            </div>
          </div>`
        
      );
      }else{
        var $container = $(`<a href="./agregar-producto.php">${repo[0]}</a>`)
      }
        
      
    }
      
    
  
 
return $container
}

function formatSelection(repo){
  if(repo.id !== ''){
    let select_cont =  $("#select2-producto-container")
    select_cont.attr("categoria-data",repo.categoria)
    select_cont.attr("subcategoria-data",repo.subcategoria)
    select_cont.attr("codigo-data",repo.codigo)
    select_cont.attr("estatus-data",repo.estatus)
    select_cont.attr("stock-data",repo.stock)
    select_cont.attr("precio",repo.precio_base)
    let utilidad = (parseFloat(repo.precio_base) - parseFloat(repo.costo)).toFixed(2);
    let tasa = ((utilidad / parseFloat(repo.costo))*100).toFixed(2)
    $("#porcentaje").val(tasa)
    $("#precio").val(repo.precio_base);
    $("#costo").val(repo.costo);
    $("#utilidad").val(utilidad);
    select_cont.attr("descripcion-data",repo.descripcion)
    select_cont.attr("id_producto", repo.id)

    var response = repo.descripcion

  }else{
    var response = repo.text
    
  }

  return response
}

function agregarATabla(){
  let proyecto =  $("#proyecto").val()
  let manzana = $("#manzana").val()
  let lote = $("#lote").val()
  let precio = $("#precio").val()
  let norte = $("#norte").val()
  let sur = $("#sur").val()
  let este = $("#este").val()
  let oeste = $("#oeste").val()
  let area = $("#area").val()

  let enganche_1 = $("#enganche_1").val().trim() == '' ? 0 : parseFloat($("#enganche_1").val())
  let enganche_2 = $("#enganche_2").val().trim() == '' ? 0 : parseFloat($("#enganche_2").val())
  let enganche_3 = $("#enganche_3").val().trim() == '' ? 0 : parseFloat($("#enganche_3").val())
  console.log(enganche_1);
  let plazo = $("#plazo").val()
  let mensualidad = $("#mensualidad").val()

  if(proyecto == "null"){
    Toast.fire({
      icon: 'error',
      title:  "Selecciona un proyecto"
    })
  }else if(manzana == "null"){
    Toast.fire({
      icon: 'error',
      title:  "Selecciona una manzana"
    })
  }else if(lote== "null"){
    Toast.fire({
      icon: 'error',
      title:  "Selecciona un lote"
    })
  }else if(precio <= 0){
    Toast.fire({
      icon: 'error',
      title:  "El precio no deberia en 0 o negativo"
    })
  } else{

     $.ajax({
      type: "POST",
      url: "../servidor/nueva-orden/registrar-preorden.php",
      data: {
        proyecto,
        manzana,
        lote,
        precio,
        norte,
        sur,
        este,
        oeste,
        plazo,
        mensualidad,
        enganche_1,
        enganche_2,
        enganche_3,
        area
      },
      dataType: "JSON",
      success: function (response) {
        if(response.status == true){
          Toast.fire({
            icon: 'success',
            title: response.message
          })

          //Traer total
          $.ajax({
            type: "POST",
            url: "../servidor/nueva-orden/setear-datos.php",
            data: {"tipo":0},
            dataType: "JSON",
            success: function (response) {
              let importee = parseFloat(response.importe)
              let importe =  importee.toLocaleString("en");
              $("#total_final").text("$"+importe)
              $("#total_final").attr('monto', importe)
              let enganche_acumulada = parseFloat($("#total_final").attr('enganche_suma'));
              let enganche_suma = enganche_1 + enganche_2 + enganche_3 + enganche_acumulada;
              let suma_enganches_ft__ =  Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(enganche_suma ) 
              $("#enganche_final").text(suma_enganches_ft__)
              $("#total_final").attr('enganche_suma', enganche_suma);

            }
          });
         
        }else{
          Toast.fire({
            icon: 'error',
            title:  response.message
          })
        }
        tabla.ajax.reload(null, false)
      
      }
    });

  }

}


function eliminarProducto(id_prod){

  Swal.fire({
    icon: "question",
    html: "<b>¿Seguro de eliminarlo de la lista?</b>",
    confirmButtonText: "Si",
    showCancelButton: true,
    cancelButtonText: "Mejor no"
  }).then((response) => {
    if(response.isConfirmed) {

      let dato = {
        type: "eliminacion",
        id_producto: id_prod
    };

      $.ajax({
        type: "POST",
        url: "../servidor/nueva-orden/eliminar-preorden.php",
        data: dato,
        dataType: "JSON",
        success: function (response) {
        
        tabla.ajax.reload(null, false)
        traerTotales(0)
        Toast.fire({
          icon: 'success',
          title: response.mensj
        })
0
        
        }
    });

    }
  }) 
    
}

function traerTotales(tipo){
  
  $.ajax({
    type: "POST",
    url: "../servidor/nueva-orden/setear-datos.php",
    data: {"tipo": tipo},
    dataType: "JSON",
    success: function (response) {

    let neto = Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(response.importe)

     $("#total_final").text(neto)
     $("#total_final").attr('monto', response.importe)
     let suma_enganches = parseFloat(response.enganche)
      let suma_enganches_ft_ =  Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(suma_enganches)  
      $("#enganche_final").text(suma_enganches_ft_)
     $("#total_final").attr('enganche_suma', response.enganche);
    }
  });
}
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer)
    toast.addEventListener('mouseleave', Swal.resumeTimer)
  }
})


