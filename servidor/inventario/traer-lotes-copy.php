<?php
if ($_POST) {
    include "../database/conexion.php";
    date_default_timezone_set('America/Matamoros');


    $key = $_POST['manzana'];
    $proyecto = $_POST['proyecto'];

    $consultar = $con->prepare("SELECT COUNT(*) FROM manzanas WHERE no_manzana  = ? AND proyecto_id = ?");
    $consultar->execute([$key, $proyecto]);
    $total = $consultar->fetchColumn();

    if ($total > 0) {
        $consultar = $con->prepare("SELECT * FROM manzanas WHERE no_manzana  = ? AND proyecto_id = ? ORDER BY id DESC");
        $consultar->execute([$key, $proyecto]);
        while ($row = $consultar->fetch()) {
            $response['cantidad_lotes'] = $row['cantidad_lotes'];
        }

        $response['status'] = true;
        $response['mensajes'] = "Se encontraron datos";
        $response["post"][] = $_POST;
    }else{
        $response['status'] = false;
        $response["post"][] = $_POST;
        $response['mensj'] = "No se encontraron datos";

    }

    echo json_encode($response, JSON_UNESCAPED_UNICODE);
}