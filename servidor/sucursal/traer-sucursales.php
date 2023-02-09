
<?php

 include '../database/conexion.php';
    
 date_default_timezone_set("America/Matamoros");

            $consultar_sucu = "SELECT COUNT(*) FROM sucursal";
            $res = $con->prepare($consultar_sucu);
            $res->execute();
            $total_sucu = $res->fetchColumn();
            $res->closeCursor();

if ($total_sucu > 0) {
    $consultar = $con->prepare("SELECT * FROM sucursal");
    $consultar->execute();
    while ($row = $consultar->fetch()) {
        $data[] = $row;
    }

    $response = array("estatus"=> true, "data"=>$data, "mensaje"=> "Se encontraron datos");
}else{
    $response = array("estatus"=> true, "data"=>null, "mensaje"=> "No se encontraron datos");
}

echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>