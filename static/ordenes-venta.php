<?php
session_start();

if (empty($_SESSION["id"])) {
    header("Location:login.php");
} ?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <meta name="description" content="Responsive Admin &amp; Dashboard Template based on Bootstrap 5">
    <meta name="author" content="AdminKit">
    <meta name="keywords" content="adminkit, bootstrap, bootstrap 5, admin, dashboard, template, responsive, css, sass, html, theme, front-end, ui kit, web">

    <!-- <link rel="preconnect" href="https://fonts.gstatic.com"> -->
    <link rel="shortcut icon" href="img/icons/icon-48x48.png" />

   <!--  <link rel="canonical" href="https://demo-basic.adminkit.io/pages-blank.html" /> -->

    <title>Ordenes de venta | ERP manager</title>

    <link href="css/app.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css" />
    <link rel="stylesheet" href="https://cdn.datatables.net/1.12.1/css/jquery.dataTables.min.css" />
    <link rel="stylesheet" href="https://cdn.datatables.net/responsive/2.3.0/css/responsive.dataTables.min.css" />
    <link href="./css/bootstrap-select.min.css" rel="stylesheet" />
    <link rel="stylesheet" href="css/detalle-orden.css">
    <link rel="stylesheet" href="./css/form-field.css">
</head>
<style>
        .btn-light{
            height: 43px !important;
            border-radius: 6px !important;
            border: 1px solid #CDD9ED !important;
            background: #fff !important;
            width: 70% !important;
            margin-left: -80px;
            color: #99A3BA !important;
            padding: 8px 16px !important;
            line-height: 25px !important;
            font-size: 14px !important;
            font-weight: 500 !important;
            font-family: inherit !important;
            transition: border 0.3s ease !important;
        }

        .btn-light:focus{
            outline: none !important;
        border-color: #4570f0 !important;
        }

        .dropdown-menu{
            inset: inherit !important;
        }
    </style>

