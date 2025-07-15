<!DOCTYPE html>
<html lang="en">
<?php
include "../servidor/database/conexion.php";

?>
<head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <meta name="description" content="Responsive Admin &amp; Dashboard Template based on Bootstrap 5">
    <meta name="author" content="AdminKit">
    <meta name="keywords" content="adminkit, bootstrap, bootstrap 5, admin, dashboard, template, responsive, css, sass, html, theme, front-end, ui kit, web">

    <link rel="preconnect" href="https://fonts.gstatic.com">
    <link rel="shortcut icon" href="img/icons/icon-48x48.png" />

    <link rel="canonical" href="https://demo-basic.adminkit.io/pages-blank.html" />

    <title>Votacion | IBSM manager</title>

    <link href="css/app.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/toastr.js/2.1.4/toastr.css" integrity="sha512-oe8OpYjBaDWPt2VmSFR+qYOdnTjeV9QPLJUeqZyprDEQvQLJ9C5PCFclxwNuvb/GQgQngdCXzKSFltuHD3eCxA==" crossorigin="anonymous" />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css" />
    <link href="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/css/select2.min.css" rel="stylesheet" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/select2-bootstrap-5-theme@1.3.0/dist/select2-bootstrap-5-theme.rtl.min.css" />
    <link href="css/agregar-cliente.css" rel="stylesheet">
</head>

<body>
    <?php 
    $participante=[];
        $sel = "SELECT * FROM participantes WHERE activo = 1 LIMIT 1";
        $stmt = $con->prepare($sel);
        $stmt->execute();
        while ($row = $stmt->fetch()) {
            $participante = $row;
        }
        //print_r($participante);
        $stmt->closeCursor();
    ?>
    <div class="wrapper">

        <main class="content">
            <div class="container-fluid p-0" id="main-content">

                <h1 class="h3 mb-3 text-center text-white">Votación </h1>
                <div id="votacion" class="container text-center mt-5" >
                    <!-- Foto del participante -->
                    <?php if(count($participante)==0){
                        ?>
                        
                        <h3 class="text-white">Ningun participante activo</h3>
                        <?php
                    }else{
                        ?>
                        <img src="./img/participantes/<?= $participante['foto']?>.jpg" alt="Foto del participante" class="rounded-circle mb-3" style="width: 150px; height: 150px; object-fit: cover; border: 3px solid #fff; box-shadow: 0 0 10px rgba(0,0,0,0.2);">

                        <!-- Nombre -->
                        <h2 id="nombreParticipante" class="mb-4 text-white fw-bold"><?= $participante['nombre']?></h2>

                        <!-- Botones de votación -->
                        <div class="d-flex justify-content-center gap-4">
                            <button class="btn btn-success btn-lg px-5" onclick="votar(true, <?php echo $participante['id']?>)">
                                ✅ Pasa
                            </button>
                            <button class="btn btn-danger btn-lg px-5" onclick="votar(false, <?php echo $participante['id']?>)">
                                ❌ No pasa
                            </button>
                        </div>
                        <?php
                    }
                    ?>
                    
                </div>
            </div>
        </main>
        
    </div>
    <div class="row">
        <div class="col-12 text-center">
        <img src="./img/participantes/logo.png" class="mt-4" style="width: 300px;" alt="Foto del participante">
        </div>
    </div>
</div>

    <script src="https://code.jquery.com/jquery-3.5.1.js"></script>
    <script src="js/app.js"></script>

    <!-- Librerias -->
    <script src="//cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script src="https://cdn.datatables.net/1.12.1/js/jquery.dataTables.min.js"></script>
    <script src="https://kit.fontawesome.com/5c955c6e98.js" crossorigin="anonymous"></script>
    <script src="//cdnjs.cloudflare.com/ajax/libs/toastr.js/latest/js/toastr.min.js"></script>

    <script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js"></script>


<script>
    function votar(voto, id_participante){
    if (localStorage.getItem("voto_" + id_participante)) {
        return Swal.fire("Ya votaste por este participante.");
    }

    Swal.fire({
        icon: 'question',
        title: "¿Confirmas tu voto?",
        confirmButtonText: 'Sí',
        cancelButtonText: 'Cancelar',
        showCloseButton: true,
        showCancelButton: true
    }).then((r)=>{
        if(r.isConfirmed){
            $.ajax({
                type: "post",
                url: "../servidor/concurso/votar-concurso.php",
                data: {voto, id_participante},
                dataType: "json",
                success: function (response) {
                    if(response.estatus){
                        localStorage.setItem("voto_" + id_participante, true);
                        Swal.fire({
                            icon: 'success',
                            title: response.mensaje
                        });
                    }
                }
            });
        }
    });
}
//resetearVotosLocalStorage() 
function resetearVotosLocalStorage() {
    Object.keys(localStorage).forEach(key => {
        if (key.startsWith("voto_")) {
            localStorage.removeItem(key);
        }
    });
    Swal.fire("🧹 LocalStorage limpiado", "Ahora puedes volver a votar en pruebas.", "success");
}
</script>


</body>

</html>