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

  var proyecto = 6; 
  $.ajax({
    type: "post",
    url: "../servidor/nueva-orden/traer-terrenos-croquis.php",
    data: {"proyecto": proyecto},
    dataType: "JSON",
    success: function (response) {
      if(response.estatus){
        const pathElements = document.querySelectorAll('path');
        const colorVendido = '#ebc8a4'; // Cambia a tu nuevo color deseado
        pathElements.forEach(function(path) {
         
          path.style.fill= colorVendido;
          path.setAttribute('vendido', true)
        });

        response.resultado.forEach(element => {
            let codigo = "M-"+element.manzana+"-"+element.lote
            var celda_croquis = document.querySelector('path[inkscape\\:label="'+codigo+'"]');
            celda_croquis.style.fill = '#b8daba';
            celda_croquis.setAttribute('vendido', false)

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
      e.target.style.fill = 'orange';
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
         pathElement.style.fill = '#ebc8a4';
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
        correspondingPath.css('fill', '#ebc8a4'); 
      }else{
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
            traerTerreno(atributo_path);
        })
        correspondingPath.style.fill = 'orange';
        correspondingPath.style.cursor = 'pointer';
      }
     
    });
  } 

  function traerTerreno(atributo_path){
    console.log(atributo_path);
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
              console.log('zzzz');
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
            icon: 'error',
            html: `
              <span>${response.mensaje}</span>
            `
          })
        }
        
      }
    });
    
  }

});


