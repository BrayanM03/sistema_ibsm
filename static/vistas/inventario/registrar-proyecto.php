<?php 
session_start();
//$sucursal_id = $_SESSION['sucursal_id'];
$rol = $_SESSION['rol'];
include "../../../servidor/database/conexion.php";
date_default_timezone_set('America/Matamoros');
?>
<div class="row mb-2 justify-content-center">
    <div class="col-12 col-md-8">
        <div class="row">
            <div class="col-2">
            <img src="./img/casa.png" style="width: 30px;" alt=""/>

            </div>
            <div class="col-8">
            <h1 class="h3 mb-3 text-center">Agregar un nuevo proyecto</h1>
            </div>
            <div class="col-2">
        <img src="./img/casa.png" style="width: 30px;" alt=""/>

            </div>
        </div>

       
    </div>
</div>

<div class="row justify-content-center">
    <div class="col-12 col-md-8">
        <div class="card">
            <div class="card-header text-center">
                <div class="row">
                    <div class="col-12 col-md-1" id="backbtn_area">
                        <div class="btn" onclick="RegresarAtras(1)">
                            <i class="fa-solid fa-circle-left fa-2xl icono" style="color:#E5BE01"></i>
                        </div>

                    </div>
                    <div class="col-12 col-md-11">
                        <h5 class="card-title mb-0" id="title-card">Desde este panel registra tu proyecto</h5>
                    </div>
                </div>


            </div>
            <div class="card-body" id="card-body">

                <div class="row mb-3">

                    <div class="col-12 col-md-4">
                        <span class="mb-2">Nombre del proyecto</span>
                        <input type="text" id="nombre_proyecto" class="form-field" placeholder="0">
                    </div>
                    <div class="col-12 col-md-3 mt-4">
                        <div class="btn btn-primary" id="btn-add-serie" onclick="agregarProyecto()">Agregar</div>
                    </div>
                   <!-- <div class="col-12 col-md-4">
                        <span class="mb-2">Sucursal</span>
                        <select id="sucursal" class="form-field
                        <?php
                              /*  if($rol != 'manager'){
                                    echo 'disabled'; }
                                    ?>"
                                <?php 
                                if($rol != 'manager'){
                                        echo 'disabled'; }*/
                                ?>>
                        </select>
                    </div>-->


                </div>


             <!--    <div class="row mb-3 justify-content-center" id="area-botones">
                    <div class="col-12 col-md-6 text-center">
                        <div class="btn btn-primary" id="btn-add-serie" onclick="agregarProyecto()">Agregar</div>
                    </div>
                </div> -->



                <div class="row mt-5">
                    <div class="col-12 col-md-12">
                        <table id="example" class="table table-hover nowrap" style="width:100%">

                        </table>
                    </div>
                </div>


              

            </div>
        </div>
    </div>
</div>