window.addEventListener("load", function() {
  var switch_value = false;
  $("#switch-mapa").change(function(e) {
    if(!switch_value){
      switch_value = true;
      $("#mapa-contenedor").removeClass("d-none");
    }else{
      switch_value = false;
      $("#mapa-contenedor").addClass("d-none");

    }
    

  })
  var colorVendido = '#51d1f6'; //Azul// Cambia a tu nuevo color deseado
  const colorAtrasado = '#ebc8a4'; //Naranja, Cambia a tu nuevo color deseado
  const colorDisponible = '#b8daba' //Verde
  var proyecto = 6; 
  $.ajax({
    type: "post",
    url: "../servidor/nueva-orden/traer-terrenos-croquis.php",
    data: {"proyecto": proyecto},
    dataType: "JSON",
    success: function (response) {
      if(response.estatus){
        const pathElements = document.querySelectorAll('path');
      
        pathElements.forEach(function(path) {
         
          path.style.fill= colorDisponible;
          path.setAttribute('vendido', false)
        }); 

        response.resultado.forEach(element => {
            let codigo = "M-"+element.manzana+"-"+element.lote
            var celda_croquis = document.querySelector('#monte-alto path[inkscape\\:label="'+codigo+'"]');
            if(element.estatus_dv == 'Vencida'){
              celda_croquis.style.fill = colorAtrasado;
              celda_croquis.setAttribute('vendido', true)           
              celda_croquis.setAttribute('atrasado', true)           
            }else if(element.estatus_dv == 'Vigente'){
              celda_croquis.style.fill = colorVendido;
              celda_croquis.setAttribute('vendido', true)
              celda_croquis.setAttribute('atrasado', false)
            }

        });

        var svgObject = $('svg-object').svg();
        var elements_path = $('path');
        var elements_text = $('text');
        for (i = 0; i < elements_path.length; i++) {
          var currentPath = elements_path[i];
          addMouseOverListener(currentPath);
          addMouseOutListener(currentPath);
        }
        for (i = 0; i < elements_text.length; i++) {
          var currentText = elements_text[i];
          addMouseOverListenerText(currentText);
          addMouseOutListenerText(currentText);
        }
      }
    }
  });
  

  
  
  function addMouseOverListener(pathElement) {
    pathElement.addEventListener('mouseover', function(e) {
      atributo_path = e.target.getAttribute('inkscape:label');
      e.target.style.fill =  '#e7eb1a';
      e.target.style.cursor = 'pointer';
      e.target.addEventListener('click', function(){
        traerTerreno(atributo_path);
    })
    });
  }
  function addMouseOutListener(pathElement) {
    pathElement.addEventListener('mouseout', function(e) {
      let vendido = pathElement.getAttribute('vendido');
      if(vendido=='true'){
        let atrasado = pathElement.getAttribute('atrasado');
       
        if(atrasado == 'true'){
          pathElement.style.fill = colorAtrasado;
        }else{
          pathElement.style.fill = colorVendido;
        }
      }else if(vendido == 'false'){
        pathElement.style.fill = '#b8daba';
      }
    });
  }
  function addMouseOutListenerText(textElement) {
    textElement.addEventListener('mouseout', function(e) {
      let atributo_path = 'M-'+textElement.getAttribute('inkscape:label');
      var correspondingPath = $('path[inkscape\\:label="'+atributo_path+'"]');
      let vendido = correspondingPath.attr('vendido')
     
      if(vendido==true){
      let atrasado = correspondingPath.attr('atrasado')
        if(atrasado){
          correspondingPath.css('fill', colorAtrasado); 
        }else{
          correspondingPath.css('fill', colorVendido); 
        }
      }else if(vendido==false){
        correspondingPath.css('fill', '#b8daba'); 
      }
    });
  }


  function addMouseOverListenerText(textElement) {
    textElement.addEventListener('mouseover', function(e) {
      let atributo_path = 'M-'+textElement.getAttribute('inkscape:label');
      var correspondingPath = document.querySelector('path[inkscape\\:label="'+atributo_path+'"]');
      
      if(correspondingPath != null){
        correspondingPath.addEventListener('click', function(){
            //traerTerreno(atributo_path);
        })
        //correspondingPath.style.fill = '#48bcdd';
        correspondingPath.style.cursor = 'pointer';
      }
     
    });
  } 

  function traerTerreno(atributo_path){
    $.ajax({
      type: "post",
      url: "../servidor/nueva-orden/modal-croquis.php",
      data: {"attr": atributo_path, "proyecto": proyecto},
      dataType: "JSON",
      success: function (response) {
        if(response.estatus){
          Swal.fire({
            title:'Terreno disponible',
            html: `
              <div class="container">
                  <div class="row">
                      <div class="col-12 col-md-3">
                          <label>Manzana</label>
                          <input class="form-control" value="${response.resultado.manzana}">
                      </div>
                      <div class="col-12 col-md-3">
                          <label>Lote</label>
                          <input class="form-control" value="${response.resultado.lote}">
                      </div>
                      <div class="col-12 col-md-3">
                          <label>Area</label>
                          <input class="form-control" value="${response.resultado.area}">
                      </div>
                  </div>
                  <div class="row mt-3">
                      <div class="col-12 col-md-12">
                          <ul class="list-group">
                            <li class="list-group-item list-group-item-info">Colindancias</li>
                            <li class="list-group-item"><b>Norte:</b> ${response.resultado.norte}</li>
                            <li class="list-group-item"><b>Sur:</b> ${response.resultado.sur}</li>
                            <li class="list-group-item"><b>Este:</b> ${response.resultado.este}</li>
                            <li class="list-group-item"><b>Oeste:</b> ${response.resultado.oeste}</li>
                          </ul>
                      </div>
                  </div>
              </div>
            `,
            confirmButtonText: 'Elegir',
            showCancelButton: true,
            cancelButtonText: 'Cancelar', 
          }).then((re)=>{
            if(re.isConfirmed){
                $("#manzana").val(response.resultado.manzana);
                $("#lote").css('background-color', '#f2f1f1');
                const proyecto_select = document.getElementById('proyecto');

                updateThirdSelect()
                setTimeout(() => {
                  $("#lote").val(response.resultado.lote)
                  updatePrice()
                },200)
            }
          })
        }else{
          Swal.fire({
            icon: 'warning',
            title:'Terreno vendido',
            width:'800',
            html: `
              <div class="container">
                 <div class="row">
                      <div class="col-12 col-md-12">
                          <label>Cliente</label>
                          <input class="form-control disabled" value="${response.cliente}" disabled>
                      </div>
                 </div>
                 <div class="row m-5">
                    <div class="col-12 col-md-4">
                        <label>Fecha vencimiento</label>
                        <input class="form-control disabled" type="date" value="${response.fecha_vencimiento}" disabled>
                    </div>
                    <div class="col-12 col-md-4">
                        <label>Abonado</label>
                        <input class="form-control disabled" value="${response.pagado}" disabled>
                    </div>
                    <div class="col-12 col-md-4">
                        <label>Restante</label>
                        <input class="form-control disabled" value="${response.restante}" disabled>
                    </div>
                </div>
                  <div class="row m-2">
                      <div class="col-12 col-md-4">
                          <label>Manzana</label>
                          <input class="form-control" value="${response.resultado.manzana}">
                      </div>
                      <div class="col-12 col-md-4">
                          <label>Lote</label>
                          <input class="form-control" value="${response.resultado.lote}">
                      </div>
                      <div class="col-12 col-md-4">
                          <label>Area</label>
                          <input class="form-control" value="${response.resultado.area}">
                      </div>
                  </div>
                  <div class="row mt-3">
                      <div class="col-12 col-md-12">
                          <ul class="list-group">
                            <li class="list-group-item list-group-item-info">Colindancias</li>
                            <li class="list-group-item"><b>Norte:</b> ${response.resultado.norte}</li>
                            <li class="list-group-item"><b>Sur:</b> ${response.resultado.sur}</li>
                            <li class="list-group-item"><b>Este:</b> ${response.resultado.este}</li>
                            <li class="list-group-item"><b>Oeste:</b> ${response.resultado.oeste}</li>
                          </ul>
                      </div>
                  </div>
              </div>
            `,
            confirmButtonText: 'Elegir',
            showConfirmButton: false,
            showCancelButton: false,
            cancelButtonText: 'Cancelar', 
          })
        }
        
      }
    });
    
  }

});