<body>
    <div class="wrapper">

        <?php
        include "vistas/general/sidebar.php"
        ?>
        <div class="main">
            <?php
            include "vistas/general/navbar.php"
            ?>

            <main class="content">
                <div class="container-fluid p-0">

                    <div class="row mb-2">
                        <div class="col-12 col-md-6">
                            <h1 class="h3 mb-3">Registro de ventas realizadas</h1>
                        </div>
                        <div class="col-3">
                            <div class="btn btn-success" onclick="corteSwal()">Descargar corte</div>
                            <div class="btn btn-info" onclick="resetarTabla()">Resetar tabla</div>
                        </div>
                        <!-- <div class="col-12 col-md-6 text-end">
                            <a href="agregar-cliente.php"><div class="btn btn-success">Agregar nuevo</div></a>
                        </div> -->
                    </div>


                    
                    <div class="row">
                        <div class="col-12">
                            <div class="card">
                                <div class="card-header">
                                   
                                    <!-- <div class="row">
                                            <div class="col-12 col-md-6">
                                                <label for="buscador-cliente">Buscar por cliente</label>
                                            </div>
                                    </div> -->    
                                    <div class="row">
                                        <div class="col-12 col-md-3">
                                          <h5 class="card-title mb-0">Ventas realizadas</h5>
                                       </div>
                                       <!-- <div class="col-12 col-md-6">
                                          
                                       </div> -->
                                        <div class="col-12 col-md-3">
                                            <label for="proyecto">Proyecto</label>
                                            <select onchange="inicializarDataTableHistorial()" class="form-field <?php if($_SESSION["rol"] != "manager"){ ?><?php } ?>" id="proyecto" <?php if($_SESSION["rol"] != "manager"){ ?><?php } ?>>
                                                <option value="">Seleccione un proyecto</option>
                                                <?php
                                                include "../servidor/database/conexion.php";
                                                  $select = "SELECT COUNT(*) FROM proyectos";
                                                  $r = $con->prepare($select);
                                                  $r->execute();
                                                  $total = $r->fetchColumn();
                                                  $r->closeCursor();
          
                                                  if($total > 0) {
                                                      $select2 = "SELECT * FROM proyectos";
                                                      $re = $con->prepare($select2);
                                                      $re->execute();
                                                      while($row = $re->fetch()){
                                                         ?>
                                                          <option value="<?php echo $row['id']?>"><?php echo $row['nombre']?></option>
                                                         
                                                         <?php 
                                                      }
                                                      $r->closeCursor();
                                                  }else{
                                                      
                                                      
                                                          ?>
                                                          <option value="null">No hay proyectos registrados</option>
                                                          <?php
                                                  }
                                              ?>
                                            </select>
                                        </div>
                                        <div class="col-12 col-md-3">
                                        <label for="manzana">Manzana</label>
                                            <select class="form-field" id="manzana" onchange="inicializarDataTableHistorial(true)">
                                                <option value="">Selecciona una manzana</option>
                                                <?php
                                                include "../servidor/database/conexion.php";
                                                  $select = "SELECT COUNT(*) FROM manzanas WHERE proyecto_id = 6";
                                                  $r = $con->prepare($select);
                                                  $r->execute();
                                                  $total = $r->fetchColumn();
                                                  $r->closeCursor();
          
                                                  if($total > 0) {
                                                      $select2 = "SELECT * FROM manzanas WHERE proyecto_id = 6";
                                                      $re = $con->prepare($select2);
                                                      $re->execute();
                                                      while($row = $re->fetch()){
                                                         ?>
                                                          <option value="<?php echo $row['no_manzana']?>"><?php echo $row['no_manzana']?></option>
                                                         
                                                         <?php 
                                                      }
                                                      $r->closeCursor();
                                                  }else{
                                                      
                                                      
                                                          ?>
                                                          <option value="null">No hay manzanas registrados</option>
                                                          <?php
                                                  }
                                              ?>
                                            </select>
                                        </div>
                                        <div class="col-12 col-md-3">
                                        <label for="lote">Lote</label>
                                            <select class="form-field" id="lote" onchange="inicializarDataTableHistorial()" disabled>
                                                <option value="">Selecciona un lote</option>
                                                
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="card-body">
                                    <div class="row">
                                        <div class="col-12 col-md-12">
                                            <table id="example" class="table table-hover nowrap" style="width:100%">
                                            <!-- <thead>
                                                <tr>
                                                    <th>Subscriber ID</th>
                                                    <th>Install Location</th>
                                                    <th>Subscriber Name</th>
                                                    <th>some data</th>
                                                </tr>
                                            </thead> -->
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        
                        </div>
                    </div>

                </div>
            </main>

            <?php
        include "vistas/general/footer.php"
        ?>
        </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.5.1.js"></script>
    <script src="js/app.js"></script>

    <!-- Librerias -->
    <script src="https://kit.fontawesome.com/5c955c6e98.js" crossorigin="anonymous"></script>
    <script src="//cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script src="https://cdn.datatables.net/1.12.1/js/jquery.dataTables.min.js"></script>
    <script src="https://cdn.datatables.net/responsive/2.3.0/js/dataTables.responsive.min.js"></script>
  
    
    <script type="text/javascript" src="js/reportes/jspdf.umd.js"></script>

    <script src="https://unpkg.com/jspdf-autotable@3.5.22/dist/jspdf.plugin.autotable.js"></script>
    <script src="//cdnjs.cloudflare.com/ajax/libs/numeral.js/2.0.6/numeral.min.js"></script>
    <script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>

    <script src="./js/abonos/bootstrap-select.min.js"></script>

    <!-- Mis scripts -->
    <!-- <script src="js/historial/funciones-proyecto.js"></script>
    <script src="js/reportes/numero_letras.js"></script>
    <script src="js/reportes/numero_letras_sin_moneda.js"></script>
    <script src="js/historial/lista-ordenes.js"></script>
    <script src="js/nueva-orden/ver-detalle-orden.js"></script>
    <script src="js/reportes/logo-monte-alto.js"></script>
    <script src="js/reportes/logo-valle-gracia.js"></script>
    <script src="js/reportes/logo-villa-anaiz.js"></script>
    <script src="js/reportes/logo-letras-abajo.js"></script>
    <script src="js/reportes/logo-whatsapp.js"></script>
    <script src="js/reportes/logo-address.js"></script>
    <script src="js/reportes/logo-cb.js"></script>
    <script src="js/reportes/plantilla-contrato.js"></script>
    <script src="js/historial/eliminar-orden.js"></script>
    <script src="js/historial/eliminar-abono.js"></script>
    <script src="js/historial/eliminar-detalle.js"></script>
    <script src="js/historial/documentos.js"></script>
    <script src="js/reportes/ticket-abono-pdf.js"></script>
    <script src="js/reportes/reporte-abonos-global.js"></script>
    <script src="js/reportes/corte.js"></script>
    <script src="js/historial/enviar-correo.js"></script>
    <script src="js/reportes/guardar-contrato.js"></script>
    <script src="js/reportes/guardar-ticket-abono.js"></script> -->


    <script>
        function appendJS(url) {
        var s = document.createElement('script');
        s.src = url + '?v=' + Date.now();
        document.body.appendChild(s);
        }

        function appendCSS(url) {
        var s = document.createElement('link');
        s.rel = 'stylesheet';
        s.href = url + '?v=' + Date.now();
        document.body.appendChild(s);
        }
        appendJS("js/reportes/numero_letras.js");
        appendJS("js/reportes/numero_letras_sin_moneda.js");
        appendJS("js/historial/lista-ordenes.js");
        appendJS("js/nueva-orden/ver-detalle-orden.js");
        appendJS("js/reportes/logo-monte-alto.js");
        appendJS("js/reportes/logo-valle-gracia.js");
        appendJS("js/reportes/logo-villa-anaiz.js");
        appendJS("js/reportes/logo-monte-alto-2.js");
        appendJS("js/reportes/logo-magnolia-del-sur.js");
        appendJS("js/reportes/logo-bosques-de-primavera.js");
        appendJS("js/reportes/logo-letras-abajo.js");
        appendJS("js/reportes/logo-whatsapp.js");
        appendJS("js/reportes/logo-address.js");
        appendJS("js/reportes/logo-cb.js");
        appendJS("js/reportes/plantilla-contrato.js");
        appendJS("js/historial/eliminar-orden.js");
        appendJS("js/historial/eliminar-abono.js");
        appendJS("js/historial/eliminar-detalle.js");
        appendJS("js/historial/documentos.js");
        appendJS("js/reportes/ticket-abono-pdf.js");
        appendJS("js/reportes/reporte-abonos-global.js");
        appendJS("js/reportes/corte.js");
        appendJS("js/historial/enviar-correo.js");
        appendJS("js/reportes/guardar-contrato.js");
        appendJS("js/reportes/guardar-ticket-abono.js");
        window.jsPDF = window.jspdf.jsPDF;
    </script>

</body>

</html>