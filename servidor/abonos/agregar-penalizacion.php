<?php

// Incluimos el archivo de conexión a la base de datos
session_start();
include '../database/conexion.php';
date_default_timezone_set('America/Matamoros');

if(isset($_POST)){

    $id_abono = $_POST['id_abono'];
    $tipo = $_POST['tipo']; //Tipo de query, agregar o remover abono

    if($tipo == 'false'){
        $penalizacion = 'true';
        $penalizacion_monto = 250.00;
        $mensaje_res = "La penalización se agregó correctamente";
       
    }else{
        $penalizacion = 'false';
        $penalizacion_monto = 0;
        $mensaje_res = "La penalización se removió correctamente";

    }
   
    $updt = "UPDATE abonos SET penalizacion = ?, penalizacion_monto = ? WHERE id = ?";
    $ree = $con->prepare($updt);
    $ree->execute([$penalizacion, $penalizacion_monto, $id_abono]);
    $ree->closeCursor();

    $response = array("estatus" =>true, "mensaje" =>$mensaje_res);
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
}

?>