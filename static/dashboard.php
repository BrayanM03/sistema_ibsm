<?php
session_start();
/* print_r($_SESSION);
die(); */
// Solo managers. (Antes la condición solo redirigía a quien no tenía sesión Y no era manager, y sin exit.)
if (empty($_SESSION["id"]) || ($_SESSION["rol"] ?? "") != 1) {
    header("Location:not-found.php");
    exit;
} ?>
<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <meta name="author" content="AdminKit">

    <link rel="preconnect" href="https://fonts.gstatic.com">
    <link rel="shortcut icon" href="img/icons/icon-48x48.png" />

    <title>Dashboard de la conferencia | App IBSM</title>

    <link href="css/app.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.datatables.net/1.12.1/css/jquery.dataTables.min.css" />
    <link rel="stylesheet" href="https://cdn.datatables.net/buttons/1.7.1/css/buttons.dataTables.min.css">
    <link rel="stylesheet" href="css/dashboard.css">
</head>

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

                    <div class="dash" id="dash">

                        <!-- Encabezado y filtros -->
                        <header class="dash-head">
                            <div>
                                <h1 class="dash-title">Conferencia <span id="dash-anio-titulo">2026</span></h1>
                                <p class="dash-sub">Haz clic en cualquier número para ver las personas que lo forman.</p>
                            </div>
                            <div class="dash-filtros">
                                <label class="dash-campo">
                                    <span>Conferencia</span>
                                    <select id="f-anio" aria-label="Año de la conferencia"></select>
                                </label>
                                <label class="dash-campo">
                                    <span>Contar familias de</span>
                                    <select id="f-alcance" aria-label="Alcance del conteo">
                                        <option value="activos">Misioneros vigentes</option>
                                        <option value="confirmados">Solo confirmados</option>
                                    </select>
                                </label>
                                <button type="button" class="dash-btn" id="f-recargar">Actualizar</button>
                            </div>
                        </header>

                        <div class="dash-alerta" id="dash-error" role="alert" hidden></div>
                        <div class="dash-vacio" id="dash-vacio" hidden>
                            Todavía no hay misioneros registrados para esta conferencia.
                        </div>

                        <div class="dash-cuerpo" id="dash-cuerpo">

                            <!-- Estado de los misioneros + pendientes -->
                            <div class="row g-3">
                                <div class="col-12 col-xl-7">
                                    <section class="dash-card dash-estado" aria-labelledby="t-estado">
                                        <h2 class="dash-h" id="t-estado">Misioneros registrados</h2>
                                        <div class="dash-estado-top">
                                            <button type="button" class="dash-gran" data-tipo="activos">
                                                <span class="dash-gran-num" data-k="vigentes">0</span>
                                                <span class="dash-gran-txt">vigentes</span>
                                            </button>
                                            <p class="dash-nota">Personas en total con la familia incluida: <strong data-k="personas_total">0</strong></p>
                                        </div>

                                        <div class="dash-barra" id="barra-estado" role="img" aria-label="Distribución por estado"></div>

                                        <ul class="dash-leyenda">
                                            <li><button type="button" data-tipo="confirmados"><i class="pt pt-ok"></i><span>Confirmados</span><b data-k="confirmados">0</b></button></li>
                                            <li><button type="button" data-tipo="pendientes"><i class="pt pt-pend"></i><span>Sin confirmar</span><b data-k="pendientes">0</b></button></li>
                                            <li><button type="button" data-tipo="cancelados"><i class="pt pt-cancel"></i><span>Cancelados</span><b data-k="cancelados">0</b></button></li>
                                        </ul>
                                    </section>
                                </div>

                                <div class="col-12 col-xl-5">
                                    <section class="dash-card" aria-labelledby="t-faltan">
                                        <h2 class="dash-h" id="t-faltan">Datos por completar</h2>
                                        <ul class="dash-faltan">
                                            <li><button type="button" data-tipo="misioneros_sin_camisa" data-faltante><span>Misioneros sin talla de camisa</span><b data-k="misioneros_sin_camisa">0</b></button></li>
                                            <li><button type="button" data-tipo="esposas_sin_talla" data-faltante><span>Esposas sin talla de vestido</span><b data-k="esposas_sin_talla">0</b></button></li>
                                            <li><button type="button" data-tipo="hijos_sin_calzado" data-faltante><span>Hijos sin número de calzado</span><b data-k="hijos_sin_calzado">0</b></button></li>
                                        </ul>
                                    </section>
                                </div>
                            </div>

                            <!-- Personas -->
                            <div class="dash-personas" id="dash-personas">
                                <button type="button" class="dash-tile" data-tipo="ninos"><span class="tl">Niños</span><b data-k="ninos">0</b><small>0 a 11 años</small></button>
                                <button type="button" class="dash-tile" data-tipo="jovenes"><span class="tl">Jóvenes</span><b data-k="jovenes">0</b><small>12 años o más</small></button>
                                <button type="button" class="dash-tile" data-tipo="esposas"><span class="tl">Esposas</span><b data-k="esposas">0</b><small>registradas</small></button>
                                <button type="button" class="dash-tile" data-tipo="acompanantes"><span class="tl">Acompañantes</span><b data-k="acompanantes">0</b><small>registrados</small></button>
                            </div>

                            <!-- Cómo vienen -->
                            <section class="dash-card" aria-labelledby="t-combos">
                                <h2 class="dash-h" id="t-combos">Con quién viene cada misionero</h2>
                                <p class="dash-nota mb-3">Se calcula con las esposas, hijos y acompañantes ligados a cada misionero.</p>
                                <ul class="dash-combos" id="lista-combos"></ul>
                            </section>

                            <!-- Hospedaje -->
                            <section class="dash-card" aria-labelledby="t-hosp">
                                <div class="dash-hosp-head">
                                    <h2 class="dash-h" id="t-hosp">Hospedaje</h2>
                                    <p class="dash-nota" id="hosp-resumen"></p>
                                </div>
                                <div class="dash-hosp" id="lista-hospedaje"></div>
                            </section>

                        </div>
                    </div>

                </div>
            </main>

            <?php
            include "vistas/general/footer.php";
            ?>
        </div>
    </div>

    <!-- Ventana con el detalle -->
    <div class="dash-modal" id="dash-modal" hidden>
        <div class="dash-modal-caja" role="dialog" aria-modal="true" aria-labelledby="modal-titulo" tabindex="-1">
            <div class="dash-modal-head">
                <div>
                    <h2 id="modal-titulo">Detalle</h2>
                    <p id="modal-sub"></p>
                </div>
                <button type="button" class="dash-cerrar" id="modal-cerrar" aria-label="Cerrar">&times;</button>
            </div>
            <div class="dash-modal-body">
                <table id="tabla-detalle" class="table table-hover nowrap" style="width:100%">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Detalle</th>
                            <th>Misionero</th>
                            <th>Iglesia</th>
                            <th>Teléfono</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </div>
        </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.5.1.js"></script>
    <script src="js/app.js"></script>
    <script src="https://cdn.datatables.net/1.12.1/js/jquery.dataTables.min.js"></script>
    <script src="https://cdn.datatables.net/buttons/1.7.1/js/dataTables.buttons.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.1.3/jszip.min.js"></script>
    <script src="https://cdn.datatables.net/buttons/1.7.1/js/buttons.html5.min.js"></script>
    <script src="js/dashboard.js"></script>
</body>

</html>