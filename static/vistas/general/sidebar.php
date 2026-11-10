<?php

    if(empty($_SESSION["id"])){
        header("Location:login.php");
    }else{
        $rol =$_SESSION["rol"];
    }


?>
<nav id="sidebar" class="sidebar js-sidebar">
    <div class="sidebar-content js-simplebar">
        <a class="sidebar-brand" href="index.php">
            <img src="./img/logo.png" alt="" style="width:80px; border-radius:7px; margin-right:1rem;">
            <span class="align-middle">App</span>
        </a>

        <ul class="sidebar-nav">
            <li class="sidebar-header" id="role" role="<?php echo $rol ?>">
                Conferencia misionera 2025
            </li>
             <li class="sidebar-item">
                <a class="sidebar-link" href="dashboard.php">
                    <i class="align-middle" data-feather="sliders"></i> <span class="align-middle">Panel de Control</span>
                </a>
            </li>
             <li class="sidebar-item">
                <a class="sidebar-link" href="buscador.php">
                    <i class="align-middle" data-feather="sliders"></i> <span class="align-middle">Buscador</span>
                </a>
            </li>
            <li class="sidebar-item">
                <a class="sidebar-link" href="index.php">
                    <i class="align-middle" data-feather="sliders"></i> <span class="align-middle">Misioneros</span>
                </a>
            </li>
            <li class="sidebar-item">
                <a class="sidebar-link" href="lista-esposas.php">
                    <i class="align-middle" data-feather="sliders"></i> <span class="align-middle">Esposas</span>
                </a>
            </li>
            <li class="sidebar-item">
                <a class="sidebar-link" href="lista-hijos.php">
                    <i class="align-middle" data-feather="sliders"></i> <span class="align-middle">Hijos</span>
                </a>
            </li>
            <li class="sidebar-item">
                <a class="sidebar-link" href="lista-acompanantes.php">
                    <i class="align-middle" data-feather="users"></i> <span class="align-middle">Acompañantes</span>
                </a>
            </li>
            <li class="sidebar-header" id="role" role="<?php echo $rol ?>">
                Conferencia jovenes 2025
            </li>
            <li class="sidebar-item">
                <a class="sidebar-link" href="lista-jovenes-conf-2025.php">
                    <i class="align-middle" data-feather="sliders"></i> <span class="align-middle">Registros</span>
                </a>
            </li>
            <li class="sidebar-item">
                <a class="sidebar-link" href="participantes.php">
                    <i class="align-middle" data-feather="sliders"></i> <span class="align-middle">Concurso</span>
                </a>
            </li>


           <!--  <div class="accordion" id="accordionExample2">
                <div class="accordion-item">

                    <li class="sidebar-item accordion-button" data-bs-toggle="collapse" data-bs-target="#collapseHistory" aria-expanded="true" aria-controls="collapseHistory">
                        <a class="sidebar-link" href="#">
                            <i class="align-middle" data-feather="folder"></i> <span class="align-middle">Historial</span>
                        </a>
                    </li>

                    <div id="collapseHistory" class="accordion-collapse collapse" style="margin-left:13px;" aria-labelledby="headingHistory" data-bs-parent="#accordionExample2">
                        <div class="accordion-body">
                            <li class="sidebar-item">
                                <a class="sidebar-link" href="documentos-subidos.php">
                                    <i class="align-middle" data-feather="book"></i> <span class="align-middle">Documentos subidos</span>
                                </a>
                            </li>
                        </div>
                    </div>

                </div>
            </div> -->

            <!-- <li class="sidebar-item">
                <a class="sidebar-link" href="pages-blank.html">
                    <i class="align-middle" data-feather="book"></i> <span class="align-middle">Blank</span>
                </a>
            </li> -->
           
        </ul>

        <div class="sidebar-cta">
            <div class="sidebar-cta-content">
                <strong class="d-inline-block mb-2">Sistema en proceso</strong>
                <div class="mb-3 text-sm">
                    Algunas funciones estan en proceso de desarollo.
                </div>
                <!-- <div class="d-grid">
                    <a href="upgrade-to-pro.html" class="btn btn-primary">Upgrade to Pro</a>
                </div> -->
            </div>
        </div>
    </div>
</nav>